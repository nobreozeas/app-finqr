import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import useAuthStore from '../store/authStore';
import TransactionService from '../services/transactionService';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    balance: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
  });

  // Carregar transações ao montar o componente
  useEffect(() => {
    loadTransactions();
  }, [isAuthenticated]);

  const loadTransactions = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      const result = await TransactionService.getAll();
      
      if (result.success && result.data) {
        setTransactions(result.data); // Últimas 5 transações
        console.log(transactions)
        calculateStats(result.data);
      } else {
        console.error('❌ Erro ao carregar transações:', result.error);
      }
    } catch (error) {
      console.error('❌ Erro inesperado ao carregar transações:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
  };

  // Calcular estatísticas
  const calculateStats = (allTransactions) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    let totalBalance = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;
    let previousMonthBalance = 0;

    allTransactions.forEach(transaction => {
      const transactionDate = new Date(transaction.date);
      const transactionMonth = transactionDate.getMonth();
      const transactionYear = transactionDate.getFullYear();
      const amount = parseFloat(transaction.amount);

      // Calcular saldo total (todas as transações até hoje)
      if (transaction.type === 'income') {
        totalBalance += amount;
      } else {
        totalBalance -= amount;
      }

      // Calcular receitas e despesas do mês atual
      if (transactionMonth === currentMonth && transactionYear === currentYear) {
        if (transaction.type === 'income') {
          monthlyIncome += amount;
        } else {
          monthlyExpenses += amount;
        }
      }

      // Calcular saldo do mês anterior
      if (transactionMonth < currentMonth || transactionYear < currentYear) {
        if (transaction.type === 'income') {
          previousMonthBalance += amount;
        } else {
          previousMonthBalance -= amount;
        }
      }
    });

    // Saldo do mês atual = saldo anterior + (receitas - despesas do mês)
    const currentMonthBalance = monthlyIncome - monthlyExpenses;
    const balanceWithPrevious = previousMonthBalance + currentMonthBalance;

    setStats({
      balance: balanceWithPrevious, // Saldo acumulado considerando meses anteriores
      monthlyIncome,
      monthlyExpenses,
      previousMonthBalance,
      currentMonthBalance,
    });
  };

  // Formatar data atual (ex: "Outubro 2025")
  const getCurrentMonthYear = () => {
    const now = new Date();
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${months[now.getMonth()]} ${now.getFullYear()}`;
  };

  // Formatar data completa (ex: "Terça, 01 de Outubro de 2025")
  const getFullDate = () => {
    const now = new Date();
    const days = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    
    const dayName = days[now.getDay()];
    const day = String(now.getDate()).padStart(2, '0');
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    
    return `${dayName}, ${day} de ${month} de ${year}`;
  };

  // Formatar valor em reais
  const formatCurrency = (value) => {
    return value.toFixed(2).replace('.', ',').replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  };

  // Formatar data
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#00B984" />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="lock-closed-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Faça login para ver suas transações</Text>
          <TouchableOpacity 
            style={styles.loginButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.loginButtonText}>Fazer Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Data Atual */}
        <View style={styles.dateHeader}>
          <Text style={styles.dateText}>{getFullDate()}</Text>
          <Text style={styles.monthYearText}>{getCurrentMonthYear()}</Text>
        </View>

        {/* Saldo */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Saldo do Mês</Text>
          <Text style={styles.balanceAmount}>
            R$ {formatCurrency(stats.balance)}
          </Text>
          {stats.previousMonthBalance > 0 && (
            <Text style={styles.balanceSubtext}>
              Inclui R$ {formatCurrency(stats.previousMonthBalance)} de meses anteriores
            </Text>
          )}
          <Text style={styles.balanceUser}>
            {user?.name || 'Usuário'}
          </Text>
        </View>

        {/* Resumo Mensal */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryCard}>
            <Ionicons name="trending-up" size={24} color="#4CAF50" />
            <Text style={styles.summaryLabel}>Receitas do Mês</Text>
            <Text style={[styles.summaryAmount, { color: '#4CAF50' }]}>
              R$ {formatCurrency(stats.monthlyIncome)}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Ionicons name="trending-down" size={24} color="#F44336" />
            <Text style={styles.summaryLabel}>Gastos do Mês</Text>
            <Text style={[styles.summaryAmount, { color: '#F44336' }]}>
              R$ {formatCurrency(stats.monthlyExpenses)}
            </Text>
          </View>
        </View>
       

        {/* Transações Recentes */}
        <View style={styles.recentTransactions}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transações Recentes</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/reports')}>
              <Text style={styles.seeAllText}>Ver todas</Text>
            </TouchableOpacity>
          </View>
          
          {transactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>Nenhuma transação encontrada</Text>
              <TouchableOpacity 
                style={styles.addFirstButton}
                onPress={() => router.push('/(tabs)/add-transaction')}
              >
                <Text style={styles.addFirstButtonText}>Adicionar primeira transação</Text>
              </TouchableOpacity>
            </View>
          ) : (
            transactions.map((transaction) => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionIcon}>
                  <Ionicons
                    name={transaction.type === 'expense' ? 'remove-circle' : 'add-circle'}
                    size={24}
                    color={transaction.type === 'expense' ? '#F44336' : '#4CAF50'}
                  />
                </View>
                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionDescription}>
                    {transaction.description}
                  </Text>
                  <Text style={styles.transactionDate}>{formatDate(transaction.date)}</Text>
                </View>
                <Text
                  style={[
                    styles.transactionAmount,
                    { color: transaction.type === 'expense' ? '#F44336' : '#4CAF50' }
                  ]}
                >
                  {transaction.type === 'income' ? '+' : '-'}R$ {formatCurrency(parseFloat(transaction.amount))}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#00B984',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dateHeader: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dateText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  monthYearText: {
    fontSize: 20,
    color: '#333',
    fontWeight: 'bold',
    marginTop: 4,
  },
  balanceCard: {
    backgroundColor: '#00B984',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
  },
  balanceLabel: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  balanceAmount: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },
  balanceSubtext: {
    color: '#fff',
    fontSize: 12,
    marginTop: 8,
    opacity: 0.9,
  },
  balanceUser: {
    color: '#fff',
    fontSize: 14,
    marginTop: 12,
    opacity: 0.8,
    fontWeight: '500',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    flex: 0.48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  summaryAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    color: '#00B984',
    fontWeight: '600',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 0.48,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  actionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  recentTransactions: {
    marginBottom: 24,
  },
  emptyContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addFirstButton: {
    backgroundColor: '#00B984',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  addFirstButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  transactionItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  transactionIcon: {
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  transactionDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
