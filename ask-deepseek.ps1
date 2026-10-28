# DeepSeek API'ye soru sorar.
# Kullanim: .\ask-deepseek.ps1 "sorunuz" [-Model deepseek-reasoner]
param(
    [Parameter(Mandatory = $true)][string]$Question,
    [string]$Model = "deepseek-chat"
)

$key = [Environment]::GetEnvironmentVariable("DEEPSEEK_API_KEY", "User")
if (-not $key) { $key = $env:DEEPSEEK_API_KEY }
if (-not $key) { Write-Error "DEEPSEEK_API_KEY tanimli degil."; exit 1 }

$body = @{
    model    = $Model
    messages = @(
        @{ role = "system"; content = "You are an expert software engineer. Answer coding questions precisely." },
        @{ role = "user"; content = $Question }
    )
    stream   = $false
} | ConvertTo-Json -Depth 5

$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)
$resp = Invoke-RestMethod -Uri "https://api.deepseek.com/chat/completions" -Method Post `
    -Headers @{ Authorization = "Bearer $key" } -ContentType "application/json; charset=utf-8" -Body $bytes

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$resp.choices[0].message.content
