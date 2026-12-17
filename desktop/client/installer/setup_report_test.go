package main

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"
	"testing"
)

func TestSetupReportRequiresSupportedFreshProductionSetup(t *testing.T) {
	runtimePath := filepath.Join(t.TempDir(), "cloudcord.asar")
	if !freshSetupCandidate("windows", true, false, true, false, false, runtimePath) {
		t.Fatal("missing runtime should qualify")
	}
	if freshSetupCandidate("linux", true, false, true, false, false, runtimePath) ||
		freshSetupCandidate("windows", true, true, true, false, false, runtimePath) ||
		freshSetupCandidate("windows", false, false, true, false, false, runtimePath) ||
		freshSetupCandidate("windows", true, false, false, false, false, runtimePath) ||
		freshSetupCandidate("windows", true, false, true, true, false, runtimePath) ||
		freshSetupCandidate("windows", true, false, true, false, true, runtimePath) {
		t.Fatal("non-Windows, test/dev, uninstall and repair must not qualify")
	}
	if err := os.WriteFile(runtimePath, nil, 0600); err != nil {
		t.Fatal(err)
	}
	if freshSetupCandidate("windows", true, false, true, false, false, runtimePath) {
		t.Fatal("a previously installed runtime should not qualify")
	}
}

func TestSetupReportOnlySendsPlatformAndClaimsBeforeAttempt(t *testing.T) {
	var calls atomic.Int32
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		calls.Add(1)
		body, _ := io.ReadAll(r.Body)
		if string(body) != `{"platform":"windows"}` || r.Method != http.MethodPost ||
			r.Header.Get("Content-Type") != "application/json" ||
			r.Header.Get("Authorization") != "" || r.Header.Get("Cookie") != "" {
			t.Error("unexpected request contents")
		}
		w.WriteHeader(http.StatusServiceUnavailable)
	}))
	defer server.Close()
	marker := filepath.Join(t.TempDir(), "data", "setup-report-v1.attempted")
	var workers sync.WaitGroup
	for i := 0; i < 10; i++ {
		workers.Add(1)
		go func() {
			defer workers.Done()
			if sendSetupReport(context.Background(), server.URL, marker, server.Client()) {
				t.Error("failure must not be reported as successful delivery")
			}
		}()
	}
	workers.Wait()
	if calls.Load() != 1 || setupReportAvailable(marker) {
		t.Fatal("report attempted more than once, or the marker was not persisted")
	}
}
