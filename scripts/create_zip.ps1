$src = 'C:\Users\BHARGAVI\.gemini\antigravity\scratch\edumate-ai'
$zip = 'C:\Users\BHARGAVI\Downloads\edumate-ai.zip'

if (Test-Path $zip) {
    Remove-Item $zip -Force
}

$tempFolder = Join-Path $env:TEMP 'edumate_zip_staging'
if (Test-Path $tempFolder) {
    Remove-Item $tempFolder -Recurse -Force
}
New-Item -ItemType Directory -Path $tempFolder | Out-Null

Get-ChildItem -Path $src | Where-Object { $_.Name -notin @('node_modules', '.git', 'dist') } | ForEach-Object {
    Copy-Item -Path $_.FullName -Destination $tempFolder -Recurse -Force
}

Compress-Archive -Path "$tempFolder\*" -DestinationPath $zip -Force
Remove-Item -Path $tempFolder -Recurse -Force

$res = Get-Item $zip
Write-Host "ZIP_CREATED: $($res.FullName) ($($res.Length) bytes)"
