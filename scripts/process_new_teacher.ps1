Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\BHARGAVI\.gemini\antigravity\brain\728c1a97-14e2-4df6-84c7-db0c80bcc800\.user_uploaded\media_1795523162465.png"
$destPath = "C:\Users\BHARGAVI\.gemini\antigravity\scratch\edumate-ai\public\teacher_cutout.png"
$destAvatar = "C:\Users\BHARGAVI\.gemini\antigravity\scratch\edumate-ai\public\teacher_avatar.png"

$img = [System.Drawing.Image]::FromFile($srcPath)
Write-Host "Source Width: $($img.Width), Height: $($img.Height), PixelFormat: $($img.PixelFormat)"

# Copy directly to teacher_cutout.png
$img.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)

# Crop head/face area for avatar (square)
# Head is located roughly in top 0.4 of image, centered horizontally
$w = $img.Width
$h = $img.Height
$avatarSize = [int]($w * 0.7)
$cropX = [int](($w - $avatarSize) / 2)
$cropY = [int]($h * 0.02) # top of head

$avatarBmp = New-Object System.Drawing.Bitmap($avatarSize, $avatarSize)
$g = [System.Drawing.Graphics]::FromImage($avatarBmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$srcRect = New-Object System.Drawing.Rectangle($cropX, $cropY, $avatarSize, $avatarSize)
$destRect = New-Object System.Drawing.Rectangle(0, 0, $avatarSize, $avatarSize)
$g.DrawImage($img, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()

$avatarBmp.Save($destAvatar, [System.Drawing.Imaging.ImageFormat]::Png)
$avatarBmp.Dispose()
$img.Dispose()

Write-Host "Teacher image updated successfully!"
