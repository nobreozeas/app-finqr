import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AuthService from '../services/authService';

const useAuthStore = create((set, get) => ({
    // Estado
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,

    // Inicializar (verificar token salvo)
    initialize: async () => {
        try {
            set({ isLoading: true, error: null });
            
            const token = await AsyncStorage.getItem('auth_token');
            const userData = await AsyncStorage.getItem('user_data');

            if (token && userData) {
                const user = JSON.parse(userData);
                set({
                    token,
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                });

                // Validar token com o servidor
                const result = await AuthService.getUser();
                if (result.success) {
                    set({ user: result.data });
                } else {
                    // Token inválido, fazer logout
                    await get().logout();
                }
            } else {
                set({ isLoading: false });
            }
        } catch (error) {
            console.error('Erro ao inicializar auth:', error);
            set({ 
                isLoading: false,
                error: 'Erro ao inicializar autenticação'
            });
        }
    },

    // Login
    login: async (email, password) => {
        try {
            set({ isLoading: true, error: null });

            const result = await AuthService.login(email, password);

            if (result.success) {
                set({
                    user: result.user,
                    token: result.token,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                });
                return { success: true };
            } else {
                set({ 
                    isLoading: false,
                    error: result.error
                });
                return { 
                    success: false, 
                    error: result.error,
                    errors: result.errors 
                };
            }
        } catch (error) {
            console.error('Erro no login:', error);
            set({ 
                isLoading: false,
                error: 'Erro ao fazer login'
            });
            return { 
                success: false, 
                error: 'Erro ao fazer login' 
            };
        }
    },

    // Register
    register: async (name, email, password, passwordConfirmation) => {
        try {
            set({ isLoading: true, error: null });


            const result = await AuthService.register({
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
            });


            if (result.success) {
                set({
                    user: result.user,
                    token: result.token,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                });
                return { success: true };
            } else {
              
                set({ 
                    isLoading: false,
                    error: result.error
                });
                return { 
                    success: false, 
                    error: result.error,
                    errors: result.errors 
                };
            }
        } catch (error) {
            console.error('❌ Store: Erro no registro:', error);
            set({ 
                isLoading: false,
                error: 'Erro ao registrar usuário'
            });
            return { 
                success: false, 
                error: 'Erro ao registrar usuário' 
            };
        }
    },

    // Logout
    logout: async () => {
        try {
            set({ isLoading: true });

            // Tentar fazer logout no servidor
            await AuthService.logout();

            // Limpar estado local independente do resultado
            set({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            });

            return { success: true };
        } catch (error) {
            console.error('Erro no logout:', error);
            
            // Mesmo com erro, limpar estado local
            set({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            });

            return { success: true };
        }
    },

    // Atualizar dados do usuário
    updateUser: (userData) => {
        set({ user: userData });
    },

    // Limpar erro
    clearError: () => {
        set({ error: null });
    },
}));

export default useAuthStore;
