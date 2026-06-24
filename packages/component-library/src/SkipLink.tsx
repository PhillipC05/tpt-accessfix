import React from 'react';
import type { SkipLinkProps } from './types.js';

export const SkipLink: React.FC<SkipLinkProps> = ({
  targetId = 'main-content',
  children = 'Skip to main content',
}) => {
  return (
    <a
      href={`#${targetId}`}
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 0,
        zIndex: 9999,
        padding: '8px 16px',
        background: '#1d4ed8',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '0 0 4px 4px',
        fontSize: '0.875rem',
        fontWeight: 500,
      }}
      onFocus={(e) => {
        e.currentTarget.style.position = 'fixed';
        e.currentTarget.style.left = '8px';
        e.currentTarget.style.top = '8px';
      }}
      onBlur={(e) => {
        e.currentTarget.style.position = 'absolute';
        e.currentTarget.style.left = '-9999px';
      }}
    >
      {children}
    </a>
  );
};