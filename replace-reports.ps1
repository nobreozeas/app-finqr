# Script para substituir reports.js
Remove-Item "c:\Users\nobre\Desktop\projetos\financeiro\app\(tabs)\reports.js" -Force
Rename-Item "c:\Users\nobre\Desktop\projetos\financeiro\app\(tabs)\reports-new.js" "reports.js"
Write-Host "✅ Arquivo reports.js substituído com sucesso!" -ForegroundColor Green
