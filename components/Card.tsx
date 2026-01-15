import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
  variant?: 'default' | 'glass';
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, action, variant = 'default', onClick }) => {
  const baseClasses = variant === 'glass' 
    ? "glass rounded-2xl p-5 mb-4 border-white/50 shadow-sm"
    : "bg-white rounded-2xl shadow-sm border border-slate-100 p-5 mb-4 hover:shadow-md transition-shadow duration-300";

  return (
    <div className={`${baseClasses} ${className}`} onClick={onClick}>
      {(title || action) && (
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100/50">
          {title && <h3 className="font-bold text-slate-800 text-lg">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
};