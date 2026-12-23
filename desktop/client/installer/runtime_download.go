package main

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"time"
)

var releaseClient = &http.Client{Timeout: 30 * time.Second}
var runtimeClient = &http.Client{Timeout: 10 * time.Minute}

// Keep the currently installed runtime intact until the transfer completes.
// A sibling temporary file also keeps the final rename on the same volume.
const runtimeDownloadLimit = 128 << 20

func downloadRuntimeFile(client *http.Client, req *http.Request, destination string) error {
	return downloadVerifiedRuntimeFile(client, req, destination, "")
}

func downloadVerifiedRuntimeFile(client *http.Client, req *http.Request, destination, expectedSHA256 string) error {
	res, err := client.Do(req)
	if err != nil {
		return fmt.Errorf("download failed: %w", err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("download failed: %s", res.Status)
	}
	if res.ContentLength > runtimeDownloadLimit {
		return fmt.Errorf("runtime download exceeds 128 MB")
	}
	out, err := os.CreateTemp(filepath.Dir(destination), ".cloudcord-download-*")
	if err != nil {
		return err
	}
	temporary := out.Name()
	defer os.Remove(temporary)
	defer out.Close()
	hash := sha256.New()
	read, err := io.Copy(io.MultiWriter(out, hash), io.LimitReader(res.Body, runtimeDownloadLimit+1))
	if err != nil {
		return fmt.Errorf("runtime download interrupted: %w", err)
	}
	if read == 0 || read > runtimeDownloadLimit || (res.ContentLength >= 0 && read != res.ContentLength) {
		return fmt.Errorf("incomplete runtime download: received %d bytes, expected %d", read, res.ContentLength)
	}
	if expectedSHA256 != "" && hex.EncodeToString(hash.Sum(nil)) != expectedSHA256 {
		return fmt.Errorf("runtime download failed SHA-256 verification")
	}
	if err = out.Chmod(0644); err != nil {
		return err
	}
	if err = out.Sync(); err != nil {
		return err
	}
	if err = out.Close(); err != nil {
		return err
	}
	if err = os.Rename(temporary, destination); err != nil {
		// Discord can keep the shared runtime open on Windows during repair.
		existing, openErr := os.Open(destination)
		if openErr == nil {
			defer existing.Close()
			current := sha256.New()
			size, readErr := io.Copy(current, io.LimitReader(existing, read+1))
			if readErr == nil && size == read && bytes.Equal(current.Sum(nil), hash.Sum(nil)) {
				return nil
			}
		}
		return fmt.Errorf("could not replace runtime; existing installation preserved: %w", err)
	}
	return nil
}
