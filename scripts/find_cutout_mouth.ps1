Add-Type -AssemblyName System.Drawing

$srcPath = Join-Path (Get-Location) 'public\teacher_cutout.png'
$img = [System.Drawing.Image]::FromFile($srcPath)
$bmp = New-Object System.Drawing.Bitmap($img)

Write-Host "Cutout dimensions: $($bmp.Width) x $($bmp.Height)"

$lipXSum = 0
$lipYSum = 0
$count = 0

for ($y = [int]($bmp.Height * 0.15); $y -lt [int]($bmp.Height * 0.35); $y++) {
    for ($x = [int]($bmp.Width * 0.35); $x -lt [int]($bmp.Width * 0.65); $x++) {
        $c = $bmp.GetPixel($x, $y)
        if ($c.A -gt 150) {
            if ($c.R -gt 135 -and $c.G -lt 110 -and $c.B -lt 125 -and ($c.R - $c.G) -gt 35) {
                $lipXSum += $x
                $lipYSum += $y
                $count++
            }
        }
    }
}

if ($count -gt 0) {
    $xPct = [Math]::Round(($lipXSum / $count / $bmp.Width) * 100, 1)
    $yPct = [Math]::Round(($lipYSum / $count / $bmp.Height) * 100, 1)
    Write-Host "Mouth on cutout: X=${xPct}%, Y=${yPct}% (count=$count)"
} else {
    Write-Host "Mouth fallback"
}

$bmp.Dispose()
$img.Dispose()
