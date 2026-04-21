/**
 * Keeps this segment dynamic so nested `/modules/[moduleId]` routes are always
 * resolved in dev/prod (avoids stale routing issues with static optimization).
 */
export const dynamic = 'force-dynamic';

export default function AdminCourseModuleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
