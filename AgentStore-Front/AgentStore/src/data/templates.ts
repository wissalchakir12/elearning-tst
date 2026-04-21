export type Technology = {
  name: string;
  version: string;
};

export type Feature = {
  title: string;
  description: string;
};

export type Testimonial = {
  quote: string;
  author: {
    name: string;
    role: string;
    company: {
      name: string;
      url: string;
    };
    image: string;
  };
};

export type Template = {
  name: string;
  description: string;
  tagline: string;
  price: number;
  category: string;
  cover: string;
  images: string[];
  slug: string;
  features: Feature[];
  testimonials: Testimonial[];
  technologies: Technology[];
  demoUrl: string;
};

export const templates: Template[] = [
  {
    name: "Spotlight",
    description: "Personal website template",
    tagline: "A personal website so nice you'll actually be inspired to publish on it.",
    price: 89,
    category: "Personal",
    cover: "https://tailwindcss.com/plus-assets/img/templates/spotlight/screenshot.png",
    images: [
      "https://tailwindcss.com/plus-assets/img/templates/spotlight/preview-01.png",
      "https://tailwindcss.com/plus-assets/img/templates/spotlight/preview-02.png",
      "https://tailwindcss.com/plus-assets/img/templates/spotlight/preview-03.png"
    ],
    slug: "spotlight",
    demoUrl: "https://spotlight-demo.tailwindui.com",
    features: [
      {
        title: "Built by experts",
        description: "you can trust that all of the code is written following Tailwind CSS best practices, because it's written by the same team who created and maintain the framework."
      },
      {
        title: "Easy to customize",
        description: "everything is styled with utility classes, directly in the markup. No configuration variables or complex CSS to wrestle with, just open the markup in your editor and change whatever you want."
      },
      {
        title: "Built with Next.js",
        description: "the template is a well-structured, thoughtfully componentized Next.js project, giving you a codebase that's productive and enjoyable to work in."
      },
      {
        title: "Keyboard accessible",
        description: "everything we build is keyboard accessible, and we carefully craft the markup to deliver the best screenreader experience we know how."
      }
    ],
    testimonials: [
      {
        quote: "This template has been a game-changer for my personal site. The design is clean and the code quality is exceptional.",
        author: {
          name: "Sarah Chen",
          role: "Frontend Developer",
          company: {
            name: "Acme Inc",
            url: "#"
          },
          image: "/testimonials/sarah-chen.jpg"
        }
      },
      {
        quote: "I love how easy it is to customize. The attention to detail in both design and code is impressive.",
        author: {
          name: "Michael Rodriguez",
          role: "Product Designer",
          company: {
            name: "Design Co",
            url: "#"
          },
          image: "/testimonials/michael-rodriguez.jpg"
        }
      }
    ],
    technologies: [
      { name: "Next.js", version: "v14" },
      { name: "Tailwind CSS", version: "v4.0" },
      { name: "Headless UI", version: "v2.1" },
      { name: "React", version: "v18" },
      { name: "MDX", version: "v2.1" },
      { name: "TypeScript", version: "v5.3" }
    ]
  },
  {
    name: "Salient",
    description: "SaaS marketing template",
    tagline: "A beautiful SaaS landing page to announce your next big idea.",
    price: 89,
    category: "SaaS",
    cover: "https://tailwindcss.com/plus-assets/img/templates/salient/screenshot.png",
    images: [
      "https://tailwindcss.com/plus-assets/img/templates/salient/preview-01.png",
      "https://tailwindcss.com/plus-assets/img/templates/salient/preview-02.png",
      "https://tailwindcss.com/plus-assets/img/templates/salient/preview-03.png"
    ],
    slug: "salient",
    demoUrl: "https://salient-demo.tailwindui.com",
    features: [
      {
        title: "SaaS-ready",
        description: "Built with SaaS businesses in mind, featuring sections for pricing, features, and testimonials that convert visitors into customers."
      },
      {
        title: "Conversion focused",
        description: "Every element is strategically placed to maximize conversion rates and guide visitors through your sales funnel."
      },
      {
        title: "Mobile optimized",
        description: "Fully responsive design that looks and works great on devices of all sizes, from phones to desktops."
      },
      {
        title: "SEO optimized",
        description: "Built with best SEO practices to help your SaaS website rank better in search engines."
      }
    ],
    testimonials: [
      {
        quote: "This template helped us launch our SaaS product in record time. The conversion rates are fantastic!",
        author: {
          name: "David Kim",
          role: "CEO",
          company: {
            name: "TechStart",
            url: "#"
          },
          image: "/testimonials/david-kim.jpg"
        }
      },
      {
        quote: "The design is modern and professional. Our customers love the clean, intuitive interface.",
        author: {
          name: "Emily Watson",
          role: "Product Manager",
          company: {
            name: "SaaS Co",
            url: "#"
          },
          image: "/testimonials/emily-watson.jpg"
        }
      }
    ],
    technologies: [
      { name: "Next.js", version: "v14" },
      { name: "Tailwind CSS", version: "v4.0" },
      { name: "Headless UI", version: "v2.1" },
      { name: "React", version: "v18" },
      { name: "Stripe", version: "v2.0" },
      { name: "TypeScript", version: "v5.3" }
    ]
  },
  {
    name: "Studio",
    description: "Agency template",
    tagline: "Showcase your work and find new clients with this sophisticated agency template.",
    price: 89,
    category: "Agency",
    cover: "https://tailwindcss.com/plus-assets/img/templates/studio/screenshot.png",
    images: [
      "https://tailwindcss.com/plus-assets/img/templates/studio/preview-01.png",
      "https://tailwindcss.com/plus-assets/img/templates/studio/preview-02.png",
      "https://tailwindcss.com/plus-assets/img/templates/studio/preview-03.png"
    ],
    slug: "studio",
    demoUrl: "https://studio-demo.tailwindui.com",
    features: [],
    testimonials: [],
    technologies: []
  },
  {
    name: "Protocol",
    description: "API reference template",
    tagline: "Probably the nicest API documentation website you've ever seen.",
    price: 89,
    category: "Documentation",
    cover: "https://tailwindcss.com/plus-assets/img/templates/protocol/screenshot.png",
    images: [
      "https://tailwindcss.com/plus-assets/img/templates/protocol/preview-01.png",
      "https://tailwindcss.com/plus-assets/img/templates/protocol/preview-02.png",
      "https://tailwindcss.com/plus-assets/img/templates/protocol/preview-03.png"
    ],
    slug: "protocol",
    demoUrl: "https://protocol-demo.tailwindui.com",
    features: [],
    testimonials: [],
    technologies: []
  },
  {
    name: "Primer",
    description: "Info product template",
    tagline: "A stunning landing page for your first course or ebook.",
    price: 89,
    category: "Landing",
    cover: "https://tailwindcss.com/plus-assets/img/templates/primer/screenshot.png",
    images: [
      "https://tailwindcss.com/plus-assets/img/templates/primer/preview-01.png",
      "https://tailwindcss.com/plus-assets/img/templates/primer/preview-02.png",
      "https://tailwindcss.com/plus-assets/img/templates/primer/preview-03.png"
    ],
    slug: "primer",
    demoUrl: "https://primer-demo.tailwindui.com",
    features: [],
    testimonials: [],
    technologies: []
  }
];
