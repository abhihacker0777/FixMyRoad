'use client';

import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';

export const GovtFooter: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="fmr-footer mt-auto small">
      <div className="container py-4">
        <div className="row g-4">
          <div className="col-md-6 col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-2">
              <Image src="/logo.png" alt="Emblem" width={32} height={32} />
              <strong className="text-white">FixMyRoad | सड़क प्रहरी</strong>
            </div>
            <p className="mb-2 text-light opacity-75">{t('footer_desc')}</p>
            <span className="badge fmr-badge-olive">{t('footer_engine_online')}</span>
          </div>

          <div className="col-md-6 col-lg-3">
            <h2 className="h6 text-uppercase text-white fw-bold mb-2">{t('footer_helplines')}</h2>
            <ul className="list-unstyled mb-0 text-light opacity-75 d-flex flex-column gap-1">
              <li>
                <strong className="text-white">1033:</strong> {t('helpline_nhai')}
              </li>
              <li>
                <strong className="text-white">1913:</strong> {t('helpline_mcd')}
              </li>
              <li>
                <strong className="text-white">1077:</strong> {t('helpline_disaster')}
              </li>
              <li>
                <strong className="text-white">112:</strong> Emergency Response
              </li>
            </ul>
          </div>

          <div className="col-md-6 col-lg-2">
            <h2 className="h6 text-uppercase text-white fw-bold mb-2">{t('footer_portals')}</h2>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
              <li>
                <Link
                  href="/auth/login?portal=official"
                  className="link-light link-underline-opacity-50 link-underline-opacity-100-hover"
                >
                  {t('official_login_btn')}
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/login?portal=citizen"
                  className="link-light link-underline-opacity-50 link-underline-opacity-100-hover"
                >
                  {t('citizen_login_btn')}
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/sla-rules"
                  className="link-light link-underline-opacity-50 link-underline-opacity-100-hover"
                >
                  SLA Rules
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-md-6 col-lg-3">
            <h2 className="h6 text-uppercase text-white fw-bold mb-2">
              {t('footer_accessibility')}
            </h2>
            <p className="mb-2 text-light opacity-75">{t('footer_rti')}</p>
            <p className="mb-0 text-light opacity-75">{t('footer_mobile')}</p>
          </div>
        </div>
      </div>

      <div className="fmr-footer-bottom py-2">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2 text-light opacity-75">
          <span>{t('footer_owned')}</span>
          <span>
            {t('footer_gigw')} •{' '}
            <a
              href="https://www.linkedin.com/in/abhihacker0777"
              target="_blank"
              rel="noopener noreferrer"
              className="link-light link-underline-opacity-50 link-underline-opacity-100-hover fw-semibold"
            >
              Developed by TeamHackInovate
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};
