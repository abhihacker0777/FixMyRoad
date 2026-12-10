'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAward,
  faBookOpen,
  faChartBar,
  faCheckSquare,
  faClipboardList,
  faExclamationTriangle,
  faGear,
  faHouse,
  faInfoCircle,
  faMap,
  faMapPin,
  faRightFromBracket,
  faRightToBracket,
  faSearch,
  faShieldHalved,
  faTrophy,
  faUser
} from '@fortawesome/free-solid-svg-icons';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../stores/authStore';

export const GovtNav: React.FC = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  const isOfficer = isAuthenticated && user?.role === 'OFFICER';
  const isAdmin = isAuthenticated && (user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN');
  const isSuperAdmin = isAuthenticated && user?.role === 'SUPER_ADMIN';

  const citizenLinks = [
    { to: '/', label: t('home'), icon: faHouse },
    { to: '/report', label: t('report_problem'), icon: faExclamationTriangle },
    { to: '/track', label: t('track_status'), icon: faSearch },
    { to: '/map', label: t('public_map'), icon: faMap },
    { to: '/about', label: t('about'), icon: faInfoCircle }
  ];

  const officerLinks = [
    { to: '/authority', label: t('nav_my_queue'), icon: faClipboardList },
    { to: '/authority/map', label: t('nav_field_map'), icon: faMapPin },
    { to: '/authority/resolved', label: t('nav_completed_work'), icon: faCheckSquare },
    { to: '/authority/scorecard', label: t('nav_my_sla_score'), icon: faAward },
    { to: '/authority/settings', label: t('nav_settings'), icon: faGear }
  ];

  const adminLinks = [
    { to: '/admin', label: t('nav_overview'), icon: faChartBar },
    { to: '/admin/complaints', label: t('nav_all_complaints'), icon: faClipboardList },
    { to: '/admin/escalations', label: t('nav_breach_monitor'), icon: faExclamationTriangle },
    { to: '/admin/leaderboard', label: t('nav_leaderboard'), icon: faTrophy },
    { to: '/admin/sla-rules', label: t('nav_sla_rules'), icon: faGear },
    { to: '/admin/audit', label: t('nav_audit_log'), icon: faBookOpen },
    { to: '/admin/settings', label: t('nav_settings'), icon: faGear }
  ];

  const superAdminLinks = [
    { to: '/admin', label: t('nav_super_admin'), icon: faShieldHalved },
    { to: '/admin/settings', label: t('nav_settings'), icon: faGear }
  ];

  const navLinks = isOfficer
    ? officerLinks
    : isSuperAdmin
      ? superAdminLinks
      : isAdmin
        ? adminLinks
        : citizenLinks;

  const portalLabel = isOfficer
    ? t('portal_officer')
    : isAdmin
      ? user?.role === 'SUPER_ADMIN'
        ? t('portal_super_admin')
        : t('portal_state')
      : null;

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <nav
      className="fmr-nav-bar navbar navbar-expand-lg navbar-dark py-0 border-bottom sticky-top shadow-sm"
      style={{ borderColor: '#D99B4E' }}
      aria-label="Primary navigation"
    >
      <div className="container">
        <button
          className="navbar-toggler my-1"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#fmrMainNav"
          aria-controls="fmrMainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="fmrMainNav">
          {portalLabel && <span className="badge fmr-badge-amber me-3 my-1">{portalLabel}</span>}

          <ul className="navbar-nav me-auto mb-2 mb-lg-0 small fw-semibold">
            {navLinks.map((link) => {
              const active = pathname === link.to;
              const isReport = link.to === '/report';
              return (
                <li key={link.to} className="nav-item">
                  <Link
                    href={link.to}
                    className={`nav-link px-3 py-2 ${active ? 'fw-bold' : isReport ? 'fw-semibold' : 'text-white'}`}
                    style={
                      active
                        ? { color: '#F9C36A', borderBottom: '2px solid #F9C36A' }
                        : isReport
                          ? { color: '#F9C36A' }
                          : undefined
                    }
                  >
                    <FontAwesomeIcon icon={link.icon} className="me-1" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="d-flex align-items-center gap-2 my-1">
            {isAuthenticated && user ? (
              <div className="d-flex align-items-center gap-2">
                <span className="badge fmr-badge-steel px-2 py-1">
                  <FontAwesomeIcon icon={faUser} className="me-1" aria-hidden="true" />
                  {user.name?.split(' ')[0] || user.username || user.email || user.role}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-sm fmr-btn-gold fw-semibold"
                >
                  <FontAwesomeIcon icon={faRightFromBracket} className="me-1" aria-hidden="true" />
                  {t('sign_out_btn')}
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/auth/login?portal=citizen"
                  title="Citizen Grievance Portal Sign-In"
                  className="btn btn-sm btn-outline-light fw-semibold"
                >
                  <FontAwesomeIcon icon={faUser} className="me-1" aria-hidden="true" />
                  {t('citizen_login_btn')}
                </Link>
                <Link
                  href="/auth/login?portal=official"
                  title="Official Officer & State Command Login"
                  className="btn btn-sm fmr-btn-gold fw-semibold"
                >
                  <FontAwesomeIcon icon={faShieldHalved} className="me-1" aria-hidden="true" />
                  {t('official_login_btn')}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
