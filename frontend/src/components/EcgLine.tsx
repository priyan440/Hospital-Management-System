import React from 'react';

export const EcgLine: React.FC<{ className?: string; color?: string }> = ({ 
  className = '', 
  color = '#00A6B4' 
}) => {
  return (
    <svg 
      className={`w-full h-16 ${className}`} 
      viewBox="0 0 400 60" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 30 H140 L146 22 L152 38 L158 10 L166 50 L172 30 H180 L186 25 L192 35 L198 30 H400"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ecg-line-animation"
      />
    </svg>
  );
};
