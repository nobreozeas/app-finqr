# 🔍 Debug - Erro de Validação ao Registrar

## O Problema
Ao tentar registrar um novo usuário, ocorre um erro de validação mas nenhuma mensagem é exibida.

## ✅ Correções Implementadas

### 1. **Logs Detalhados Adicionados**
Agora você verá logs completos no console para debugar:

- 🎯 Início do cadastro com dados
- 🌐 Requisição HTTP (método, URL, dados)
- ✅ Resposta da API (sucesso)
- ❌ Erros da API (com detalhes)
- 📊 Resultado final do registro
- 📝 Mensagens de erro formatadas

### 2. **Correção no AuthService**
- Alterado para aceitar objeto como parâmetro
- Adicionado logs em cada etapa
- Melhor tratamento de erros

### 3. **Correção no AuthStore**
- Logs detalhados em cada operação
- Retorno correto de erros de validação
- Melhor propagação de erros

### 4. **Melhorias nas Telas**
- Formatação melhorada de erros de validação
- Logs detalhados para debug
- Melhor exibição de mensagens

## 🧪 Como Testar Agora

### Passo 1: Abrir o Console do React Native
1. No terminal onde está rodando `npx expo start`
2. Pressione `j` para abrir o DevTools
3. Ou acesse o navegador em `http://localhost:8081/debugger-ui/`

### Passo 2: Tentar Registrar
1. Preencha o formulário de registro
2. Clique em "Criar Conta"
3. **Observe os logs no console:**

```
🎯 Iniciando cadastro do usuário: {name: "...", email: "..."}
🔄 Store: Iniciando registro...
📤 Enviando dados de registro: {name: "...", email: "...", password: "...", password_confirmation: "..."}
🌐 API Request: {
  method: "POST",
  url: "/register",
  baseURL: "http://localhost:8000/api",
  data: {...}
}
```

### Passo 3: Identificar o Erro

#### Se ver: ❌ Network request failed
**Problema**: Laravel não está rodando ou URL incorreta

**Solução**:
```powershell
cd C:\Users\nobre\Desktop\projetos\financeiro-api
php artisan serve
```

#### Se ver: ❌ API Error: {status: 422, ...}
**Problema**: Erro de validação do Laravel

**Solução**: Veja os detalhes em `data.errors`:
```javascript
{
  "email": ["The email has already been taken."],
  "password": ["The password must be at least 8 characters."]
}
```

Agora essas mensagens serão exibidas formatadas no Alert!

#### Se ver: ❌ API Error: {status: 500, ...}
**Problema**: Erro no servidor Laravel

**Solução**: 
1. Verifique os logs do Laravel em `storage/logs/laravel.log`
2. Verifique se o banco de dados está configurado corretamente
3. Rode as migrações: `php artisan migrate`

### Passo 4: Verificar no Backend Laravel

No terminal do Laravel, você deve ver:
```
[2025-09-30 10:15:30] local.INFO: POST /api/register
```

Se não aparecer nada, o problema é de conectividade.

## 🔧 Checklist de Verificação

### Frontend
- [ ] App está rodando sem erros (`npx expo start`)
- [ ] Console está aberto e visível
- [ ] URL da API está correta em `app/services/api.js`
- [ ] Internet/rede está funcionando

### Backend
- [ ] Laravel está rodando (`php artisan serve`)
- [ ] Banco de dados está configurado no `.env`
- [ ] Migrações foram executadas (`php artisan migrate`)
- [ ] Sanctum está configurado (`config/sanctum.php`)

## 📱 URLs da API por Ambiente

### Emulador Android
```javascript
const BASE_URL = 'http://10.0.2.2:8000/api';
```

### Emulador iOS / Expo Go no mesmo computador
```javascript
const BASE_URL = 'http://localhost:8000/api';
```

### Dispositivo Físico
```javascript
// Descubra seu IP com: ipconfig (Windows)
const BASE_URL = 'http://192.168.X.X:8000/api';
```

## 🐛 Erros Comuns e Soluções

### 1. Email já cadastrado
**Erro**: `The email has already been taken`

**Solução**: Use outro email ou delete do banco:
```sql
DELETE FROM users WHERE email = 'teste@email.com';
```

### 2. Senha muito curta
**Erro**: `The password must be at least 8 characters`

**Solução**: Use senha com 8+ caracteres

### 3. Senha não confirma
**Erro**: `The password confirmation does not match`

**Solução**: Verifique se os campos senha e confirmar senha são iguais

### 4. CORS Error
**Erro**: `CORS policy: No 'Access-Control-Allow-Origin' header`

**Solução**: No Laravel, verifique `config/cors.php`:
```php
'allowed_origins' => ['*'],
```

### 5. Token Mismatch
**Erro**: `CSRF token mismatch`

**Solução**: Sanctum não deve ter CSRF em API. Verifique `routes/api.php`

## 📋 Exemplo de Log Completo (Sucesso)

```
🎯 Iniciando cadastro do usuário: {name: "João", email: "joao@teste.com"}
🔄 Store: Iniciando registro...
📤 Enviando dados de registro: {...}
🌐 API Request: {method: "POST", url: "/register", ...}
✅ API Response: {status: 201, data: {token: "...", user: {...}}}
✅ Resposta de registro: {token: "...", user: {...}}
📥 Store: Resultado do registro: {success: true, token: "...", user: {...}}
✅ Cadastro realizado com sucesso!
📊 Resultado final do cadastro: {success: true}
```

## 📋 Exemplo de Log Completo (Erro)

```
🎯 Iniciando cadastro do usuário: {name: "João", email: "teste@teste.com"}
🔄 Store: Iniciando registro...
📤 Enviando dados de registro: {...}
🌐 API Request: {method: "POST", url: "/register", ...}
❌ API Error: {
  status: 422,
  data: {
    message: "The given data was invalid.",
    errors: {
      email: ["The email has already been taken."]
    }
  }
}
❌ Erro no registro: {
  message: "The given data was invalid.",
  errors: {email: Array(1)}
}
⚠️ Store: Erro na validação: {email: Array(1)}
📥 Store: Resultado do registro: {success: false, error: "...", errors: {...}}
❌ Erro no cadastro: {error: "...", errors: {...}}
📝 Mensagens de erro formatadas: email: The email has already been taken.
```

## 🎯 Próximos Passos

1. **Teste agora**: Tente cadastrar novamente e veja os logs
2. **Cole os logs aqui**: Se ainda houver erro, copie e cole os logs completos
3. **Verifique o Laravel**: Veja se a requisição chegou no servidor

---

**Agora com logs detalhados, você conseguirá identificar exatamente onde está o problema!** 🚀
