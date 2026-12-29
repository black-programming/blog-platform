import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button, PageContainer } from '@/components/common';
import { ROUTES } from '@/constants/routes';

export function NotFoundPage() {
  return (
    <PageContainer className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="max-w-md text-center">
        <p className="text-7xl font-extrabold gradient-text">404</p>
        <h1 className="mt-4 text-2xl font-bold text-content sm:text-3xl">Page not found</h1>
        <p className="mt-2.5 text-sm leading-relaxed text-content-secondary">
          The page you are looking for doesn’t exist or may have been moved. Let’s get you back to
          the stories.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to={ROUTES.HOME}>
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link to={ROUTES.EXPLORE}>
            <Button variant="outline">
              <Compass className="h-4 w-4" />
              Explore Articles
            </Button>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
