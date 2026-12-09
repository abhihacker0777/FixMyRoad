'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWifi } from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore } from 'react';

function subscribeOnline(callback: () => void) {
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

const LABELS = {
  en: {
    govt: 'Government of India',
    ministry: 'Ministry of Road Transport & Highways Partner',
    subtitle: 'Centralized Public Grievance Redress & Monitoring System',
    home: 'Home',
    report: 'Report Grievance',
    track: 'Track Status',
    map: 'Public Hazard Map',
    admin: 'Command Control HQ',
    authority: 'Officer Portal',
    about: 'Citizen Charter',
    signIn: 'Sign In',
    searchPlaceholder: 'Track ID (FMR-...)',
    charter:
      'Citizen Charter SLA: Critical 24h • High 48h • Medium 72h • Low 120h — 24x7 Helpline: 1033 (NHAI) / 1913 (MCD)'
  },
  hi: {
    govt: 'भारत सरकार',
    ministry: 'सड़क परिवहन एवं राजमार्ग मंत्रालय भागीदार',
    subtitle: 'केंद्रीकृत लोक शिकायत एवं निगरानी प्रणाली',
    home: 'मुख्य पृष्ठ',
    report: 'शिकायत दर्ज करें',
    track: 'स्थिति देखें',
    map: 'सार्वजनिक मानचित्र',
    admin: 'कमांड मुख्यालय',
    authority: 'अधिकारी पोर्टल',
    about: 'नागरिक चार्टर',
    signIn: 'लॉग इन',
    searchPlaceholder: 'ट्रैक कोड (FMR-...)',
    charter:
      'नागरिक चार्टर SLA: गंभीर 24 घंटे • उच्च 48 घंटे • मध्यम 72 घंटे • सामान्य 120 घंटे — हेल्पलाइन: 1033 / 1913'
  }
} as const;

export function TricolorBar() {
  return (
    <div className="tricolor-bar" aria-hidden="true">
      <div className="flex-fill" style={{ backgroundColor: '#FF9933' }} />
      <div className="flex-fill bg-white border-top border-bottom" />
      <div className="flex-fill" style={{ backgroundColor: '#138808' }} />
    </div>
  );
}

export function GovtHeader() {
  const router = useRouter();
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true
  );
  const [fontScale, setFontScale] = useState<'small' | 'normal' | 'large'>('normal');
  const [theme, setTheme] = useState<'default' | 'contrast' | 'blue'>('default');
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [searchCode, setSearchCode] = useState('');
  const [a11yOpen, setA11yOpen] = useState(false);
  const t = LABELS[lang];

  useEffect(() => {
    document.documentElement.style.fontSize =
      fontScale === 'small' ? '14px' : fontScale === 'large' ? '18px' : '16px';
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.setAttribute('data-gov-theme', theme);
  }, [theme]);

  function handleQuickSearch(event: React.FormEvent) {
    event.preventDefault();
    const cleaned = searchCode.trim();
    if (!cleaned) return;
    router.push(`/track?code=${encodeURIComponent(cleaned)}`);
  }

  return (
    <>
      <header className="bg-white border-bottom sticky-top shadow-sm">
        <TricolorBar />
        <div className="gov-utility-bar text-white py-1 px-3 small">
          <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex flex-wrap align-items-center gap-3">
              <a href="#main-content" className="link-light text-decoration-none">
                <i className="bi bi-arrow-down-circle me-1" aria-hidden="true" />
                Skip To Main Content
              </a>
              <Link
                href="/auth/login"
                className="link-light text-decoration-none d-none d-md-inline"
              >
                <i className="bi bi-person-badge me-1" aria-hidden="true" />
                SSO / Staff Sign In
              </Link>
              {!online && (
                <span className="badge text-bg-warning">
                  <FontAwesomeIcon icon={faWifi} className="me-1" aria-hidden="true" />
                  Offline Mode
                </span>
              )}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-light btn-sm py-0 px-2"
                onClick={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
                aria-label="Switch language"
              >
                <i className="bi bi-translate me-1" aria-hidden="true" />
                {lang === 'en' ? 'हिंदी' : 'English'}
              </button>

              <div className="btn-group btn-group-sm" role="group" aria-label="Text size">
                <button
                  type="button"
                  className={`btn btn-light py-0 px-2 ${fontScale === 'small' ? 'active fw-bold' : ''}`}
                  onClick={() => setFontScale('small')}
                >
                  A-
                </button>
                <button
                  type="button"
                  className={`btn btn-light py-0 px-2 ${fontScale === 'normal' ? 'active fw-bold' : ''}`}
                  onClick={() => setFontScale('normal')}
                >
                  A
                </button>
                <button
                  type="button"
                  className={`btn btn-light py-0 px-2 ${fontScale === 'large' ? 'active fw-bold' : ''}`}
                  onClick={() => setFontScale('large')}
                >
                  A+
                </button>
              </div>

              <div
                className="d-flex align-items-center gap-1"
                role="group"
                aria-label="Color theme"
              >
                <button
                  type="button"
                  className="btn btn-sm rounded-circle p-0 border border-white"
                  style={{ width: 18, height: 18, backgroundColor: '#ffffff' }}
                  aria-label="Default light theme"
                  onClick={() => setTheme('default')}
                />
                <button
                  type="button"
                  className="btn btn-sm rounded-circle p-0 border border-white"
                  style={{ width: 18, height: 18, backgroundColor: '#000000' }}
                  aria-label="High contrast dark theme"
                  onClick={() => setTheme('contrast')}
                />
                <button
                  type="button"
                  className="btn btn-sm rounded-circle p-0 border border-white"
                  style={{ width: 18, height: 18, backgroundColor: '#0d47a1' }}
                  aria-label="Government blue theme"
                  onClick={() => setTheme('blue')}
                />
              </div>

              <form
                onSubmit={handleQuickSearch}
                className="d-none d-lg-flex input-group input-group-sm"
                style={{ width: 190 }}
              >
                <input
                  type="search"
                  className="form-control form-control-sm"
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                />
                <button
                  className="btn btn-warning btn-sm"
                  type="submit"
                  aria-label="Search complaint"
                >
                  <i className="bi bi-search" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="gov-header-bg py-3 px-3">
          <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
            <Link href="/" className="d-flex align-items-center gap-3 text-decoration-none">
              <img src="/emblem.svg" alt="National Emblem of India" width={54} height={54} />
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="h4 fw-bold text-navy mb-0">
                    {t.govt} <span className="text-saffron">| सड़क प्रहरी</span>
                  </span>
                  <span className="badge bg-saffron text-dark fw-bold">NIC / GIGW</span>
                </div>
                <p className="small text-secondary mb-0">
                  FixMyRoad — {t.subtitle} ({t.ministry})
                </p>
              </div>
            </Link>

            <div className="d-none md:flex d-md-flex align-items-center gap-4 text-end small">
              <div className="border-end pe-3">
                <span className="text-secondary text-uppercase d-block" style={{ fontSize: 11 }}>
                  Toll-Free Helpline
                </span>
                <strong className="text-navy">1033 (NHAI) / 1913 (MCD)</strong>
              </div>
              <span className="badge text-bg-success px-3 py-2">
                <i className="bi bi-shield-check me-1" aria-hidden="true" />
                24x7 SLA Active
              </span>
            </div>
          </div>
        </div>

        <nav
          className="gov-nav-bar navbar navbar-expand-lg navbar-dark py-0"
          aria-label="Primary navigation"
        >
          <div className="container">
            <button
              className="navbar-toggler my-1"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#govMainNav"
              aria-controls="govMainNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon" />
            </button>
            <div className="collapse navbar-collapse" id="govMainNav">
              <ul className="navbar-nav me-auto mb-2 mb-lg-0 small fw-semibold">
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/">
                    <i className="bi bi-house-door me-1" aria-hidden="true" />
                    {t.home}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/report">
                    <i
                      className="bi bi-exclamation-triangle text-warning me-1"
                      aria-hidden="true"
                    />
                    {t.report}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/track">
                    <i className="bi bi-search me-1" aria-hidden="true" />
                    {t.track}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/map">
                    <i className="bi bi-geo-alt me-1" aria-hidden="true" />
                    {t.map}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/authority">
                    {t.authority}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/admin">
                    {t.admin}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link text-white px-3 py-2" href="/about">
                    {t.about}
                  </Link>
                </li>
              </ul>
              <Link className="btn btn-warning btn-sm fw-semibold my-1" href="/auth/login">
                {t.signIn}
              </Link>
            </div>
          </div>
        </nav>

        <div className="bg-light border-top py-1 px-3 small text-navy">
          <div className="container d-flex align-items-center gap-2">
            <i className="bi bi-megaphone-fill text-saffron" aria-hidden="true" />
            <span className="fw-medium">{t.charter}</span>
          </div>
        </div>
      </header>

      <div className="position-fixed bottom-0 start-0 p-3" style={{ zIndex: 1080 }}>
        {a11yOpen && (
          <div className="card shadow border mb-2" style={{ width: 240 }}>
            <div className="card-header bg-navy text-white small fw-bold d-flex justify-content-between align-items-center">
              <span>Accessibility Tools</span>
              <button
                type="button"
                className="btn-close btn-close-white btn-sm"
                aria-label="Close accessibility tools"
                onClick={() => setA11yOpen(false)}
              />
            </div>
            <div className="card-body p-2 d-grid gap-2 small">
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => setTheme((prev) => (prev === 'contrast' ? 'default' : 'contrast'))}
              >
                <i className="bi bi-circle-half me-1" aria-hidden="true" />
                Toggle High Contrast
              </button>
              <button
                type="button"
                className="btn btn-outline-dark btn-sm"
                onClick={() => setFontScale((prev) => (prev === 'large' ? 'normal' : 'large'))}
              >
                <i className="bi bi-fonts me-1" aria-hidden="true" />
                Toggle Large Text
              </button>
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none"
                onClick={() => {
                  setTheme('default');
                  setFontScale('normal');
                }}
              >
                Reset Defaults
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          className="btn btn-primary rounded-circle shadow"
          style={{ width: 44, height: 44 }}
          aria-label="Accessibility options"
          onClick={() => setA11yOpen((prev) => !prev)}
        >
          <i className="bi bi-universal-access fs-5" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
