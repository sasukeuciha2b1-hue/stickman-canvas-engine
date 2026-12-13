@echo off
rem Put this next to part001, part002... (all .mp4 or all .webm). Needs ffmpeg on PATH.
cd /d "%~dp0"
where ffmpeg >nul 2>nul || (echo FFmpeg was not found. & pause & exit /b 1)
if exist list.txt del list.txt
for /f "delims=" %%F in ('dir /b /on part*.mp4 part*.webm 2^>nul') do >>list.txt echo file '%%F'
if not exist list.txt (echo No part files found. & pause & exit /b 1)
ffmpeg -y -f concat -safe 0 -i list.txt -c copy final.mp4
if errorlevel 1 (
  echo Stream copy failed, re-encoding...
  ffmpeg -y -f concat -safe 0 -i list.txt -c:v libx264 -crf 18 -r 30 -c:a aac -b:a 192k final.mp4
)
pause
