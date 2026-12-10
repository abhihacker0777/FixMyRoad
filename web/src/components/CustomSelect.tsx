'use client';

import { faCheck, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useEffect, useRef, useState } from 'react';

export interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id?: string;
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  size?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  id,
  value,
  options,
  onChange,
  size = 'md',
  className = '',
  ariaLabel
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className={`position-relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`form-control d-flex align-items-center justify-content-between text-start ${
          size === 'sm' ? 'form-control-sm' : ''
        }`}
        style={{
          borderColor: open ? '#4B5D2A' : '#9E9991',
          backgroundColor: '#ffffff',
          color: '#2B313B',
          fontWeight: 500,
          cursor: 'pointer'
        }}
      >
        <span className="text-truncate">{selected?.label ?? value}</span>
        <FontAwesomeIcon
          icon={faChevronDown}
          className="ms-2 flex-shrink-0"
          style={{
            fontSize: '0.75rem',
            color: '#5C636E',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease'
          }}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="list-unstyled position-absolute start-0 end-0 mt-1 mb-0 py-1 rounded-3 shadow border"
          style={{
            zIndex: 1060,
            backgroundColor: '#ffffff',
            borderColor: '#9E9991',
            maxHeight: '240px',
            overflowY: 'auto'
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className="dropdown-item d-flex align-items-center justify-content-between px-3 py-2 small"
                  style={{
                    backgroundColor: isSelected ? '#273318' : 'transparent',
                    color: isSelected ? '#F9C36A' : '#2B313B',
                    fontWeight: isSelected ? 600 : 400
                  }}
                >
                  <span>{opt.label}</span>
                  {isSelected && <FontAwesomeIcon icon={faCheck} style={{ fontSize: '0.75rem' }} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
