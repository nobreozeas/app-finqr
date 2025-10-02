import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure o IP do seu computador aqui
// Use 'localhost' se estiver testando no web
// Use o IP da sua máquina (ex: 192.168.1.100) se estiver testando no celular
// IMPORTANTE: Use o MESMO IP que aparece no Metro Bundler (Expo)
const BASE_URL = 'http://192.168.3.38:8000/api';

// Criar instância do axios
const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest', // Para evitar problemas com CORS
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache',
        'Expires': '0',
        'Access-Control-Allow-Origin': '*', // Geralmente não é necessário no cliente
    },
    timeout: 10000, // 10 segundos
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
    async (config) => {
        try {
            // Rotas públicas que não precisam de autenticação
            const publicRoutes = ['/register', '/login', '/forgot-password'];
            const isPublicRoute = publicRoutes.some(route => config.url?.includes(route));
            
            // Só adiciona token se não for rota pública
            if (!isPublicRoute) {
                const token = await AsyncStorage.getItem('auth_token');
                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            }
            
        } catch (error) {
            console.error('Erro ao preparar requisição:', error);
        }
        return config;
    },
    (error) => {
        console.error('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        console.log(error)
        
        if (error.response?.status === 401) {
            // Token inválido ou expirado
            await AsyncStorage.removeItem('auth_token');
            await AsyncStorage.removeItem('user_data');
            // Você pode redirecionar para login aqui
        }
        return Promise.reject(error);
    }
);

export default api;
