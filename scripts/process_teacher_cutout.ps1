Add-Type -AssemblyName System.Drawing

$srcPath = Join-Path (Get-Location) 'public\teacher.png'
$img = [System.Drawing.Image]::FromFile($srcPath)
$origBmp = New-Object System.Drawing.Bitmap($img)

$w = $origBmp.Width
$h = $origBmp.Height

# Teacher bounding box from scan
$minX = 40
$maxX = 625
$minY = 67
$maxY = 999

$cropW = $maxX - $minX + 1
$cropH = $maxY - $minY + 1

$croppedBmp = New-Object System.Drawing.Bitmap($cropW, $cropH, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Flood fill / transparentize background while copying
for ($y = 0; $y -lt $cropH; $y++) {
    for ($x = 0; $x -lt $cropW; $x++) {
        $c = $origBmp.GetPixel($minX + $x, $minY + $y)
        
        $maxC = [Math]::Max($c.R, [Math]::Max($c.G, $c.B))
        $minC = [Math]::Min($c.R, [Math]::Min($c.G, $c.B))
        $isNeutral = ($maxC - $minC) -lt 20
        $isLight = $minC -gt 180
        
        if ($isNeutral -and $isLight) {
            $croppedBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } else {
            $croppedBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(255, $c.R, $c.G, $c.B))
        }
    }
}

$destCutout = Join-Path (Get-Location) 'public\teacher_cutout.png'
$croppedBmp.Save($destCutout, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Created teacher_cutout.png: $cropW x $cropH"

# Now create close-up headshot avatar for the header
$headTop = 0
$headBottom = [Math]::Min(340, $cropH)
$headW = $cropW
$headH = $headBottom - $headTop

# Center horizontally on her head (around 45-55% of width)
$avatarSize = [Math]::Min($headW, $headH)
$avatarBmp = New-Object System.Drawing.Bitmap($avatarSize, $avatarSize, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($avatarBmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

# Draw head region centered
$srcX = [Math]::Max(0, [int]($cropW / 2 - $avatarSize / 2))
$srcRect = New-Object System.Drawing.Rectangle($srcX, 0, $avatarSize, $avatarSize)
$destRect = New-Object System.Drawing.Rectangle(0, 0, $avatarSize, $avatarSize)
$g.DrawImage($croppedBmp, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)

$destAvatar = Join-Path (Get-Location) 'public\teacher_avatar.png'
$avatarBmp.Save($destAvatar, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Created teacher_avatar.png: $avatarSize x $avatarSize"

$g.Dispose()
$avatarBmp.Dispose()
$croppedBmp.Dispose()
$origBmp.Dispose()
$img.Dispose()
