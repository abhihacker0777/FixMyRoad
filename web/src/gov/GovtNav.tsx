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
    { to: '/authority', label: 'My Queue', icon: faClipboardList },
    { to: '/authority/map', label: 'Field Map', icon: faMapPin },
    { to: '/authority/resolved', label: 'Completed Work', icon: faCheckSquare },
    { to: '/authority/scorecard', label: 'My SLA Score', icon: faAward },
    { to: '/authority/settings', label: 'Settings', icon: faGear }
  ];

  const adminLinks = [
    { to: '/admin', label: 'Overview', icon: faChartBar },
    { to: '/admin/complaints', label: 'All Complaints', icon: faClipboardList },
    { to: '/admin/escalations', label: 'Breach Monitor', icon: faExclamationTriangle },
    { to: '/admin/leaderboard', label: 'Leaderboard', icon: faTrophy },
    { to: '/admin/sla-rules', label: 'SLA Rules', icon: faGear },
    { to: '/admin/audit', label: 'Audit Log', icon: faBookOpen },
    { to: '/admin/settings', label: 'Settings', icon: faGear }
  ];

  const superAdminLinks = [
    { to: '/admin', label: 'Super Admin', icon: faShieldHalved },
    { to: '/admin/settings', label: 'Settings', icon: faGear }
  ];

  const navLinks = isOfficer
    ? officerLinks
    : isSuperAdmin
      ? superAdminLinks
      : isAdmin
        ? adminLinks
        : citizenLinks;

  const portalLabel = isOfficer
    ? 'Local Officer Login'
    : isAdmin
      ? user?.role === 'SUPER_ADMIN'
        ? 'Super Admin'
        : 'State Login'
      : null;

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <nav
      className="fmr-nav-bar navbar navbar-expand-lg navbar-dark py-0 border-bottom"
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
              <div className="dropdown">
                <button
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  className="btn btn-sm btn-outline-light dropdown-toggle d-flex align-items-center gap-2 fw-semibold"
                >
                  <FontAwesomeIcon icon={faUser} aria-hidden="true" />
                  <span>
                    {user.name?.split(' ')[0] || user.username || user.email || user.role}
                  </span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shadow-sm small">
                  <li className="px-3 py-2 border-bottom">
                    <div className="fw-bold">{user.name || user.username || user.email}</div>
                    <div className="text-secondary text-uppercase" style={{ fontSize: '0.7rem' }}>
                      {user.role} {user.email ? `· ${user.email}` : ''}
                    </div>
                  </li>
                  {navLinks.slice(0, 4).map((item) => (
                    <li key={item.to}>
                      <Link href={item.to} className="dropdown-item">
                        <FontAwesomeIcon icon={item.icon} className="me-2" aria-hidden="true" />
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="dropdown-item text-danger fw-semibold"
                    >
                      <FontAwesomeIcon
                        icon={faRightFromBracket}
                        className="me-2"
                        aria-hidden="true"
                      />
                      Sign Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <Link
                  href="/auth/login?portal=officer"
                  title="Field Officer & Engineer Portal Login"
                  className="btn btn-sm btn-outline-light fw-semibold"
                >
                  <FontAwesomeIcon icon={faShieldHalved} className="me-1" aria-hidden="true" />
                  Officer Login
                </Link>
                <Link
                  href="/auth/login?portal=admin"
                  title="State Command Control Login"
                  className="btn btn-sm fmr-btn-gold fw-semibold"
                >
                  <FontAwesomeIcon icon={faRightToBracket} className="me-1" aria-hidden="true" />
                  State Login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
