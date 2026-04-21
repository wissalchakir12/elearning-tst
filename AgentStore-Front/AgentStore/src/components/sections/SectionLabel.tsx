import { ReactNode } from 'react';

type SectionLabelProps = {
  children: ReactNode;
};

export function SectionLabel({ children }: SectionLabelProps) {
 
  return (
    <p className="text-[#35d399] font-mono text-[0.8125rem] leading-6 font-medium tracking-widest text-balance uppercase absolute top-0 -left-10 origin-bottom-right -translate-x-full -translate-y-full rotate-90 pr-2 hidden min-[105rem]:block">
      {children}
    </p>
  );
} 