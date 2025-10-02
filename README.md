# Controle Financeiro

Um aplicativo de controle financeiro pessoal desenvolvido com React Native e Expo Router.

## Funcionalidades

### 🔐 Autenticação
- **Login**: Tela de login com validação
- **Cadastro**: Registro de novos usuários
- **Recuperação de Senha**: Funcionalidade de reset de senha

### 📱 Telas Principais (5 Tabs)

#### 🏠 Home
- Visualização do saldo atual
- Resumo mensal de receitas e gastos
- Ações rápidas para adicionar transações
- Lista de transações recentes

#### ➕ Adicionar Transação
- Cadastro de receitas e gastos
- Seleção de categorias personalizadas
- Interface intuitiva com seletor de tipo

#### 📊 Relatórios
- Resumo financeiro por período (semana/mês/ano)
- Gastos por categoria com gráficos
- Evolução mensal das finanças
- Comparação de receitas vs gastos

#### 🎯 Metas
- Criação e gerenciamento de metas financeiras
- Acompanhamento do progresso
- Adição de valores às metas
- Visualização de prazos e status

#### 👤 Perfil
- Informações do usuário
- Estatísticas pessoais
- Configurações do app
- Opções de conta

## Tecnologias Utilizadas

- **React Native**: Framework para desenvolvimento mobile
- **Expo**: Plataforma de desenvolvimento
- **Expo Router**: Sistema de navegação
- **@expo/vector-icons**: Biblioteca de ícones
- **React Native Safe Area Context**: Gerenciamento de áreas seguras
- **React Native Screens**: Otimização de telas

## Como Executar

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm start
   ```

3. **Execute no dispositivo/emulador:**
   - Para Android: `npm run android`
   - Para iOS: `npm run ios`
   - Para Web: `npm run web`

## Estrutura do Projeto

```
app/
├── (auth)/                 # Telas de autenticação
│   ├── login.js           # Tela de login
│   ├── register.js        # Tela de cadastro
│   └── forgot-password.js # Recuperação de senha
├── (tabs)/                # Telas principais com navegação em tabs
│   ├── home.js           # Tela inicial
│   ├── add-transaction.js # Adicionar transações
│   ├── reports.js        # Relatórios financeiros
│   ├── goals.js          # Metas financeiras
│   └── profile.js        # Perfil do usuário
├── _layout.js            # Layout raiz
└── index.js              # Ponto de entrada
```

## Funcionalidades em Desenvolvimento

- [ ] Integração com banco de dados
- [ ] Autenticação biométrica
- [ ] Notificações push
- [ ] Exportação de dados
- [ ] Backup na nuvem
- [ ] Modo escuro
- [ ] Gráficos avançados

## Contribuição

Este é um projeto de demonstração. Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature
3. Faça commit das mudanças
4. Abra um Pull Request

## Licença

Este projeto é apenas para fins educacionais e de demonstração.
