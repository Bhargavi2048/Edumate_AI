Add-Type -AssemblyName System.Drawing

$filePath = Join-Path (Get-Location) 'public\teacher.png'
$img = [System.Drawing.Image]::FromFile($filePath)
$bmp = New-Object System.Drawing.Bitmap($img)

Write-Host "Width: $($bmp.Width), Height: $($bmp.Height)"

# Sample colors along the top row and near the head
for ($y = 0; $y -lt 300; $y += 20) {
    $c = $bmp.GetPixel(333, $y)
    Write-Host "y=$y center: R=$($c.R), G=$($c.G), B=$($c.B)"
}

$bmp.Dispose()
$img.Dispose()
