# 📋 Implementação de Melhorias - App Financeiro

## ✅ 1. MELHORIAS NA HOME (CONCLUÍDAS)

### Implementações Realizadas:

#### 📅 Data Atual
```javascript
// Adicionado cabeçalho com data completa
<View style={styles.dateHeader}>
  <Text style={styles.dateText}>Terça, 01 de Outubro de 2025</Text>
  <Text style={styles.monthYearText}>Outubro 2025</Text>
</View>
```

#### 💰 Saldo do Mês com Acumulado
- **Lógica implementada**: Calcula saldo considerando meses anteriores
- **Fórmula**: `Saldo Anterior + (Receitas do Mês - Despesas do Mês)`
- **Exibe mensagem**: Quando há saldo de meses anteriores

#### 📊 Receitas e Gastos do Mês
- Mostra apenas transações do mês atual
- Labels atualizados: "Receitas do Mês" e "Gastos do Mês"

---

## 🚧 2. MELHORIAS EM REPORTS (A IMPLEMENTAR)

### 2.1 Sistema de Filtros

#### Filtros Disponíveis:
1. **Dia** (padrão) - Transações de hoje
2. **Semana** - Últimos 7 dias
3. **Mês** - Mês atual
4. **Ano** - Ano atual
5. **Período** - Intervalo personalizado (com date picker)

#### Implementação do Filtro de Período:
```javascript
const [selectedPeriod, setSelectedPeriod] = useState('day');
const [showDatePicker, setShowDatePicker] = useState(false);
const [startDate, setStartDate] = useState('');
const [endDate, setEndDate] = useState('');

// Ao selecionar "Período", abre modal com date pickers
if (selectedPeriod === 'custom') {
  // Exibir modal com dois campos de data
  // DatePicker para startDate
  // DatePicker para endDate
  // Botão "Aplicar" filtra transações
}
```

### 2.2 Gráfico de Categorias

#### Opção A: Gráfico de Pizza
```javascript
// Usar biblioteca: react-native-chart-kit
import { PieChart } from 'react-native-chart-kit';

const pieData = expensesByCategory.map(cat => ({
  name: cat.name,
  amount: cat.amount,
  color: cat.color,
  legendFontColor: "#7F7F7F",
  legendFontSize: 12
}));

<PieChart
  data={pieData}
  width={width - 40}
  height={220}
  chartConfig={{
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  }}
  accessor="amount"
  backgroundColor="transparent"
  paddingLeft="15"
/>
```

#### Opção B: Gráfico de Barras Horizontais
```javascript
// Mais simples, não requer biblioteca externa
expensesByCategory.map(cat => (
  <View key={cat.id} style={styles.categoryBar}>
    <View style={styles.categoryInfo}>
      <Icon name={cat.icon} color={cat.color} />
      <Text>{cat.name}</Text>
      <Text>R$ {cat.amount}</Text>
    </View>
    <View style={styles.progressBar}>
      <View 
        style={[
          styles.progressFill, 
          { width: `${cat.percentage}%`, backgroundColor: cat.color }
        ]} 
      />
    </View>
  </View>
))
```

### 2.3 Remover Gráfico de Evolução Mensal
- ✅ Remover seção `comparisonSection`
- ✅ Remover função `calculateMonthlyComparison`
- ✅ Remover do estado `monthlyComparison`

### 2.4 Listagem Completa de Transações

#### Estrutura:
```javascript
<View style={styles.transactionsSection}>
  <Text style={styles.sectionTitle}>Transações do Período</Text>
  
  {filteredTransactions.map(transaction => (
    <View key={transaction.id} style={styles.transactionCard}>
      {/* Ícone da categoria */}
      <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
        <Ionicons name={category.icon} size={20} color="#fff" />
      </View>
      
      {/* Informações */}
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionTitle}>{transaction.description}</Text>
        <Text style={styles.transactionCategory}>{category.name}</Text>
        <Text style={styles.transactionDate}>{formatDate(transaction.date)}</Text>
      </View>
      
      {/* Valor */}
      <View style={styles.transactionRight}>
        <Text style={[
          styles.transactionAmount,
          { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' }
        ]}>
          {transaction.type === 'income' ? '+' : '-'}R$ {transaction.amount}
        </Text>
        
        {/* Botões de ação */}
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => handleEdit(transaction)}>
            <Ionicons name="create-outline" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleDelete(transaction.id)}>
            <Ionicons name="trash-outline" size={20} color="#F44336" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  ))}
</View>
```

