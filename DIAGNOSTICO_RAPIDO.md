# 🔍 DIAGNÓSTICO RÁPIDO - Por que não conecta?

## Cole os logs do console aqui e veja o diagnóstico:

### O que você está vendo no console?

#### Cenário 1: "Network request failed"
```
❌ API Error: {
  message: "Network request failed"
}
```

**DIAGNÓSTICO**: Laravel não está acessível do seu dispositivo

**SOLUÇÕES**:

1️⃣ **Laravel está rodando?**
```powershell
cd C:\Users\nobre\Desktop\projetos\financeiro-api
php artisan serve --host=0.0.0.0 --port=8000
```
⚠️ **IMPORTANTE**: Use `--host=0.0.0.0` não apenas `php artisan serve`

2️⃣ **Teste no navegador do PC**:
Abra: `http://192.168.144.1:8000`
- ✅ Se aparecer Laravel: Laravel OK
- ❌ Se não carregar: IP incorreto ou Laravel não rodando

3️⃣ **Descubra seu IP real**:
```powershell
ipconfig | Select-String -Pattern "IPv4" | Select-String -Pattern "192"
```

4️⃣ **Firewall bloqueando?**
```powershell
# Execute como Administrador
netsh advfirewall firewall add rule name="Laravel" dir=in action=allow protocol=TCP localport=8000
```

---

#### Cenário 2: "timeout of 10000ms exceeded"
```
❌ API Error: {
  message: "timeout of 10000ms exceeded"
}
```

**DIAGNÓSTICO**: Requisição está sendo enviada mas Laravel não responde

**SOLUÇÕES**:

1️⃣ **Laravel travado**:
- Pare (Ctrl+C) e inicie novamente
- Verifique `storage/logs/laravel.log` por erros

2️⃣ **Banco de dados não configurado**:
```powershell
# Verifique .env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=financeiro
DB_USERNAME=root
DB_PASSWORD=

# Se não tiver banco, use SQLite:
DB_CONNECTION=sqlite
```

3️⃣ **Rode as migrations**:
```powershell
php artisan migrate
```

---

#### Cenário 3: Status 404
```
❌ API Error: {
  status: 404,
  message: "Not Found"
}
```

**DIAGNÓSTICO**: Rota `/register` não existe

**SOLUÇÕES**:

1️⃣ **Verifique as rotas**:
```powershell
php artisan route:list | Select-String "register"
```

Deve mostrar:
```
POST  api/register
```

2️⃣ **Se não aparecer**, adicione em `routes/api.php`:
```php
Route::post('/register', [AuthController::class, 'register']);
```

---

#### Cenário 4: Status 500
```
❌ API Error: {
  status: 500,
  data: {
    message: "Server Error"
  }
}
```

**DIAGNÓSTICO**: Erro interno do Laravel

**SOLUÇÕES**:

1️⃣ **Veja o erro completo**:
```powershell
# Veja o log
Get-Content C:\Users\nobre\Desktop\projetos\financeiro-api\storage\logs\laravel.log -Tail 50
```

2️⃣ **Erros comuns**:
- Tabela não existe → `php artisan migrate`
- Classe não encontrada → `composer dump-autoload`
- Erro de sintaxe → Verifique o código do controller

---

#### Cenário 5: Status 422 (Validação)
```
❌ API Error: {
  status: 422,
  data: {
    message: "The given data was invalid.",
    errors: {
      email: ["The email has already been taken."]
    }
  }
}
```

**DIAGNÓSTICO**: Dados inválidos (ISSO É NORMAL se o email já existe!)

**SOLUÇÕES**:

1️⃣ **Use outro email**

2️⃣ **Ou limpe o banco**:
```powershell
php artisan migrate:fresh
```

---

## 🧪 TESTE RÁPIDO DEFINITIVO

### Teste 1: Laravel rodando?
```powershell
# No PowerShell
Invoke-WebRequest -Uri "http://192.168.144.1:8000" -Method GET
```

- ✅ **StatusCode 200**: Laravel OK
- ❌ **Erro**: Laravel não acessível

### Teste 2: Porta aberta?
```powershell
Test-NetConnection -ComputerName 192.168.144.1 -Port 8000
```

- ✅ **TcpTestSucceeded: True**: Porta aberta
- ❌ **TcpTestSucceeded: False**: Firewall ou Laravel não rodando

### Teste 3: API respondendo?
```powershell
# Teste a rota de registro
Invoke-RestMethod -Uri "http://192.168.144.1:8000/api/register" -Method POST -Body (@{
    name = "Teste"
    email = "teste@teste.com"
    password = "12345678"
    password_confirmation = "12345678"
} | ConvertTo-Json) -ContentType "application/json"
```

- ✅ **Retorna token**: API funcionando!
- ❌ **Erro**: Veja a mensagem de erro

---

## 🎯 AÇÃO IMEDIATA

**Execute AGORA no PowerShell do Windows**:

```powershell
# 1. Ir para o projeto Laravel
cd C:\Users\nobre\Desktop\projetos\financeiro-api

# 2. Iniciar Laravel (IMPORTANTE: com --host=0.0.0.0)
php artisan serve --host=0.0.0.0 --port=8000

# Deixe este terminal aberto!
```

**Em OUTRO PowerShell**:

```powershell
# 3. Testar se está respondendo
Invoke-WebRequest -Uri "http://192.168.144.1:8000" -Method GET

# Se funcionar, vai mostrar: StatusCode: 200
```

**Se o teste acima funcionar no PowerShell mas não no app**:

→ O problema é FIREWALL!

**Solução**:
```powershell
# Execute como Administrador
netsh advfirewall firewall add rule name="Laravel Dev" dir=in action=allow protocol=TCP localport=8000
```

---

## 📱 TESTE NO APP AGORA

1. **Reinicie o app** (feche completamente e abra de novo)

2. **Tente cadastrar**:
   - Nome: Teste
   - Email: teste123456@teste.com (use um único)
   - Senha: 12345678
   - Confirmar: 12345678

3. **Cole AQUI os logs que aparecem no console**

---

## 🆘 SE AINDA NÃO FUNCIONAR

Me envie os seguintes logs:

1. **Do PowerShell** (onde Laravel está rodando):
   ```
   [Paste aqui a última linha que aparece quando você tenta registrar]
   ```

2. **Do Console do App** (pressione 'j' no terminal do Expo):
   ```
   [Paste aqui TODO o log que aparece quando clica em Criar Conta]
   ```

3. **Resultado deste comando**:
   ```powershell
   ipconfig | Select-String -Pattern "IPv4"
   ```

Com esses 3 logs, consigo identificar EXATAMENTE o problema! 🎯
