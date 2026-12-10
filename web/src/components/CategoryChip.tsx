'use client';

import React from 'react';

interface CategoryChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  subtext?: string;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  label,
  selected,
  onClick,
  subtext
}) => (
  <button
    type="button"
    onClick={onClick}
    className="btn text-start p-3 rounded-3 w-100 h-100"
    style={{
      border: selected ? '2px solid #D99B4E' : '1px solid #9E9991',
      backgroundColor: selected ? '#F9C36A' : '#ffffff',
      color: '#2B313B'
    }}
  >
    <div className="fw-bold small">{label}</div>
    {subtext && (
      <div className="small mt-1" style={{ color: '#5C636E', fontSize: 12 }}>
        {subtext}
      </div>
    )}
  </button>
);
