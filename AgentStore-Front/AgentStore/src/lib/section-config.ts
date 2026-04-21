/**
 * Shared configuration for UI block sections
 * Centralizes section-to-component mapping logic
 */

export interface SectionConfig {
  prefix: string;
  maxCount: number;
}

export interface SectionMapping {
  [key: string]: SectionConfig;
}

/**
 * Map section names to their component name patterns
 * The prefix is the singular form of the component name (e.g., "Hero" not "Heroes")
 */
export const SECTION_CONFIG: SectionMapping = {
  heroes: { prefix: 'Hero', maxCount: 12 },
  'hero-sections': { prefix: 'Hero', maxCount: 12 },
  features: { prefix: 'Feature', maxCount: 16 },
  'feature-sections': { prefix: 'Feature', maxCount: 16 },
  testimonials: { prefix: 'Testimonial', maxCount: 12 },
  about: { prefix: 'About', maxCount: 10 },
  newsletters: { prefix: 'Newsletter', maxCount: 10 },
  'newsletter-sections': { prefix: 'Newsletter', maxCount: 10 },
  contacts: { prefix: 'Contact', maxCount: 10 },
  'contact-sections': { prefix: 'Contact', maxCount: 10 },
  brands: { prefix: 'Brand', maxCount: 6 },
  cta: { prefix: 'CTA', maxCount: 11 },
  'cta-sections': { prefix: 'CTA', maxCount: 11 },
  stats: { prefix: 'Stats', maxCount: 14 },
  'stats-sections': { prefix: 'Stats', maxCount: 14 },
  teams: { prefix: 'Team', maxCount: 12 },
  'team-sections': { prefix: 'Team', maxCount: 12 },
  timelines: { prefix: 'Timeline', maxCount: 11 },
  pricing: { prefix: 'Pricing', maxCount: 12 },
  'pricing-sections': { prefix: 'Pricing', maxCount: 12 },
  portfolios: { prefix: 'Portfolio', maxCount: 14 },
};

/**
 * Maps alternative section names to canonical names
 */
export const SECTION_ALIASES: Record<string, string> = {
  'hero-sections': 'heroes',
  'feature-sections': 'features',
  'newsletter-sections': 'newsletters',
  'contact-sections': 'contacts',
  'cta-sections': 'cta',
  'stats-sections': 'stats',
  'team-sections': 'teams',
  'pricing-sections': 'pricing',
};

/**
 * Normalize section name to canonical form
 */
export function normalizeSection(section: string): string {
  const normalized = section.toLowerCase().replace(/\s+/g, '-');
  return SECTION_ALIASES[normalized] || normalized;
}

/**
 * Get section configuration
 */
export function getSectionConfig(section: string): SectionConfig | null {
  const normalized = normalizeSection(section);
  return SECTION_CONFIG[normalized] || null;
}

/**
 * Generate component name from section and index
 */
export function getComponentName(section: string, index: number): string | null {
  const config = getSectionConfig(section);
  if (!config || index < 0 || index >= config.maxCount) {
    return null;
  }
  return `${config.prefix}${index + 1}`;
}

/**
 * Get component prefix for a section (for display purposes)
 */
export function getComponentPrefix(section: string): string {
  const config = getSectionConfig(section);
  if (config) {
    return config.prefix;
  }
  // Fallback: capitalize first letter
  return section.charAt(0).toUpperCase() + section.slice(1);
}

