import HeroSection from "@/components/sections/HeroSection";
import { templates } from "@/data/templates";
import ListSection from "@/components/sections/ListSection";
import { ImageColumn } from "@/components/sections/AnimatedImageGrid";
import ReactIcon from "@/components/svg/ReactIcon";
import NextjsIcon from "@/components/svg/NextjsIcon";

const content = {
  subtitle: {
    mobile: "By the makers of Tailwind CSS",
    desktop: "Templates by the makers of Tailwind CSS"
  },
  heading: "Modern website templates, crafted with Tailwind CSS.",
  features: [
    {
      icon: <ReactIcon />,
      label: "React"
    },
    {
      icon: <NextjsIcon />,
      label: "Next.js"
    }
  ],
  description: "Visually-stunning, easy to customize site templates built with React and Next.js. The perfect starting point for your next project and the ultimate resource for learning how experts build real websites with Tailwind CSS.",
  cta: {
    primary: {
      label: "Browse templates",
      href: "#browse"
    },
    secondary: {
      label: "Get everything with all-access",
      href: "/plus#pricing"
    }
  },  
  gridProps: {
    columns: [
    {
      images: [
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-1-row-1.png',
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-1-row-2.png'
      ]
    },
    {
      reverse: true,
      images: [
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-2-row-1.png',
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-2-row-2.png'
      ]
    },
    {
      images: [
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-3-row-1.png'
      ]
    },  {
      images: [
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-1-row-1.png',
        'https://tailwindcss.com/plus-assets/img/heroes/templates-col-1-row-2.png'
      ]
      
    }
  ],
  targetPositions :[     
    750,  // First column
    900,  // Second column
    900,  // Third column
     750   // Fourth column
   ]   
  }
};

export default function TemplatesPage() {
  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      {/* Hero section */}
      <HeroSection {...content} />  

      {/* Templates section */}
      <div className="scroll-mt-24" id="browse">
        
        <ListSection title="Modern website templates, ready for your next launch." description="Visually-stunning, customizable site templates built with React and Next.js. Your perfect starting point and the ultimate resource for learning expert Tailwind CSS techniques." subTitle="Templates" items={templates} showHeader={false} />
      </div>
    </div>
  );
}


