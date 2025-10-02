import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthService = {
    /**
     * Registrar novo usuário
     */
    async register(userData) {
        try {
           
            
            const response = await api.post('/register', userData);

            console.log('retorno', response.data);

            // Salvar token e dados do usuário
            if (response.data.token) {
                await AsyncStorage.setItem('auth_token', response.data.token);
                await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user));
            }

            return {
                success: true,
                token: response.data.token,
                user: response.data.user,
            };
        } catch (error) {
            console.error('❌ Erro no registro:', error.response?.data || error.message);

            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao registrar usuário',
                errors: error.response?.data?.errors || {},
            };
        }
    },

    /**
     * Fazer login
     */
    async login(email, password) {
        try {
            console.log('📤 Tentando login:', { email });
            
            const response = await api.post('/login', {
                email,
                password,
            });

            console.log('✅ Resposta de login:', response.data);

            // Salvar token e dados do usuário
            if (response.data.token) {
                await AsyncStorage.setItem('auth_token', response.data.token);
                await AsyncStorage.setItem('user_data', JSON.stringify(response.data.user));
            }

            return {
                success: true,
                token: response.data.token,
                user: response.data.user,
            };
        } catch (error) {
            console.error('❌ Erro no login:', error.response?.data || error.message);
            
            return {
                success: false,
                error: error.response?.data?.message || 'Credenciais inválidas',
                errors: error.response?.data?.errors || {},
            };
        }
    },

    /**
     * Fazer logout
     */
    async logout() {
        try {
            await api.post('/logout');
            
            // Remover token e dados do usuário
            await AsyncStorage.removeItem('auth_token');
            await AsyncStorage.removeItem('user_data');

            return {
                success: true,
            };
        } catch (error) {
            // Mesmo com erro, remover dados locais
            await AsyncStorage.removeItem('auth_token');
            await AsyncStorage.removeItem('user_data');

            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao fazer logout',
            };
        }
    },

    /**
     * Obter usuário autenticado
     */
    async getUser() {
        try {
            const response = await api.get('/user');

            // Atualizar dados do usuário no AsyncStorage
            await AsyncStorage.setItem('user_data', JSON.stringify(response.data));

            return {
                success: true,
                data: response.data,
            };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || 'Erro ao buscar usuário',
            };
        }
    },

    /**
     * Verificar se está autenticado
     */
    async isAuthenticated() {
        try {
            const token = await AsyncStorage.getItem('auth_token');
            return !!token;
        } catch (error) {
            return false;
        }
    },

    /**
     * Obter dados do usuário do AsyncStorage
     */
    async getUserData() {
        try {
            const userData = await AsyncStorage.getItem('user_data');
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            return null;
        }
    },
};

export default AuthService;
