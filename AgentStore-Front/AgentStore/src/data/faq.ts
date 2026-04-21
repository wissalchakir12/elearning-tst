import type { FAQSectionProps } from '@/components/sections/FAQSection';

export const faqData: FAQSectionProps = {
  title: "Everything you need to know.",
  description: "Common questions about our products and services.",
  categories: [
    {
      title: "General",
      items: [
        {
          title: "What does lifetime access mean exactly?",
          content: "Buying an all-access license is a one-time purchase, with no recurring subscription. When you purchase all-access, you get access to everything in Tailwind Plus forever."
        },
        {
          title: "What does free updates include?",
          content: "When you purchase an all-access license, you get access to every component package and every site template available today, plus any additional component packages or templates we release in the future at no additional cost. This means that if we add a brand new component package like Journalism or design a new social media website template, access to those products are included in your original purchase. To get an idea of what updates have looked like in the past, check out our changelog."
        },
        {
          title: "Do you offer student or purchasing power parity discounts?",
          content: "For situations where price is an issue, we offer a discounted restricted license you can purchase if either: You are a student using Tailwind Plus purely for educational purposes, or you are an individual using Tailwind Plus for commercial projects and your annual personal income from all sources does not exceed $30,000 USD. To purchase a discounted restricted license, email us at support@tailwindcss.com."
        }
      ]
    },
    {
      title: "Compatibility",
      items: [
        {
          title: "Are Figma, Sketch, or Adobe XD files included?",
          content: "No, design assets for tools like Figma, Sketch, or Adobe XD are not included. We don't produce high-quality design artifacts as part of our own design and development process, so building these extra resources means we can't spend as much time creating new components and templates in code which is where we believe we can provide the most value."
        },
        {
          title: "What JS framework is used?",
          content: "Our website templates are built using Next.js, so all of the markup is written using React. Our components are provided in three formats: React, Vue, and vanilla HTML. The React and Vue examples are fully interactive, and are powered by Headless UI — a library of unstyled components we designed to integrate perfectly with Tailwind CSS. The vanilla HTML examples do not include any JavaScript and are designed for people who prefer to write any necessary JavaScript themselves. Most of the components do not rely on JS at all, but for the ones that do (dropdowns, dialogs, etc.) we've provided some simple comments in the HTML to explain things like what classes you need to use for different states (like a toggle switch being on or off), or what classes we recommend for transitioning elements on to or off of the screen (like a dialog opening). To get a better idea of how this looks in practice, check out our documentation."
        },
        {
          title: "What version of Tailwind CSS is used?",
          content: "Everything in Tailwind Plus is designed and developed for the latest version of Tailwind CSS, which is currently Tailwind CSS v4.0."
        },
        {
          title: "What browsers are supported?",
          content: "The components and templates in Tailwind Plus are designed to work in the latest, stable releases of all major browsers, including Chrome, Firefox, Safari, and Edge. We don't support Internet Explorer 11."
        }
      ]
    }
  ]
}; 