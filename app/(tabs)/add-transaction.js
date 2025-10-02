import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    SafeAreaView,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { CameraView, useCameraPermissions } from 'expo-camera';
import TransactionService from '../services/transactionService';
import CategoryService from '../services/categoryService';
import QRCodeService from '../services/qrCodeService';
import useAuthStore from '../store/authStore';

export default function AddTransaction() {
    // Tipo de transação: despesa ou receita
    const [type, setType] = useState('expense');
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [date, setDate] = useState(() => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    });
    const [isDatePickerVisible, setDatePickerVisible] = useState(false);
    
    // Estados para o scanner de QR code
    const [showScanner, setShowScanner] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [permission, requestPermission] = useCameraPermissions();
    const [qrCodeData, setQrCodeData] = useState(null);

    // Estados para API
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    
    // Zustand store
    const { isAuthenticated, user } = useAuthStore();

    // Categorias hardcoded como fallback (só usadas se API falhar)
    const fallbackExpenseCategories = [
        { id: 'temp-1', name: 'Alimentação', icon: 'restaurant-outline', color: '#FF9500' },
        { id: 'temp-2', name: 'Transporte', icon: 'car-outline', color: '#007AFF' },
        { id: 'temp-3', name: 'Lazer', icon: 'game-controller-outline', color: '#AF52DE' },
        { id: 'temp-4', name: 'Saúde', icon: 'heart-outline', color: '#FF3B30' },
        { id: 'temp-5', name: 'Casa', icon: 'home-outline', color: '#34C759' },
        { id: 'temp-6', name: 'Educação', icon: 'school-outline', color: '#FFCC00' },
        { id: 'temp-7', name: 'Compras', icon: 'bag-outline', color: '#FF2D92' },
        { id: 'temp-8', name: 'Outros', icon: 'add-outline', color: '#8E8E93' }
    ];
    
    const fallbackIncomeCategories = [
        { id: 'temp-9', name: 'Salário', icon: 'card-outline', color: '#34C759' },
        { id: 'temp-10', name: 'Freelance', icon: 'laptop-outline', color: '#007AFF' },
        { id: 'temp-11', name: 'Investimentos', icon: 'trending-up-outline', color: '#AF52DE' },
        { id: 'temp-12', name: 'Vendas', icon: 'storefront-outline', color: '#FF9500' },
        { id: 'temp-13', name: 'Outros', icon: 'add-outline', color: '#8E8E93' }
    ];

    // Verificar autenticação e carregar categorias ao iniciar
    useEffect(() => {
        loadCategories();
    }, [type, isAuthenticated]);

    const loadCategories = async () => {

        // Sempre tenta buscar da API se estiver autenticado
        if (isAuthenticated) {
            setLoading(true);
            try {
                const result = await CategoryService.getAll(type);
                
                
                
                if (result.success && result.data && result.data.length > 0) {
                    // API já retorna categorias completas com icon e color
                    console.log('✅ Categorias carregadas do banco:', result.data);
                    setCategories(result.data);
                } else {
                    console.log('⚠️ API não retornou categorias, usando fallback');
                    setCategories(type === 'expense' ? fallbackExpenseCategories : fallbackIncomeCategories);
                }
            } catch (error) {
                console.error('❌ Erro ao carregar categorias:', error);
                setCategories(type === 'expense' ? fallbackExpenseCategories : fallbackIncomeCategories);
            } finally {
                setLoading(false);
            }
        } else {
            // Não autenticado: usa fallback
            console.log('ℹ️ Não autenticado, usando categorias locais');
            setCategories(type === 'expense' ? fallbackExpenseCategories : fallbackIncomeCategories);
        }
    };

    // Função para formatar a data
    const formatDate = (dateString) => {
        const [year, month, day] = dateString.split('-');
        return `${day}/${month}/${year}`;
    };

    // Função para obter data no formato YYYY-MM-DD sem problemas de fuso horário
    const getDateString = (daysOffset = 0) => {
        const today = new Date();
        today.setDate(today.getDate() + daysOffset);

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    // Função para verificar se uma data é hoje
    const isToday = (dateString) => {
        return dateString === getDateString(0);
    };

    // Função para verificar se uma data é ontem
    const isYesterday = (dateString) => {
        return dateString === getDateString(-1);
    };
    
    // Função para verificar se uma data é amanhã
    const isTomorrow = (dateString) => {
        return dateString === getDateString(1);
    };

    // Funções para o calendário
    const showDatePicker = () => {
        setDatePickerVisible(true);
    };

    const hideDatePicker = () => {
        setDatePickerVisible(false);
    };

    const handleConfirm = (selectedDate) => {
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        setDate(`${year}-${month}-${day}`);
        hideDatePicker();
    };

    // Função para converter string de data para objeto Date
    const getDateObject = (dateString) => {
        const [year, month, day] = dateString.split('-');
        return new Date(year, month - 1, day);
    };

    // Função para formatar o valor em tempo real
    const formatCurrency = (value) => {
        // Remove tudo que não é número
        const numericValue = value.replace(/[^0-9]/g, '');

        // Se não há valor, retorna vazio
        if (!numericValue) return '';

        // Converte para centavos e formata
        const cents = parseInt(numericValue);
        const formatted = (cents / 100).toFixed(2).replace('.', ',');

        return formatted;
    };

    const handleAmountChange = (value) => {
        const formatted = formatCurrency(value);
        setAmount(formatted);
    };

    const handleSave = async () => {
        if (!description.trim() || !amount || !category) {
            Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios');
            return;
        }

        const numericAmount = parseFloat(amount.replace(',', '.'));
        if (isNaN(numericAmount) || numericAmount <= 0) {
            Alert.alert('Erro', 'Por favor, digite um valor válido maior que zero');
            return;
        }

        // Se não estiver autenticado, apenas mostra mensagem local
        if (!isAuthenticated) {
            const transaction = {
                type,
                description: description.trim(),
                amount: numericAmount,
                category,
                date,
                id: Date.now()
            };
            
            console.log('Nova transação (local):', transaction);
            Alert.alert('Aviso', 'Transação salva localmente. Faça login para sincronizar com o servidor.', [
                { text: 'OK', onPress: resetForm }
            ]);
            return;
        }

        // Salvar na API
        setLoading(true);
        try {
            console.log('📤 Preparando para salvar transação...');
            console.log('📋 category (state):', category);
            console.log('📋 type:', type);
            console.log('📋 amount:', numericAmount);
            console.log('📋 date:', date);
            console.log('📋 description:', description.trim());
            
            const transactionData = {
                description: description.trim(),
                amount: numericAmount,
                category_id: category,
                type: type,
                date: date,
            };

            // Adicionar dados do QR code se existirem
            if (qrCodeData) {
                transactionData.metadata = {
                    qr_code_data: qrCodeData.raw,
                    qr_code_type: qrCodeData.type,
                    scanned_at: qrCodeData.timestamp
                };
            }

            console.log('📦 Dados da transação a serem enviados:', JSON.stringify(transactionData, null, 2));

            const result = await TransactionService.create(transactionData);

            if (result.success) {
                Alert.alert('Sucesso', 'Transação adicionada com sucesso!', [
                    { text: 'OK', onPress: resetForm }
                ]);
                // Limpar dados do QR code após salvar
                setQrCodeData(null);
            } else {
                // Mostrar erros de validação se existirem
                if (result.errors) {
                    const errorMessages = Object.values(result.errors).flat().join('\n');
                    Alert.alert('Erro de Validação', errorMessages);
                } else {
                    Alert.alert('Erro', result.error || 'Erro ao salvar transação');
                }
            }
        } catch (error) {
            console.error('Erro ao salvar transação:', error);
            Alert.alert('Erro', 'Erro inesperado ao salvar transação');
        } finally {
            setLoading(false);
        }
    };

    // Função para abrir o scanner
    const openScanner = async () => {
        if (!permission) {
            Alert.alert('Aguarde', 'Verificando permissões da câmera...');
            return;
        }
        if (!permission.granted) {
            const { granted } = await requestPermission();
            if (!granted) {
                Alert.alert(
                    'Permissão Negada', 
                    'É necessário permitir o acesso à câmera para escanear QR codes.'
                );
                return;
            }
        }
        setScanned(false);
        setShowScanner(true);
    };

    // Função para fechar o scanner
    const closeScanner = () => {
        setShowScanner(false);
        setScanned(false);
    };

    // Função para processar o QR code escaneado
    const handleBarCodeScanned = async ({ type, data }) => {
        if (scanned) return;
        
        setScanned(true);
        setShowScanner(false);

        // Log no console para debug
        console.log('=== QR CODE ESCANEADO ===');
        console.log('Tipo:', type);
        console.log('Dados:', data);
        console.log('========================');

        // Verificar se usuário está autenticado
        if (!isAuthenticated) {
            Alert.alert(
                'Autenticação Necessária',
                'Você precisa estar logado para processar QR Codes de notas fiscais.',
                [{ text: 'OK' }]
            );
            return;
        }

        // Verificar se parece ser uma NFC-e
        const isNFCe = data.includes('nfce') || data.includes('sefaz') || data.includes('nfe');

        if (isNFCe) {
            // Mostrar loading
            Alert.alert('Processando', 'Buscando informações da nota fiscal...');
            setLoading(true);

            try {
                // Processar NFC-e via API
                const result = await QRCodeService.processNFCe(data);

                setLoading(false);

                if (result.success) {
                    // Extrair dados da transação
                    const transactionData = QRCodeService.extractTransactionData(result.data);

                    if (transactionData) {
                        // Preencher os campos do formulário
                        setDescription(transactionData.description || 'Compra via NFC-e');
                        
                        // Formatar valor
                        const valorFormatado = (transactionData.amount * 100).toString();
                        handleAmountChange(valorFormatado);

                        // Definir data (converter de YYYY-MM-DD)
                        if (transactionData.date) {
                            setDate(transactionData.date);
                        }

                        // Definir categoria (se veio da API)
                        if (transactionData.category_id) {
                            setCategory(transactionData.category_id);
                        }

                        // Salvar dados completos do QR code
                        setQrCodeData({
                            raw: data,
                            type: type,
                            timestamp: new Date().toISOString(),
                            nfce_info: transactionData.nfce_info
                        });

                        // Mostrar informações da nota
                        const nfceInfo = transactionData.nfce_info;
                        Alert.alert(
                            '✅ NFC-e Processada!',
                            `Empresa: ${nfceInfo.empresa}\n` +
                            `Valor Total: R$ ${nfceInfo.valor_total?.toFixed(2) || '0.00'}\n` +
                            `Valor Pago: R$ ${nfceInfo.valor_pago?.toFixed(2) || '0.00'}\n` +
                            `Itens: ${nfceInfo.qtd_itens || 0}\n\n` +
                            `Os dados foram preenchidos automaticamente. Revise e salve.`,
                            [{ text: 'OK' }]
                        );
                    } else {
                        Alert.alert('Erro', 'Não foi possível extrair dados da nota fiscal');
                    }
                } else {
                    Alert.alert(
                        'Erro ao Processar',
                        result.error || 'Não foi possível processar a nota fiscal',
                        [{ text: 'OK' }]
                    );
                }
            } catch (error) {
                setLoading(false);
                console.error('Erro ao processar QR Code:', error);
                Alert.alert('Erro', 'Erro inesperado ao processar nota fiscal');
            }
        } else {
            // Não é NFC-e, processar localmente
            setQrCodeData({
                raw: data,
                type: type,
                timestamp: new Date().toISOString()
            });

            Alert.alert(
                'QR Code Lido',
                'QR Code escaneado mas não parece ser uma nota fiscal.\n\n' +
                `Primeiros 100 caracteres:\n${data.substring(0, 100)}...`,
                [
                    { 
                        text: 'Ver Tudo', 
                        onPress: () => Alert.alert('Dados Completos', data, [{ text: 'OK' }])
                    },
                    { text: 'OK' }
                ]
            );
        }
    };

    // Função para tentar extrair informações do QR code
    const parseQRCode = (data) => {
        const result = {
            amount: null,
            description: 'Compra escaneada via QR code'
        };

        try {
            // Tentar diferentes formatos de QR code de nota fiscal
            
            // Formato 1: URL da nota fiscal (NFe, NFCe)
            if (data.includes('nfe') || data.includes('nfce')) {
                result.description = 'Nota Fiscal Eletrônica';
                
                // Tentar extrair valor da URL (alguns QR codes incluem)
                const valorMatch = data.match(/vNF=([0-9.,]+)/i);
                if (valorMatch) {
                    result.amount = parseFloat(valorMatch[1].replace(',', '.'));
                }
            }
            
            // Formato 2: Dados estruturados (JSON)
            else if (data.startsWith('{')) {
                const jsonData = JSON.parse(data);
                if (jsonData.valor || jsonData.amount || jsonData.total) {
                    result.amount = parseFloat(jsonData.valor || jsonData.amount || jsonData.total);
                }
                if (jsonData.descricao || jsonData.description) {
                    result.description = jsonData.descricao || jsonData.description;
                }
            }
            
            // Formato 3: Dados pipe-separated
            else if (data.includes('|')) {
                const parts = data.split('|');
                // Tentar encontrar um valor numérico
                for (const part of parts) {
                    const num = parseFloat(part.replace(',', '.'));
                    if (!isNaN(num) && num > 0 && num < 1000000) {
                        result.amount = num;
                        break;
                    }
                }
            }
        } catch (error) {
            console.log('Erro ao processar QR code:', error);
        }

        return result;
    };

    const resetForm = () => {
        setDescription('');
        setAmount('');
        setCategory('');
        setDate(getDateString(0));
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.content}>

                <View style={styles.typeSelector}>
                    <TouchableOpacity
                        style={[
                            styles.typeButton,
                            type === 'expense' && styles.typeButtonActive,
                            { backgroundColor: type === 'expense' ? '#FB4148' : '#fff' }
                        ]}
                        onPress={() => setType('expense')}
                    >
                        <Ionicons
                            name="remove-circle"
                            size={24}
                            color={type === 'expense' ? '#fff' : '#FB4148'}
                        />
                        <Text style={[
                            styles.typeButtonText,
                            { color: type === 'expense' ? '#fff' : '#FB4148' }
                        ]}>Despesa</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                        style={[
                            styles.typeButton,
                            type === 'income' && styles.typeButtonActive,
                            { backgroundColor: type === 'income' ? '#00BB85' : '#fff' }
                        ]}
                        onPress={() => setType('income')}
                    >
                        <Ionicons
                            name="add-circle"
                            size={24}
                            color={type === 'income' ? '#fff' : '#00BB85'}
                        />
                        <Text style={[
                            styles.typeButtonText,
                            { color: type === 'income' ? '#fff' : '#00BB85' }
                        ]}>Receita</Text>
                    </TouchableOpacity>


                </View>

                {qrCodeData && (
                    <View style={styles.qrDataBox}>
                        <View style={styles.qrDataHeader}>
                            <Ionicons name="checkmark-circle" size={20} color="#00BB85" />
                            <Text style={styles.qrDataTitle}>QR Code Capturado</Text>
                            <TouchableOpacity onPress={() => setQrCodeData(null)}>
                                <Ionicons name="close-circle" size={20} color="#999" />
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.qrDataLabel}>Tipo: {qrCodeData.type}</Text>
                        <Text style={styles.qrDataLabel}>Dados:</Text>
                        <ScrollView style={styles.qrDataScroll} nestedScrollEnabled={true}>
                            <Text style={styles.qrDataText} selectable={true}>
                                {qrCodeData.raw}
                            </Text>
                        </ScrollView>
                        <TouchableOpacity 
                            style={styles.copyButton}
                            onPress={() => {
                                Alert.alert('Dados Copiados', 'Dados do QR code disponíveis no console');
                                console.log('DADOS DO QR CODE PARA COPIAR:', qrCodeData.raw);
                            }}
                        >
                            <Ionicons name="copy-outline" size={16} color="#007AFF" />
                            <Text style={styles.copyButtonText}>Copiar para Console</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={styles.boxForm}>
                    <Text style={[styles.label, {textAlign: 'center', marginTop: 0}]}>
                        Valor
                    </Text>
                    
                    <TouchableOpacity 
                        style={styles.qrButton}
                        onPress={openScanner}
                    >
                        <Ionicons name="qr-code-outline" size={20} color="#007AFF" />
                        <Text style={styles.qrButtonText}>Escanear QR Code da Nota Fiscal</Text>
                    </TouchableOpacity>
                    
                    <View style={styles.inputContainer}>
                        <Text style={styles.currencySymbol}>
                            R$
                        </Text>
                        <TextInput
                            style={[styles.input, styles.amountInput]}
                            placeholder="0,00"
                            value={amount}
                            onChangeText={handleAmountChange}
                            keyboardType="numeric"
                            maxLength={12}
                        />
                    </View>
                </View>

                <View style={styles.form}>

                    <Text style={[styles.label, {marginTop: 0}]}>
                        Descrição
                    </Text>
                    <TextInput
                        style={styles.input}
                        placeholder={type === 'expense' ? 'Ex: Almoço no restaurante' : 'Ex: Pagamento freelance'}
                        value={description}
                        onChangeText={setDescription}
                        maxLength={100}
                        multiline={true}
                        numberOfLines={2}
                    />
                    <Text style={styles.characterCount}>
                        {description.length}/100 caracteres
                    </Text>

                    <Text style={styles.label}>Data</Text>
                    <View style={styles.dateContainer}>
                        <TouchableOpacity onPress={showDatePicker} style={styles.dateInputContainer}>
                            <TextInput
                                style={[styles.input, styles.dateInput]}
                                placeholder="DD/MM/AAAA" 
                                value={formatDate(date)}
                                editable={false}
                                pointerEvents="none"
                            />
                            <Ionicons 
                                name="calendar-outline" 
                                size={20} 
                                color="#007AFF" 
                                style={styles.calendarIcon}
                            />
                        </TouchableOpacity>

                        <View style={styles.dateButtons}>
                            <TouchableOpacity
                                style={[
                                    styles.dateButton,
                                    isYesterday(date) && styles.dateButtonActive
                                ]}
                                onPress={() => setDate(getDateString(-1))}
                            >
                                <Text style={[
                                    styles.dateButtonText,
                                    isYesterday(date) && styles.dateButtonTextActive
                                ]}>Ontem</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.dateButton,
                                    styles.todayButton,
                                    isToday(date) && styles.dateButtonActive
                                ]}
                                onPress={() => setDate(getDateString(0))}
                            >
                                <Text style={[
                                    styles.dateButtonText,
                                    styles.todayButtonText,
                                    isToday(date) && styles.dateButtonTextActive
                                ]}>Hoje</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.dateButton,
                                    isTomorrow(date) && styles.dateButtonActive
                                ]}
                                onPress={() => setDate(getDateString(1))}
                            >
                                <Text style={[
                                    styles.dateButtonText,
                                    isTomorrow(date) && styles.dateButtonTextActive
                                ]}>Amanhã</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                </View>

                <View style={styles.boxForm}>
                    <Text style={[styles.label, {marginTop: 0}]}>Categoria</Text>
                    <View style={styles.categoriesGrid}>
                        {categories.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[
                                    styles.categoryItem,
                                    category === cat.id && styles.categoryItemActive
                                ]}
                                onPress={() => setCategory(cat.id)}
                            >
                                <View style={[
                                    styles.categoryIconContainer,
                                    { backgroundColor: category === cat.id ? cat.color : `${cat.color}20` }
                                ]}>
                                    <Ionicons
                                        name={cat.icon}
                                        size={24}
                                        color={category === cat.id ? '#fff' : cat.color}
                                    />
                                </View>
                                <Text style={[
                                    styles.categoryText,
                                    category === cat.id && styles.categoryTextActive
                                ]}>
                                    {cat.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
                 <View>
                        <TouchableOpacity
                            style={[
                                styles.saveButton,
                                ((!description.trim() || !amount || !category) || loading) && styles.saveButtonDisabled
                            ]}
                            onPress={handleSave}
                            disabled={!description.trim() || !amount || !category || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Ionicons name="checkmark-circle" size={24} color="#fff" />
                            )}
                            <Text style={styles.saveButtonText}>
                                {loading ? 'Salvando...' : (type === 'expense' ? 'Adicionar Gasto' : 'Adicionar Receita')}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.clearButton} onPress={resetForm}>
                            <Ionicons name="refresh-outline" size={20} color="#666" />
                            <Text style={styles.clearButtonText}>Limpar Formulário</Text>
                        </TouchableOpacity>
                    </View>
            </ScrollView>

            <DateTimePickerModal
                isVisible={isDatePickerVisible}
                mode="date"
                onConfirm={handleConfirm}
                onCancel={hideDatePicker}
                date={getDateObject(date)}
                locale="pt_BR"
                confirmTextIOS="Confirmar"
                cancelTextIOS="Cancelar"
                headerTextIOS="Selecione uma data"
            />

            {/* Modal do Scanner de QR Code */}
            <Modal
                visible={showScanner}
                animationType="slide"
                onRequestClose={closeScanner}
            >
                <SafeAreaView style={styles.scannerContainer}>
                    <View style={styles.scannerHeader}>
                        <TouchableOpacity 
                            style={styles.closeButton}
                            onPress={closeScanner}
                        >
                            <Ionicons name="close" size={28} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.scannerTitle}>Escanear QR Code</Text>
                        <View style={{ width: 28 }} />
                    </View>
                    
                    <View style={styles.cameraContainer}>
                        {!permission ? (
                            <View style={styles.permissionContainer}>
                                <Text style={styles.permissionText}>Solicitando permissão da câmera...</Text>
                            </View>
                        ) : !permission.granted ? (
                            <View style={styles.permissionContainer}>
                                <Ionicons name="camera-off" size={64} color="#999" />
                                <Text style={styles.permissionText}>Sem acesso à câmera</Text>
                                <TouchableOpacity 
                                    style={styles.permissionButton}
                                    onPress={requestPermission}
                                >
                                    <Text style={styles.permissionButtonText}>Permitir Acesso</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={styles.cameraWrapper}>
                                <CameraView
                                    style={styles.camera}
                                    facing="back"
                                    onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                                    barcodeScannerSettings={{
                                        barcodeTypes: ["qr"],
                                    }}
                                />
                                <View style={styles.scannerOverlay}>
                                    <View style={styles.scannerFrame}>
                                        <View style={[styles.corner, styles.cornerTopLeft]} />
                                        <View style={[styles.corner, styles.cornerTopRight]} />
                                        <View style={[styles.corner, styles.cornerBottomLeft]} />
                                        <View style={[styles.corner, styles.cornerBottomRight]} />
                                    </View>
                                    <Text style={styles.scannerInstructions}>
                                        Posicione o QR code da nota fiscal dentro do quadro
                                    </Text>
                                </View>
                            </View>
                        )}
                    </View>
                </SafeAreaView>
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
    typeSelector: {
        flexDirection: 'row',
        marginBottom: 24,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    typeButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'transparent',

    },
    typeButtonActive: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    typeButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,

    },
    form: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    boxForm: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: 16,
        marginTop: 16,
    },
    label: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
        marginTop: 16,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderColor: '#ddd',
        borderRadius: 8,

    },
    currencySymbol: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007AFF',
        marginRight: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16, backgroundColor: '#fafafa',
        textAlignVertical: 'top',
    },
    amountInput: {

        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 0,
        backgroundColor: 'transparent',
        fontSize: 38,
        fontWeight: '600',
        color: '#333',
    },    dateContainer: {
        marginBottom: 8,
    },
    dateInputContainer: {
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
    },
    dateInput: {
        backgroundColor: '#f8f8f8',
        color: '#333',
        fontWeight: '500',
        flex: 1,
    },
    calendarIcon: {
        position: 'absolute',
        right: 12,
        top: '50%',
        marginTop: -10,
    },
    dateButtons: {
        flexDirection: 'row', justifyContent: 'space-between',
        marginTop: 8,
    },
    dateButton: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
        marginHorizontal: 4,
        alignItems: 'center',
    },
    dateButtonActive: {
        backgroundColor: '#007AFF',
    },
    todayButton: {
        backgroundColor: '#4CAF50',
    },
    dateButtonText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
    }, dateButtonTextActive: {
        color: '#fff',
        fontWeight: '600',
    },
    todayButtonText: {
        color: '#fff',
    },    characterCount: {
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
        marginTop: 4,
        marginBottom: 8,
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    categoryItem: {
        width: '22%',
        alignItems: 'center',
        marginBottom: 16,
        padding: 8,
        borderRadius: 12,
    },
    categoryItemActive: {
        backgroundColor: '#f0f8ff',
    },
    categoryIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    categoryText: {
        fontSize: 12,
        color: '#333',
        textAlign: 'center',
        fontWeight: '500',
    },    categoryTextActive: {
        color: '#007AFF',
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: '#007AFF',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginTop: 32,
    },
    saveButtonDisabled: {
        backgroundColor: '#ccc',
        opacity: 0.6,
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
    clearButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        marginTop: 12,
    },
    clearButtonText: {
        color: '#666',
        fontSize: 14,
        fontWeight: '500',
        marginLeft: 8,
    },
    // Estilos do botão QR code
    qrButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#E3F2FD',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#007AFF',
        borderStyle: 'dashed',
    },
    qrButtonText: {
        color: '#007AFF',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
    },
    // Estilos da caixa de dados do QR code
    qrDataBox: {
        backgroundColor: '#F0F9FF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#00BB85',
    },
    qrDataHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 8,
    },
    qrDataTitle: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: '#00BB85',
    },
    qrDataLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: '#666',
        marginTop: 8,
    },
    qrDataScroll: {
        maxHeight: 120,
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 12,
        marginTop: 4,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    qrDataText: {
        fontSize: 12,
        color: '#333',
        fontFamily: 'monospace',
        lineHeight: 18,
    },
    copyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 6,
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#007AFF',
    },
    copyButtonText: {
        color: '#007AFF',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 6,
    },
    // Estilos do scanner
    scannerContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    scannerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
    },
    closeButton: {
        padding: 8,
    },
    scannerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
    },
    cameraContainer: {
        flex: 1,
    },
    cameraWrapper: {
        flex: 1,
        position: 'relative',
    },
    camera: {
        flex: 1,
    },
    scannerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scannerFrame: {
        width: 280,
        height: 280,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#00FF00',
        borderWidth: 4,
    },
    cornerTopLeft: {
        top: 0,
        left: 0,
        borderBottomWidth: 0,
        borderRightWidth: 0,
    },
    cornerTopRight: {
        top: 0,
        right: 0,
        borderBottomWidth: 0,
        borderLeftWidth: 0,
    },
    cornerBottomLeft: {
        bottom: 0,
        left: 0,
        borderTopWidth: 0,
        borderRightWidth: 0,
    },
    cornerBottomRight: {
        bottom: 0,
        right: 0,
        borderTopWidth: 0,
        borderLeftWidth: 0,
    },
    scannerInstructions: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 32,
        paddingHorizontal: 32,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: 16,
        borderRadius: 8,
    },
    permissionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1a1a1a',
        padding: 32,
    },
    permissionText: {
        color: '#fff',
        fontSize: 16,
        textAlign: 'center',
        marginTop: 16,
        marginBottom: 24,
    },
    permissionButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    permissionButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
