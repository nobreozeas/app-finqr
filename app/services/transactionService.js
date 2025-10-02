import api from './api';

const TransactionService = {
    /**
     * Listar transações com filtros
     */
    async getAll(filters = {}) {
        try {
            const params = new URLSearchParams();
            
            if (filters.type) params.append('type', filters.type);
            if (filters.category_id) params.append('category_id', filters.category_id);
            if (filters.date_from) params.append('date_from', filters.date_from);
            if (filters.date_to) params.append('date_to', filters.date_to);
            if (filters.per_page) params.append('per_page', filters.per_page);

            const response = await api.get(`/transactions?${params.toString()}`);

            return {
                success: true,
                data: response.data.data,
                meta: response.data.meta,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao buscar transações',
            };
        }
    },

    /**
     * Obter uma transação específica
     */
    async getById(id) {
        try {
            const response = await api.get(`/transactions/${id}`);

            return {
                success: true,
                data: response.data.data,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao buscar transação',
            };
        }
    },

    /**
     * Criar nova transação
     */
    async create(transactionData) {
        try {
            const response = await api.post('/transactions', {
                type: transactionData.type,
                description: transactionData.description,
                amount: parseFloat(transactionData.amount),
                date: transactionData.date,
                category_id: transactionData.category_id,
                qr_code_data: transactionData.qr_code_data || null,
            });

            return {
                success: true,
                data: response.data.data,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao criar transação',
                errors: error.response?.data?.errors || {},
            };
        }
    },

    /**
     * Atualizar transação
     */
    async update(id, transactionData) {
        try {
            const updateData = {};
            
            if (transactionData.type) updateData.type = transactionData.type;
            if (transactionData.description) updateData.description = transactionData.description;
            if (transactionData.amount) updateData.amount = parseFloat(transactionData.amount);
            if (transactionData.date) updateData.date = transactionData.date;
            if (transactionData.category_id) updateData.category_id = transactionData.category_id;
            if (transactionData.qr_code_data !== undefined) updateData.qr_code_data = transactionData.qr_code_data;

            const response = await api.put(`/transactions/${id}`, updateData);

            return {
                success: true,
                data: response.data.data,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao atualizar transação',
                errors: error.response?.data?.errors || {},
            };
        }
    },

    /**
     * Deletar transação
     */
    async delete(id) {
        try {
            const response = await api.delete(`/transactions/${id}`);

            return {
                success: true,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao deletar transação',
            };
        }
    },

    /**
     * Obter estatísticas
     */
    async getStatistics(dateFrom = null, dateTo = null) {
        try {
            const params = new URLSearchParams();
            
            if (dateFrom) params.append('date_from', dateFrom);
            if (dateTo) params.append('date_to', dateTo);

            const response = await api.get(`/transactions/statistics?${params.toString()}`);

            return {
                success: true,
                data: response.data,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao buscar estatísticas',
            };
        }
    },
};

export default TransactionService;
