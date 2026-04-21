export interface Feature {
  title: string;
  description: string;
}

export interface Component {
  name: string;
  href: string;
  image: string;
}

export interface Technology {
  name: string;
  version: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
}

export interface PricingInfo {
  name: string;
  description: string;
  price: number;
  tagline: string;
  features: string[];
}

export const uiKitData = {
  hero: {
    title: "Meet Catalyst, a beautiful, UI kit built with React and Tailwind CSS",
    description: "Move as fast as you can with a UI library without compromising on your own vision with modern UI components that are part of your own codebase.",
  },
  template: {
    name: "Catalyst UI Kit",
    description: "Catalyst is a modern application UI kit built with Tailwind CSS, Headless UI and React, designed and built by the Tailwind CSS team. It's a collection of beautiful, production-ready UI components you drop into your projects alongside your own code that are yours to customize, adapt, and make your own.",
    images: [
      "https://tailwindcss.comhttps://tailwindcss.com/plus-assets/img/templates/catalyst/screenshot-1.png",
      "https://tailwindcss.comhttps://tailwindcss.com/plus-assets/img/templates/catalyst/screenshot-2.png",
      "https://tailwindcss.comhttps://tailwindcss.com/plus-assets/img/templates/catalyst/screenshot-3.png",
      "https://tailwindcss.comhttps://tailwindcss.com/plus-assets/img/templates/catalyst/screenshot-4.png"
    ]
  },
  features: [
    {
      title: "Built by experts",
      description: "You can trust that all of the code is written following Tailwind CSS best practices, because it's written by the same team who created and maintain the framework."
    },
    {
      title: "Easy to customize",
      description: "Everything is styled with utility classes, directly in the component markup. No configuration variables or complex CSS to wrestle with, just open any component in your editor and change whatever you want."
    },
    {
      title: "Built with React",
      description: "Well-structured, thoughtfully designed React components, built by experts with years of React experience. Benefit from the strength and maturity of the React ecosystem."
    },
    {
      title: "Keyboard accessible",
      description: "Everything we build is keyboard accessible, and we carefully craft the markup to deliver the best screenreader experience we know how."
    },
    {
      title: "TypeScript or JavaScript",
      description: "Authored with the latest version of TypeScript by nerds who get way too much satisfaction out of getting the types just right. We also include a plain JavaScript version, just in case TypeScript isn't your thing."
    },
    {
      title: "Your components, not ours",
      description: "Catalyst isn't an npm package you install. Instead, you download a ZIP file with the React components and add them directly to your project alongside your own code."
    }
  ],
  technologies: [
    { name: "Tailwind CSS", version: "v4.0" },
    { name: "React", version: "v18" },
    { name: "Headless UI", version: "v2.1" },
    { name: "TypeScript", version: "v5.3" },
    { name: "Next.js", version: "v14" },
    { name: "MDX", version: "v2.1" }
  ],
  components: [
    { name: "Button", href: "/docs/button", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/button.png" },
    { name: "Input", href: "/docs/input", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/input.png" },
    { name: "Table", href: "/docs/table", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/table.png" },
    { name: "Sidebar", href: "/docs/sidebar", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/sidebar.png" },
    { name: "Checkbox", href: "/docs/checkbox", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/checkbox.png" },
    { name: "Radio groups", href: "/docs/radio-group", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/radio.png" },
    { name: "Switch", href: "/docs/switch", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/switch.png" },
    { name: "Description list", href: "/docs/description-list", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/description-list.png" },
    { name: "Badge", href: "/docs/badge", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/badge.png" },
    { name: "Listbox", href: "/docs/listbox", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/listbox.png" },
    { name: "Pagination", href: "/docs/pagination", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/pagination.png" },
    { name: "Dropdown", href: "/docs/dropdown", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/dropdown.png" },
    { name: "Alert", href: "/docs/alert", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/alert.png" },
    { name: "Navbar", href: "/docs/navbar", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/navbar.png" },
    { name: "Avatar", href: "/docs/avatar", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/avatar.png" },
    { name: "Divider", href: "/docs/divider", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/divider.png" },
    { name: "Textarea", href: "/docs/textarea", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/textarea.png" },
    { name: "Heading", href: "/docs/heading", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/heading.png" },
    { name: "Text", href: "/docs/text", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/text.png" },
    { name: "Fieldset", href: "/docs/fieldset", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/fieldset.png" },
    { name: "Dialog", href: "/docs/dialog", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/dialog.png" },
    { name: "Sidebar layout", href: "/docs/sidebar-layout", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/sidebar-layout.png" },
    { name: "Stacked layout", href: "/docs/stacked-layout", image: "https://tailwindcss.com/plus-assets/img/templates/catalyst/components/stacked-layout.png" }
  ],
  testimonials: [
    {
      quote: "I love Catalyst because I can gradually make it my own while using the stock defaults to quickly get something on the page. I also love that it lets me see how the creators of Tailwind CSS structure their components, so I (or my AI agents) can emulate their best practices.",
      author: {
        name: "Derrick Reimer",
        role: "Founder",
        company: {
          name: "SavvyCal",
          url: "https://savvycal.com"
        },
        image: "https://randomuser.me/api/portraits/men/32.jpg"
      }
    },
    {
      quote: "Catalyst was not only a great starting point for building Laravel Cloud but also a masterclass in advanced Tailwind techniques and best practices I hadn't considered before, created by the folks behind Tailwind CSS.",
      author: {
        name: "Jason Beggs",
        role: "Senior software engineer",
        company: {
          name: "Laravel",
          url: "https://laravel.com/"
        },
        image: "https://randomuser.me/api/portraits/men/41.jpg"
      }
    }
  ],
  pricing: {
    name: "Catalyst",
    description: "UI Kit",
    price: 199,
    tagline: "A beautiful, modern UI kit built with React and Tailwind CSS, designed to help you build better applications faster.",
    features: [
      "Unlimited projects — buy once and use this UI kit for as many projects as you need, both personal and commercial.",
      "Free updates — any updates we make to the UI kit are included with your original purchase.",
      "Simple .zip file — the UI kit is delivered as a simple archive you can unzip and start using right away."
    ]
  }
}; 