import HeroSection from "@/components/sections/HeroSection";
import GallerySection from '@/components/sections/GallerySection';
import TabNav from '@/components/sections/TabNav';
import { uiBlocksData } from '@/data/ui-blocks';
import { HtmlIcon } from "@/components/svg/HtmlIcon";
import ReactIcon from "@/components/svg/ReactIcon";
import { VueIcon } from "@/components/svg/VueIcon";

interface Tab {
  id: string;
  label: string;
}

interface Content {
  title: string;
  description: string;
  categories: Array<{
    title: string;
    items: Array<{
      title: string;
      count: string;
      href: string;
      image: {
        src: string;
        alt: string;
      };
    }>;
  }>;
}

interface BlockData {
  id: string;
  label: string;
  content: Content;
}

export default function UIBlocksPage() {
  const content = {
    subtitle: {
      mobile: "By the makers of Tailwind CSS",
      desktop: "UI Blocks by the makers of Tailwind CSS"
    },
    heading: "Beautiful UI components, crafted with Tailwind CSS.",
    features: [
      {
        icon: <HtmlIcon />,
        label: "HTML"
      },
      {
        icon: <ReactIcon />,
        label: "React"
      },
      {
        icon: <VueIcon />,
        label: "Vue"
      }
    ],
    description: "Over 500+ professionally designed, fully responsive, expertly crafted component examples you can drop into your Tailwind projects and customize to your heart's content.",
    cta: {
      primary: {
        label: "Live preview",
        href: "/plus/ui-blocks/preview"
      },
      secondary: {
        label: "Documentation",
        href: "/plus/ui-blocks/documentation"
      }
    },
    gridProps: {
  
  
      columns: [
        {
          images: [
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-1.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-2.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-3.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-1-row-4.png'
          ],
          reverse: false
        },
        {
          images: [
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-1.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-2.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-3.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-4.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-5.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-2-row-6.png'
          ],
          reverse: true
        },
        {
          images: [
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-1.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-2.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-3.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-4.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-5.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-6.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-3-row-7.png'
          ],
          reverse: false
        },
        {
          images: [
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-4-row-1.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-4-row-2.png',
            'https://tailwindcss.com/plus-assets/img/heroes/ui-blocks-col-4-row-3.png'
          ],
          reverse: true
        }
      ],
      targetPositions: [750, 750, 750, 1400]
    }
  };

  const tabs = uiBlocksData.map(({ id, label }: BlockData) => ({
    id,
    label
  }));

  return (
    <div className="col-start-3 row-start-1 max-sm:col-span-full max-sm:col-start-1">
      <div className="">
        <HeroSection {...content}  />
      </div>
      <TabNav tabs={tabs} />
      {uiBlocksData.map(({ id, content }: BlockData) => (
        <div key={content.title} id={id}>
          <GallerySection id={id} subTitle={content.subtitle||"Components"}   {...content} />
        </div>
      ))}
    </div>
  );
}


