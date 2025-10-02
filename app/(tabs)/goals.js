import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Goals() {
  const [goals, setGoals] = useState([
    {
      id: 1,
      title: 'Viagem para Europa',
      targetAmount: 15000,
      currentAmount: 4500,
      deadline: '2025-12-31',
      category: 'Viagem',
    },
    {
      id: 2,
      title: 'Reserva de Emergência',
      targetAmount: 20000,
      currentAmount: 12000,
      deadline: '2025-08-15',
      category: 'Emergência',
    },
    {
      id: 3,
      title: 'Novo Notebook',
      targetAmount: 3500,
      currentAmount: 2800,
      deadline: '2025-07-10',
      category: 'Tecnologia',
    },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: '',
    targetAmount: '',
    deadline: '',
    category: '',
  });

  const calculateProgress = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const getDaysRemaining = (deadline) => {
    const today = new Date();
    const targetDate = new Date(deadline);
    const diffTime = targetDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleAddGoal = () => {
    if (!newGoal.title || !newGoal.targetAmount || !newGoal.deadline || !newGoal.category) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    const goal = {
      id: Date.now(),
      title: newGoal.title,
      targetAmount: parseFloat(newGoal.targetAmount),
      currentAmount: 0,
      deadline: newGoal.deadline,
      category: newGoal.category,
    };

    setGoals([...goals, goal]);
    setNewGoal({ title: '', targetAmount: '', deadline: '', category: '' });
    setModalVisible(false);
    Alert.alert('Sucesso', 'Meta adicionada com sucesso!');
  };

  const handleAddMoney = (goalId) => {
    Alert.prompt(
      'Adicionar valor',
      'Quanto você quer adicionar para esta meta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Adicionar',
          onPress: (value) => {
            const amount = parseFloat(value?.replace(',', '.') || '0');
            if (amount > 0) {
              setGoals(goals.map(goal =>
                goal.id === goalId
                  ? { ...goal, currentAmount: goal.currentAmount + amount }
                  : goal
              ));
            }
          }
        }
      ],
      'plain-text',
      '',
      'numeric'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Header com botão de adicionar */}
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Minhas Metas</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Resumo das Metas */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Resumo</Text>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>{goals.length}</Text>
              <Text style={styles.summaryLabel}>Metas Ativas</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>
                {goals.filter(goal => calculateProgress(goal.currentAmount, goal.targetAmount) >= 100).length}
              </Text>
              <Text style={styles.summaryLabel}>Concluídas</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryNumber}>
                R$ {goals.reduce((total, goal) => total + goal.currentAmount, 0).toFixed(0)}
              </Text>
              <Text style={styles.summaryLabel}>Total Poupado</Text>
            </View>
          </View>
        </View>

        {/* Lista de Metas */}
        {goals.map((goal) => {
          const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
          const daysRemaining = getDaysRemaining(goal.deadline);
          
          return (
            <View key={goal.id} style={styles.goalCard}>
              <View style={styles.goalHeader}>
                <View style={styles.goalInfo}>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  <Text style={styles.goalCategory}>{goal.category}</Text>
                </View>
                <TouchableOpacity
                  style={styles.addMoneyButton}
                  onPress={() => handleAddMoney(goal.id)}
                >
                  <Ionicons name="add-circle" size={24} color="#007AFF" />
                </TouchableOpacity>
              </View>

              <View style={styles.goalProgress}>
                <View style={styles.progressInfo}>
                  <Text style={styles.currentAmount}>
                    R$ {goal.currentAmount.toFixed(2).replace('.', ',')}
                  </Text>
                  <Text style={styles.targetAmount}>
                    de R$ {goal.targetAmount.toFixed(2).replace('.', ',')}
                  </Text>
                </View>
                <Text style={styles.progressPercentage}>
                  {progress.toFixed(0)}%
                </Text>
              </View>

              <View style={styles.progressBarContainer}>
                <View style={styles.progressBarBackground}>
                  <View
                    style={[
                      styles.progressBarFill,
                      { 
                        width: `${progress}%`,
                        backgroundColor: progress >= 100 ? '#4CAF50' : '#007AFF'
                      }
                    ]}
                  />
                </View>
              </View>

              <View style={styles.goalFooter}>
                <View style={styles.deadlineContainer}>
                  <Ionicons 
                    name="calendar-outline" 
                    size={16} 
                    color={daysRemaining < 30 ? '#F44336' : '#666'} 
                  />
                  <Text style={[
                    styles.deadlineText,
                    { color: daysRemaining < 30 ? '#F44336' : '#666' }
                  ]}>
                    {daysRemaining > 0 ? `${daysRemaining} dias restantes` : 'Prazo vencido'}
                  </Text>
                </View>
                
                {progress >= 100 && (
                  <View style={styles.completedBadge}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <Text style={styles.completedText}>Concluída!</Text>
                  </View>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Modal para adicionar nova meta */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Nova Meta</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Nome da meta"
              value={newGoal.title}
              onChangeText={(text) => setNewGoal({ ...newGoal, title: text })}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Valor alvo (R$)"
              value={newGoal.targetAmount}
              onChangeText={(text) => setNewGoal({ ...newGoal, targetAmount: text })}
              keyboardType="numeric"
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Data limite (AAAA-MM-DD)"
              value={newGoal.deadline}
              onChangeText={(text) => setNewGoal({ ...newGoal, deadline: text })}
            />

            <TextInput
              style={styles.modalInput}
              placeholder="Categoria"
              value={newGoal.category}
              onChangeText={(text) => setNewGoal({ ...newGoal, category: text })}
            />

            <TouchableOpacity style={styles.modalButton} onPress={handleAddGoal}>
              <Text style={styles.modalButtonText}>Criar Meta</Text>
            </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  goalCard: {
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
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  goalCategory: {
    fontSize: 14,
    color: '#666',
  },
  addMoneyButton: {
    padding: 4,
  },
  goalProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  progressInfo: {
    flex: 1,
  },
  currentAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  targetAmount: {
    fontSize: 14,
    color: '#666',
  },
  progressPercentage: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 4,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  goalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadlineText: {
    fontSize: 14,
    marginLeft: 4,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completedText: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 4,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#fafafa',
  },
  modalButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
