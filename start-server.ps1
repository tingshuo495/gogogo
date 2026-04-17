$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:8080/')
$listener.Start()
Write-Host 'Server running at http://localhost:8080/'
while ($true) {
    $context = $listener.GetContext()
    $response = $context.Response
    $path = $context.Request.Url.LocalPath
    if ($path -eq '/') {
        $path = '/index.html'
    }
    $filePath = Join-Path (Get-Location) $path
    if (Test-Path $filePath) {
        $content = Get-Content $filePath -Raw
        $buffer = [System.Text.Encoding]::UTF8.GetBytes($content)
        $response.ContentLength64 = $buffer.Length
        $response.OutputStream.Write($buffer, 0, $buffer.Length)
    } else {
        $response.StatusCode = 404
    }
    $response.Close()
}