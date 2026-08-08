import { useState, type ReactNode } from 'react';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react';

interface FieldProps {
  id: string;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string | null;
  icon?: LucideIcon;
  autoComplete?: string;
  rightSlot?: ReactNode;
}

export function Input({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  icon: Icon,
  autoComplete,
  rightSlot,
}: FieldProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (show ? 'text' : 'password') : type;

  return (
    <div className="mb-4">
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1.5">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" />
        )}
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={`input-field ${Icon ? 'pl-11' : ''} ${isPassword || rightSlot ? 'pr-11' : ''} ${
            error ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500/20' : ''
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-accent-400 transition-colors"
            tabIndex={-1}
          >
            {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        )}
        {!isPassword && rightSlot}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-400 animate-slide-down">{error}</p>}
    </div>
  );
}

export function Alert({ type, message }: { type: 'error' | 'success'; message: string }) {
  return (
    <div
      className={`flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm animate-slide-down ${
        type === 'error'
          ? 'bg-red-500/10 border border-red-500/30 text-red-300'
          : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
      }`}
    >
      {message}
    </div>
  );
}

export function Spinner() {
  return (
    <span className="inline-block w-5 h-5 border-2 border-ink-950/30 border-t-ink-950 rounded-full animate-spin" />
  );
}
