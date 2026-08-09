Add-Type -AssemblyName System.Drawing

$srcPath = "C:\Users\USER\.gemini\antigravity-ide\brain\24d7e953-ca66-43a0-8c70-0bc29f5909d3\media__1785686088331.png"
$outPath = "c:\neartech\public\images\neartech_building_exact.png"

$img = [System.Drawing.Image]::FromFile($srcPath)
$bmp = New-Object System.Drawing.Bitmap($img.Width, $img.Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gfx = [System.Drawing.Graphics]::FromImage($bmp)
$gfx.DrawImage($img, 0, 0, $img.Width, $img.Height)

# Clean left edge fade for seamless blending into dark background
for ($y = 0; $y -lt $bmp.Height; $y++) {
    for ($x = 0; $x -lt 30; $x++) {
        $pixel = $bmp.GetPixel($x, $y)
        $factor = $x / 30.0
        $newAlpha = [int]($pixel.A * $factor)
        $newPixel = [System.Drawing.Color]::FromArgb($newAlpha, $pixel.R, $pixel.G, $pixel.B)
        $bmp.SetPixel($x, $y, $newPixel)
    }
}

$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
$gfx.Dispose()
$bmp.Dispose()
$img.Dispose()

Write-Host "Processed exact building asset to $outPath"
