//go:build windows

package main

import (
	"embed"
	"io/fs"
	"os"
	"path/filepath"
	"syscall"
	"unsafe"

	"github.com/jchv/go-webview2"
)

//go:embed game
var gameFS embed.FS

func msgBox(title, text string) {
	p := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")
	t, _ := syscall.UTF16PtrFromString(title)
	m, _ := syscall.UTF16PtrFromString(text)
	p.Call(0, uintptr(unsafe.Pointer(m)), uintptr(unsafe.Pointer(t)), 0x10)
}

// unpack copies the embedded game into the user's app-data folder (a few MB) so WebView2 can serve it directly.
func unpack(dst string) error {
	return fs.WalkDir(gameFS, "game", func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, _ := filepath.Rel("game", p)
		out := filepath.Join(dst, rel)
		if d.IsDir() {
			return os.MkdirAll(out, 0o755)
		}
		b, err := gameFS.ReadFile(p)
		if err != nil {
			return err
		}
		return os.WriteFile(out, b, 0o644)
	})
}

func main() {
	base := filepath.Join(os.Getenv("LOCALAPPDATA"), "Dustbound")
	site := filepath.Join(base, "game")
	if err := unpack(site); err != nil {
		msgBox("Dustbound", "Could not unpack the game files:\n"+err.Error())
		return
	}
	w := webview2.NewWithOptions(webview2.WebViewOptions{
		AutoFocus: true,
		DataPath:  filepath.Join(base, "profile"),
		WindowOptions: webview2.WindowOptions{
			Title:  "Dustbound",
			Width:  1280,
			Height: 760,
			Center: true,
		},
	})
	if w == nil {
		msgBox("Dustbound", "Dustbound needs the Microsoft Edge WebView2 Runtime, which comes with Windows 10 and 11.\n\nInstall it from:\nhttps://developer.microsoft.com/microsoft-edge/webview2/")
		return
	}
	defer w.Destroy()
	m, ok := w.(interface{ MapFolder(host, folder string) error })
	if !ok || m.MapFolder("dustbound.game", site) != nil {
		msgBox("Dustbound", "Your WebView2 Runtime is too old. Please update Microsoft Edge and try again.")
		return
	}
	// real window fullscreen for the game's Fullscreen option and F11
	w.Bind("dbFullscreen", func(on bool) { w.Dispatch(func() { setFullscreen(uintptr(w.Window()), on) }) })
	w.Bind("dbQuit", func() { w.Dispatch(func() { w.Terminate() }) })
	// the game starts fullscreen; the page is told so its Windowed option starts in the right state
	w.Init("window.dbStartFS=true;")
	w.Dispatch(func() { setFullscreen(uintptr(w.Window()), true) })
	w.Navigate("https://dustbound.game/index.html")
	w.Run()
}
