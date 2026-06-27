import { useState } from 'react';
import { clsx } from 'clsx';
import { ChevronDown } from 'lucide-react';

interface FloatingSelectProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  error?: string;
}

export function FloatingSelect({
  label,
  name,
  value,
  onChange,
  options,
  required,
  error,
}: FloatingSelectProps) {
  const [focused, setFocused] = useState(false);
  const active = focused || value.length > 0;

  return (
    <div className="relative">
      <select
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        required={required}
        className={clsx(
          'glass-input w-full appearance-none rounded-2xl px-4 pt-6 pb-2 text-text-primary cursor-pointer',
          error && 'border-red-400/60'
        )}
      >
        <option value="" disabled hidden />
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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
      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-text-secondary pointer-events-none" />
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
}
