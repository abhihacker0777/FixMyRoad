'use client';

import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React from 'react';

interface BigButtonProps {
  title: string;
  subtitle: string;
  icon: IconDefinition;
  variant?: 'gold' | 'graphite' | 'olive';
  onClick?: () => void;
}

export const BigButton: React.FC<BigButtonProps> = ({
  title,
  subtitle,
  icon,
  variant = 'gold',
  onClick
}) => {
  const styles = {
    gold: { bg: '#F9C36A', fg: '#2B313B', border: '#D99B4E' },
    graphite: { bg: '#2B313B', fg: '#ffffff', border: '#5E7186' },
    olive: { bg: '#4B5D2A', fg: '#ffffff', border: '#273318' }
  }[variant];

  return (
    <button
      type="button"
      onClick={onClick}
      className="btn w-100 text-start p-4 rounded-3 shadow-sm"
      style={{
        backgroundColor: styles.bg,
        color: styles.fg,
        border: `2px solid ${styles.border}`
      }}
    >
      <div className="d-flex align-items-center gap-3">
        <FontAwesomeIcon icon={icon} size="2x" aria-hidden="true" />
        <div>
          <div className="h5 fw-bold mb-1">{title}</div>
          <div className="small opacity-75">{subtitle}</div>
        </div>
      </div>
    </button>
  );
};
