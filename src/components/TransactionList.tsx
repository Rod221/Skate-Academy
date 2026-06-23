import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Trash2, 
  FileSpreadsheet, 
  RefreshCw, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Filter, 
  Calendar,
  X
} from 'lucide-react';
import { 
  Transaction, 
  INCOME_CATEGORY_LABELS, 
  EXPENSE_CATEGORY_LABELS,
  IncomeCategory,
  ExpenseCategory
} from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onResetToDefaults: () => void;
  onWipeAll: () => void;
  id: string;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onDeleteTransaction,
  onResetToDefaults,
  onWipeAll,
  id,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'receita' | 'despesa'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showConfirmModal, setShowConfirmModal] = useState<'reset' | 'wipe' | null>(null);

  // Filter out any invalid items
  const validTransactions = transactions.filter(t => t && t.id);

  // Gather unique categories present in current transactions to enable smart filtering
  const existingCategories = Array.from(new Set(validTransactions.map(t => t.category)));

  // Filter & Search Logic
  const filteredTransactions = validTransactions
    .filter((t) => {
      // Type filter
      if (filterType !== 'all' && t.type !== filterType) return false;
      
      // Category filter
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;

      // Search term (case-insensitive on Title, Notes and Category Label)
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const isInTitle = t.title.toLowerCase().includes(query);
        const isInNotes = t.notes?.toLowerCase().includes(query) || false;
        
        let belongsToLabel = false;
        if (t.type === 'receita') {
          belongsToLabel = INCOME_CATEGORY_LABELS[t.category as keyof typeof INCOME_CATEGORY_LABELS]?.label
            .toLowerCase()
            .includes(query) || false;
        } else {
          belongsToLabel = EXPENSE_CATEGORY_LABELS[t.category as keyof typeof EXPENSE_CATEGORY_LABELS]?.label
            .toLowerCase()
            .includes(query) || false;
        }

        return isInTitle || isInNotes || belongsToLabel;
      }

      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Latest first

  // Format currencies
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Get details about a category
  const getCategoryDetails = (type: 'receita' | 'despesa', cat: string) => {
    if (type === 'receita') {
      return INCOME_CATEGORY_LABELS[cat as keyof typeof INCOME_CATEGORY_LABELS] || { label: cat, color: '#6b7280' };
    }
    return EXPENSE_CATEGORY_LABELS[cat as keyof typeof EXPENSE_CATEGORY_LABELS] || { label: cat, color: '#6b7280' };
  };

  // Export to CSV helper
  const handleExportToCSV = () => {
    if (validTransactions.length === 0) return;
    
    // Header
    const csvContent = [
      ['ID', 'Titulo', 'Tipo', 'Categoria', 'Valor (R$)', 'Data', 'Observacoes', 'Investimento Inicial (Infra)']
    ];

    // Rows
    validTransactions.forEach((t) => {
      const catLabel = t.type === 'receita' 
        ? INCOME_CATEGORY_LABELS[t.category as keyof typeof INCOME_CATEGORY_LABELS]?.label || t.category
        : EXPENSE_CATEGORY_LABELS[t.category as keyof typeof EXPENSE_CATEGORY_LABELS]?.label || t.category;

      csvContent.push([
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        t.type === 'receita' ? 'Receita' : 'Despesa',
        `"${catLabel}"`,
        t.amount.toString(),
        t.date,
        t.notes ? `"${t.notes.replace(/"/g, '""')}"` : '',
        t.type === 'despesa' && t.isInitialInvestment ? 'Sim' : 'Nao'
      ]);
    });

    // Construct download link
    const csvString = csvContent.map((e) => e.join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `financeiro_skate_academy_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id={id} className="space-y-4">
      {/* Search & Bulk Tools Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-skate-card border border-skate-border">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-500 w-4 h-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Pesquisar lançamentos ou notas..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-skate-bg/85 border border-skate-border text-sm text-white focus:outline-none focus:border-skate-neon transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-3 hover:text-white text-gray-500 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportToCSV}
            disabled={validTransactions.length === 0}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-skate-bg text-gray-300 text-xs font-semibold hover:text-white border border-skate-border hover:border-gray-600 disabled:opacity-40 disabled:pointer-events-none transition-all cursor-pointer"
            title="Exportar dados para Excel/CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Exportar CSV
          </button>

          <button
            onClick={() => setShowConfirmModal('reset')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-skate-bg text-gray-300 text-xs font-semibold hover:text-white border border-skate-border hover:border-gray-600 transition-all cursor-pointer"
            title="Restaurar dados padrão para demonstração"
          >
            <RefreshCw className="w-4 h-4 text-skate-neon" />
            Resetar Padrão
          </button>

          <button
            onClick={() => setShowConfirmModal('wipe')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-skate-bg text-gray-300 text-xs font-semibold hover:text-rose-400 border border-skate-border hover:border-rose-900/30 transition-all cursor-pointer"
            title="Limpar todos os registros"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            Limpar Tudo
          </button>
        </div>
      </div>

      {/* Primary Table Box */}
      <div className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Filter className="w-4.5 h-4.5 text-skate-neon" />
            Livro de Lançamentos ({filteredTransactions.length})
          </h3>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Type Switcher */}
            <div className="flex bg-skate-bg p-0.5 rounded-lg border border-skate-border">
              {(['all', 'receita', 'despesa'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setFilterType(type);
                    setFilterCategory('all');
                  }}
                  className={`px-3 py-1 rounded-md text-2xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    filterType === type
                      ? type === 'receita'
                        ? 'bg-skate-neon/20 text-skate-neon'
                        : type === 'despesa'
                        ? 'bg-skate-orange/20 text-skate-orange'
                        : 'bg-white/10 text-white'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {type === 'all' ? 'Tudo' : type === 'receita' ? 'Entradas' : 'Saídas'}
                </button>
              ))}
            </div>

            {/* Category Filter */}
            {existingCategories.length > 0 && (
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-skate-bg border border-skate-border text-[11px] text-gray-300 focus:outline-none focus:border-skate-neon cursor-pointer"
              >
                <option value="all">Todas Categorias</option>
                {existingCategories.map((catString) => {
                  // Determine label
                  const details = INCOME_CATEGORY_LABELS[catString as IncomeCategory] || 
                                  EXPENSE_CATEGORY_LABELS[catString as ExpenseCategory];
                  return (
                    <option key={catString} value={catString}>
                      {details?.label || catString}
                    </option>
                  );
                })}
              </select>
            )}
          </div>
        </div>

        {/* Dynamic transaction list */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-skate-border/70 text-gray-400 text-xs font-display tracking-wider uppercase font-semibold">
                <th className="pb-3 text-[10px] pl-2">Tipo</th>
                <th className="pb-3 text-[10px]">Descrição / Data</th>
                <th className="pb-3 text-[10px]">Categoria</th>
                <th className="pb-3 text-[10px]">Classe de Custo</th>
                <th className="pb-3 text-[10px] text-right pr-4">Valor</th>
                <th className="pb-3 text-[10px] text-center w-12">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-skate-border/30 text-sm">
              <AnimatePresence initial={false}>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-gray-500 font-sans">
                      Nenhum lançamento corresponde aos filtros atuais.
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((t) => {
                    const isIncome = t.type === 'receita';
                    const catInfo = getCategoryDetails(t.type, t.category);
                    
                    return (
                      <motion.tr
                        key={t.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="hover:bg-skate-bg/40 font-sans transition-colors group"
                      >
                        {/* Type Icon Badge */}
                        <td className="py-3.5 pl-2">
                          <span
                            className={`inline-flex items-center justify-center p-1.5 rounded-lg ${
                              isIncome 
                                ? 'bg-skate-neon/10 text-skate-neon' 
                                : t.isInitialInvestment 
                                ? 'bg-skate-cyan/10 text-skate-cyan'
                                : 'bg-skate-orange/10 text-skate-orange'
                            }`}
                          >
                            {isIncome ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                          </span>
                        </td>

                        {/* Title & Date */}
                        <td className="py-3.5">
                          <div className="font-semibold text-white group-hover:text-skate-neon transition-colors">
                            {t.title}
                          </div>
                          <div className="text-2xs text-gray-400 mt-1 flex items-center gap-1.5 font-sans">
                            <Calendar className="w-3 h-3 text-gray-500" />
                            {new Date(t.date).toLocaleDateString('pt-BR', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                            {t.notes && (
                              <span className="text-gray-500 italic max-w-xs truncate" title={t.notes}>
                                — "{t.notes}"
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Category Name Tag */}
                        <td className="py-3.5">
                          <span
                            style={{ 
                              borderColor: `${catInfo.color}30`, 
                              color: catInfo.color,
                              backgroundColor: `${catInfo.color}08`
                            }}
                            className="inline-flex text-2xs px-2.5 py-0.5 rounded-full border font-mono font-medium"
                          >
                            {catInfo.label}
                          </span>
                        </td>

                        {/* Cost Category (Operational vs Investment) */}
                        <td className="py-3.5">
                          {isIncome ? (
                            <span className="text-[10px] text-gray-500 font-mono">Entrada de Caixa</span>
                          ) : t.isInitialInvestment ? (
                            <span className="text-[10px] font-bold text-skate-cyan font-mono uppercase bg-skate-cyan/10 px-1.5 py-0.5 rounded">
                              Capex / Infraestrutura
                            </span>
                          ) : (
                            <span className="text-[10px] text-gray-400 font-mono">Custo Operacional</span>
                          )}
                        </td>

                        {/* Values with sign representation */}
                        <td className={`py-3.5 text-right pr-4 font-mono font-bold ${
                          isIncome 
                            ? 'text-skate-neon' 
                            : t.isInitialInvestment 
                            ? 'text-skate-cyan'
                            : 'text-skate-orange'
                        }`}>
                          {isIncome ? '+' : '—'} {formatCurrency(t.amount)}
                        </td>

                        {/* Row Action (Delete) */}
                        <td className="py-3.5 text-center">
                          <button
                            onClick={() => onDeleteTransaction(t.id)}
                            className="p-1.5 rounded-lg bg-transparent text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-40 group-hover:opacity-100 cursor-pointer"
                            title="Deletar este registro"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Action Modals overlay */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-filter backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-sm p-6 rounded-2xl bg-skate-card border border-skate-border text-center space-y-4"
          >
            <div className="mx-auto w-12 h-12 bg-skate-orange/10 text-skate-orange flex items-center justify-center rounded-full">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <div className="space-y-1">
              <h4 className="text-md font-display font-bold text-white">
                {showConfirmModal === 'reset' ? 'Confirmar Restauração?' : 'Confirmar Exclusão Total?'}
              </h4>
              <p className="text-xs text-gray-400 font-sans leading-relaxed">
                {showConfirmModal === 'reset'
                  ? 'Isso substituirá todos os seus lançamentos atuais e restaurará os dados demonstrativos do skatepark.'
                  : 'Esta ação é irreversível. Todos os lançamentos salvos serão apagados do armazenamento local.'}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(null)}
                className="flex-1 py-2 rounded-xl bg-skate-bg border border-skate-border text-xs text-gray-400 hover:text-white transition-all cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (showConfirmModal === 'reset') onResetToDefaults();
                  else onWipeAll();
                  setShowConfirmModal(null);
                }}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold text-white transition-all cursor-pointer ${
                  showConfirmModal === 'reset' ? 'bg-skate-neon text-black font-bold' : 'bg-red-500 hover:bg-red-600'
                }`}
              >
                {showConfirmModal === 'reset' ? 'Restaurar' : 'Deletar Tudo'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
