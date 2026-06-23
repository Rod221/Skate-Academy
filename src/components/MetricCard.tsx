import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  glowColor?: 'neon' | 'cyan' | 'orange' | 'purple';
  id: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  glowColor = 'neon',
  id,
}) => {
  const glowClasses = {
    neon: 'hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] border-skate-neon/20',
    cyan: 'hover:shadow-[0_0_20px_rgba(14,165,233,0.15)] border-skate-cyan/20',
    orange: 'hover:shadow-[0_0_20px_rgba(244,63,94,0.15)] border-skate-orange/20',
    purple: 'hover:shadow-[0_0_20px_rgba(168,85,247,0.15)] border-purple-500/20',
  };

  const textGradientClasses = {
    neon: 'text-skate-neon drop-shadow-[0_2px_8px_rgba(99,102,241,0.2)]',
    cyan: 'text-skate-cyan drop-shadow-[0_2px_8px_rgba(14,165,233,0.2)]',
    orange: 'text-skate-orange drop-shadow-[0_2px_8px_rgba(244,63,94,0.2)]',
    purple: 'text-purple-400 drop-shadow-[0_2px_8px_rgba(168,85,247,0.2)]',
  };

  const iconBgClasses = {
    neon: 'bg-skate-neon/10 text-skate-neon',
    cyan: 'bg-skate-cyan/10 text-skate-cyan',
    orange: 'bg-skate-orange/10 text-skate-orange',
    purple: 'bg-purple-500/10 text-purple-400',
  };

  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, cubicBezier: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, scale: 1.01 }}
      className={`relative p-5 rounded-2xl bg-skate-card/90 border transition-all duration-300 ${glowClasses[glowColor]} overflow-hidden group`}
    >
      {/* Background radial highlight */}
      <div className="absolute right-0 top-0 w-32 h-32 bg-gradient-to-br from-white/3 to-transparent rounded-full -mr-8 -mt-8 pointer-events-none group-hover:scale-110 transition-transform duration-300" />
      
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs font-display tracking-widest text-gray-400 uppercase font-medium">
            {title}
          </p>
          <h3 className={`text-3xl font-mono font-bold tracking-tight ${textGradientClasses[glowColor]}`}>
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-xl ${iconBgClasses[glowColor]} transition-transform duration-300 group-hover:rotate-12`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        {subtitle && (
          <span className="text-xs text-gray-400 font-light truncate max-w-[70%]">
            {subtitle}
          </span>
        )}
        
        {trend && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-medium ${
              trend.isPositive
                ? 'bg-emerald-500/15 text-emerald-400'
                : 'bg-rose-500/15 text-rose-400'
            }`}
          >
            {trend.isPositive ? '+' : ''}
            {trend.value}
          </span>
        )}
      </div>
    </motion.div>
  );
};
