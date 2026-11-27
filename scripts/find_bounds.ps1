Add-Type -AssemblyName System.Drawing

$filePath = Join-Path (Get-Location) 'public\teacher.png'
$img = [System.Drawing.Image]::FromFile($filePath)
$bmp = New-Object System.Drawing.Bitmap($img)

$minX = $bmp.Width
$maxX = 0
$minY = $bmp.Height
$maxY = 0

for ($y = 0; $y -lt $bmp.Height; $y++) {
    for ($x = 0; $x -lt $bmp.Width; $x++) {
        $c = $bmp.GetPixel($x, $y)
        $maxC = [Math]::Max($c.R, [Math]::Max($c.G, $c.B))
        $minC = [Math]::Min($c.R, [Math]::Min($c.G, $c.B))
        $isNeutral = ($maxC - $minC) -lt 18
        $isLight = $minC -gt 185
        
        # If it is NOT the background checkerboard
        if (-not ($isNeutral -and $isLight)) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}

Write-Host "Bounding box of teacher: X=$minX..$maxX (Width=$($maxX-$minX)), Y=$minY..$maxY (Height=$($maxY-$minY))"
$bmp.Dispose()
$img.Dispose()
