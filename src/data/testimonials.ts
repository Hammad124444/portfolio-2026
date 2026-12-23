export interface Testimonial {
  /** The person's real words. Leave empty until you have them. */
  quote: string;
  name: string;
  role: string;
  /** Optional link to the source, e.g. a LinkedIn recommendation. */
  source?: string;
}

/**
 * Paste real quotes below (with each person's permission).
 * Cards with an empty quote are shown only on your local dev server, never on the live site.
 */
export const testimonials: Testimonial[] = [
  { quote: '', name: '', role: 'Manager, Project Seed' },
  { quote: '', name: '', role: 'Team lead, Portal Bridge' },
  { quote: '', name: '', role: 'Client, My AssetRack' },
  { quote: '', name: '', role: 'Manager, ArhamSoft' },
];
