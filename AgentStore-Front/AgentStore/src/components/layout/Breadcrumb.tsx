import Link from 'next/link';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { ChevronRightIcon } from '@radix-ui/react-icons';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  isUpperCase?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <NavigationMenu.Root className="relative">
      <NavigationMenu.List className="flex items-center space-x-1 text-sm font-medium">
        {items.map((item, index) => (
          <>
            <NavigationMenu.Item key={`item-${index}`}>
              {item.href ? (
                <NavigationMenu.Link asChild>
                  <Link 
                    href={item.href}
                    className={`text-gray-500 hover:text-gray-700 transition-colors ${
                      item.isUpperCase ? 'uppercase' : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                </NavigationMenu.Link>
              ) : (
                <span className={`text-gray-500 ${item.isUpperCase ? 'uppercase' : ''}`}>
                  {item.label}
                </span>
              )}
            </NavigationMenu.Item>

            {index < items.length - 1 && (
              <NavigationMenu.Item key={`separator-${index}`}>
                <ChevronRightIcon className="h-4 w-4 text-gray-400" />
              </NavigationMenu.Item>
            )}
          </>
        ))}
      </NavigationMenu.List>

      <NavigationMenu.Viewport />
    </NavigationMenu.Root>
  );
} 