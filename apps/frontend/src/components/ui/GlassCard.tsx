import React from 'react';
import { clsx } from 'clsx';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, ...props }) => {
  return (
    <div 
      className={clsx(
        "rounded-3xl glass p-6 transition-all duration-300 hover:shadow-purple-500/5", 
        className
      )} 
      {...props}
    >
      {children}
    </div>
  );
};