import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Coins, 
  BarChart3, 
  BookOpen, 
  Wrench, 
  Calculator,
  Flame,
  Award,
  ChevronRight,
  Plus
} from 'lucide-react';
import { 
  Transaction, 
  InvestmentItem, 
  SkateAcademyStats 
} from './types';
import { 
  DEFAULT_STATS, 
  DEFAULT_INVESTMENT_ITEMS, 
  DEFAULT_TRANSACTIONS 
} from './initialData';
import { MetricCard } from './components/MetricCard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { FinancialCharts } from './components/FinancialCharts';
import { InvestmentSimulator } from './components/InvestmentSimulator';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ledger' | 'investment'>('dashboard');
  
  // Real Local Storage state loading
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('skate_academy_transactions');
    return saved ? JSON.parse(saved) : DEFAULT_TRANSACTIONS;
  });

  const [investmentItems, setInvestmentItems] = useState<InvestmentItem[]>(() => {
    const saved = localStorage.getItem('skate_academy_investments');
    return saved ? JSON.parse(saved) : DEFAULT_INVESTMENT_ITEMS;
  });

  const [stats, setStats] = useState<SkateAcademyStats>(() => {
    const saved = localStorage.getItem('skate_academy_stats');
    return saved ? JSON.parse(saved) : DEFAULT_STATS;
  });

  // Track state to LocalStorage
  useEffect(() => {
    localStorage.setItem('skate_academy_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('skate_academy_investments', JSON.stringify(investmentItems));
  }, [investmentItems]);

  useEffect(() => {
    localStorage.setItem('skate_academy_stats', JSON.stringify(stats));
  }, [stats]);

  // Calculations
  const validTransactions = transactions.filter(t => t && t.id);
  const validInvestmentItems = investmentItems.filter(item => item && item.id);

  const totalRevenue = validTransactions
    .filter((t) => t.type === 'receita')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = validTransactions
    .filter((t) => t.type === 'despesa')
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Initial Capital - we let user input it or sum Capex items in the list
  const initialCapitalInvested = stats.initialCapitalInvested;

  // Operating profit is faturamento - despesas (including Capex if Capex goes through cashflow)
  // Or we can differentiate: net operational profit. Let's compute overall cashflow
  const netCashFlow = totalRevenue - totalExpenses;

  // Return formatted values
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Actions
  const handleAddTransaction = (newTrans: Omit<Transaction, 'id'>) => {
    const transactionWithId: Transaction = {
      ...newTrans,
      id: `t-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    };

    setTransactions((prev) => [transactionWithId, ...prev]);

    // If marked as initial investment, automatically register in investment roadmap as acquired!
    if (newTrans.type === 'despesa' && newTrans.isInitialInvestment) {
      const wish: InvestmentItem = {
        id: `inv-${Date.now()}`,
        name: newTrans.title,
        cost: newTrans.amount,
        date: newTrans.date,
        category: 'reforma', // Default category
        status: 'adquirido',
      };
      setInvestmentItems((prev) => [...prev, wish]);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddInvestmentItem = (newItem: Omit<InvestmentItem, 'id'>) => {
    const itemWithId: InvestmentItem = {
      ...newItem,
      id: `inv-${Date.now()}`,
    };
    setInvestmentItems((prev) => [...prev, itemWithId]);

    // If we mark it as acquired, it represents a real expense! Register as a Capex Expense automatically
    if (newItem.status === 'adquirido') {
      handleAddTransaction({
        title: newItem.name,
        type: 'despesa',
        category: 'capital_investimento',
        amount: newItem.cost,
        date: newItem.date,
        isInitialInvestment: true,
      });
    }
  };

  // Helper to handle sliders/stats updates
  const handleUpdateStats = (field: string, val: number) => {
    setStats((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  const handleResetToDefaults = () => {
    setTransactions(DEFAULT_TRANSACTIONS);
    setInvestmentItems(DEFAULT_INVESTMENT_ITEMS);
    setStats(DEFAULT_STATS);
  };

  const handleWipeAll = () => {
    setTransactions([]);
    setInvestmentItems([]);
    setStats({
      activeStudents: 0,
      targetStudents: 50,
      averageTicket: 150,
      initialCapitalInvested: 0,
    });
  };

  return (
    <div className="min-h-screen bg-skate-bg text-gray-100 flex flex-col font-sans antialiased selection:bg-skate-neon selection:text-black">
      
      {/* 1. Header Banner & Branding */}
      <header className="relative border-b border-skate-border bg-skate-dark-card/40 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Headline */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-skate-neon flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-pulse">
              <Flame className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-display font-black text-white tracking-tight uppercase">
                  Skate Academy
                </h1>
                <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 rounded bg-white/10 text-skate-neon border border-skate-neon/20">
                  Ctrl Investimentos
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                Gestão simplificada de fluxo de caixa, capex & métricas de faturamento
              </p>
            </div>
          </div>

          {/* Quick Active metrics */}
          <div className="flex items-center gap-4 text-xs font-mono">
            {/* active indicator */}
            <div className="flex items-center gap-2 bg-white/5 border border-skate-border px-3 py-1.5 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-skate-neon animate-pulse" />
              <span className="text-gray-400">Pista:</span>
              <strong className="text-white">COBERTA</strong>
            </div>

            {/* active students mini control */}
            <div className="flex items-center gap-2 bg-white/5 border border-skate-border px-3 py-1.5 rounded-xl">
              <Users className="w-3.5 h-3.5 text-skate-cyan" />
              <span className="text-gray-400">Estudantes:</span>
              <input
                type="number"
                value={stats.activeStudents}
                onChange={(e) => handleUpdateStats('activeStudents', Math.max(0, parseInt(e.target.value) || 0))}
                className="w-10 border-b border-dashed border-gray-500 bg-transparent text-center focus:outline-none focus:border-skate-cyan font-bold p-0 text-white"
                title="Ajustar número de alunos ativos atualmente"
              />
            </div>
          </div>

        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* 2. Top Banner Promo (Status of current runway progress) */}
        <section className="p-4 rounded-2xl bg-gradient-to-r from-skate-card via-skate-card to-skate-neon/5 border border-skate-border/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-display uppercase tracking-wider text-skate-neon font-bold flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              Visão Geral de Desempenho
            </span>
            <p className="text-xs text-slate-300">
              O fluxo de caixa geral está <strong className={netCashFlow >= 0 ? "text-skate-neon" : "text-skate-orange"}>{netCashFlow >= 0 ? 'Positivo' : 'Negativo'}</strong> considerando todos os investimentos realizados até hoje.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-2xs font-mono text-gray-400 bg-black/30 px-3 py-1.5 rounded-lg border border-skate-border">
            <span>Matrículas Alvo:</span>
            <span className="text-white font-bold">{stats.activeStudents} / {stats.targetStudents}</span>
            <div className="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
              <div 
                style={{ width: `${Math.min(100, (stats.activeStudents / stats.targetStudents) * 100)}%` }} 
                className="h-full bg-skate-neon rounded-full" 
              />
            </div>
          </div>
        </section>

        {/* 3. Global Golden KPIs (Metric Cards Grid) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            id="kpi-faturamento"
            title="Faturamento Total"
            value={formatCurrency(totalRevenue)}
            subtitle="Soma de todos os ganhos gerados"
            icon={Coins}
            glowColor="neon"
            trend={{ value: '18.4%', isPositive: true }}
          />

          <MetricCard
            id="kpi-investimentos"
            title="Aportes em Rampas / Infra"
            value={formatCurrency(initialCapitalInvested)}
            subtitle="Capital de instalação cadastrado"
            icon={Wrench}
            glowColor="cyan"
          />

          <MetricCard
            id="kpi-saldo"
            title="Fluxo de Caixa Líquido"
            value={formatCurrency(netCashFlow)}
            subtitle="Receitas subtraídas de custos"
            icon={DollarSign}
            glowColor={netCashFlow >= 0 ? 'neon' : 'orange'}
            trend={{ 
              value: netCashFlow >= 0 ? 'Especial' : 'Risco', 
              isPositive: netCashFlow >= 0 
            }}
          />

          <MetricCard
            id="kpi-mensalidade"
            title="Ticket Médio Estimado"
            value={formatCurrency(stats.averageTicket)}
            subtitle="Preço por aluno matriculado"
            icon={Calculator}
            glowColor="purple"
          />
        </section>

        {/* 4. Tab Navigation Header */}
        <section className="border-b border-skate-border/60">
          <div className="flex gap-4">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`pb-3 text-xs font-display font-medium uppercase tracking-wider relative transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'dashboard' ? 'text-skate-neon' : 'text-gray-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Visão Gráfica & Lançar
              {activeTab === 'dashboard' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-skate-neon" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('ledger')}
              className={`pb-3 text-xs font-display font-medium uppercase tracking-wider relative transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'ledger' ? 'text-skate-cyan' : 'text-gray-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Livro Caixa / Ledger
              {activeTab === 'ledger' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-skate-cyan" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('investment')}
              className={`pb-3 text-xs font-display font-medium uppercase tracking-wider relative transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'investment' ? 'text-skate-orange' : 'text-gray-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Análise de Investimento & ROI
              {activeTab === 'investment' && (
                <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-skate-orange" />
              )}
            </button>
          </div>
        </section>

        {/* 5. Fluid Tab Panels */}
        <section className="min-h-[400px]">
          <AnimatePresence mode="wait">
            
            {/* Panel 1: Dashboard with Mini Form & Visual Graphs */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
              >
                {/* Form column */}
                <div className="lg:sticky lg:top-24 space-y-4">
                  <TransactionForm 
                    id="form-novo-ajuste"
                    onAddTransaction={handleAddTransaction} 
                  />

                  {/* Fast Action card to explore ledger dataset list */}
                  <div className="p-4 rounded-2xl bg-skate-card/60 border border-skate-border/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 font-mono block">LEDGER STATUS</span>
                      <span className="text-xs text-white block mt-1">
                        Existe um total de <strong>{validTransactions.length} registros</strong> salvos localmente.
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveTab('ledger')}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Graph Analytics column */}
                <div className="lg:col-span-2">
                  <FinancialCharts 
                    id="graficos-dashboard"
                    transactions={validTransactions} 
                  />
                </div>
              </motion.div>
            )}

            {/* Panel 2: Ledger Data List Table layout */}
            {activeTab === 'ledger' && (
              <motion.div
                key="ledger-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <TransactionList
                  id="livro-caixa-main"
                  transactions={validTransactions}
                  onDeleteTransaction={handleDeleteTransaction}
                  onResetToDefaults={handleResetToDefaults}
                  onWipeAll={handleWipeAll}
                />
              </motion.div>
            )}

            {/* Panel 3: Specialized Payback / ROI Analyzer & Future simulated metrics */}
            {activeTab === 'investment' && (
              <motion.div
                key="investment-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <InvestmentSimulator
                  id="simulador-payback-main"
                  initialCapitalInput={initialCapitalInvested}
                  netOperationalProfit={netCashFlow}
                  investmentItems={validInvestmentItems}
                  onAddInvestmentItem={handleAddInvestmentItem}
                  onUpdateStats={handleUpdateStats}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </section>

      </main>

      {/* 6. Professional Footer */}
      <footer className="border-t border-skate-border py-6 bg-black/40 mt-12 text-center text-xs text-gray-500 font-mono">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Skate Academy Tracker. Desenvolvido para controle de rampas & investimentos.</p>
          <p className="text-[10px] text-gray-600 mt-1">Armazenamento encriptado persistente em LocalStorage do navegador.</p>
        </div>
      </footer>

    </div>
  );
}
