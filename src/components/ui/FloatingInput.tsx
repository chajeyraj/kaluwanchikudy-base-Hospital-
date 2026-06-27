import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

interface FloatingInputProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
}

export function FloatingInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required,
  placeholder,
}: FloatingInputProps) {
  const [focused, setFocused] = useState(false);
  const active = focused || value.length > 0;

  return (
    <div className="relative">
      <motion.div
        animate={error ? { x: [0, -4, 4, -4, 4, 0] } : {}}
        transition={{ duration: 0.4 }}
      >
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          placeholder={active ? placeholder : ''}
          className={clsx(
            'glass-input w-full rounded-2xl px-4 pt-6 pb-2 text-text-primary',
            error && 'border-red-400/60'
          )}
        />
        <label
          htmlFor={name}
          className={clsx(
            'pointer-events-none absolute left-4 transition-all duration-200',
            active
              ? 'top-2 text-xs text-primary-blue font-medium'
              : 'top-1/2 -translate-y-1/2 text-sm text-text-secondary'
          )}
        >
          {label}
          {required && <span className="text-red-400 ml-1">*</span>}
        </label>
      </motion.div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-1.5 text-xs text-red-500"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
