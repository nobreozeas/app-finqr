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
  Alert,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import useAuthStore from '../store/authStore';
import TransactionService from '../services/transactionService';
import CategoryService from '../services/categoryService';

export default function Reports() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  
  // Estados principais
  const [selectedPeriod, setSelectedPeriod] = useState('day');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [allTransactions, setAllTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Estados para filtro personalizado
  const [showCustomPeriod, setShowCustomPeriod] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  
  // Estados para edição
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [editForm, setEditForm] = useState({
    description: '',
    amount: '',
    category_id: '',
    date: '',
  });
  
  const [reportData, setReportData] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    expensesByCategory: [],
  });

  const periods = [
    { key: 'day', label: 'Dia' },
    { key: 'week', label: 'Semana' },
    { key: 'month', label: 'Mês' },
    { key: 'year', label: 'Ano' },
    { key: 'custom', label: 'Período' },
  ];

  useEffect(() => {
    loadData();
  }, [isAuthenticated]);

  useEffect(() => {
    if (allTransactions.length > 0) {
      filterTransactionsByPeriod();
    }
  }, [selectedPeriod, allTransactions]);

  const loadData = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    try {
      console.log('📊 Carregando dados para relatórios...');
      
      const [transactionsResult, expenseCategoriesResult, incomeCategoriesResult] = await Promise.all([
        TransactionService.getAll(),
        CategoryService.getAll('expense'),
        CategoryService.getAll('income'),
      ]);
      
      if (transactionsResult.success && transactionsResult.data) {
        setAllTransactions(transactionsResult.data);
        console.log('✅ Transações carregadas:', transactionsResult.data.length);
      }
      
      if (expenseCategoriesResult.success && incomeCategoriesResult.success) {
        const allCategories = [
          ...(expenseCategoriesResult.data || []),
          ...(incomeCategoriesResult.data || [])
        ];
        setCategories(allCategories);
        console.log('✅ Categorias carregadas:', allCategories.length);
      }
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const filterTransactionsByPeriod = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    let filtered = [];

    switch (selectedPeriod) {
      case 'day':
        // Transações de hoje
        filtered = allTransactions.filter(t => {
          const transactionDate = new Date(t.date);
          transactionDate.setHours(0, 0, 0, 0);
          return transactionDate.getTime() === now.getTime();
        });
        break;
        
      case 'week':
        // Últimos 7 dias
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = allTransactions.filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate >= weekAgo && transactionDate <= now;
        });
        break;
        
      case 'month':
        // Mês atual
        filtered = allTransactions.filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate.getMonth() === now.getMonth() &&
                 transactionDate.getFullYear() === now.getFullYear();
        });
        break;
        
      case 'year':
        // Ano atual
        filtered = allTransactions.filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate.getFullYear() === now.getFullYear();
        });
        break;
        
      case 'custom':
        // Período personalizado
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        
        filtered = allTransactions.filter(t => {
          const transactionDate = new Date(t.date);
          return transactionDate >= start && transactionDate <= end;
        });
        break;
        
      default:
        filtered = allTransactions;
    }

    // Ordenar por data (mais recente primeiro)
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    setFilteredTransactions(filtered);
    processReportData(filtered);
  };

  const processReportData = (transactions) => {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === 'income') {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
      }
    });

    const balance = totalIncome - totalExpenses;

    // Agrupar despesas por categoria
    const expensesByCategory = calculateExpensesByCategory(
      transactions.filter(t => t.type === 'expense'),
      totalExpenses
    );

    setReportData({
      totalIncome,
      totalExpenses,
      balance,
      expensesByCategory,
    });
  };

  const calculateExpensesByCategory = (expenses, totalExpenses) => {
    const categoryMap = {};

    expenses.forEach(expense => {
      const categoryId = expense.category_id;
      const amount = parseFloat(expense.amount);
      
      if (!categoryMap[categoryId]) {
        categoryMap[categoryId] = {
          id: categoryId,
          amount: 0,
          count: 0,
        };
      }
      
      categoryMap[categoryId].amount += amount;
      categoryMap[categoryId].count += 1;
    });

    const categoryArray = Object.entries(categoryMap).map(([categoryId, data]) => {
      const category = categories.find(c => c.id === parseInt(categoryId));
      const percentage = totalExpenses > 0 ? (data.amount / totalExpenses * 100) : 0;
      
      return {
        id: categoryId,
        name: category?.name || 'Outros',
        icon: category?.icon || 'pricetag-outline',
        color: category?.color || '#666',
        amount: data.amount,
        percentage: Math.round(percentage),
        count: data.count,
      };
    });

    return categoryArray.sort((a, b) => b.amount - a.amount);
  };

  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
    if (period === 'custom') {
      setShowCustomPeriod(true);
    }
  };

  const applyCustomPeriod = () => {
    setShowCustomPeriod(false);
    filterTransactionsByPeriod();
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setEditForm({
      description: transaction.description,
      amount: transaction.amount.toString(),
      category_id: transaction.category_id,
      date: transaction.date,
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!editForm.description.trim() || !editForm.amount) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    try {
      setLoading(true);
      
      const updateData = {
        description: editForm.description.trim(),
        amount: parseFloat(editForm.amount),
        category_id: editForm.category_id,
        date: editForm.date,
        type: editingTransaction.type,
      };

      const result = await TransactionService.update(editingTransaction.id, updateData);

      if (result.success) {
        Alert.alert('Sucesso', 'Transação atualizada!');
        setShowEditModal(false);
        loadData();
      } else {
        Alert.alert('Erro', result.error || 'Não foi possível atualizar');
      }
    } catch (error) {
      console.error('Erro ao atualizar:', error);
      Alert.alert('Erro', 'Erro inesperado ao atualizar');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (transaction) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Deseja realmente excluir "${transaction.description}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              const result = await TransactionService.delete(transaction.id);
              
              if (result.success) {
                Alert.alert('Sucesso', 'Transação excluída!');
                loadData();
              } else {
                Alert.alert('Erro', result.error || 'Não foi possível excluir');
              }
            } catch (error) {
              console.error('Erro ao excluir:', error);
              Alert.alert('Erro', 'Erro inesperado ao excluir');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const formatCurrency = (value) => {
    return value.toFixed(2).replace('.', ',').replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  const getCategoryById = (categoryId) => {
    return categories.find(c => c.id === categoryId) || {
      name: 'Outros',
      icon: 'pricetag-outline',
      color: '#666'
    };
  };

  const getPeriodLabel = () => {
    switch (selectedPeriod) {
      case 'day': return 'Hoje';
      case 'week': return 'Últimos 7 dias';
      case 'month': return 'Este mês';
      case 'year': return 'Este ano';
      case 'custom': return `${formatDate(startDate)} até ${formatDate(endDate)}`;
      default: return '';
    }
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Carregando relatórios...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Ionicons name="lock-closed-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Faça login para ver seus relatórios</Text>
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
        {/* Seletor de Período */}
        <View style={styles.periodSelector}>
          {periods.map((period) => (
            <TouchableOpacity
              key={period.key}
              style={[
                styles.periodButton,
                selectedPeriod === period.key && styles.periodButtonActive
              ]}
              onPress={() => handlePeriodChange(period.key)}
            >
              <Text style={[
                styles.periodButtonText,
                selectedPeriod === period.key && styles.periodButtonTextActive
              ]}>
                {period.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Label do período selecionado */}
        <Text style={styles.periodLabel}>{getPeriodLabel()}</Text>

        {/* Resumo Financeiro */}
        <View style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Resumo Financeiro</Text>
          
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Ionicons name="trending-up" size={24} color="#4CAF50" />
              <Text style={styles.summaryLabel}>Receitas</Text>
              <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>
                R$ {formatCurrency(reportData.totalIncome)}
              </Text>
            </View>

            <View style={styles.summaryItem}>
              <Ionicons name="trending-down" size={24} color="#F44336" />
              <Text style={styles.summaryLabel}>Gastos</Text>
              <Text style={[styles.summaryValue, { color: '#F44336' }]}>
                R$ {formatCurrency(reportData.totalExpenses)}
              </Text>
            </View>
          </View>

          <View style={styles.balanceContainer}>
            <Text style={styles.balanceLabel}>Saldo do Período</Text>
            <Text style={[
              styles.balanceValue,
              { color: reportData.balance >= 0 ? '#4CAF50' : '#F44336' }
            ]}>
              {reportData.balance >= 0 ? '+' : ''}R$ {formatCurrency(reportData.balance)}
            </Text>
          </View>
        </View>

        {/* Gastos por Categoria */}
        {reportData.expensesByCategory.length > 0 && (
          <View style={styles.categorySection}>
            <Text style={styles.sectionTitle}>Gastos por Categoria</Text>
            
            {reportData.expensesByCategory.map((category, index) => (
              <View key={category.id || index} style={styles.categoryItem}>
                <View style={styles.categoryHeader}>
                  <View style={styles.categoryTitleRow}>
                    <View style={[styles.categoryIconContainer, { backgroundColor: category.color }]}>
                      <Ionicons name={category.icon} size={16} color="#fff" />
                    </View>
                    <View>
                      <Text style={styles.categoryName}>{category.name}</Text>
                      <Text style={styles.categoryCount}>{category.count} transaç{category.count === 1 ? 'ão' : 'ões'}</Text>
                    </View>
                  </View>
                  <Text style={styles.categoryAmount}>
                    R$ {formatCurrency(category.amount)}
                  </Text>
                </View>
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarBackground}>
                    <View 
                      style={[
                        styles.progressBarFill, 
                        { 
                          width: `${category.percentage}%`,
                          backgroundColor: category.color 
                        }
                      ]} 
                    />
                  </View>
                  <Text style={styles.categoryPercentage}>{category.percentage}%</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Listagem de Transações */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>
            Transações ({filteredTransactions.length})
          </Text>
          
          {filteredTransactions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>Nenhuma transação neste período</Text>
            </View>
          ) : (
            filteredTransactions.map((transaction) => {
              const category = getCategoryById(transaction.category_id);
              
              return (
                <View key={transaction.id} style={styles.transactionCard}>
                  <View style={[styles.transactionIconContainer, { backgroundColor: category.color }]}>
                    <Ionicons name={category.icon} size={20} color="#fff" />
                  </View>
                  
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionTitle}>{transaction.description}</Text>
                    <Text style={styles.transactionCategory}>{category.name}</Text>
                    <Text style={styles.transactionDate}>{formatDate(transaction.date)}</Text>
                  </View>
                  
                  <View style={styles.transactionRight}>
                    <Text style={[
                      styles.transactionAmount,
                      { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }
                    ]}>
                      {transaction.type === 'income' ? '+' : '-'}R$ {formatCurrency(parseFloat(transaction.amount))}
                    </Text>
                    
                    <View style={styles.actionButtons}>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleEdit(transaction)}
                      >
                        <Ionicons name="create-outline" size={20} color="#007AFF" />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.actionButton}
                        onPress={() => handleDelete(transaction)}
                      >
                        <Ionicons name="trash-outline" size={20} color="#F44336" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      {/* Modal de Período Personalizado */}
      <Modal
        visible={showCustomPeriod}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCustomPeriod(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Selecionar Período</Text>
            
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartPicker(true)}
            >
              <Text style={styles.dateButtonLabel}>Data Inicial</Text>
              <Text style={styles.dateButtonValue}>{formatDate(startDate)}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndPicker(true)}
            >
              <Text style={styles.dateButtonLabel}>Data Final</Text>
              <Text style={styles.dateButtonValue}>{formatDate(endDate)}</Text>
            </TouchableOpacity>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowCustomPeriod(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={applyCustomPeriod}
              >
                <Text style={styles.confirmButtonText}>Aplicar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Date Pickers */}
      {showStartPicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowStartPicker(false);
            if (selectedDate) {
              setStartDate(selectedDate);
            }
          }}
        />
      )}

      {showEndPicker && (
        <DateTimePicker
          value={endDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowEndPicker(false);
            if (selectedDate) {
              setEndDate(selectedDate);
            }
          }}
        />
      )}

      {/* Modal de Edição */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Editar Transação</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Descrição"
              value={editForm.description}
              onChangeText={(text) => setEditForm({...editForm, description: text})}
            />

            <TextInput
              style={styles.input}
              placeholder="Valor"
              keyboardType="numeric"
              value={editForm.amount}
              onChangeText={(text) => setEditForm({...editForm, amount: text})}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleSaveEdit}
              >
                <Text style={styles.confirmButtonText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: '#007AFF',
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
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  periodButton: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  periodButtonActive: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  periodButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  periodLabel: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 4,
  },
  balanceContainer: {
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 16,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  categorySection: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryItem: {
    marginBottom: 20,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  categoryName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  categoryCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 4,
    marginRight: 12,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryPercentage: {
    fontSize: 14,
    color: '#666',
    minWidth: 40,
    textAlign: 'right',
    fontWeight: '600',
  },
  transactionsSection: {
    marginBottom: 24,
  },
  transactionCard: {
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
  transactionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  transactionCategory: {
    fontSize: 13,
    color: '#999',
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  dateButton: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  dateButtonLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateButtonValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
