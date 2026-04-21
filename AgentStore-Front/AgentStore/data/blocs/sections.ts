export type SectionItem = {
  name: string;
  count: number;
};

export type Section = {
  name: string;
  items: SectionItem[];
};

export type Sections = {
  marketing: Section[];
  application: Section[];
  ecommerce: Section[];
};

export const sections: Sections = {
  marketing: [
    { name: "Page Sections", items: [
      { name: "Hero Sections", count: 12 },
      { name: "Feature Sections", count: 20 },
      { name: "CTA Sections", count: 11 },
      { name: "Bento Grids", count: 3 },
      { name: "Pricing Sections", count: 14 },
      { name: "Header Sections", count: 10 },
      { name: "Newsletter Sections", count: 7 },
      { name: "Stats", count: 10 },
      { name: "Testimonials", count: 9 },
      { name: "Blog Sections", count: 7 },
      { name: "Contact Sections", count: 8 },
      { name: "Team Sections", count: 9 },
      { name: "Content Sections", count: 7 },
      { name: "Logo Clouds", count: 12 },
      { name: "FAQs", count: 10 },
      { name: "Footers", count: 14 }
    ]},
    { name: "Elements", items: [
      { name: "Headers", count: 12 },
      { name: "Flyout Menus", count: 7 },
      { name: "Banners", count: 13 }
    ]},
    { name: "Feedback", items: [
      { name: "404 Pages", count: 5 }
    ]},
    { name: "Page Examples", items: [
      { name: "Landing Pages", count: 4 },
      { name: "Pricing Pages", count: 3 },
      { name: "About Pages", count: 3 }
    ]}
  ],
  application: [
    { name: "Application Shells", items: [
      { name: "Stacked Layouts", count: 9 },
      { name: "Sidebar Layouts", count: 8 },
      { name: "Multi-Column Layouts", count: 6 }
    ]},
    { name: "Headings", items: [
      { name: "Page Headings", count: 13 },
      { name: "Card Headings", count: 6 },
      { name: "Section Headings", count: 10 }
    ]},
    { name: "Data Display", items: [
      { name: "Description Lists", count: 7 },
      { name: "Stats", count: 5 },
      { name: "Calendars", count: 8 }
    ]},
    { name: "Lists", items: [
      { name: "Stacked Lists", count: 17 },
      { name: "Tables", count: 20 },
      { name: "Grid Lists", count: 7 },
      { name: "Feeds", count: 3 }
    ]}
  ],
  ecommerce: [
    { name: "Components", items: [
      { name: "Product Overviews", count: 5 },
      { name: "Product Lists", count: 11 },
      { name: "Category Previews", count: 6 },
      { name: "Shopping Carts", count: 6 },
      { name: "Category Filters", count: 5 },
      { name: "Product Quickviews", count: 4 },
      { name: "Product Features", count: 9 },
      { name: "Store Navigation", count: 5 },
      { name: "Promo Sections", count: 8 },
      { name: "Checkout Forms", count: 5 },
      { name: "Reviews", count: 4 },
      { name: "Order Summaries", count: 4 },
      { name: "Order History", count: 4 },
      { name: "Incentives", count: 8 }
    ]},
    { name: "Page Examples", items: [
      { name: "Storefront Pages", count: 4 },
      { name: "Product Pages", count: 5 },
      { name: "Category Pages", count: 5 },
      { name: "Shopping Cart Pages", count: 3 },
      { name: "Checkout Pages", count: 5 },
      { name: "Order Detail Pages", count: 3 },
      { name: "Order History Pages", count: 5 }
    ]}
  ]
}; 