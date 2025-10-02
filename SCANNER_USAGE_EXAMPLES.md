# Exemplo de Uso - Scanner de QR Code

## Interface do Usuário

### Tela Principal - Add Transaction
```
┌─────────────────────────────────────┐
│  [Despesa]     [Receita]            │
├─────────────────────────────────────┤
│                                     │
│          Valor                      │
│  ┌───────────────────────────────┐  │
│  │ 📷 Escanear QR Code da       │  │
│  │    Nota Fiscal                │  │
│  └───────────────────────────────┘  │
│                                     │
│         R$ 0,00                     │
│                                     │
└─────────────────────────────────────┘
```

### Modal do Scanner
```
┌─────────────────────────────────────┐
│  [X]  Escanear QR Code          [ ] │
├─────────────────────────────────────┤
│                                     │
│          [CÂMERA ATIVA]             │
│                                     │
│         ┌─────────────┐             │
│         │╔═══════════╗│             │
│         │║           ║│             │
│         │║  QR CODE  ║│             │
│         │║   AQUI    ║│             │
│         │║           ║│             │
│         │╚═══════════╝│             │
│         └─────────────┘             │
│                                     │
│  "Posicione o QR code da nota      │
│   fiscal dentro do quadro"          │
│                                     │
└─────────────────────────────────────┘
```

## Fluxo de Uso

1. **Usuário clica no botão "Escanear QR Code"**
   - App verifica permissões da câmera
   - Se não tiver permissão, solicita ao usuário

2. **Modal do scanner abre**
   - Câmera traseira é ativada
   - Quadro verde aparece no centro
   - Instruções são exibidas

3. **Usuário posiciona o QR code**
   - Sistema detecta automaticamente
   - Processa os dados
   - Fecha o modal

4. **Dados são preenchidos**
   - Valor (se disponível)
   - Descrição (se disponível)
   - Usuário completa outros campos

5. **Salvar transação**
   - Validação dos dados
   - Salva no sistema

## Exemplos de QR Codes Suportados

### Nota Fiscal Eletrônica (NFe)
```
https://nfe.fazenda.gov.br/portal/consultaRecaptcha.aspx?nfe=35210987654321000123550010000123451234567890&vNF=150.50
```

### Nota Fiscal de Consumidor Eletrônica (NFCe)
```
https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaQRCode?p=35210987654321000123650010000123451234567890|2|1|1|150.50
```

### JSON Customizado
```json
{
  "valor": 150.50,
  "descricao": "Compra no supermercado",
  "estabelecimento": "Supermercado ABC"
}
```

## Casos de Uso

### ✅ Sucesso - QR Code com Valor
```
QR Code: https://nfe.fazenda.gov.br/...?vNF=150.50

Resultado:
- Valor: R$ 150,50 ✓
- Descrição: "Nota Fiscal Eletrônica" ✓
- Categoria: (usuário seleciona)
- Data: (usuário seleciona)
```

### ⚠️ Parcial - QR Code sem Valor
```
QR Code: https://nfe.fazenda.gov.br/...

Resultado:
- Valor: (usuário preenche)
- Descrição: "Nota Fiscal Eletrônica" ✓
- Categoria: (usuário seleciona)
- Data: (usuário seleciona)
```

### ℹ️ Informativo - QR Code Desconhecido
```
QR Code: https://exemplo.com/cupom123

Resultado:
Alert: "QR Code Lido - Dados foram capturados. 
        Preencha os campos manualmente."
```

## Dicas para Melhor Experiência

1. **Iluminação**: Use em ambiente bem iluminado
2. **Distância**: Mantenha ~15-30cm do QR code
3. **Estabilidade**: Segure o celular firmemente
4. **Qualidade**: QR codes nítidos funcionam melhor
5. **Tamanho**: QR codes muito pequenos podem falhar
