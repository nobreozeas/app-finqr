# Scanner de QR Code - Notas Fiscais

## Funcionalidade Implementada

O aplicativo financeiro agora possui a capacidade de escanear QR codes de notas fiscais (NFe e NFCe) diretamente pela câmera do dispositivo.

## Como Usar

1. **Abra a tela "Adicionar Transação"**
2. **Clique no botão "Escanear QR Code da Nota Fiscal"** (ícone de QR code)
3. **Permita o acesso à câmera** quando solicitado
4. **Posicione o QR code da nota fiscal** dentro do quadro verde na tela
5. O aplicativo irá:
   - Ler automaticamente o QR code
   - Tentar extrair o valor e descrição da nota
   - Preencher automaticamente os campos do formulário

## Bibliotecas Utilizadas

- **expo-camera**: Para acesso à câmera do dispositivo
- **expo-barcode-scanner**: Para leitura de códigos QR

## Formatos de QR Code Suportados

O scanner tenta processar diferentes formatos de QR codes de notas fiscais:

### 1. **URL da Nota Fiscal (NFe/NFCe)**
- Formato mais comum
- Contém a chave de acesso da nota
- Pode incluir o valor total (vNF)

### 2. **Dados JSON**
```json
{
  "valor": 123.45,
  "descricao": "Compra no mercado"
}
```

### 3. **Dados Separados por Pipe (|)**
- Dados estruturados separados por `|`
- O sistema tenta identificar valores numéricos

## Permissões Necessárias

### Android
- **CAMERA**: Permissão para acessar a câmera

### iOS
- **NSCameraUsageDescription**: Mensagem explicativa sobre o uso da câmera

## Como Testar

### No Desenvolvimento
```bash
npx expo start
```

### Dispositivo Físico (Recomendado)
A câmera funciona melhor em dispositivos físicos. Use o app Expo Go:
1. Instale o Expo Go no seu dispositivo
2. Escaneie o QR code do Expo
3. Teste a funcionalidade de scanner

### Emulador/Simulador
- **Android**: Funciona, mas pode ter limitações de câmera
- **iOS Simulator**: Não suporta câmera física

## Construir para Produção

Para criar um APK ou IPA com suporte à câmera:

```bash
# Android
npx expo build:android

# iOS
npx expo build:ios
```

## Notas Importantes

1. **Permissões**: O app solicita permissão de câmera no primeiro uso
2. **Iluminação**: Certifique-se de ter boa iluminação ao escanear
3. **Distância**: Mantenha o QR code a uma distância adequada da câmera
4. **Qualidade**: QR codes muito pequenos ou danificados podem não ser lidos
5. **Fallback**: Se o QR code não contiver informações estruturadas, o app exibe os dados brutos e permite preenchimento manual

## Melhorias Futuras

- [ ] Integração com APIs de consulta de notas fiscais
- [ ] OCR para extrair dados de cupons sem QR code
- [ ] Histórico de QR codes escaneados
- [ ] Validação da chave de acesso da nota fiscal
- [ ] Suporte para múltiplos formatos regionais
