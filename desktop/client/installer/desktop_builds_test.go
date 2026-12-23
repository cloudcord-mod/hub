package main

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestOnlyVerifiedDesktopArchivesAreListed(t *testing.T) {
	commit := strings.Repeat("a", 40)
	digest := strings.Repeat("b", 64)
	var release GithubRelease
	release.TagName = desktopArchiveTag + commit
	if _, ok := archivedDesktopBuild(release); ok {
		t.Fatal("an asset is required")
	}
	if err := json.Unmarshal([]byte(`{"assets":[{}]}`), &release); err != nil {
		t.Fatal(err)
	}
	release.Assets[0].Name = desktopArchiveAsset
	release.Assets[0].Digest = "sha256:" + digest
	if build, ok := archivedDesktopBuild(release); !ok || build.Commit != commit || build.Digest != digest {
		t.Fatalf("valid archive rejected: %+v", build)
	}
	release.Draft = true
	if _, ok := archivedDesktopBuild(release); ok {
		t.Fatal("draft archive was accepted")
	}
}

func TestPinnedDesktopBuildSurvivesRepairAndCanReturnToLatest(t *testing.T) {
	oldBase, oldRuntime, oldTest, oldDev := BaseDir, CloudCordDirectory, IsTestBuild, IsDevInstall
	oldInstalled, oldLatest := InstalledHash, LatestHash
	t.Cleanup(func() {
		BaseDir, CloudCordDirectory, IsTestBuild, IsDevInstall = oldBase, oldRuntime, oldTest, oldDev
		InstalledHash, LatestHash = oldInstalled, oldLatest
	})
	BaseDir = t.TempDir()
	CloudCordDirectory = filepath.Join(BaseDir, "cloudcord.asar")
	IsTestBuild, IsDevInstall = false, false
	InstalledHash, LatestHash = "existing-latest", "existing-latest"

	discordRoot := filepath.Join(t.TempDir(), "Discord")
	resources := filepath.Join(discordRoot, "app-1.2.3", "resources")
	if err := os.MkdirAll(resources, 0755); err != nil {
		t.Fatal(err)
	}
	asar := filepath.Join(resources, "app.asar")
	writeInstallerFixture(t, asar, "stock Discord")
	writeInstallerFixture(t, CloudCordDirectory, "latest CloudCord")
	discord := DiscordInstall{path: discordRoot, appPath: filepath.Join(resources, "app"), branch: "stable"}
	pinnedBytes := "archived CloudCord"
	pin := desktopBuild{Commit: strings.Repeat("a", 40), Digest: fmt.Sprintf("%x", sha256.Sum256([]byte(pinnedBytes)))}
	archiveDir := filepath.Join(BaseDir, "desktop-builds")
	if err := os.MkdirAll(archiveDir, 0755); err != nil {
		t.Fatal(err)
	}
	pinnedPath := filepath.Join(archiveDir, pin.Commit+".asar")
	writeInstallerFixture(t, pinnedPath, pinnedBytes)

	if err := discord.installDesktopBuild(pin, false); err != nil {
		t.Fatal(err)
	}
	checkInstallerLoader(t, asar, pin.Commit+".asar")
	if saved, err := discord.readDesktopPin(); err != nil || saved != pin {
		t.Fatalf("saved pin = %+v, %v", saved, err)
	}
	canary := DiscordInstall{path: filepath.Join(filepath.Dir(discordRoot), "DiscordCanary"), branch: "canary"}
	if other, err := canary.readDesktopPin(); err != nil || other.Commit != "" {
		t.Fatalf("Canary inherited the Stable pin: %+v, %v", other, err)
	}

	repair, err := discord.readDesktopPin()
	if err != nil {
		t.Fatal(err)
	}
	if err := discord.installDesktopBuild(repair, true); err != nil {
		t.Fatal(err)
	}
	checkInstallerLoader(t, asar, pin.Commit+".asar")

	// A failed switch must keep the old preference and the working Discord loader.
	broken := discord
	broken.appPath = filepath.Join(discordRoot, "missing", "resources", "app")
	if err := broken.installDesktopBuild(desktopBuild{}, false); err == nil {
		t.Fatal("expected switching a broken Discord install to fail")
	}
	if saved, err := discord.readDesktopPin(); err != nil || saved != pin {
		t.Fatalf("failed switch changed the saved pin: %+v, %v", saved, err)
	}
	checkInstallerLoader(t, asar, pin.Commit+".asar")

	if err := discord.installDesktopBuild(desktopBuild{}, false); err != nil {
		t.Fatal(err)
	}
	checkInstallerLoader(t, asar, "cloudcord.asar")
	if cleared, err := discord.readDesktopPin(); err != nil || cleared.Commit != "" {
		t.Fatalf("pin remained after switching to Latest: %+v, %v", cleared, err)
	}
}

func writeInstallerFixture(t *testing.T, filename, value string) {
	t.Helper()
	if err := os.WriteFile(filename, []byte(value), 0644); err != nil {
		t.Fatal(err)
	}
}

func checkInstallerLoader(t *testing.T, filename, expected string) {
	t.Helper()
	data, err := os.ReadFile(filename)
	if err != nil || !strings.Contains(string(data), expected) {
		t.Fatalf("Discord loader does not reference %q: %v", expected, err)
	}
}
