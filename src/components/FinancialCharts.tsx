import React from 'react';
import { motion } from 'motion/react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { 
  Transaction, 
  INCOME_CATEGORY_LABELS, 
  EXPENSE_CATEGORY_LABELS,
  IncomeCategory,
  ExpenseCategory
} from '../types';
import { TrendingUp, PieChart as PieIcon, BarChart2 } from 'lucide-react';

interface FinancialChartsProps {
  transactions: Transaction[];
  id: string;
}

export const FinancialCharts: React.FC<FinancialChartsProps> = ({ transactions, id }) => {
  const validTransactions = transactions.filter(t => t && t.id);

  // Group by Month/Year for the Timeline Chart
  const getMonthlyTimelineData = () => {
    const monthlyGroups: Record<string, { monthLabel: string; mesKey: string; receita: number; despesa: number; lucro: number }> = {};
    
    // Sort transactions chronologically
    const sorted = [...validTransactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sorted.forEach((t) => {
      const dateObj = new Date(t.date);
      // We format to Localized Name or simple representation, e.g. "Mar/2026"
      const monthIndex = dateObj.getMonth();
      const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const year = dateObj.getFullYear();
      const label = `${monthNames[monthIndex]}/${year % 100}`;
      const mesKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;

      if (!monthlyGroups[mesKey]) {
        monthlyGroups[mesKey] = {
          monthLabel: label,
          mesKey,
          receita: 0,
          despesa: 0,
          lucro: 0,
        };
      }

      if (t.type === 'receita') {
        monthlyGroups[mesKey].receita += t.amount;
      } else {
        monthlyGroups[mesKey].despesa += t.amount;
      }
    });

    // Solve for profit and convert to ordered array
    return Object.values(monthlyGroups)
      .sort((a, b) => a.mesKey.localeCompare(b.mesKey))
      .map((item) => ({
        ...item,
        lucro: item.receita - item.despesa,
      }));
  };

  // Group Income by Categories
  const getIncomeCategoryData = () => {
    const dataObj: Record<string, number> = {};
    validTransactions
      .filter((t) => t.type === 'receita')
      .forEach((t) => {
        dataObj[t.category] = (dataObj[t.category] || 0) + t.amount;
      });

    return Object.entries(dataObj).map(([cat, amount]) => {
      const details = INCOME_CATEGORY_LABELS[cat as IncomeCategory] || { label: cat, color: '#6b7280' };
      return {
        name: details.label,
        value: Number(amount.toFixed(2)),
        color: details.color,
      };
    }).sort((a, b) => b.value - a.value);
  };

  // Group Expenses by Categories
  const getExpenseCategoryData = () => {
    const dataObj: Record<string, number> = {};
    validTransactions
      .filter((t) => t.type === 'despesa')
      .forEach((t) => {
        dataObj[t.category] = (dataObj[t.category] || 0) + t.amount;
      });

    return Object.entries(dataObj).map(([cat, amount]) => {
      const details = EXPENSE_CATEGORY_LABELS[cat as ExpenseCategory] || { label: cat, color: '#6b7280' };
      return {
        name: details.label,
        value: Number(amount.toFixed(2)),
        color: details.color,
      };
    }).sort((a, b) => b.value - a.value);
  };

  const timelineData = getMonthlyTimelineData();
  const incomeCategoryData = getIncomeCategoryData();
  const expenseCategoryData = getExpenseCategoryData();

  // Custom tooltips styling
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-skate-card border border-skate-border p-3.5 rounded-xl text-xs font-sans shadow-xl">
          <p className="font-display font-semibold text-gray-300 mb-1.5">{label}</p>
          {payload.map((p: any) => (
            <div key={p.name} className="flex items-center gap-6 py-0.5 justify-between">
              <span className="flex items-center gap-1.5 text-gray-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color || p.fill }} />
                {p.name}:
              </span>
              <span className="font-mono font-bold text-white">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.value)}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  const hasTimeline = timelineData.length > 0;

  return (
    <div id={id} className="space-y-6">
      {/* 1. Bar Chart Overview */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel"
      >
        <div className="flex items-center gap-2 mb-6">
          <BarChart2 className="w-5 h-5 text-skate-neon" />
          <div>
            <h3 className="text-md font-display font-bold text-white">Fluxo Mensal de Caixa</h3>
            <p className="text-xs text-gray-400">Faturamento Bruto contra Saídas Totais</p>
          </div>
        </div>

        {hasTimeline ? (
          <div className="w-full h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                <XAxis 
                  dataKey="monthLabel" 
                  stroke="#6b7280" 
                  fontSize={11} 
                  tickLine={false}
                  fontFamily="JetBrains Mono"
                />
                <YAxis 
                  stroke="#6b7280" 
                  fontSize={11} 
                  tickLine={false}
                  fontFamily="JetBrains Mono"
                  tickFormatter={(val) => `R$ ${val}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  wrapperStyle={{ fontSize: '11px', fontFamily: 'Inter', paddingTop: '15px' }}
                  iconType="circle"
                />
                <Bar name="Receitas" dataKey="receita" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar name="Despesas" dataKey="despesa" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[280px] flex items-center justify-center text-gray-500 text-xs">
            Registre ganhos ou saídas em meses separados para gerar a linha do tempo.
          </div>
        )}
      </motion.div>

      {/* Pie Charts Division Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Receitas pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel"
        >
          <div className="flex items-center gap-2 mb-6">
            <PieIcon className="w-5 h-5 text-skate-neon" />
            <div>
              <h3 className="text-md font-display font-bold text-white">Origem do Faturamento</h3>
              <p className="text-xs text-gray-400">Divisão proporcional das receitas</p>
            </div>
          </div>

          {incomeCategoryData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 h-[220px]">
              <div className="w-[180px] h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomTooltip />} />
                    <Pie
                      data={incomeCategoryData}
                      cx="55%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {incomeCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legends */}
              <div className="flex-1 space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {incomeCategoryData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs font-sans">
                    <span className="flex items-center gap-2 text-gray-400 truncate max-w-[140px]" title={item.name}>
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono font-bold text-white shrink-0 ml-2">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-500 text-xs">
              Nenhuma receita registrada
            </div>
          )}
        </motion.div>

        {/* Despesas pie chart */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel"
        >
          <div className="flex items-center gap-2 mb-6">
            <PieIcon className="w-5 h-5 text-skate-orange" />
            <div>
              <h3 className="text-md font-display font-bold text-white">Destinação de Despesas</h3>
              <p className="text-xs text-gray-400">Detalhamento para controle de custos</p>
            </div>
          </div>

          {expenseCategoryData.length > 0 ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 h-[220px]">
              <div className="w-[180px] h-[180px] shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomTooltip />} />
                    <Pie
                      data={expenseCategoryData}
                      cx="55%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {expenseCategoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legends */}
              <div className="flex-1 space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {expenseCategoryData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs font-sans">
                    <span className="flex items-center gap-2 text-gray-400 truncate max-w-[140px]" title={item.name}>
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono font-bold text-white shrink-0 ml-2">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(item.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-gray-500 text-xs text-center">
              Nenhuma despesa ou custo registrado
            </div>
          )}
        </motion.div>
      </div>

      {/* 4. Profit Line Tendency */}
      {hasTimeline && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel"
        >
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5 text-skate-cyan" />
            <div>
              <h3 className="text-md font-display font-bold text-white">Trajetória do Lucro de Caixa</h3>
              <p className="text-xs text-gray-400">Evolução do faturamento líquido deduzido dos custos de cada mês</p>
            </div>
          </div>

          <div className="w-full h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                <XAxis 
                  dataKey="monthLabel" 
                  stroke="#6b7280" 
                  fontSize={11} 
                  tickLine={false} 
                  fontFamily="JetBrains Mono"
                />
                <YAxis 
                  stroke="#6b7280" 
                  fontSize={11} 
                  tickLine={false} 
                  fontFamily="JetBrains Mono"
                  tickFormatter={(val) => `R$ ${val}`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  name="Resultado Líquido" 
                  type="monotone" 
                  dataKey="lucro" 
                  stroke="#0ea5e9" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#0B0F15', strokeWidth: 2, stroke: '#0ea5e9' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
};
