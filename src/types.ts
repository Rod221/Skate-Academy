export type TransactionType = 'receita' | 'despesa';

export type IncomeCategory =
  | 'mensalidade'
  | 'aula_particular'
  | 'campeonato'
  | 'venda_produtos'
  | 'patrocinio'
  | 'outros_ganhos';

export type ExpenseCategory =
  | 'aluguel'
  | 'instrutores'
  | 'equipamentos'
  | 'manutencao'
  | 'marketing'
  | 'energia_agua'
  | 'capital_investimento'
  | 'outras_despesas';

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  category: IncomeCategory | ExpenseCategory;
  amount: number;
  date: string; // ISO String or YYYY-MM-DD
  notes?: string;
  isInitialInvestment?: boolean; // Flag if this is part of the initial launch construction cost
}

export interface InvestmentItem {
  id: string;
  name: string;
  cost: number;
  date: string;
  category: 'rampa' | 'obstaculo' | 'seguranca' | 'reforma' | 'outros';
  status: 'adquirido' | 'planejado';
}

export interface SkateAcademyStats {
  activeStudents: number;
  targetStudents: number;
  averageTicket: number;
  initialCapitalInvested: number;
}

export const INCOME_CATEGORY_LABELS: Record<IncomeCategory, { label: string; color: string }> = {
  mensalidade: { label: 'Mensalidades / Matrícula', color: '#10b981' }, // emerald
  aula_particular: { label: 'Aulas Particulares', color: '#0ea5e9' }, // cyan
  campeonato: { label: 'Campeonatos & Eventos', color: '#3b82f6' }, // blue
  venda_produtos: { label: 'Venda de Equipamentos', color: '#6366f1' }, // Indigo
  patrocinio: { label: 'Patrocínios', color: '#ec4899' }, // pink
  outros_ganhos: { label: 'Outras Receitas', color: '#6b7280' }, // gray
};

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, { label: string; color: string }> = {
  aluguel: { label: 'Aluguel do Galpão', color: '#f43f5e' }, // rose
  instrutores: { label: 'Treinadores e Staff', color: '#f97316' }, // orange
  equipamentos: { label: 'Equipamentos (Shapes/Rodas)', color: '#eab308' }, // yellow
  manutencao: { label: 'Manutenção de Rampas', color: '#ef4444' }, // red
  marketing: { label: 'Marketing e Anúncios', color: '#a855f7' }, // purple-dark
  energia_agua: { label: 'Água e Luz', color: '#0ea5e9' }, // sky
  capital_investimento: { label: 'Obras & Infraestrutura', color: '#14b8a6' }, // teal
  outras_despesas: { label: 'Outros Custos', color: '#9ca3af' }, // gray
};

export const INVESTMENT_CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  rampa: { label: 'Rampas / Halfpipes', color: '#6366f1' },
  obstaculo: { label: 'Obstáculos (Caixas/Corrimão)', color: '#0ea5e9' },
  seguranca: { label: 'Kits de Segurança (Capacetes)', color: '#fb923c' },
  reforma: { label: 'Reforma do Galpão (Piso)', color: '#2dd4bf' },
  outros: { label: 'Equipamentos Diversos', color: '#94a3b8' },
};
