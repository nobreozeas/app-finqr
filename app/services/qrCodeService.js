import api from './api';

const QRCodeService = {
    /**
     * Processar NFC-e a partir do QR Code
     */
    async processNFCe(qrCodeUrl) {
        try {
            console.log('📤 Enviando QR Code para processar:', qrCodeUrl);
            
            const response = await api.post('/qrcode/nfce/process', {
                qr_code_url: qrCodeUrl
            });

            console.log('✅ NFC-e processada:', response.data);

            return {
                success: true,
                data: response.data.data,
                message: response.data.message,
            };
        } catch (error) {
            console.error('❌ Erro ao processar NFC-e:', error.response?.data || error.message);
            
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao processar QR Code',
                errors: error.response?.data?.errors || {},
            };
        }
    },

    /**
     * Extrair informações do QR Code processado
     */
    extractTransactionData(nfceData) {
        console.log('🔍 Extraindo dados da NFC-e:', nfceData);
        
        if (!nfceData) {
            console.error('❌ nfceData é null ou undefined');
            return null;
        }

        // A API retorna 'preview_transaction' não 'transaction'
        const transaction = nfceData.preview_transaction;
        const nfce_info = nfceData.nfce_info;

        if (!transaction) {
            console.error('❌ preview_transaction não encontrado');
            return null;
        }

        console.log('✅ Dados extraídos com sucesso');
        
        return {
            description: transaction.description,
            amount: parseFloat(transaction.amount),
            date: transaction.date ? transaction.date : null,
            category_id: transaction.category_id,
            nfce_info: {
                empresa: nfce_info?.empresa || '',
                numero_nota: nfce_info?.numero_nota || '',
                valor_total: nfce_info?.valor_total || 0,
                valor_pago: nfce_info?.valor_pago || 0,
                data_emissao: nfce_info?.data_emissao || '',
                qtd_itens: nfce_info?.qtd_itens || 0,
                forma_pagamento: nfce_info?.forma_pagamento || '',
            },
            qr_code_data: transaction.qr_code_data,
        };
    },
};

export default QRCodeService;
