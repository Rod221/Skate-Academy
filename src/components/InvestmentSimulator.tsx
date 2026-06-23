import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  PiggyBank, 
  Percent, 
  HelpCircle, 
  TrendingUp, 
  Plus, 
  Coins, 
  Wrench,
  Gauge,
  CheckCircle2,
  Hourglass
} from 'lucide-react';
import { InvestmentItem, INVESTMENT_CATEGORY_LABELS } from '../types';

interface InvestmentSimulatorProps {
  initialCapitalInput: number;
  netOperationalProfit: number;
  investmentItems: InvestmentItem[];
  onAddInvestmentItem: (item: Omit<InvestmentItem, 'id'>) => void;
  onUpdateStats: (field: string, val: number) => void;
  id: string;
}

export const InvestmentSimulator: React.FC<InvestmentSimulatorProps> = ({
  initialCapitalInput,
  netOperationalProfit,
  investmentItems,
  onAddInvestmentItem,
  onUpdateStats,
  id,
}) => {
  // Simulator Sliders State
  const [simStudents, setSimStudents] = useState(40);
  const [simPrice, setSimPrice] = useState(150);
  const [simFixedCosts, setSimFixedCosts] = useState(3800); // aluguel + instrutor + marketing

  // Wishlist addition state
  const [wishlistItemName, setWishlistItemName] = useState('');
  const [wishlistItemCost, setWishlistItemCost] = useState('');
  const [wishlistItemCategory, setWishlistItemCategory] = useState<'rampa' | 'obstaculo' | 'seguranca' | 'reforma' | 'outros'>('rampa');

  // ROI calculations
  // ROI = Net Profit / Cost of Investment * 100
  const roiValue = initialCapitalInput > 0 ? (netOperationalProfit / initialCapitalInput) * 100 : 0;
  
  // Payback Progress %
  const paybackProgress = initialCapitalInput > 0 
    ? Math.min(100, Math.max(0, (netOperationalProfit / initialCapitalInput) * 100)) 
    : 0;

  // Simulate monthly cash flow
  const simulatedRevenue = simStudents * simPrice;
  const simulatedProfit = simulatedRevenue - simFixedCosts;
  
  // Months until simulator profit covers initial investment
  const simulatedMonthsToPayback = simulatedProfit > 0 
    ? (initialCapitalInput / simulatedProfit).toFixed(1) 
    : 'Infinito';

  const handleAddWishlist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishlistItemName.trim()) return;
    const cost = parseFloat(wishlistItemCost);
    if (isNaN(cost) || cost <= 0) return;

    onAddInvestmentItem({
      name: wishlistItemName.trim(),
      cost,
      category: wishlistItemCategory,
      date: new Date().toISOString().split('T')[0],
      status: 'planejado',
    });

    setWishlistItemName('');
    setWishlistItemCost('');
  };

  const acquiredItems = investmentItems.filter(item => item && item.status === 'adquirido');
  const plannedItems = investmentItems.filter(item => item && item.status === 'planejado');

  const totalAcquiredCost = acquiredItems.reduce((acc, curr) => acc + curr.cost, 0);
  const totalPlannedCost = plannedItems.reduce((acc, curr) => acc + curr.cost, 0);

  // Sync state stats back if user changes initial capital invested
  const handleCapitalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      onUpdateStats('initialCapitalInvested', val);
    }
  };

  return (
    <div id={id} className="space-y-6">
      
      {/* 1. Header Cards Grid for ROI & Realized Payback */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* CapEx Tracking Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-skate-card border border-skate-border glass-panel relative overflow-hidden"
        >
          <div className="absolute right-0 bottom-0 text-white/5 font-display font-black text-6xl select-none -mb-2">
            CAPEX
          </div>
          <p className="text-2xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
            Investimento Inicial Realizado
          </p>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-gray-500 font-mono text-sm">R$</span>
            <input
              type="number"
              value={initialCapitalInput === 0 ? '' : initialCapitalInput}
              onChange={handleCapitalChange}
              placeholder="0,00"
              className="text-2xl font-mono font-bold bg-transparent border-b border-dashed border-gray-600 focus:border-skate-neon text-white focus:outline-none w-40 p-0"
            />
          </div>
          <p className="text-xs text-gray-400 font-sans">
            Soma dos aportes iniciais em rampas, reformas e materiais de inauguração.
          </p>
          <div className="mt-4 pt-4 border-t border-skate-border flex justify-between items-center text-xs">
            <span className="text-gray-400 font-medium">Itens Adquiridos:</span>
            <span className="font-mono font-bold text-skate-cyan">{acquiredItems.length} obstáculos</span>
          </div>
        </motion.div>

        {/* ROI and Payback Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-skate-card border border-skate-border glass-panel relative overflow-hidden"
        >
          <p className="text-2xs font-display tracking-wider text-gray-400 uppercase font-medium mb-1">
            Status do Retorno (ROI)
          </p>
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-lg ${roiValue >= 100 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-skate-neon/10 text-skate-neon'}`}>
              <Percent className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-mono font-black text-white">
                {roiValue.toFixed(1)}%
              </span>
              <span className="text-2xs text-gray-400 ml-1 block font-sans">
                {roiValue >= 100 ? 'Investimento 100% Retornado!' : 'Amortização em andamento'}
              </span>
            </div>
          </div>

          {/* Payback bar */}
          <div className="space-y-1 mt-4">
            <div className="flex justify-between text-2xs font-mono">
              <span className="text-gray-400">Progresso de Amortização</span>
              <span className="text-skate-neon font-bold">{paybackProgress.toFixed(0)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
              <div 
                style={{ width: `${paybackProgress}%` }}
                className="h-full bg-gradient-to-r from-skate-cyan to-skate-neon transition-all duration-500 rounded-full"
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-sans">
              Lucro acumulado realizado: <strong className="text-white font-mono">R$ {netOperationalProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
            </p>
          </div>
        </motion.div>
      </div>

      {/* 2. Interactive Future Projection Simulator */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel"
      >
        <div className="flex items-center gap-2 mb-6">
          <Gauge className="w-5 h-5 text-skate-neon" />
          <div>
            <h3 className="text-md font-display font-bold text-white">Simulador de Expansão & Viabilidade</h3>
            <p className="text-xs text-gray-400">Projete lucros e o tempo de retorno ajustando matrículas e preços</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sliders Container */}
          <div className="lg:col-span-2 space-y-5">
            {/* Slider 1: Students */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-300 font-sans font-medium">Contratações de Alunos (Ativos)</span>
                <span className="font-mono font-bold text-skate-neon bg-skate-neon/10 px-2 py-0.5 rounded">
                  {simStudents} alunos
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="150"
                value={simStudents}
                onChange={(e) => setSimStudents(parseInt(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-skate-neon"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                <span>5 alunos</span>
                <span>150 alunos</span>
              </div>
            </div>

            {/* Slider 2: Ticket price */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-300 font-sans font-medium">Preço Médio da Mensalidade</span>
                <span className="font-mono font-bold text-skate-cyan bg-skate-cyan/10 px-2 py-0.5 rounded">
                  R$ {simPrice} / mês
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="350"
                step="10"
                value={simPrice}
                onChange={(e) => setSimPrice(parseInt(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-skate-cyan"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                <span>R$ 50/mês</span>
                <span>R$ 350/mês</span>
              </div>
            </div>

            {/* Slider 3: Operating fixed cost */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-300 font-sans font-medium">Despesas Fixas Mensais (Aluguel, Equipe etc.)</span>
                <span className="font-mono font-bold text-skate-orange bg-skate-orange/10 px-2 py-0.5 rounded">
                  R$ {simFixedCosts} / mês
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="15000"
                step="100"
                value={simFixedCosts}
                onChange={(e) => setSimFixedCosts(parseInt(e.target.value))}
                className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-skate-orange"
              />
              <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                <span>R$ 1.000/mês</span>
                <span>R$ 15.000/mês</span>
              </div>
            </div>
          </div>

          {/* Results Sideboard */}
          <div className="p-4 rounded-xl bg-skate-bg/85 border border-skate-border space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-2xs font-display tracking-widest text-gray-400 uppercase font-bold block">
                Simulação Mensal
              </span>

              {/* simulated revenue */}
              <div>
                <span className="text-2xs text-gray-400 block">Faturamento Projetado:</span>
                <span className="text-lg font-mono font-bold text-white block">
                  R$ {simulatedRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* simulated operating costs */}
              <div>
                <span className="text-2xs text-gray-400 block">Custos Fixos Deduzidos:</span>
                <span className="text-xs font-mono text-gray-400 block">
                  - R$ {simFixedCosts.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>

              {/* simulated profit */}
              <div className="pt-2 border-t border-skate-border/50">
                <span className="text-2xs text-gray-400 block">Fluxo Líquido Mensal:</span>
                <span className={`text-xl font-mono font-black block ${simulatedProfit >= 0 ? 'text-skate-neon' : 'text-skate-orange'}`}>
                  {simulatedProfit >= 0 ? '+' : ''} R$ {simulatedProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Simulated Payback timeframe */}
            <div className="pt-4 mt-2 border-t border-skate-border/50 flex items-center gap-3">
              <div className="p-2 justify-center rounded-lg bg-white/5 text-gray-300">
                <Hourglass className="w-5 h-5 text-skate-cyan" />
              </div>
              <div>
                <span className="text-2xs text-gray-400 block uppercase tracking-wider">Payback Esperado</span>
                <span className="text-sm font-mono font-bold text-white">
                  {simulatedProfit > 0 ? `${simulatedMonthsToPayback} meses` : 'Sob Demanda'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 3. Obstacles Wishlist & CapEx roadmap */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-6 rounded-2xl bg-skate-card border border-skate-border glass-panel"
      >
        <div className="flex items-center gap-2 mb-6">
          <Wrench className="w-5 h-5 text-skate-cyan" />
          <div>
            <h3 className="text-md font-display font-bold text-white">Roadmap de Obstáculos & Equipamentos</h3>
            <p className="text-xs text-gray-400">Adicione e controle novas rampas e compras planejadas para a pista</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Add investment form */}
          <div className="p-4 rounded-xl bg-skate-bg/60 border border-skate-border">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider mb-3">
              Planejar Nova Aquisição
            </h4>
            <form onSubmit={handleAddWishlist} className="space-y-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1">Nome do Equipamento/Rampa</label>
                <input
                  type="text"
                  required
                  value={wishlistItemName}
                  onChange={(e) => setWishlistItemName(e.target.value)}
                  placeholder="Ex: Spine de Madeira"
                  className="w-full px-3 py-1.5 rounded-lg bg-skate-card border border-skate-border text-xs text-white focus:outline-none focus:border-skate-cyan"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Custo Estimado (R$)</label>
                  <input
                    type="number"
                    required
                    value={wishlistItemCost}
                    onChange={(e) => setWishlistItemCost(e.target.value)}
                    placeholder="0,00"
                    className="w-full px-3 py-1.5 rounded-lg bg-skate-card border border-skate-border text-xs text-white focus:outline-none focus:border-skate-cyan font-mono"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-gray-400 block mb-1">Categoria</label>
                  <select
                    value={wishlistItemCategory}
                    onChange={(e) => setWishlistItemCategory(e.target.value as any)}
                    className="w-full px-2 py-2 rounded-lg bg-skate-card border border-skate-border text-xs text-white focus:outline-none focus:border-skate-cyan"
                  >
                    {Object.entries(INVESTMENT_CATEGORY_LABELS).map(([key, item]) => (
                      <option key={key} value={key}>{item.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-lg bg-skate-cyan hover:bg-skate-cyan/90 text-black font-semibold text-xs transition-all flex items-center justify-center gap-1.5 mt-2 cursor-pointer shadow-md"
              >
                <Plus className="w-4.5 h-4.5" />
                Planejar Compra
              </button>
            </form>
          </div>

          {/* List existing roadmap items */}
          <div className="xl:col-span-2 space-y-3">
            <h4 className="text-xs font-display font-bold text-white uppercase tracking-wider flex items-center justify-between">
              <span>Roadmap do Skatepark (Rampas & Obstáculos)</span>
              <span className="text-2xs font-normal text-gray-400 font-mono">
                Total Planejado: R$ {totalPlannedCost.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
              </span>
            </h4>

            {investmentItems.length === 0 ? (
              <p className="text-xs text-gray-500 font-sans py-4 text-center">Nenhum obstáculo cadastrado.</p>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {investmentItems.map((item) => {
                  const cat = INVESTMENT_CATEGORY_LABELS[item.category] || { label: item.category, color: '#94a3b8' };
                  const isAdquired = item.status === 'adquirido';

                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-skate-bg/40 border border-skate-border flex items-center justify-between gap-4 hover:border-gray-700 transition-colors"
                    >
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-white block">{item.name}</span>
                        <div className="flex items-center gap-2">
                          <span
                            style={{ borderColor: `${cat.color}30`, color: cat.color }}
                            className="text-[9px] px-1.5 rounded-full border bg-opacity-5 inline-block font-mono"
                          >
                            {cat.label}
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">
                            Cadastrado em: {new Date(item.date).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 flex items-center gap-3">
                        <div>
                          <span className="text-xs font-mono font-bold text-white block">
                            R$ {item.cost.toLocaleString('pt-BR')}
                          </span>
                          <span className={`text-[9px] uppercase font-bold block ${
                            isAdquired ? 'text-skate-neon' : 'text-amber-400'
                          }`}>
                            {isAdquired ? 'Ativo na pista' : 'Planejado'}
                          </span>
                        </div>
                        {isAdquired ? (
                          <CheckCircle2 className="w-4 h-4 text-skate-neon shrink-0" />
                        ) : (
                          <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
