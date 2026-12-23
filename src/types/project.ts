export interface Project {
  slug: string;
  title: string;
  client?: string;
  role: string;
  year: number;
  type: 'AI' | 'Web' | 'Mobile' | 'Blockchain' | 'Cloud';
  tools: string[];
  oneLiner: string;
  summary: string;
  problem: string;
  process: string[];
  result: string;
  cover: { hue: number; label: string; alt: string };
  liveUrl?: string;
  /** Homepage screenshot in /public/previews (1200x750 WebP). */
  preview?: string;
  /** Key features, taken from the live site. */
  features?: string[];
}
