import { Link } from 'react-router-dom';
import { Github, Globe, Mail, Twitter } from 'lucide-react';
import { Logo } from './Logo';
import { ROUTES } from '@/constants/routes';

const footerColumns = [
  {
    title: 'Explore',
    links: [
      { label: 'Home', to: ROUTES.HOME },
      { label: 'Explore Articles', to: ROUTES.EXPLORE },
      { label: 'Categories', to: ROUTES.CATEGORIES },
      { label: 'User Dashboard', to: ROUTES.DASHBOARD },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About BlogSphere', to: ROUTES.ABOUT },
      { label: 'Contact', to: ROUTES.CONTACT },
      { label: 'Admin Console', to: ROUTES.ADMIN },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Log in', to: ROUTES.LOGIN },
      { label: 'Create account', to: ROUTES.REGISTER },
      { label: 'Reset password', to: ROUTES.FORGOT_PASSWORD },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="mx-auto max-w-container px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Logo />
            <p className="max-w-sm text-sm leading-relaxed text-content-secondary">
              A modern editorial blogging platform built for thoughtful writers, curious readers,
              and resilient engineering teams.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {[
                { icon: Github, label: 'GitHub' },
                { icon: Twitter, label: 'Twitter' },
                { icon: Globe, label: 'Website' },
                { icon: Mail, label: 'Email' },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#top"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-muted/60 text-content-secondary transition-colors hover:border-primary-400 hover:text-primary-600 dark:hover:text-primary-300"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {footerColumns.map((col) => (
              <div key={col.title}>
                <h4 className="text-xs font-bold uppercase tracking-wider text-content-muted">
                  {col.title}
                </h4>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="text-sm text-content-secondary transition-colors hover:text-primary-600 dark:hover:text-primary-300"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-xs text-content-muted sm:flex-row">
          <p>© {new Date().getFullYear()} BlogSphere. Built with React, Vite & Tailwind CSS.</p>
          <p>Phase 2 — Frontend UI Foundation (Sample Data)</p>
        </div>
      </div>
    </footer>
  );
}
