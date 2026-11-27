Add-Type -AssemblyName System.Drawing
$b = [System.Drawing.Bitmap]::FromFile('C:\Users\BHARGAVI\.gemini\antigravity\scratch\edumate-ai\public\teacher_cutout.png')
Write-Host "W=$($b.Width) H=$($b.Height)"
$lipPixels = @()
for ($y = 300; $y -le 400; $y += 2) {
    for ($x = 300; $x -le 420; $x += 2) {
        $c = $b.GetPixel($x, $y)
        # Lip color: red/pinkish: R > 170, G < 100, B < 120
        if ($c.R -gt 170 -and $c.G -lt 110 -and $c.B -lt 130) {
            $lipPixels += [PSCustomObject]@{ X = $x; Y = $y; R = $c.R; G = $c.G; B = $c.B }
        }
    }
}
if ($lipPixels.Count -gt 0) {
    $avgX = ($lipPixels | Measure-Object -Property X -Average).Average
    $avgY = ($lipPixels | Measure-Object -Property Y -Average).Average
    $minY = ($lipPixels | Measure-Object -Property Y -Minimum).Minimum
    $maxY = ($lipPixels | Measure-Object -Property Y -Maximum).Maximum
    $minX = ($lipPixels | Measure-Object -Property X -Minimum).Minimum
    $maxX = ($lipPixels | Measure-Object -Property X -Maximum).Maximum
    Write-Host "Lip Pixels Found: $($lipPixels.Count)"
    Write-Host "X range: $minX to $maxX (Avg: $avgX)"
    Write-Host "Y range: $minY to $maxY (Avg: $avgY)"
    $pctX = [math]::Round(($avgX / $b.Width) * 100, 2)
    $pctY = [math]::Round(($avgY / $b.Height) * 100, 2)
    Write-Host "Mouth Percentages: left: ${pctX}%, top: ${pctY}%"
} else {
    Write-Host "No lip pixels found in test range."
}
$b.Dispose()