### 2.5 Editar Transação

#### Modal de Edição:
```javascript
const [editingTransaction, setEditingTransaction] = useState(null);
const [editForm, setEditForm] = useState({
  description: '',
  amount: '',
  category_id: '',
  date: '',
  type: ''
});

const handleEdit = (transaction) => {
  setEditingTransaction(transaction);
  setEditForm({
    description: transaction.description,
    amount: transaction.amount.toString(),
    category_id: transaction.category_id,
    date: transaction.date,
    type: transaction.type
  });
  setShowEditModal(true);
};

const handleSaveEdit = async () => {
  try {
    const result = await TransactionService.update(editingTransaction.id, editForm);
    if (result.success) {
      Alert.alert('Sucesso', 'Transação atualizada!');
      loadData(); // Recarregar dados
      setShowEditModal(false);
    }
  } catch (error) {
    Alert.alert('Erro', 'Não foi possível atualizar a transação');
  }
};
```

### 2.6 Remover Transação

```javascript
const handleDelete = (transactionId) => {
  Alert.alert(
    'Confirmar Exclusão',
    'Deseja realmente excluir esta transação?',
    [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            const result = await TransactionService.delete(transactionId);
            if (result.success) {
              Alert.alert('Sucesso', 'Transação excluída!');
              loadData(); // Recarregar dados
            }
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível excluir a transação');
          }
        }
      }
    ]
  );
};
```

---

## 🆕 3. FUNCIONALIDADE: DÍVIDAS

### 3.1 Estrutura da Dívida no Banco de Dados

#### Tabela: `debts`
```sql
CREATE TABLE debts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  description VARCHAR(255),
  total_amount DECIMAL(10,2),
  is_installment BOOLEAN DEFAULT 0,
  installments_total INT,
  installments_paid INT DEFAULT 0,
  due_date DATE,
  status ENUM('active', 'paid', 'overdue') DEFAULT 'active',
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### Relacionamento com Transactions:
```sql
ALTER TABLE transactions ADD COLUMN debt_id BIGINT NULL;
ALTER TABLE transactions ADD COLUMN installment_number INT NULL;
ALTER TABLE transactions ADD FOREIGN KEY (debt_id) REFERENCES debts(id);
```

### 3.2 Interface no Add Transaction

#### Adicionar ao Formulário:
```javascript
// Após selecionar tipo "expense"
<View style={styles.debtSection}>
  <View style={styles.checkboxRow}>
    <TouchableOpacity
      style={styles.checkbox}
      onPress={() => setIsDebt(!isDebt)}
    >
      {isDebt && <Ionicons name="checkmark" size={20} color="#007AFF" />}
    </TouchableOpacity>
    <Text style={styles.checkboxLabel}>Esta é uma dívida?</Text>
  </View>

  {isDebt && (
    <>
      {/* Tipo de Dívida */}
      <View style={styles.debtTypeRow}>
        <TouchableOpacity
          style={[
            styles.debtTypeButton,
            debtType === 'single' && styles.debtTypeButtonActive
          ]}
          onPress={() => setDebtType('single')}
        >
          <Text>Dívida Única</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.debtTypeButton,
            debtType === 'installment' && styles.debtTypeButtonActive
          ]}
          onPress={() => setDebtType('installment')}
        >
          <Text>Parcelada</Text>
        </TouchableOpacity>
      </View>

      {/* Se Parcelada */}
      {debtType === 'installment' && (
        <>
          <TextInput
            style={styles.input}
            placeholder="Número de parcelas"
            keyboardType="numeric"
            value={installments}
            onChangeText={setInstallments}
          />
          
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowDueDatePicker(true)}
          >
            <Text>Dia de Vencimento: {dueDay}</Text>
            <Ionicons name="calendar-outline" size={20} />
          </TouchableOpacity>
        </>
      )}

      {/* Data de Vencimento para Dívida Única */}
      {debtType === 'single' && (
        <TouchableOpacity
          style={styles.dateInput}
          onPress={() => setShowDueDatePicker(true)}
        >
          <Text>Data de Vencimento</Text>
          <Ionicons name="calendar-outline" size={20} />
        </TouchableOpacity>
      )}
    </>
  )}
