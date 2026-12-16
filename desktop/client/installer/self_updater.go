/*
 * SPDX-License-Identifier: GPL-3.0
 * Vencord Installer, a cross platform gui/cli app for installing Vencord
 * Copyright (c) 2023 Vendicated and Vencord contributors
 */

package main

import (
	"crypto/sha256"
	"debug/buildinfo"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	installerBuild "sinlotl/buildinfo"
	"strings"
	"time"
)

var regexpReleaseRevision = regexp.MustCompile(`^[0-9a-f]{40}$`)
var IsSelfOutdated = false
var selfUpdateCheckDone = make(chan struct{})
var selfUpdateCheckSucceeded bool
var installerUpdateRevision, installerUpdateDigest string

func waitForSelfUpdateCheck() bool {
	<-selfUpdateCheckDone
	return selfUpdateCheckSucceeded
}

func init() {
	//goland:noinspection GoBoolExpressions
	if installerBuild.InstallerTag == installerBuild.VersionUnknown {
		Log.Debug("Disabling self updater as this is not a release build")
		close(selfUpdateCheckDone)
		return
	}

	go DeleteOldExecutable()

	go func() {
		defer close(selfUpdateCheckDone)
		Log.Debug("Checking for Installer Updates...")

		releaseURL := InstallerReleaseUrl
		if runtime.GOOS == "windows" {
			releaseURL = ReleaseUrl
		}
		res, err := GetGithubRelease(releaseURL, InstallerReleaseUrlFallback)
		if err != nil {
			Log.Warn("Failed to check for self updates:", err)
		} else {
			IsSelfOutdated = res.TagName != installerBuild.InstallerTag
			if runtime.GOOS == "windows" {
				revision := res.Name[strings.LastIndex(res.Name, " ")+1:]
				IsSelfOutdated = false
				for _, asset := range res.Assets {
					if asset.DownloadURL == GetInstallerDownloadLink() && regexpReleaseRevision.MatchString(revision) {
						installerUpdateRevision, installerUpdateDigest = revision, asset.Digest
						IsSelfOutdated = revision != installerBuild.InstallerGitHash
						break
					}
				}
			}
			Log.Debug("Is self outdated?", IsSelfOutdated)
			selfUpdateCheckSucceeded = true
		}
	}()
}

func GetInstallerDownloadLink() string {
	const BaseUrl = "https://github.com/cloudcord-mod/release-hub/releases/latest/download/"
	switch runtime.GOOS {
	case "windows":
		if IsTestBuild {
			return desktopDownloads + testDesktopTag + "/CloudCordSetup-Test.exe"
		}
		return desktopDownloads + stableDesktopTag + "/CloudCordSetup.exe"
	case "darwin":
		switch runtime.GOARCH {
		case "amd64":
			return BaseUrl + "CloudCordSetup-darwin-x64.zip"
		case "arm64":
			return BaseUrl + "CloudCordSetup-darwin-arm64.zip"
		default:
			return ""
		}
	case "linux":
		return BaseUrl + "CloudCordSetupCli-linux"
	default:
		return ""
	}
}

func CanUpdateSelf() bool {
	//goland:noinspection GoBoolExpressions
	return IsSelfOutdated && runtime.GOOS != "darwin"
}

func UpdateSelf() error {
	waitForSelfUpdateCheck()
	if !CanUpdateSelf() {
		return errors.New("Cannot update self. Either no update available or macos")
	}

	url := GetInstallerDownloadLink()
	if url == "" {
		return errors.New("Failed to get installer download link")
	}

	Log.Debug("Updating self from", url)

	ownExePath, err := os.Executable()
	if err != nil {
		return err
	}

	ownExeDir := filepath.Dir(ownExePath)

	res, err := runtimeClient.Get(url)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("installer download failed: %s", res.Status)
	}

	tmp, err := os.CreateTemp(ownExeDir, "CloudCordSetupUpdate")
	if err != nil {
		return fmt.Errorf("Failed to create tempfile: %w", err)
	}
	defer func() {
		_ = tmp.Close()
		_ = os.Remove(tmp.Name())
	}()
	if err = tmp.Chmod(0o755); err != nil {
		return fmt.Errorf("failed to chmod 755 %s: %w", tmp.Name(), err)
	}

	const maxInstallerSize = 128 << 20
	hash := sha256.New()
	written, err := io.Copy(io.MultiWriter(tmp, hash), io.LimitReader(res.Body, maxInstallerSize+1))
	if err != nil {
		return err
	}
	if written == 0 || written > maxInstallerSize || (res.ContentLength >= 0 && written != res.ContentLength) {
		return fmt.Errorf("incomplete installer download: received %d bytes", written)
	}

	if err = tmp.Close(); err != nil {
		return err
	}
	if runtime.GOOS == "windows" {
		if installerUpdateDigest != "" && installerUpdateDigest != "sha256:"+hex.EncodeToString(hash.Sum(nil)) {
			return errors.New("installer download does not match the release checksum")
		}
		info, err := buildinfo.ReadFile(tmp.Name())
		if err != nil {
			return fmt.Errorf("could not verify the downloaded installer version: %w", err)
		}
		matchesRelease := false
		var releaseTime time.Time
		for _, setting := range info.Settings {
			switch setting.Key {
			case "vcs.revision":
				matchesRelease = setting.Value == installerUpdateRevision
			case "vcs.time":
				releaseTime, _ = time.Parse(time.RFC3339, setting.Value)
			}
		}
		if !matchesRelease {
			return errors.New("downloaded installer revision does not match the release")
		}
		if current, err := buildinfo.ReadFile(ownExePath); err == nil && !releaseTime.IsZero() {
			for _, setting := range current.Settings {
				if setting.Key == "vcs.time" {
					if currentTime, err := time.Parse(time.RFC3339, setting.Value); err == nil && releaseTime.Before(currentTime) {
						return errors.New("published installer is older than this copy")
					}
				}
			}
		}
	}

	backup := ownExePath + ".old"
	if err = os.Rename(ownExePath, backup); err != nil {
		return fmt.Errorf("could not back up the current installer: %w", err)
	}
	if err = os.Rename(tmp.Name(), ownExePath); err != nil {
		return errors.Join(fmt.Errorf("could not replace the installer: %w", err), os.Rename(backup, ownExePath))
	}

	return nil
}

func DeleteOldExecutable() {
	ownExePath, err := os.Executable()
	if err != nil {
		return
	}

	for attempts := 0; attempts < 10; attempts += 1 {
		err = os.Remove(ownExePath + ".old")

		if err == nil || errors.Is(err, os.ErrNotExist) {
			break
		}

		Log.Warn("Failed to remove old executable. Retrying in 1 second.", err)
		time.Sleep(1 * time.Second)
	}
}

func RelaunchSelf() error {
	attr := new(os.ProcAttr)
	attr.Files = []*os.File{os.Stdin, os.Stdout, os.Stderr}

	executable, err := os.Executable()
	if err != nil {
		return err
	}
	argv := append([]string{executable}, os.Args[1:]...)
	Log.Debug("Restarting self with exe", executable, "and args", argv[1:])
	proc, err := os.StartProcess(executable, argv, attr)
	if err != nil {
		return fmt.Errorf("Failed to start new process: %w", err)
	}

	if err = proc.Release(); err != nil {
		return fmt.Errorf("Failed to release new process: %w", err)
	}

	os.Exit(0)
	return nil
}
