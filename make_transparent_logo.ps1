Add-Type -AssemblyName System.Drawing

$inPath = "c:\neartech\public\images\user_uploaded_logo.png"
$outPath = "c:\neartech\public\images\neartech_logo_transparent.png"
$outIconPath = "c:\neartech\public\images\neartech_icon_transparent.png"

$bmp = [System.Drawing.Bitmap]::FromFile($inPath)
$w = $bmp.Width
$h = $bmp.Height

# Create 32-bit ARGB bitmap with transparency
$outBmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)

# Background color sample from top-right corner
$bgSample = $bmp.GetPixel($w - 1, 0)
$bgR = $bgSample.R
$bgG = $bgSample.G
$bgB = $bgSample.B

for ($x = 0; $x -lt $w; $x++) {
    for ($y = 0; $y -lt $h; $y++) {
        $p = $bmp.GetPixel($x, $y)
        
        # Calculate color difference from background
        $dr = [Math]::Max(0, [int]$p.R - [int]$bgR)
        $dg = [Math]::Max(0, [int]$p.G - [int]$bgG)
        $db = [Math]::Max(0, [int]$p.B - [int]$bgB)
        $diff = [Math]::Sqrt($dr*$dr + $dg*$dg + $db*$db)
        
        # Max brightness
        $brightness = [Math]::Max([int]$p.R, [Math]::Max([int]$p.G, [int]$p.B))
        
        if ($diff -lt 18 -and $brightness -lt 50) {
            # Fully transparent background
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb(0, 0, 0, 0))
        } else {
            # Compute smooth alpha blending
            $alpha = [Math]::Min(255, [int]($diff * 4.5))
            if ($alpha -gt 250) { $alpha = 255 }
            
            # De-bleed background color
            $r = [Math]::Min(255, [Math]::Max(0, [int](($p.R - $bgR * (1 - $alpha/255.0)) / ($alpha/255.0 + 0.001))))
            $g = [Math]::Min(255, [Math]::Max(0, [int](($p.G - $bgG * (1 - $alpha/255.0)) / ($alpha/255.0 + 0.001))))
            $b = [Math]::Min(255, [Math]::Max(0, [int](($p.B - $bgB * (1 - $alpha/255.0)) / ($alpha/255.0 + 0.001))))
            
            $outBmp.SetPixel($x, $y, [System.Drawing.Color]::FromArgb($alpha, $r, $g, $b))
        }
    }
}

$outBmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Created transparent logo: $outPath"

# Extract just the icon (N mark)
# Icon occupies approx left 28% of width
$iconW = [int]($w * 0.28)
$iconBmp = New-Object System.Drawing.Bitmap $iconW, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($iconBmp)
$g.DrawImage($outBmp, (New-Object System.Drawing.Rectangle(0, 0, $iconW, $h)), 0, 0, $iconW, $h, [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$iconBmp.Save($outIconPath, [System.Drawing.Imaging.ImageFormat]::Png)
Write-Host "Created transparent icon: $outIconPath"

$bmp.Dispose()
$outBmp.Dispose()
$iconBmp.Dispose()