</View>
```

### 3.3 Lógica de Criação de Dívida

```javascript
const handleSaveDebt = async () => {
  if (!isDebt) {
    // Salvar transação normal
    return handleSaveTransaction();
  }

  try {
    setLoading(true);

    // 1. Criar registro da dívida
    const debtData = {
      description: description.trim(),
      total_amount: parseFloat(amount),
      is_installment: debtType === 'installment',
      installments_total: debtType === 'installment' ? parseInt(installments) : 1,
      installments_paid: 0,
      due_date: debtType === 'single' ? dueDate : null,
      status: 'active'
    };

    const debtResult = await DebtService.create(debtData);

    if (!debtResult.success) {
      Alert.alert('Erro', 'Não foi possível criar a dívida');
      return;
    }

    const debtId = debtResult.data.id;

    // 2. Criar transações (parcelas)
    if (debtType === 'installment') {
      const installmentAmount = parseFloat(amount) / parseInt(installments);
      const transactions = [];

      for (let i = 1; i <= parseInt(installments); i++) {
        // Calcular data de vencimento de cada parcela
        const installmentDate = calculateInstallmentDate(dueDay, i);

        transactions.push({
          description: `${description} (${i}/${installments})`,
          amount: installmentAmount.toFixed(2),
          category_id: category,
          type: 'expense',
          date: installmentDate,
          debt_id: debtId,
          installment_number: i,
          status: i === 1 ? 'pending' : 'scheduled' // Primeira é pendente, resto agendado
        });
      }

      // Criar todas as transações em batch
      const batchResult = await TransactionService.createBatch(transactions);

      if (batchResult.success) {
        Alert.alert(
          'Sucesso!',
          `Dívida parcelada em ${installments}x criada com sucesso!`,
          [{ text: 'OK', onPress: resetForm }]
        );
      }
    } else {
      // Dívida única - criar uma transação
      const transactionData = {
        description: description.trim(),
        amount: parseFloat(amount),
        category_id: category,
        type: 'expense',
        date: dueDate,
        debt_id: debtId,
        installment_number: 1,
        status: 'pending'
      };

      const result = await TransactionService.create(transactionData);

      if (result.success) {
        Alert.alert('Sucesso!', 'Dívida criada com sucesso!', [
          { text: 'OK', onPress: resetForm }
        ]);
      }
    }
  } catch (error) {
    console.error('Erro ao salvar dívida:', error);
    Alert.alert('Erro', 'Erro inesperado ao criar dívida');
  } finally {
    setLoading(false);
  }
};

// Função auxiliar para calcular datas das parcelas
const calculateInstallmentDate = (dayOfMonth, installmentNumber) => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Calcular o mês da parcela
  const targetMonth = currentMonth + installmentNumber - 1;
  const targetYear = currentYear + Math.floor(targetMonth / 12);
  const adjustedMonth = targetMonth % 12;

  // Garantir que o dia seja válido para o mês
  const lastDayOfMonth = new Date(targetYear, adjustedMonth + 1, 0).getDate();
  const validDay = Math.min(parseInt(dayOfMonth), lastDayOfMonth);

  const installmentDate = new Date(targetYear, adjustedMonth, validDay);
  
  // Formatar como YYYY-MM-DD
  const year = installmentDate.getFullYear();
  const month = String(installmentDate.getMonth() + 1).padStart(2, '0');
  const day = String(installmentDate.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
};
```

### 3.4 Service de Dívidas

Criar: `app/services/debtService.js`

```javascript
import api from './api';

