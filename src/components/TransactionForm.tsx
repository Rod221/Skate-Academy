import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PlusCircle, Sparkles, AlertCircle, ShoppingBag } from 'lucide-react';
import { 
  Transaction, 
  TransactionType, 
  IncomeCategory, 
  ExpenseCategory, 
  INCOME_CATEGORY_LABELS, 
  EXPENSE_CATEGORY_LABELS 
} from '../types';

interface TransactionFormProps {
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  id: string;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAddTransaction, id }) => {
  const [type, setType] = useState<TransactionType>('receita');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [isInitialInvestment, setIsInitialInvestment] = useState(false);
  const [error, setError] = useState('');

  // Set default category on type change
  React.useEffect(() => {
    if (type === 'receita') {
      setCategory('mensalidade');
    } else {
      setCategory('aluguel');
      setIsInitialInvestment(false);
    }
  }, [type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Insira um nome/título para o lançamento.');
      return;
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Insira um valor numérico válido maior que zero.');
      return;
    }

    if (!category) {
      setError('Selecione uma categoria válida.');
      return;
    }

    onAddTransaction({
      title: title.trim(),
      type,
      category: category as IncomeCategory | ExpenseCategory,
      amount: parsedAmount,
      date,
      notes: notes.trim() || undefined,
      isInitialInvestment: type === 'despesa' ? isInitialInvestment : false,
    });

    // Reset fields except date and type to sustain rapid entries
    setTitle('');
    setAmount('');
    setNotes('');
    setIsInitialInvestment(false);
    
    // Quick focus scroll back or positive feedback can be seen visually
  };

  const isExpense = type === 'despesa';

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 rounded-2xl bg-skate-card/95 border border-skate-border glass-panel shadow-xl"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <PlusCircle className="text-skate-neon w-5 h-5" />
            Publicar Novo Lançamento
          </h2>
          <p className="text-xs text-gray-400 mt-1">Registrar fluxo de caixa e aportes na pista</p>
        </div>
        <div className="flex bg-skate-bg p-1 rounded-xl border border-skate-border">
          <button
            type="button"
            onClick={() => setType('receita')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium font-display transition-all ${
              type === 'receita'
                ? 'bg-skate-neon text-black font-semibold shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Faturamento (+)
          </button>
          <button
            type="button"
            onClick={() => setType('despesa')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium font-display transition-all ${
              type === 'despesa'
                ? 'bg-skate-orange text-white font-semibold shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Saída/Despesa (-)
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Título */}
        <div>
          <label className="block text-xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
            Descrição do Lançamento
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={isExpense ? 'Ex: Compra de compensado para Rampas' : 'Ex: Matrícula de Aluno Novo'}
            className="w-full px-4 py-2.5 rounded-xl bg-skate-bg/85 border border-skate-border text-sm text-white focus:outline-none focus:border-skate-neon focus:ring-1 focus:ring-skate-neon/40 placeholder-gray-500 transition-all font-sans"
          />
        </div>

        {/* Amount & Date Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
              Valor (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-gray-500 text-sm font-mono font-medium">R$</span>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-skate-bg/85 border border-skate-border text-sm text-white focus:outline-none focus:border-skate-neon focus:ring-1 focus:ring-skate-neon/40 placeholder-gray-500 transition-all font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
              Data do Lançamento
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-skate-bg/85 border border-skate-border text-sm text-white focus:outline-none focus:border-skate-neon focus:ring-1 focus:ring-skate-neon/40 transition-all font-sans"
            />
          </div>
        </div>

        {/* Category Choice */}
        <div>
          <label className="block text-xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
            Categoria Financeira
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-skate-bg/85 border border-skate-border text-sm text-white focus:outline-none focus:border-skate-neon focus:ring-1 focus:ring-skate-neon/40 transition-all font-sans cursor-pointer"
          >
            {isExpense
              ? Object.entries(EXPENSE_CATEGORY_LABELS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))
              : Object.entries(INCOME_CATEGORY_LABELS).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
          </select>
        </div>

        {/* Investment Helper Flag (Only for Expense) */}
        {isExpense && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-skate-bg/50 border border-skate-border rounded-xl flex items-center justify-between"
          >
            <div className="flex items-start gap-2">
              <ShoppingBag className="w-4.5 h-4.5 text-skate-orange shrink-0 mt-0.5" />
              <div>
                <span className="text-xs text-white font-medium block">
                  Custo de Infraestrutura / Lançamento?
                </span>
                <span className="text-[10px] text-gray-400 block mt-0.5">
                  Marcar se faz parte do Investimento Inicial para calcular o payback (ROI).
                </span>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isInitialInvestment}
                onChange={(e) => setIsInitialInvestment(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-500 after:border after:rounded-full after:h-4 after:width-4 after:transition-all peer-checked:bg-skate-orange"></div>
            </label>
          </motion.div>
        )}

        {/* Observações */}
        <div>
          <label className="block text-xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
            Notas / Observações (Opcional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex: Nota fiscal Nº 4920, fornecido por SkatePark S.A."
            rows={2}
            className="w-full px-4 py-2.5 rounded-xl bg-skate-bg/85 border border-skate-border text-sm text-white focus:outline-none focus:border-skate-neon focus:ring-1 focus:ring-skate-neon/40 placeholder-gray-500 transition-all font-sans resize-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className={`w-full py-3 rounded-xl font-display font-semibold text-sm transition-all focus:outline-none flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.98] ${
            isExpense
              ? 'bg-skate-orange hover:bg-skate-orange/90 text-white hover:shadow-orange-500/10'
              : 'bg-skate-neon hover:bg-skate-neon/90 text-black hover:shadow-skate-neon/10 font-bold'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          {isExpense ? 'Publicar Gasto / Investimento' : 'Publicar Ganho / Receita'}
        </button>
      </form>
    </motion.div>
  );
};
