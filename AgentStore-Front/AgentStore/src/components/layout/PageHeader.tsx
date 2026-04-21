import Breadcrumb from './Breadcrumb';
import { getBreadcrumbs } from '@/utils/navigation';

interface PageHeaderProps {
  category: string;
  section: string;
  title: string;
  description: string;
}

export default function PageHeader({ category, section, title, description }: PageHeaderProps) {
  const breadcrumbItems = getBreadcrumbs(category, section);

  return (
    <div className="">
      {/* Breadcrumbs */}
      <div className="flex gap-2">
        <Breadcrumb items={breadcrumbItems} />
      </div>

      {/* Title and Description */}
      <div className="space-y-6">
        <h1 className="mt-2 text-5xl tracking-tight sm:text-6xl text-pretty">
          {title}
        </h1>
        <p className="mt-6 max-w-3xl text-base/7 text-gray-600">
          {description}
        </p>
      </div>
    </div>
  );
} 