$ErrorActionPreference = 'Stop'
$proj = Split-Path -Parent $MyInvocation.MyCommand.Path
$buildRoot = "$env:LOCALAPPDATA\RingTorrentBuild"
$venv = "$buildRoot\venv"
$py = "$venv\Scripts\python.exe"

if (-not (Test-Path $py)) {
    Write-Host "Creating build venv in $venv ..."
    py -3.11 -m venv $venv
    & $py -m pip install --upgrade pip --quiet
    & $py -m pip install --only-binary=libtorrent,pillow -r "$proj\requirements.txt"
}

Write-Host "Generating icon ..."
& $py "$proj\make_icon.py"

Write-Host "Building standalone RingTorrent.exe ..."
$work = "$buildRoot\work"
$dist = "$buildRoot\dist"
if (Test-Path $work) { Remove-Item -Recurse -Force $work }
if (Test-Path $dist) { Remove-Item -Recurse -Force $dist }

& $py -m PyInstaller `
    --noconfirm `
    --clean `
    --onefile `
    --windowed `
    --name RingTorrent `
    --icon "$proj\assets\ringtorrent.ico" `
    --add-data "$proj\ui;ui" `
    --add-data "$proj\assets;assets" `
    --collect-all webview `
    --collect-all pythonnet `
    --collect-all clr_loader `
    --collect-all pystray `
    --workpath $work `
    --distpath $dist `
    --specpath $buildRoot `
    "$proj\app.py"

Copy-Item -Force "$dist\RingTorrent.exe" "$proj\RingTorrent.exe"
$sizeMb = [math]::Round((Get-Item "$proj\RingTorrent.exe").Length / 1MB, 1)
Write-Host "Done! Ready to run: $proj\RingTorrent.exe ($sizeMb MB)"
