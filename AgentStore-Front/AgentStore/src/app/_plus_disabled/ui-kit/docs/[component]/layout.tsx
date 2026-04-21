'use client';

interface ComponentLayoutProps {
  children: React.ReactNode;
}

export default function ComponentLayout({ children }: ComponentLayoutProps) {
  return (
    <div className="fixed inset-0 w-full h-full">
      {children}
    </div>
  );
} 