import { Link } from 'react-router-dom';
import { BookOpen, Layers, ShieldCheck, Users } from 'lucide-react';
import { Badge, Breadcrumb, Button, PageContainer } from '@/components/common';
import { ROUTES } from '@/constants/routes';

const highlights = [
  {
    icon: BookOpen,
    title: 'Editorial First',
    description: 'Calm typography, balanced whitespace, and distraction-free reading across desktop and mobile.',
  },
  {
    icon: Layers,
    title: 'Clean Architecture',
    description: 'Built with a modular React, Vite, Tailwind CSS, Express, and PostgreSQL/Prisma foundation.',
  },
  {
    icon: Users,
    title: 'Community Focused',
    description: 'Designed for writers to build an audience through thoughtful discussions, follows, and bookmarks.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Control',
    description: 'Structured from day one for standard users and administrators with clear moderation tools.',
  },
];

export function AboutPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <Breadcrumb items={[{ label: 'Home', to: ROUTES.HOME }, { label: 'About' }]} />

      <div className="mt-6 max-w-3xl">
        <Badge tone="primary">About BlogSphere</Badge>
        <h1 className="mt-4 text-3xl font-extrabold text-content sm:text-5xl leading-tight">
          A thoughtful home for <span className="gradient-text">modern technical writing.</span>
        </h1>
        <p className="mt-5 text-base leading-relaxed text-content-secondary sm:text-lg">
          BlogSphere is a full-stack blogging platform created to combine the warmth of an editorial
          magazine with the speed and maintainability of modern web engineering.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="editorial-card p-7">
          <h2 className="text-xl font-bold text-content">Our Mission</h2>
          <p className="mt-3 text-sm leading-relaxed text-content-secondary sm:text-base">
            Give independent writers, engineers, and product designers a crisp, fast space to
            publish long-form ideas without fighting pop-ups, noisy algorithms, or outdated editors.
          </p>
        </div>
        <div className="editorial-card p-7">
          <h2 className="text-xl font-bold text-content">Our Vision</h2>
          <p className="mt-3 text-sm leading-relaxed text-content-secondary sm:text-base">
            Foster a reliable knowledge commons where well-structured guides, design critiques, and
            engineering retrospectives stay easy to discover, bookmark, and discuss.
          </p>
        </div>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map(({ icon: Icon, title, description }) => (
          <div key={title} className="editorial-card p-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/70 dark:text-primary-300">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-content">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-content-secondary">{description}</p>
          </div>
        ))}
      </div>

      <div className="editorial-card mt-12 flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-content">Ready to explore?</h2>
          <p className="mt-1 text-sm text-content-secondary">
            Read featured articles or browse the upcoming writer dashboard foundation.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to={ROUTES.EXPLORE}>
            <Button>Explore articles</Button>
          </Link>
          <Link to={ROUTES.CONTACT}>
            <Button variant="outline">Contact us</Button>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
