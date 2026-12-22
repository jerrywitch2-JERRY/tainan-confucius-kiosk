param(
  [int]$Port = 8765
)

$Root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$Prefix = "http://localhost:$Port/"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".otf"  = "font/otf"
  ".ttf"  = "font/ttf"
  ".mp3"  = "audio/mpeg"
  ".m4a"  = "audio/mp4"
  ".wav"  = "audio/wav"
  ".ico"  = "image/x-icon"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "Tainan Confucius Temple Kiosk Server running at $Prefix" -ForegroundColor Yellow
Write-Host "Document root: $Root" -ForegroundColor Gray
Write-Host "Press Ctrl+C to stop before ejecting the external drive." -ForegroundColor Cyan

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response

    $RawPath = [System.Uri]::UnescapeDataString($Req.Url.AbsolutePath)
    if ($RawPath -eq "/") { $RawPath = "/index.html" }
    $RelPath = $RawPath.TrimStart("/") -replace "/", [System.IO.Path]::DirectorySeparatorChar
    $FullPath = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))

    if ($FullPath.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path $FullPath -PathType Leaf)) {
      $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
      $Ext = [System.IO.Path]::GetExtension($FullPath).ToLowerInvariant()
      $Mime = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
      $Res.StatusCode = 200
      $Res.ContentType = $Mime
      $Res.Headers.Add("Cache-Control", "no-cache")
      $Res.ContentLength64 = $Bytes.Length
      if ($Req.HttpMethod -ne "HEAD") {
        $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
      }
    } else {
      $Msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $Res.StatusCode = 404
      $Res.ContentType = "text/plain; charset=utf-8"
      $Res.ContentLength64 = $Msg.Length
      $Res.OutputStream.Write($Msg, 0, $Msg.Length)
    }
    $Res.OutputStream.Close()
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
