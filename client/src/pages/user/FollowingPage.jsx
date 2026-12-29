import { Breadcrumb, PageContainer } from '@/components/common';
import { FollowingFeed } from '@/components/engagement/FollowingFeed';
import { ROUTES } from '@/constants/routes';

export function FollowingPage() {
  return (
    <PageContainer className="py-10 sm:py-12">
      <Breadcrumb items={[{ label: 'Home', to: ROUTES.HOME }, { label: 'Following' }]} />

      <div className="mt-4 mb-8">
        <h1 className="text-3xl font-extrabold text-content sm:text-4xl">Following</h1>
        <p className="mt-1.5 text-sm text-content-secondary">
          Latest published stories from authors you follow.
        </p>
      </div>

      <FollowingFeed />
    </PageContainer>
  );
}
