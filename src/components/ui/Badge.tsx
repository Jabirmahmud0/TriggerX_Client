import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'info' | 'warning' | 'error' | 'success' | 'system';
}

const Badge: React.FC<BadgeProps> = ({ children, variant = 'info' }) => {
  const variantClasses = {
    info: 'bg-blue-100 text-blue-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800',
    system: 'bg-purple-100 text-purple-800',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variantClasses[variant]}`}>
      {children}
    </span>
  );
};

export default Badge;