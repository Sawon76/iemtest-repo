import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 dark:border dark:border-gray-700 rounded-2xl shadow-[0px_10px_30px_rgba(0,0,0,0.04)] p-5 ${className} ${onClick ? 'cursor-pointer active:scale-95 transition-transform duration-200' : ''}`}
    >
      {children}
    </div>
  );
};