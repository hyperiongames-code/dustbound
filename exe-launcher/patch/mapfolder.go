//go:build windows

package webview2

import (
	"errors"

	"github.com/jchv/go-webview2/pkg/edge"
)

// MapFolder (added by Dustbound, not part of upstream) serves a folder from a virtual https host name.
// The page gets a real origin (so saves work) without any web server or open port.
func (w *webview) MapFolder(host, folder string) error {
	c, ok := w.browser.(*edge.Chromium)
	if !ok {
		return errors.New("unsupported browser")
	}
	wv3 := c.GetICoreWebView2_3()
	if wv3 == nil {
		return errors.New("WebView2 runtime too old")
	}
	return wv3.SetVirtualHostNameToFolderMapping(host, folder, edge.COREWEBVIEW2_HOST_RESOURCE_ACCESS_KIND_ALLOW)
}
