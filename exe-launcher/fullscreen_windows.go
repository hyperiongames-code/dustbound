//go:build windows

package main

import (
	"syscall"
	"unsafe"
)

// Native borderless fullscreen for the game window (HTML requestFullscreen only fills the web view, not the window).

type rect struct{ Left, Top, Right, Bottom int32 }
type point struct{ X, Y int32 }
type monitorInfo struct {
	Size    uint32
	Monitor rect
	Work    rect
	Flags   uint32
}
type windowPlacement struct {
	Length          uint32
	Flags           uint32
	ShowCmd         uint32
	MinPosition     point
	MaxPosition     point
	NormalPosition  rect
}

var (
	u32               = syscall.NewLazyDLL("user32.dll")
	pGetWindowLongPtr = u32.NewProc("GetWindowLongPtrW")
	pSetWindowLongPtr = u32.NewProc("SetWindowLongPtrW")
	pSetWindowPos     = u32.NewProc("SetWindowPos")
	pMonitorFromWin   = u32.NewProc("MonitorFromWindow")
	pGetMonitorInfo   = u32.NewProc("GetMonitorInfoW")
	pGetPlacement     = u32.NewProc("GetWindowPlacement")
	pSetPlacement     = u32.NewProc("SetWindowPlacement")

	fsOn    bool
	fsStyle uintptr
	fsPlace windowPlacement
)

const (
	wsOverlappedWindow = 0x00CF0000
	swpFrameChanged    = 0x0020
	swpNoMove          = 0x0002
	swpNoSize          = 0x0001
	swpNoZOrder        = 0x0004
	swpNoOwnerZOrder   = 0x0200
	monitorDefault     = 2
)

func setFullscreen(hwnd uintptr, on bool) {
	if hwnd == 0 || on == fsOn {
		return
	}
	gwlStyle := -16
	if on {
		fsStyle, _, _ = pGetWindowLongPtr.Call(hwnd, uintptr(gwlStyle))
		fsPlace.Length = uint32(unsafe.Sizeof(fsPlace))
		pGetPlacement.Call(hwnd, uintptr(unsafe.Pointer(&fsPlace)))
		mon, _, _ := pMonitorFromWin.Call(hwnd, monitorDefault)
		mi := monitorInfo{Size: uint32(unsafe.Sizeof(monitorInfo{}))}
		pGetMonitorInfo.Call(mon, uintptr(unsafe.Pointer(&mi)))
		pSetWindowLongPtr.Call(hwnd, uintptr(gwlStyle), fsStyle&^wsOverlappedWindow)
		pSetWindowPos.Call(hwnd, 0, uintptr(mi.Monitor.Left), uintptr(mi.Monitor.Top),
			uintptr(mi.Monitor.Right-mi.Monitor.Left), uintptr(mi.Monitor.Bottom-mi.Monitor.Top),
			swpNoOwnerZOrder|swpFrameChanged)
		fsOn = true
		return
	}
	pSetWindowLongPtr.Call(hwnd, uintptr(gwlStyle), fsStyle)
	pSetPlacement.Call(hwnd, uintptr(unsafe.Pointer(&fsPlace)))
	pSetWindowPos.Call(hwnd, 0, 0, 0, 0, 0, swpNoMove|swpNoSize|swpNoZOrder|swpNoOwnerZOrder|swpFrameChanged)
	fsOn = false
}
