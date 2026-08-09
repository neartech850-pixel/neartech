$url = "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=85&w=2400&auto=format&fit=crop"
$out = "c:\neartech\public\images\hero_building_hd.jpg"

try {
    Write-Host "Downloading high-resolution hero background..."
    Invoke-WebRequest -Uri $url -OutFile $out -TimeoutSec 30
    Write-Host "Downloaded successfully to: $out"
} catch {
    Write-Host "Download failed: $_"
}
