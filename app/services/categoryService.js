import api from './api';

const CategoryService = {
    /**
     * Listar todas as categorias
     */
    async getAll(type = null) {
        try {
            const params = type ? `?type=${type}` : '';
            const response = await api.get(`/categories${params}`);



            return {
                success: true,
                data: response.data.data,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao buscar categorias',
            };
        }
    },

    /**
     * Obter categorias de despesas
     */
    async getExpenseCategories() {
        return await this.getAll('expense');
    },

    /**
     * Obter categorias de receitas
     */
    async getIncomeCategories() {
        return await this.getAll('income');
    },

    /**
     * Obter uma categoria específica
     */
    async getById(id) {
        try {
            const response = await api.get(`/categories/${id}`);

            return {
                success: true,
                data: response.data.data,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao buscar categoria',
            };
        }
    },

    /**
     * Criar nova categoria
     */
    async create(categoryData) {
        try {
            const response = await api.post('/categories', {
                name: categoryData.name,
                icon: categoryData.icon,
                color: categoryData.color,
                type: categoryData.type,
            });

            return {
                success: true,
                data: response.data.data,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao criar categoria',
                errors: error.response?.data?.errors || {},
            };
        }
    },

    /**
     * Atualizar categoria
     */
    async update(id, categoryData) {
        try {
            const updateData = {};
            
            if (categoryData.name) updateData.name = categoryData.name;
            if (categoryData.icon) updateData.icon = categoryData.icon;
            if (categoryData.color) updateData.color = categoryData.color;
            if (categoryData.type) updateData.type = categoryData.type;

            const response = await api.put(`/categories/${id}`, updateData);

            return {
                success: true,
                data: response.data.data,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao atualizar categoria',
                errors: error.response?.data?.errors || {},
            };
        }
    },
};

export default CategoryService;
