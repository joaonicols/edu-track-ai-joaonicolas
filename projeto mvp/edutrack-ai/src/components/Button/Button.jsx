import React from 'react';

export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  type = 'button', 
  disabled = false, 
  onClick, 
  className = '', 
  ...props 
}) {
  const sizeClass = size === 'sm' ? 'btn-sm' : '';
  const variantClass = `btn-${variant}`;

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
