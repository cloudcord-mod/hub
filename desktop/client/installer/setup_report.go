package main

import (
	"context"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

const setupReportURL = "https://getcloudcord.com/v1/usage/setup-report"

func setupReportMarker() (string, error) {
	dir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(dir, "CloudCord", "setup-report-v1.attempted"), nil
}

// Reports are optional and only count a fresh successful setup. If we
// cannot tell whether a runtime existed before setup, err on the side of no report.
func freshSetupCandidate(platform string, production, testBuild, install, update, patched bool, runtimePath string) bool {
	if platform != "windows" || !production || testBuild || !install || update || patched || runtimePath == "" {
		return false
	}
	_, err := os.Stat(runtimePath)
	return os.IsNotExist(err)
}

func setupReportAvailable(marker string) bool {
	_, err := os.Stat(marker)
	return os.IsNotExist(err)
}

// Claim before sending so repeated clicks, concurrent installers and uncertain
// responses cannot trigger a second attempt from this Windows profile. The
// empty marker is stored locally, never sent, and is not a device identifier.
func claimSetupReport(marker string) error {
	if err := os.MkdirAll(filepath.Dir(marker), 0700); err != nil {
		return err
	}
	file, err := os.OpenFile(marker, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if err != nil {
		return err
	}
	return file.Close()
}

func sendSetupReport(ctx context.Context, endpoint, marker string, client *http.Client) bool {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, endpoint, strings.NewReader(`{"platform":"windows"}`))
	if err != nil || claimSetupReport(marker) != nil {
		return false
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("User-Agent", "CloudCordSetup")
	resp, err := client.Do(req)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	return resp.StatusCode == http.StatusNoContent
}

func reportWindowsSetup(ctx context.Context, marker string) bool {
	client := &http.Client{
		Timeout: 3 * time.Second,
		CheckRedirect: func(_ *http.Request, _ []*http.Request) error {
			return errors.New("setup reports do not follow redirects")
		},
	}
	return sendSetupReport(ctx, setupReportURL, marker, client)
}
