Add-Type -AssemblyName System.Drawing

$src = "C:\Users\USER\.gemini\antigravity-ide\brain\24d7e953-ca66-43a0-8c70-0bc29f5909d3\media__1785683772596.jpg"
$outDir = "c:\neartech\public\images"
if (!(Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force }

$img = [System.Drawing.Image]::FromFile($src)
$w = $img.Width
$h = $img.Height
Write-Host "Source image size: $w x $h"

function Crop-Image($rect, $outFile) {
    $bmp = New-Object System.Drawing.Bitmap([int]$rect.Width, [int]$rect.Height)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $rect.Width, $rect.Height)
    $g.DrawImage($img, $destRect, $rect.X, $rect.Y, $rect.Width, $rect.Height, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    
    $outPath = Join-Path $outDir $outFile
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "Saved: $outFile"
}

# 1. Whole Hero Card (Card 1)
$heroRect = New-Object System.Drawing.Rectangle(0, 0, [int]($w * 0.5), [int]($h * 0.25))
Crop-Image $heroRect "hero_card_original.png"

# 2. Hero Building Background (Right half of Card 1)
$bldgRect = New-Object System.Drawing.Rectangle([int]($w * 0.16), 0, [int]($w * 0.34), [int]($h * 0.25))
Crop-Image $bldgRect "building_original.png"

# 3. Office Meeting Photo from Card 2 (Tentang Kami)
$officeRect = New-Object System.Drawing.Rectangle([int]($w * 0.74), [int]($h * 0.04), [int]($w * 0.245), [int]($h * 0.17))
Crop-Image $officeRect "office_meeting_original.png"

# 4. NearSchool laptop mockup from Card 4
$laptopRect = New-Object System.Drawing.Rectangle([int]($w * 0.71), [int]($h * 0.355), [int]($w * 0.285), [int]($h * 0.11))
Crop-Image $laptopRect "nearschool_mockup_original.png"

# 5. Dashboard laptop mockup from Card 5
$dashRect = New-Object System.Drawing.Rectangle([int]($w * 0.01), [int]($h * 0.60), [int]($w * 0.31), [int]($h * 0.125))
Crop-Image $dashRect "dashboard_mockup_original.png"

# 6. Top Left Logo (from Cover Card)
$logoRect = New-Object System.Drawing.Rectangle([int]($w * 0.024), [int]($h * 0.018), [int]($w * 0.17), [int]($h * 0.052))
Crop-Image $logoRect "logo_cover_original.png"

# 7. Logo Mark Only
$logoMarkRect = New-Object System.Drawing.Rectangle([int]($w * 0.025), [int]($h * 0.019), [int]($w * 0.045), [int]($h * 0.038))
Crop-Image $logoMarkRect "logo_icon_original.png"

# 8. User image crop from previous message (media__1785684809827.png)
$userImgSrc = "C:\Users\USER\.gemini\antigravity-ide\brain\24d7e953-ca66-43a0-8c70-0bc29f5909d3\media__1785684809827.png"
if (Test-Path $userImgSrc) {
    Copy-Item $userImgSrc "$outDir\user_uploaded_logo.png" -Force
    Write-Host "Copied user_uploaded_logo.png"
}

$img.Dispose()
Write-Host "All authentic brochure assets extracted successfully!"
