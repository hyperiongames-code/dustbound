#!/bin/bash
cd "$(dirname "$0")"
{
cat <<'H'
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dustbound</title>
<style>html,body{margin:0;height:100%;background:#0b0a09;overflow:hidden}canvas{position:absolute;image-rendering:pixelated;image-rendering:crisp-edges;outline:none}</style>
</head><body><canvas id="c" width="480" height="270" tabindex="0"></canvas><script>
H
cat src/*.js
echo '</script></body></html>'
} > dustbound.html
