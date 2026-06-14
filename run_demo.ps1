try {
  $envFile = '.\.env'
  if (-not (Test-Path $envFile)) { Write-Error "${envFile} not found"; exit 1 }
  $token = $null
  foreach ($line in Get-Content $envFile) {
    if ($line -match '^\s*MONDAY_API_TOKEN\s*=\s*(.+)\s*$') {
      $token = $Matches[1].Trim()
      if ((($token.StartsWith("'") -and $token.EndsWith("'")) -or ($token.StartsWith('"') -and $token.EndsWith('"')))) {
        $token = $token.Substring(1, $token.Length - 2)
      }
      break
    }
  }
  if (-not $token) { Write-Error "MONDAY_API_TOKEN not found in .env"; exit 1 }
  $query = 'query { boards(limit:5) { id name } }'
  $body = @{ query = $query } | ConvertTo-Json
  $resp = Invoke-RestMethod -Uri 'https://api.monday.com/v2' -Method Post -Headers @{ Authorization = $token; 'Content-Type' = 'application/json' } -Body $body
  $resp | ConvertTo-Json -Depth 5
} catch {
  Write-Error $_.Exception.Message
  exit 2
}
