import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  loading?: boolean;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  loading,
  className,
  disabled,
  type = 'button',
  onClick,
}: ButtonProps) {
  const sizes = {
    sm: 'px-4 py-2 text-sm rounded-xl',
    md: 'px-6 py-3 text-sm rounded-2xl',
    lg: 'px-8 py-4 text-base rounded-2xl',
  };

  const variants = {
    primary:
      'bg-gradient-to-r from-[#00C853] to-[#2196F3] text-white shadow-lg shadow-green-500/20 hover:shadow-green-500/30 border border-white/20',
    secondary:
      'glass text-text-primary hover:bg-white/25 border border-white/30 hover:border-[#2196F3]/40',
    ghost: 'text-text-secondary hover:text-text-primary hover:bg-white/10 rounded-xl',
  };

  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]',
        sizes[size],
        variants[variant],
        className
      )}
      disabled={disabled || loading}
      type={type}
      onClick={onClick}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      ) : null}
      {children}
    </button>
  );
}
