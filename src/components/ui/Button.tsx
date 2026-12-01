import React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  className, 
  variant = 'primary', 
  isLoading, 
  children, 
  disabled,
  ...props 
}) => {
  const variants = {
    // Sage Green / Charcoal primary
    primary: 'bg-stone-800 text-stone-50 hover:bg-stone-900 shadow-lg shadow-stone-200/50 border border-transparent',
    // Muted secondary
    secondary: 'bg-stone-100 text-stone-600 hover:bg-stone-200 border border-transparent',
    // Outline for subtle actions
    outline: 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 hover:border-stone-300',
    ghost: 'text-stone-500 hover:bg-stone-100 hover:text-stone-700',
  };

  return (
    <motion.button
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      className={cn(
        'inline-flex items-center justify-center rounded-2xl px-6 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:shadow-none',
        variants[variant],
        className
      )}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  );
};
