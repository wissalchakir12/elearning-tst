'use client';

import { useEffect, useRef, useState } from 'react';

export interface ImageColumn {
  images: string[];
  reverse?: boolean;
}

export interface AnimatedImageGridProps {
  // Animation settings
  duration?: number; // Duration of one complete cycle in ms
  stopAfter?: number; // Time to stop animation in ms
  speed?: number; // Animation speed as a percentage (0-1), default 0.2 for 20% range
  
  // Grid settings
  gap?: number; // Gap between items in pixels
  gridCols?: number; // Number of columns
  
  // Transform settings
  rotateX?: number; // X rotation in degrees
  rotateY?: number; // Y rotation in degrees
  rotateZ?: number; // Z rotation in degrees
  
  // Position settings
  top?: string; // Top position
  right?: string; // Right position
  
  // Size settings
  containerSize?: number; // Size of the container in pixels
  
  // Data
  columns?: ImageColumn[];
  imageBaseUrl?: string;
  targetPositions?: number[];
}

const defaultColumns: ImageColumn[] = [
  {
    reverse: true,
    images: [
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-1.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-2.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-3.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-4.png'
    ]
  },
  {
    images: [
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-1.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-2.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-3.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-4.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-5.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-6.png'
    ]
  },
  {
    reverse: true,
    images: [
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-1.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-2.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-3.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-4.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-5.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-6.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-7.png'
    ]
  },
  {
    images: [
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-4-row-1.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-4-row-2.png',
      'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-4-row-3.png'
    ]
  }
];

export function AnimatedImageGrid({
  duration = 10000,
  stopAfter = 10000,
  speed = 0.1,
  gap = 32,
  gridCols = 4,
  rotateX = 55,
  rotateY = 0,
  rotateZ = -45,
  top = '30%',
  right = '54%',
  containerSize = 1720,
  columns = defaultColumns,
  imageBaseUrl = '',
  targetPositions = [     
    750,  // First column
    750,  // Second column
    750,  // Third column
     1400   // Fourth column
   ]
}: AnimatedImageGridProps) {
  const columnRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [shouldAnimate, setShouldAnimate] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [columnTranslateY, setColumnTranslateY] = useState<{ [key: number]: number }>({});

  // Calculate column heights and initial translations
  const calculateColumnTranslations = (columns: ImageColumn[], containerSize: number, gap: number) => {
    // Define exact target positions from inspection
    

    // Calculate translations
    const translations: { [key: number]: number } = {};
    columns.forEach((_, index) => {
      translations[index] = targetPositions[index];
    });

    return translations;
  };
  console.log(targetPositions);
  // Calculate initial translations when component mounts or when relevant props change
  useEffect(() => {
    const translations = calculateColumnTranslations(columns, containerSize, gap);
    setColumnTranslateY(translations);
  }, [columns, containerSize, gap]);

  useEffect(() => {
    let animationFrameId: number;
    let startTime: number;

    const checkVisibility = (column: HTMLDivElement, columnIndex: number) => {
      if (!containerRef.current) return true;
      const containerRect = containerRef.current.getBoundingClientRect();
      const columnRect = column.getBoundingClientRect();
      const imageCount = columns[columnIndex].images.length;
      const columnHeight = (containerSize / 4) * imageCount + (gap * (imageCount - 1));
      
      const isVisible = columnRect.top < containerRect.bottom + columnHeight;
      return isVisible;
    };

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = (elapsed % duration) / duration;

      if (elapsed >= stopAfter) {
        setShouldAnimate(false);
        return;
      }

      let shouldContinue = false;

      columnRefs.current.forEach((column, index) => {
        if (column) {
          const isLastColumn = index === columns.length - 1;
          const targetEnd = targetPositions[index];
          
          let translateY;
          if (columns[index].reverse) {
            // For reverse columns, start at targetEnd*(1+speed) and go down to targetEnd
            translateY = targetEnd * (1 + speed) - (targetEnd * speed * progress);
          } else {
            // For normal columns, start at targetEnd*(1-speed) and go up to targetEnd
            translateY = targetEnd * (1 - speed) + (targetEnd * speed * progress);
          }
          
          if (checkVisibility(column, index)) {
            shouldContinue = true;
            column.style.transform = `translateY(${translateY}px)`;
          }
        }
      });

      if (shouldContinue && shouldAnimate) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setShouldAnimate(false);
      }
    };

    if (shouldAnimate && Object.keys(columnTranslateY).length > 0) {
      animationFrameId = requestAnimationFrame(animate);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [shouldAnimate, columns, duration, stopAfter, gap, containerSize, columnTranslateY]);

  const setColumnRef = (index: number) => (el: HTMLDivElement | null) => {
    columnRefs.current[index] = el;
  };

  return (
    <div className="min-h-[21rem]">
      <div className="absolute inset-0 -mx-px bg-app-heading/[0.04] py-2 pl-2 pr-[calc(--spacing(2)+1px)] [--right:45%] flex size-full items-center justify-center overflow-hidden xl:border-l xl:border-app-border/80 dark:bg-white/[0.03] dark:xl:border-white/[0.08]">
        <div className={`shrink-0 scale-50 sm:scale-75 lg:scale-100`} style={{ width: containerSize, height: containerSize }}>
          <div 
            ref={containerRef}
            className={`relative grid size-full origin-top-left transform-3d`}
            style={{
              top: top,
              right: right,
              gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
              gap: gap,
              transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`
            }}
          >
            {columns.map((column, columnIndex) => (
              <div
                key={columnIndex}
                ref={setColumnRef(columnIndex)}
                className="flex flex-col gap-8"
                style={{
                  transform: `translateY(${columnTranslateY[columnIndex] || 0}px)`
                }}
              >
                {column.images.map((imageSrc, imageIndex) => (
                  <img
                    key={imageIndex}
                    src={imageBaseUrl + imageSrc}
                    className="rounded-2xl shadow-xl ring-1 ring-app-border/80 transition duration-500 ease-out will-change-transform hover:scale-[1.03] dark:ring-white/10"
                    alt=""
                    width={400}
                    height={280}
                    loading="lazy"
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 