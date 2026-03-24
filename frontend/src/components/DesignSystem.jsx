// Shared Design System Components for Electrox
import React from 'react';

// Design Tokens
export const COLORS = {
  navy: '#14213D',
  royal: '#2E5EAA',
  orange: '#FCA311',
  mint: '#06D6A0',
  cyan: '#38b2ac',
  background: '#F8FAFC'
};

// Button Component
export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const variants = {
    primary: `bg-[#2E5EAA] text-white hover:bg-[#14213D] shadow-lg shadow-blue-500/20`,
    secondary: `bg-[#FCA311] text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20`,
    outline: `border-2 border-[#14213D] text-[#14213D] hover:bg-[#14213D] hover:text-white`,
    ghost: `text-[#14213D] hover:bg-gray-100`,
    danger: `bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/20`
  };

  return (
    <button 
      className={`px-6 py-3 rounded-xl font-bold transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

// Card Component
export const Card = ({ children, className = '', hover = true }) => (
  <div className={`bg-white border border-gray-100 rounded-3xl p-6 shadow-sm ${hover ? 'hover:shadow-xl transition-all duration-500' : ''} ${className}`}>
    {children}
  </div>
);

// Badge Component
export const Badge = ({ children, variant = 'gray' }) => {
  const styles = {
    gray: 'bg-gray-100 text-gray-600',
    green: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    blue: 'bg-blue-50 text-blue-600 border border-blue-100',
    orange: 'bg-orange-50 text-orange-600 border border-orange-100',
    red: 'bg-red-50 text-red-600 border border-red-100'
  };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${styles[variant]}`}>
      {children}
    </span>
  );
};

// Input Component
export const Input = ({ label, className = '', ...props }) => (
  <div className="space-y-2">
    {label && (
      <label className="text-xs font-black text-gray-400 uppercase tracking-widest">
        {label}
      </label>
    )}
    <input 
      className={`w-full px-5 py-4 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-[#2E5EAA] text-sm border-none ${className}`}
      {...props}
    />
  </div>
);

// Textarea Component
export const Textarea = ({ label, className = '', ...props }) => (
  <div className="space-y-2">
    {label && (
      <label className="text-xs font-black text-gray-400 uppercase tracking-widest">
        {label}
      </label>
    )}
    <textarea 
      className={`w-full px-5 py-4 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-[#2E5EAA] text-sm border-none resize-none ${className}`}
      {...props}
    />
  </div>
);
