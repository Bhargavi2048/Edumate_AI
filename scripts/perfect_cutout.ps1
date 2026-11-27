Add-Type -AssemblyName System.Drawing

$origPath = 'C:\Users\BHARGAVI\.gemini\antigravity\brain\728c1a97-14e2-4df6-84c7-db0c80bcc800\.user_uploaded\media_1795434955926_fdb3bb62.jpg'
$img = [System.Drawing.Image]::FromFile($origPath)
$bmp = New-Object System.Drawing.Bitmap($img)

$w = $bmp.Width
$h = $bmp.Height

Write-Host "Processing original: $w x $h"

# 2D visited / isBackground boolean array flattened
$visited = New-Object 'bool[]' ($w * $h)
$queue = New-Object System.Collections.Generic.Queue[int]

# Enqueue top and bottom borders, and left and right borders
for ($x = 0; $x -lt $w; $x++) {
    $queue.Enqueue($x) # y=0
    $queue.Enqueue(($h - 1) * $w + $x) # y=h-1
}
for ($y = 0; $y -lt $h; $y++) {
    $queue.Enqueue($y * $w) # x=0
    $queue.Enqueue($y * $w + ($w - 1)) # x=w-1
}

# Flood fill
while ($queue.Count -gt 0) {
    $idx = $queue.Dequeue()
    if ($visited[$idx]) { continue }
    
    $y = [Math]::Floor($idx / $w)
    $x = $idx % $w
    
    $c = $bmp.GetPixel($x, $y)
    $maxC = [Math]::Max($c.R, [Math]::Max($c.G, $c.B))
    $minC = [Math]::Min($c.R, [Math]::Min($c.G, $c.B))
    $isNeutral = ($maxC - $minC) -lt 24
    $isLight = $minC -gt 175
    
    # Check if part of the external background
    if ($isNeutral -and $isLight) {
        $visited[$idx] = $true
        
        # Enqueue 4 neighbors
        if ($x -gt 0 -and -not $visited[$idx - 1]) { $queue.Enqueue($idx - 1) }
        if ($x -lt $w - 1 -and -not $visited[$idx + 1]) { $queue.Enqueue($idx + 1) }
        if ($y -gt 0 -and -not $visited[$idx - $w]) { $queue.Enqueue($idx - $w) }
        if ($y -lt $h - 1 -and -not $visited[$idx + $w]) { $queue.Enqueue($idx + $w) }
    }
}

# Find bounding box of foreground (where visited is false)
$minX = $w; $maxX = 0; $minY = $h; $maxY = 0

for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
        $idx = $y * $w + $x
        if (-not $visited[$idx]) {
            if ($x -lt $minX) { $minX = $x }
            if ($x -gt $maxX) { $maxX = $x }
            if ($y -lt $minY) { $minY = $y }
            if ($y -gt $maxY) { $maxY = $y }
        }
    }
}

Write-Host "Clean Bounding Box: X=$minX..$maxX, Y=$minY..$maxY"

$cropW = $maxX - $minX + 1
$cropH = $maxY - $minY + 1

$cropped = New-Object System.Drawing.Bitmap($cropW, $cropH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

for ($cy = 0; $cy -lt $cropH; $cy++) {
    for ($cx = 0; $cx -lt $cropW; $cx++) {
        $origX = $minX + $cx
        $origY = $minY + $cy
        $idx = $origY * $w + $origX
        
        if ($visited[$idx]) {
            # Outside background: Transparent
            $cropped.SetPixel($cx, $cy, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } else {
            # Inside character: 100% Solid original color!
            $c = $bmp.GetPixel($origX, $origY)
            $cropped.SetPixel($cx, $cy, [System.Drawing.Color]::FromArgb(255, $c.R, $c.G, $c.B))
        }
    }
}

$destCutout = Join-Path (Get-Location) 'public\teacher_cutout.png'
$cropped.Save($destCutout, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved perfect teacher_cutout.png: $cropW x $cropH"

# Headshot avatar
$avatarSize = [Math]::Min($cropW, 360)
$avatarBmp = New-Object System.Drawing.Bitmap($avatarSize, $avatarSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($avatarBmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

$srcX = [Math]::Max(0, [int]($cropW / 2 - $avatarSize / 2))
$srcRect = New-Object System.Drawing.Rectangle($srcX, 0, $avatarSize, $avatarSize)
$destRect = New-Object System.Drawing.Rectangle(0, 0, $avatarSize, $avatarSize)
$g.DrawImage($cropped, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

$destAvatar = Join-Path (Get-Location) 'public\teacher_avatar.png'
$avatarBmp.Save($destAvatar, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Saved perfect teacher_avatar.png: $avatarSize x $avatarSize"

$g.Dispose()
$avatarBmp.Dispose()
$cropped.Dispose()
$bmp.Dispose()
$img.Dispose()