const DebtService = {
  /**
   * Criar nova dívida
   */
  async create(debtData) {
    try {
      console.log('💳 Criando dívida:', debtData);
      
      const response = await api.post('/debts', debtData);
      
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      console.error('❌ Erro ao criar dívida:', error.response?.data || error.message);
      
      return {
        success: false,
        error: error.response?.data?.message || 'Erro ao criar dívida',
        errors: error.response?.data?.errors || {},
      };
    }
  },

  /**
   * Listar todas as dívidas do usuário
   */
  async getAll(status = null) {
    try {
      const url = status ? `/debts?status=${status}` : '/debts';
      const response = await api.get(url);
      
      return {
        success: true,
        data: response.data.data,
      };
    } catch (error) {
      console.error('❌ Erro ao buscar dívidas:', error);
      
      return {
        success: false,
        error: 'Erro ao buscar dívidas',
        data: [],
      };
    }
  },

  /**
   * Marcar parcela como paga
   */
  async payInstallment(debtId, installmentNumber) {
    try {
      const response = await api.post(`/debts/${debtId}/pay`, {
        installment_number: installmentNumber
      });
      
      return {
        success: true,
        data: response.data.data,
        message: response.data.message,
      };
    } catch (error) {
      console.error('❌ Erro ao pagar parcela:', error);
      
      return {
        success: false,
        error: 'Erro ao registrar pagamento',
      };
    }
  },

  /**
   * Excluir dívida (e suas parcelas associadas)
   */
  async delete(debtId) {
    try {
      await api.delete(`/debts/${debtId}`);
      
      return {
        success: true,
        message: 'Dívida excluída com sucesso',
      };
    } catch (error) {
      console.error('❌ Erro ao excluir dívida:', error);
      
      return {
        success: false,
        error: 'Erro ao excluir dívida',
      };
    }
  },
};

export default DebtService;
```

### 3.5 Adicionar Método Batch no TransactionService

```javascript
// Em app/services/transactionService.js, adicionar:

/**
 * Criar múltiplas transações de uma vez (para parcelas)
 */
async createBatch(transactionsArray) {
  try {
    console.log('📦 Criando transações em lote:', transactionsArray.length);
    
    const response = await api.post('/transactions/batch', {
      transactions: transactionsArray
    });
    
    return {
      success: true,
      data: response.data.data,
      message: response.data.message,
    };
  } catch (error) {
    console.error('❌ Erro ao criar lote de transações:', error);
    
    return {
      success: false,
      error: error.response?.data?.message || 'Erro ao criar transações',
      errors: error.response?.data?.errors || {},
    };
  }
},
```

### 3.6 Tela de Gerenciamento de Dívidas

Criar: `app/(tabs)/debts.js`

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import DebtService from '../services/debtService';

export default function Debts() {
  const [debts, setDebts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDebts();
  }, []);

  const loadDebts = async () => {
    const result = await DebtService.getAll('active');
    if (result.success) {
      setDebts(result.data);
    }
    setLoading(false);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Minhas Dívidas</Text>
      
      {debts.map(debt => (
        <View key={debt.id} style={styles.debtCard}>
          <Text style={styles.debtTitle}>{debt.description}</Text>
          <Text style={styles.debtAmount}>R$ {debt.total_amount}</Text>
          
          {debt.is_installment && (
            <View style={styles.installmentInfo}>
              <Text>
                Parcelas: {debt.installments_paid}/{debt.installments_total}
              </Text>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { 
                      width: `${(debt.installments_paid / debt.installments_total) * 100}%` 
                    }
                  ]}
                />
              </View>
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}
```

---

## 📦 Dependências Necessárias

```json
{
  "dependencies": {
    "@react-native-community/datetimepicker": "^7.6.1",
    "react-native-chart-kit": "^6.12.0", // Para gráficos de pizza
    "react-native-svg": "^14.1.0" // Dependência do chart-kit
  }
}
```

Instalar:
```bash
npx expo install @react-native-community/datetimepicker
npm install react-native-chart-kit react-native-svg
```

---

## 🔄 Backend Laravel - Endpoints Necessários

### Criar/Atualizar Rotas:

```php
// routes/api.php

// Dívidas
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/debts', [DebtController::class, 'index']);
    Route::post('/debts', [DebtController::class, 'store']);
    Route::post('/debts/{debt}/pay', [DebtController::class, 'payInstallment']);
    Route::delete('/debts/{debt}', [DebtController::class, 'destroy']);
    
    // Transações em lote
    Route::post('/transactions/batch', [TransactionController::class, 'storeBatch']);
});
```

### Controller de Dívidas:

