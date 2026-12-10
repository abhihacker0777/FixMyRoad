'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';

export const LanguageToggle: React.FC = () => {
  const { i18n } = useTranslation();
  const isHi = i18n.language.startsWith('hi');

  const toggle = () => {
    const next = isHi ? 'en' : 'hi';
    void i18n.changeLanguage(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('roadwatch_lang', next);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-sm btn-outline-light py-0 px-2 fw-semibold"
      aria-label="Switch language"
    >
      <i className="bi bi-translate me-1" aria-hidden="true" />
      {isHi ? 'English' : 'हिंदी'}
    </button>
  );
};
