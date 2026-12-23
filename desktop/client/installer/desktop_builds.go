package main

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"
)

const desktopArchiveTag = "desktop-build-"
const desktopArchiveAsset = "cloudcord-pinned.asar"
const desktopArchiveAPI = "https://api.github.com/repos/cloudcord-mod/release-hub/releases"
const desktopArchiveDownloads = "https://github.com/cloudcord-mod/release-hub/releases/download/"

var commitIDPattern = regexp.MustCompile("^[0-9a-f]{40}$")
var checksumPattern = regexp.MustCompile("^[0-9a-f]{64}$")

type desktopBuild struct {
	Commit string
	Digest string
	Date   string
}

func (b desktopBuild) valid() bool {
	return commitIDPattern.MatchString(b.Commit) && checksumPattern.MatchString(b.Digest)
}

func archivedDesktopBuild(release GithubRelease) (desktopBuild, bool) {
	commit, ok := strings.CutPrefix(release.TagName, desktopArchiveTag)
	if !ok || release.Draft || !commitIDPattern.MatchString(commit) {
		return desktopBuild{}, false
	}
	for _, asset := range release.Assets {
		digest, ok := strings.CutPrefix(asset.Digest, "sha256:")
		if asset.Name == desktopArchiveAsset && ok && checksumPattern.MatchString(digest) {
			return desktopBuild{
				Commit: commit,
				Digest: digest,
				Date:   release.PublishedAt.Format("2006-01-02"),
			}, true
		}
	}
	return desktopBuild{}, false
}

func listDesktopBuilds() ([]desktopBuild, error) {
	req, err := http.NewRequest(http.MethodGet, desktopArchiveAPI+"?per_page=100", nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", UserAgent)
	res, err := releaseClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("version history request failed: %s", res.Status)
	}
	var releases []GithubRelease
	if err := json.NewDecoder(io.LimitReader(res.Body, 8<<20)).Decode(&releases); err != nil {
		return nil, err
	}
	builds := make([]desktopBuild, 0)
	for _, release := range releases {
		if build, ok := archivedDesktopBuild(release); ok && build.Commit != LatestHash {
			builds = append(builds, build)
		}
	}
	return builds, nil
}

func getDesktopBuild(commit string) (desktopBuild, error) {
	if !commitIDPattern.MatchString(commit) {
		return desktopBuild{}, errors.New("choose latest or provide a full archived desktop commit ID")
	}
	release, err := GetGithubRelease(desktopArchiveAPI+"/tags/"+desktopArchiveTag+commit, "")
	if err != nil {
		return desktopBuild{}, err
	}
	if build, ok := archivedDesktopBuild(*release); ok && build.Commit == commit {
		return build, nil
	}
	return desktopBuild{}, errors.New("no verified desktop archive is available for that commit")
}

func desktopVersionPickerEnabled() bool {
	return !IsDevInstall && !IsTestBuild
}

func (di *DiscordInstall) desktopPinPath() string {
	root := filepath.Clean(di.path)
	if absolute, err := filepath.Abs(root); err == nil {
		root = absolute
	}
	if resolved, err := filepath.EvalSymlinks(root); err == nil {
		root = resolved
	}
	if runtime.GOOS == "windows" {
		root = strings.ToLower(root)
	}
	key := fmt.Sprintf("%x", sha256.Sum256([]byte(root)))
	return filepath.Join(BaseDir, "desktop-versions", key+".json")
}

func (di *DiscordInstall) readDesktopPin() (desktopBuild, error) {
	if !desktopVersionPickerEnabled() {
		return desktopBuild{}, nil
	}
	data, err := os.ReadFile(di.desktopPinPath())
	if errors.Is(err, os.ErrNotExist) {
		return desktopBuild{}, nil
	}
	if err != nil {
		return desktopBuild{}, err
	}
	var build desktopBuild
	if json.Unmarshal(data, &build) != nil || !build.valid() {
		return desktopBuild{}, errors.New("the saved CloudCord version pin is invalid")
	}
	return build, nil
}

func (di *DiscordInstall) writeDesktopPin(build desktopBuild) error {
	filename := di.desktopPinPath()
	if build.Commit == "" {
		if err := os.Remove(filename); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
		}
		return nil
	}
	if !build.valid() {
		return errors.New("the selected CloudCord build is invalid")
	}
	if err := createDesktopBuildDirectory(filepath.Dir(filename)); err != nil {
		return err
	}
	temp, err := os.CreateTemp(filepath.Dir(filename), ".version-*")
	if err != nil {
		return err
	}
	defer os.Remove(temp.Name())
	writeErr := json.NewEncoder(temp).Encode(build)
	closeErr := temp.Close()
	if err := errors.Join(writeErr, closeErr); err != nil {
		return err
	}
	if err := FixOwnership(temp.Name()); err != nil {
		return err
	}
	return os.Rename(temp.Name(), filename)
}

func createDesktopBuildDirectory(dir string) error {
	if err := os.MkdirAll(dir, 0755); err != nil {
		return err
	}
	return FixOwnership(dir)
}

func cachedDesktopBuildMatches(filename, digest string) bool {
	file, err := os.Open(filename)
	if err != nil {
		return false
	}
	defer file.Close()
	hash := sha256.New()
	size, err := io.Copy(hash, io.LimitReader(file, runtimeDownloadLimit+1))
	return err == nil && size > 0 && size <= runtimeDownloadLimit && hex.EncodeToString(hash.Sum(nil)) == digest
}

func downloadPinnedDesktopBuild(build desktopBuild) (string, error) {
	if !build.valid() {
		return "", errors.New("the selected CloudCord build is invalid")
	}
	archiveDir := filepath.Join(BaseDir, "desktop-builds")
	if err := createDesktopBuildDirectory(archiveDir); err != nil {
		return "", err
	}
	filename := filepath.Join(archiveDir, build.Commit+".asar")
	if !cachedDesktopBuildMatches(filename, build.Digest) {
		url := desktopArchiveDownloads + desktopArchiveTag + build.Commit + "/" + desktopArchiveAsset
		req, err := http.NewRequest(http.MethodGet, url, nil)
		if err != nil {
			return "", err
		}
		req.Header.Set("User-Agent", UserAgent)
		if err := downloadVerifiedRuntimeFile(runtimeClient, req, filename, build.Digest); err != nil {
			return "", err
		}
		if err := FixOwnership(filename); err != nil {
			return "", err
		}
	}
	return filename, nil
}

func (di *DiscordInstall) installDesktopBuild(build desktopBuild, repair bool) (err error) {
	runtimePath := CloudCordDirectory
	if build.Commit != "" {
		if !desktopVersionPickerEnabled() {
			return errors.New("archived builds are available in the regular desktop installer")
		}
		runtimePath, err = downloadPinnedDesktopBuild(build)
		if err != nil {
			return err
		}
	} else if repair || InstalledHash != LatestHash || !ExistsFile(CloudCordDirectory) {
		if err := installLatestBuilds(); err != nil {
			return err
		}
	}
	if desktopVersionPickerEnabled() {
		previous, readErr := di.readDesktopPin()
		if readErr != nil {
			return readErr
		}
		if previous != build {
			if err := di.writeDesktopPin(build); err != nil {
				return err
			}
			defer func() {
				if err != nil {
					if restoreErr := di.writeDesktopPin(previous); restoreErr != nil {
						err = errors.Join(err, fmt.Errorf("could not restore the previous version pin: %w", restoreErr))
					}
				}
			}()
		}
	}
	return di.patchRuntime(runtimePath)
}