```php
// app/Http/Controllers/DebtController.php

<?php

namespace App\Http\Controllers;

use App\Models\Debt;
use Illuminate\Http\Request;

class DebtController extends Controller
{
    public function index(Request $request)
    {
        $query = $request->user()->debts();
        
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        $debts = $query->orderBy('created_at', 'desc')->get();
        
        return response()->json([
            'success' => true,
            'data' => $debts
        ]);
    }
    
    public function store(Request $request)
    {
        $validated = $request->validate([
            'description' => 'required|string|max:255',
            'total_amount' => 'required|numeric|min:0',
            'is_installment' => 'required|boolean',
            'installments_total' => 'required_if:is_installment,true|integer|min:1',
            'due_date' => 'nullable|date',
        ]);
        
        $debt = $request->user()->debts()->create($validated);
        
        return response()->json([
            'success' => true,
            'data' => $debt,
            'message' => 'Dívida criada com sucesso'
        ], 201);
    }
    
    public function payInstallment(Debt $debt, Request $request)
    {
        $validated = $request->validate([
            'installment_number' => 'required|integer|min:1'
        ]);
        
        $debt->increment('installments_paid');
        
        if ($debt->installments_paid >= $debt->installments_total) {
            $debt->update(['status' => 'paid']);
        }
        
        return response()->json([
            'success' => true,
            'data' => $debt,
            'message' => 'Parcela paga com sucesso'
        ]);
    }
    
    public function destroy(Debt $debt)
    {
        // Excluir transações associadas
        $debt->transactions()->delete();
        
        // Excluir dívida
        $debt->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Dívida excluída com sucesso'
        ]);
    }
}
```

### Método Batch no TransactionController:

```php
// app/Http/Controllers/TransactionController.php

public function storeBatch(Request $request)
{
    $validated = $request->validate([
        'transactions' => 'required|array',
        'transactions.*.description' => 'required|string',
        'transactions.*.amount' => 'required|numeric',
        'transactions.*.category_id' => 'required|exists:categories,id',
        'transactions.*.type' => 'required|in:income,expense',
        'transactions.*.date' => 'required|date',
        'transactions.*.debt_id' => 'nullable|exists:debts,id',
        'transactions.*.installment_number' => 'nullable|integer',
    ]);
    
    $transactions = [];
    
    foreach ($validated['transactions'] as $transactionData) {
        $transaction = $request->user()->transactions()->create($transactionData);
        $transactions[] = $transaction;
    }
    
    return response()->json([
        'success' => true,
        'data' => $transactions,
        'message' => count($transactions) . ' transações criadas com sucesso'
    ], 201);
}
```

### Model de Debt:

```php
// app/Models/Debt.php

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Debt extends Model
{
    protected $fillable = [
        'user_id',
        'description',
        'total_amount',
        'is_installment',
        'installments_total',
        'installments_paid',
        'due_date',
        'status',
    ];
    
    protected $casts = [
        'is_installment' => 'boolean',
        'total_amount' => 'decimal:2',
        'due_date' => 'date',
    ];
    
    public function user()
    {
        return $this->belongsTo(User::class);
    }
    
    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }
}
```

---

## 📝 Resumo de Tarefas

### Concluído ✅
- [x] Home: Data atual
- [x] Home: Saldo do mês com acumulado
- [x] Home: Receitas/Gastos apenas do mês

### A Fazer 🚧

#### Reports:
- [ ] Adicionar filtro "Dia" como padrão
- [ ] Adicionar filtro "Período" com date pickers
- [ ] Remover gráfico de evolução mensal
- [ ] Adicionar listagem completa de transações
- [ ] Implementar botão "Editar" transação
- [ ] Implementar botão "Excluir" transação
- [ ] Modal de edição de transação

#### Dívidas:
- [ ] Criar migration e model `Debt`
- [ ] Adicionar campos debt no Transaction
- [ ] Criar DebtService.js
- [ ] Adicionar checkbox "É uma dívida?" no formulário
- [ ] Implementar seleção "Única" ou "Parcelada"
- [ ] Input de número de parcelas
- [ ] Input de dia de vencimento
- [ ] Lógica de criação de parcelas automáticas
- [ ] Método batch no TransactionService
- [ ] Endpoints no Laravel
- [ ] Tela de gerenciamento de dívidas (opcional)

---

## 🎯 Próximos Passos Recomendados

1. **Finalizar Reports** (mais simples):
   - Remover evolução mensal
   - Adicionar filtros
   - Implementar listagem com edição/exclusão

2. **Implementar Dívidas** (mais complexo):
   - Backend primeiro (migration, model, controller)
   - Frontend depois (UI, lógica, integração)

3. **Testes**:
   - Testar cada filtro de período
   - Testar criação de dívida única
   - Testar criação de dívida parcelada
   - Testar edição e exclusão de transações

---

**Documento criado em:** 01/10/2025
**Status:** Aguardando implementação
