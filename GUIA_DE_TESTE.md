# 🚀 Guia de Teste - Integração Completa com API

## ✅ Implementações Realizadas

### 1. **Zustand para Gerenciamento de Estado**
- ✅ Store global de autenticação (`app/store/authStore.js`)
- ✅ Persistência automática de token e dados do usuário
- ✅ Validação de token ao inicializar o app
- ✅ Métodos: `login`, `register`, `logout`, `initialize`

### 2. **Telas de Autenticação Atualizadas**
- ✅ **Login** (`app/(auth)/login.js`)
  - Integrado com authStore
  - Loading state durante autenticação
  - Tratamento de erros de validação
  - Redirecionamento automático se já autenticado

- ✅ **Registro** (`app/(auth)/register.js`)
  - Integrado com authStore
  - Validação de senha (mínimo 8 caracteres)
  - Loading state durante cadastro
  - Tratamento de erros de validação

### 3. **Integração com API**
- ✅ **add-transaction.js**
  - Usa Zustand store para verificar autenticação
  - Salva transações na API quando autenticado
  - Fallback para salvamento local quando não autenticado
  - Inclui dados do QR code no metadata da transação

- ✅ **profile.js**
  - Exibe dados do usuário autenticado
  - Botão de logout funcional
  - Redirecionamento se não autenticado

### 4. **Navegação Inteligente**
- ✅ **index.js**: Redireciona baseado em autenticação
- ✅ **_layout.js**: Inicializa authStore ao carregar app

## 🔧 Como Testar

### Passo 1: Iniciar o Backend Laravel

```powershell
# No terminal PowerShell
cd C:\Users\nobre\Desktop\projetos\financeiro-api

# Verificar se o .env está configurado
# Editar DATABASE_URL com suas credenciais MySQL

# Rodar migrações
php artisan migrate

# Iniciar servidor
php artisan serve
```

O servidor estará disponível em: `http://localhost:8000`

### Passo 2: Verificar API Base URL

No arquivo `app/services/api.js`, confirme que a BASE_URL está correta:
```javascript
const BASE_URL = 'http://localhost:8000/api';
```

> ⚠️ **Importante**: Se estiver testando em dispositivo físico, use o IP da sua máquina:
> ```javascript
> const BASE_URL = 'http://192.168.X.X:8000/api';
> ```

### Passo 3: Testar Fluxo de Registro

1. Abra o app no emulador/dispositivo
2. Na tela de login, clique em "Não tem conta? Cadastre-se"
3. Preencha os dados:
   - Nome: Seu Nome
   - Email: teste@email.com
   - Senha: senha123456 (mínimo 8 caracteres)
   - Confirmar Senha: senha123456
4. Clique em "Criar Conta"
5. Você deve ver:
   - Loading no botão
   - Mensagem de sucesso
   - Redirecionamento para home

### Passo 4: Verificar no Banco de Dados

```sql
-- Conectar no MySQL
SELECT * FROM users ORDER BY created_at DESC LIMIT 1;
-- Deve mostrar o usuário recém-criado
```

### Passo 5: Testar Criação de Transação

1. No app, vá para "Adicionar Transação"
2. Preencha:
   - Descrição: Almoço
   - Valor: 35,00
   - Categoria: Alimentação
   - Data: Hoje
3. Clique em "Adicionar Gasto"
4. Verifique no banco:

```sql
SELECT * FROM transactions ORDER BY created_at DESC LIMIT 1;
-- Deve mostrar a transação criada
```

### Passo 6: Testar QR Code com Transação

1. Clique no botão de QR code scanner
2. Escaneie um QR code
3. Preencha os campos da transação
4. Salve
5. Verifique no banco que o campo `metadata` contém os dados do QR code

### Passo 7: Testar Logout

1. Vá para o perfil
2. Clique em "Sair"
3. Confirme
4. Você deve ser redirecionado para login
5. Tente adicionar uma transação sem estar logado - deve salvar apenas localmente

### Passo 8: Testar Persistência

1. Faça login
2. Feche o app completamente
3. Reabra o app
4. Você deve continuar logado (redirecionado para home)

## 🐛 Troubleshooting

### Erro: "Network request failed"
**Solução**: 
- Verifique se o Laravel está rodando em `http://localhost:8000`
- No emulador Android, use `http://10.0.2.2:8000/api` ao invés de localhost
- No dispositivo físico, use o IP da sua máquina

### Erro: "Token mismatch" ou "Unauthenticated"
**Solução**:
- Limpe o cache do app
- Faça logout e login novamente
- Verifique se o Sanctum está configurado corretamente no Laravel

### Transações salvando localmente mesmo estando logado
**Solução**:
- Abra o DevTools do React Native
- Verifique se `isAuthenticated` está `true`
- Verifique se o token está sendo enviado nas requisições
- Verifique logs do servidor Laravel

### Categorias não aparecem da API
**Solução**:
- Rode o seeder de categorias no Laravel:
```powershell
php artisan db:seed --class=CategorySeeder
```
- Ou crie categorias manualmente no banco

## 📊 Endpoints da API Testados

✅ POST `/api/register` - Criar conta
✅ POST `/api/login` - Fazer login
✅ POST `/api/logout` - Fazer logout
✅ GET `/api/user` - Obter dados do usuário
✅ GET `/api/categories` - Listar categorias
✅ POST `/api/transactions` - Criar transação
✅ GET `/api/transactions` - Listar transações

## 🎯 Funcionalidades Implementadas

- ✅ Autenticação completa com JWT/Sanctum
- ✅ Persistência de sessão com AsyncStorage
- ✅ Gerenciamento de estado global com Zustand
- ✅ Criação de transações via API
- ✅ Fallback para modo offline
- ✅ Scanner de QR code integrado
- ✅ Metadata de transações (dados do QR code)
- ✅ Loading states em todas operações
- ✅ Tratamento de erros de validação
- ✅ Navegação inteligente baseada em autenticação

## 📝 Próximas Melhorias Sugeridas

1. Adicionar listagem de transações na home (consumir API)
2. Implementar edição e exclusão de transações
3. Adicionar gráficos de estatísticas (usar endpoint de statistics)
4. Implementar refresh token automático
5. Adicionar modo offline completo (SQLite local)
6. Implementar sincronização automática ao voltar online
7. Adicionar testes unitários e de integração

## 🔐 Segurança

- ✅ Token armazenado com segurança no AsyncStorage
- ✅ Interceptors do axios para autenticação automática
- ✅ Validação de token ao inicializar
- ✅ Logout automático em caso de token inválido
- ⚠️ Considere usar expo-secure-store para produção

---

**Teste agora!** 🚀
