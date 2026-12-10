@echo off
rem Fetches the three libraries Dustbound.exe is built with, at the exact versions used, into third_party\.
rem Needs git and Go 1.21+. Afterwards run build.bat.
setlocal
if not exist third_party mkdir third_party
git clone https://github.com/jchv/go-webview2 third_party\go-webview2 && git -C third_party\go-webview2 checkout 56598839c808a2340edee99204db479f410e9bf4
git clone https://github.com/jchv/go-winloader third_party\go-winloader && git -C third_party\go-winloader checkout c1995be93bd1362cba4d3d0ba6bfe0efdd0bcaf8
git clone https://github.com/golang/sys third_party\sys && git -C third_party\sys checkout 863b3c4ac4975ff758815fa8d01acb6771f37177
copy /Y patch\mapfolder.go third_party\go-webview2\mapfolder.go
echo Done. Now put the game in a folder named "game" (index.html + assets\*.webp) and run build.bat
