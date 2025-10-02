# 🔧 Guia de Conexão - React Native → Laravel API

## ✅ Problemas Corrigidos Agora

### 1. **`return;` removido do authService.js**
- ❌ **Antes**: Função retornava `undefined` por causa do `return;` na linha 16
- ✅ **Agora**: Retorna corretamente `{success, token, user}`

### 2. **Interceptors descomentados no api.js**
- ❌ **Antes**: Interceptors comentados, sem logs e sem token
- ✅ **Agora**: Interceptors ativos com logs detalhados

## 📱 Configuração da URL da API

### Se estiver testando no:

#### 1. **Expo Go (celular na mesma rede WiFi)**
```javascript
// Descubra seu IP local:
// Windows: ipconfig (procure por "IPv4 Address")
// Mac/Linux: ifconfig (procure por "inet")

const BASE_URL = 'http://192.168.X.X:8000/api';
```

**Exemplo**: Se seu IP for `192.168.1.10`:
```javascript
const BASE_URL = 'http://192.168.1.10:8000/api';
```

#### 2. **Navegador Web (Expo Web)**
```javascript
const BASE_URL = 'http://localhost:8000/api';
```

#### 3. **Emulador Android**
```javascript
// 10.0.2.2 é um IP especial que aponta para localhost do host
const BASE_URL = 'http://10.0.2.2:8000/api';
```

#### 4. **Emulador iOS**
```javascript
const BASE_URL = 'http://localhost:8000/api';
```

## 🧪 Teste de Conectividade

### Passo 1: Verificar Laravel está rodando
```powershell
cd C:\Users\nobre\Desktop\projetos\financeiro-api
php artisan serve
```

Deve aparecer:
```
Starting Laravel development server: http://127.0.0.1:8000
```

### Passo 2: Testar API no navegador
Abra no navegador:
```
http://localhost:8000/api/test
```

Se não funcionar, crie uma rota de teste:
```php
// routes/api.php
Route::get('/test', function () {
    return response()->json(['message' => 'API funcionando!']);
});
```

### Passo 3: Descobrir seu IP local

#### Windows (PowerShell):
```powershell
ipconfig | Select-String -Pattern "IPv4"
```

#### Resultado esperado:
```
IPv4 Address. . . . . . . . . . . : 192.168.1.10
```

### Passo 4: Atualizar URL no app

Edite `app/services/api.js`:
```javascript
// ⚠️ MUDE AQUI PARA SEU IP
const BASE_URL = 'http://192.168.1.10:8000/api';
```

### Passo 5: Reiniciar Laravel com IP específico

Para aceitar conexões de outros dispositivos:
```powershell
php artisan serve --host=0.0.0.0 --port=8000
```

Agora o Laravel aceita requisições de:
- `localhost:8000` (seu computador)
- `192.168.1.10:8000` (outros dispositivos na mesma rede)

## 📋 Checklist Completo

- [ ] **Laravel rodando**: `php artisan serve --host=0.0.0.0`
- [ ] **Migrations executadas**: `php artisan migrate`
- [ ] **IP local descoberto**: `ipconfig` (anote o IP)
- [ ] **URL atualizada** em `app/services/api.js`
- [ ] **App reiniciado**: Parar e iniciar `npx expo start -c`
- [ ] **Mesmo WiFi**: Celular e computador na mesma rede
- [ ] **Firewall**: Windows Firewall permitindo porta 8000

## 🔥 Testar Agora com Logs

### No Console do React Native você verá:

#### ✅ Sucesso:
```
📤 Enviando dados de registro: {name: "...", email: "...", ...}
🌐 API Request: {
  method: "POST",
  url: "/register",
  baseURL: "http://192.168.1.10:8000/api"
}
✅ API Response: {
  status: 201,
  data: {token: "...", user: {...}}
}
✅ Resposta de registro: {token: "...", user: {...}}
```

#### ❌ Erro de Conexão:
```
❌ API Error: {
  message: "Network request failed"
}
```

**Solução**: Verifique URL, Laravel rodando, e firewall

#### ❌ Erro 404:
```
❌ API Error: {
  status: 404,
  message: "Not Found"
}
```

**Solução**: URL incorreta ou rota não existe no Laravel

## 🛠️ Configurar Firewall do Windows

Se você vê "Network request failed", pode ser o firewall:

### Permitir porta 8000:

1. Abra **Windows Defender Firewall**
2. Clique em **Advanced Settings**
3. Clique em **Inbound Rules** → **New Rule**
4. Selecione **Port** → **Next**
5. Digite `8000` → **Next**
6. Selecione **Allow the connection** → **Next**
7. Marque todas as opções → **Next**
8. Nome: "Laravel Development Server" → **Finish**

## 🔍 Debug Detalhado

### No Postman você testou com:
```
POST http://localhost:8000/api/register
Content-Type: application/json

{
  "name": "Teste",
  "email": "teste@email.com",
  "password": "12345678",
  "password_confirmation": "12345678"
}
```

### No React Native será:
```javascript
// Se estiver em dispositivo físico, mude localhost para seu IP
POST http://192.168.X.X:8000/api/register
```

## 🚀 Comandos Rápidos

### Terminal 1 (Laravel):
```powershell
cd C:\Users\nobre\Desktop\projetos\financeiro-api
php artisan serve --host=0.0.0.0
```

### Terminal 2 (React Native):
```powershell
cd C:\Users\nobre\Desktop\projetos\financeiro
npx expo start -c
```

### Terminal 3 (Descobrir IP):
```powershell
ipconfig | Select-String -Pattern "IPv4"
```

## 📱 Configuração Automática de URL

Para detectar automaticamente, adicione em `api.js`:

```javascript
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getBaseURL = () => {
  // Se for web
  if (Platform.OS === 'web') {
    return 'http://localhost:8000/api';
  }
  
  // Se for Android Emulator
  if (Platform.OS === 'android' && !Constants.isDevice) {
    return 'http://10.0.2.2:8000/api';
  }
  
  // Se for dispositivo real ou Expo Go
  // ⚠️ MUDE AQUI PARA SEU IP
  return 'http://192.168.1.10:8000/api';
};

const BASE_URL = getBaseURL();
```

## ⚡ Solução Rápida

**Se você testou no Postman com `localhost:8000` e funcionou:**

1. **Você está testando no celular?**
   - ✅ Sim → Mude para `http://SEU_IP:8000/api`
   - ❌ Não (web) → Use `http://localhost:8000/api`

2. **Descubra seu IP:**
   ```powershell
   ipconfig
   ```
   Procure por: `IPv4 Address. . . . . . . . . . . : 192.168.X.X`

3. **Atualize em `app/services/api.js`:**
   ```javascript
   const BASE_URL = 'http://192.168.X.X:8000/api';
   ```

4. **Reinicie Laravel aceitando conexões externas:**
   ```powershell
   php artisan serve --host=0.0.0.0
   ```

5. **Reinicie o app:**
   ```powershell
   npx expo start -c
   ```

6. **Teste novamente!**

---

**Agora deve funcionar! Os logs vão te mostrar exatamente onde está travando.** 🎯
