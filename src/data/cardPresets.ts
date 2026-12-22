export interface ColorSwatch {
  id: string;
  label: string;
  hex: string;
  text: string;
  accent: string;
}

export interface GradientPreset {
  id: string;
  label: string;
  category: 'macos' | 'luxury' | 'modern' | 'vibrant';
  css: string;
  text: string;
  accent: string;
}

export interface FontOption {
  id: string;
  label: string;
  value: string;
  styleTag: string;
}

export type DividerStyle = 'none' | 'full' | 'accent' | 'gradient';
export type PatternStyle = 'none' | 'dots' | 'grid' | 'diagonal' | 'rings';
export type CardEffect3D = 'flat' | 'elevated' | 'glass' | 'metallic' | 'brutalist';
export type TextEffect3D =
  | 'none'
  | 'extrude'
  | 'soft'
  | 'emboss'
  | 'metallic'
  | 'neon'
  | 'long';

export interface TemplatePreset {
  id: string;
  label: string;
  bgType: 'solid' | 'gradient';
  backgroundColor: string;
  gradientCss: string;
  textColor: string;
  accentColor: string;
  dividerStyle: DividerStyle;
  cardEffect: CardEffect3D;
  pattern: PatternStyle;
  borderStyle: string;
}

export const SOLID_COLORS: ColorSwatch[] = [
  { id: 'white', label: 'Pure White', hex: '#FFFFFF', text: '#111827', accent: '#111827' },
  { id: 'ivory', label: 'Ivory Cream', hex: '#FAF8F3', text: '#1C1917', accent: '#92400E' },
  { id: 'sand', label: 'Warm Sand', hex: '#F3EDE2', text: '#292524', accent: '#78350F' },
  { id: 'pearl', label: 'Cool Pearl', hex: '#F1F5F9', text: '#0F172A', accent: '#2563EB' },
  { id: 'blush', label: 'Soft Blush', hex: '#FDF2F4', text: '#3F1220', accent: '#BE123C' },
  { id: 'mint', label: 'Soft Mint', hex: '#ECFDF5', text: '#064E3B', accent: '#059669' },
  { id: 'sky', label: 'Ice Sky', hex: '#F0F9FF', text: '#0C4A6E', accent: '#0284C7' },
  { id: 'lavender', label: 'Mist Lavender', hex: '#F5F3FF', text: '#2E1065', accent: '#7C3AED' },
  { id: 'obsidian', label: 'Obsidian', hex: '#0B0F17', text: '#F9FAFB', accent: '#D4AF37' },
  { id: 'matte-black', label: 'Matte Black', hex: '#141414', text: '#FFFFFF', accent: '#F59E0B' },
  { id: 'charcoal', label: 'Titanium', hex: '#1E242B', text: '#F1F5F9', accent: '#94A3B8' },
  { id: 'navy', label: 'Midnight Navy', hex: '#0F1D3A', text: '#F8FAFC', accent: '#60A5FA' },
  { id: 'royal-blue', label: 'Royal Blue', hex: '#1E3A8A', text: '#FFFFFF', accent: '#93C5FD' },
  { id: 'cobalt', label: 'Electric Cobalt', hex: '#1D4ED8', text: '#FFFFFF', accent: '#BAE6FD' },
  { id: 'indigo', label: 'Deep Indigo', hex: '#312E81', text: '#F5F3FF', accent: '#C4B5FD' },
  { id: 'plum', label: 'Velvet Plum', hex: '#4A1D4E', text: '#FDF4FF', accent: '#F0ABFC' },
  { id: 'burgundy', label: 'Burgundy Wine', hex: '#4C1022', text: '#FFF1F2', accent: '#FDA4AF' },
  { id: 'crimson', label: 'Deep Crimson', hex: '#7F1D1D', text: '#FEF2F2', accent: '#FCD34D' },
  { id: 'terracotta', label: 'Terracotta', hex: '#9A3412', text: '#FFF7ED', accent: '#FDBA74' },
  { id: 'bronze', label: 'Espresso', hex: '#2C1A11', text: '#FEF3C7', accent: '#D97706' },
  { id: 'emerald', label: 'Emerald Luxe', hex: '#064E3B', text: '#ECFDF5', accent: '#D4AF37' },
  { id: 'forest', label: 'Forest Green', hex: '#14532D', text: '#F0FDF4', accent: '#86EFAC' },
  { id: 'teal', label: 'Deep Teal', hex: '#134E4A', text: '#F0FDFA', accent: '#5EEAD4' },
  { id: 'slate', label: 'Steel Slate', hex: '#334155', text: '#F8FAFC', accent: '#38BDF8' },
];

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: 'sonoma',
    label: 'Sonoma Glass',
    category: 'macos',
    css: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 48%, #0ea5e9 100%)',
    text: '#FFFFFF',
    accent: '#BAE6FD',
  },
  {
    id: 'sequoia',
    label: 'Sequoia Mesh',
    category: 'macos',
    css: 'radial-gradient(at 15% 20%, #38bdf8 0px, transparent 52%), radial-gradient(at 85% 15%, #a855f7 0px, transparent 48%), radial-gradient(at 70% 85%, #ec4899 0px, transparent 50%), #1e1b4b',
    text: '#FFFFFF',
    accent: '#F5D0FE',
  },
  {
    id: 'aurora',
    label: 'Aurora Borealis',
    category: 'macos',
    css: 'linear-gradient(135deg, #022c22 0%, #0f766e 45%, #3b82f6 100%)',
    text: '#FFFFFF',
    accent: '#6EE7B7',
  },
  {
    id: 'arctic',
    label: 'Arctic Frost',
    category: 'macos',
    css: 'linear-gradient(135deg, #f8fafc 0%, #e0f2fe 50%, #ede9fe 100%)',
    text: '#0F172A',
    accent: '#2563EB',
  },
  {
    id: 'black-gold',
    label: 'Black & Gold',
    category: 'luxury',
    css: 'linear-gradient(135deg, #0a0a0a 0%, #1c1917 55%, #422006 100%)',
    text: '#FEF3C7',
    accent: '#D4AF37',
  },
  {
    id: 'emerald-gold',
    label: 'Emerald Luxe',
    category: 'luxury',
    css: 'linear-gradient(135deg, #022c22 0%, #064e3b 55%, #065f46 100%)',
    text: '#ECFDF5',
    accent: '#F5C451',
  },
  {
    id: 'titanium',
    label: 'Brushed Titanium',
    category: 'luxury',
    css: 'linear-gradient(140deg, #111827 0%, #374151 50%, #1f2937 100%)',
    text: '#F9FAFB',
    accent: '#CBD5E1',
  },
  {
    id: 'champagne',
    label: 'Champagne Silk',
    category: 'luxury',
    css: 'linear-gradient(135deg, #fffdf9 0%, #f5ebd6 55%, #e8d5b5 100%)',
    text: '#292014',
    accent: '#92400E',
  },
  {
    id: 'rose-gold',
    label: 'Rose Velvet',
    category: 'luxury',
    css: 'linear-gradient(135deg, #4c1d2e 0%, #831843 52%, #be185d 100%)',
    text: '#FFF1F2',
    accent: '#FBCFE8',
  },
  {
    id: 'royal-violet',
    label: 'Royal Violet',
    category: 'modern',
    css: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #7c3aed 100%)',
    text: '#FFFFFF',
    accent: '#DDD6FE',
  },
  {
    id: 'ocean-abyss',
    label: 'Ocean Abyss',
    category: 'modern',
    css: 'linear-gradient(135deg, #082f49 0%, #0c4a6e 50%, #0284c7 100%)',
    text: '#F0F9FF',
    accent: '#7DD3FC',
  },
  {
    id: 'graphite-blue',
    label: 'Graphite Pulse',
    category: 'modern',
    css: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #334155 100%)',
    text: '#F8FAFC',
    accent: '#38BDF8',
  },
  {
    id: 'sunset',
    label: 'Dubai Sunset',
    category: 'vibrant',
    css: 'linear-gradient(135deg, #451a03 0%, #b45309 45%, #f43f5e 100%)',
    text: '#FFFFFF',
    accent: '#FDE68A',
  },
  {
    id: 'cyber',
    label: 'Cyber Neon',
    category: 'vibrant',
    css: 'linear-gradient(135deg, #09090b 0%, #1e1b4b 50%, #0f766e 100%)',
    text: '#FFFFFF',
    accent: '#22D3EE',
  },
  {
    id: 'coral-peach',
    label: 'Coral Glow',
    category: 'vibrant',
    css: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 50%, #ffedd5 100%)',
    text: '#4C1022',
    accent: '#E11D48',
  },
  {
    id: 'silver-mist',
    label: 'Silver Mist',
    category: 'modern',
    css: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 55%, #dbeafe 100%)',
    text: '#0F172A',
    accent: '#1D4ED8',
  },
];

export const FONT_OPTIONS: FontOption[] = [
  { id: 'inter', label: 'Inter', value: "'Inter', system-ui, sans-serif", styleTag: 'Modern' },
  { id: 'space', label: 'Space Grotesk', value: "'Space Grotesk', sans-serif", styleTag: 'Tech' },
  { id: 'montserrat', label: 'Montserrat', value: "'Montserrat', sans-serif", styleTag: 'Geometric' },
  { id: 'playfair', label: 'Playfair Display', value: "'Playfair Display', Georgia, serif", styleTag: 'Luxury' },
  { id: 'poppins', label: 'Poppins', value: "'Poppins', sans-serif", styleTag: 'Clean' },
  { id: 'mono', label: 'JetBrains Mono', value: "'JetBrains Mono', monospace", styleTag: 'Minimal' },
];

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: 'classic',
    label: 'Classic Clean',
    bgType: 'solid',
    backgroundColor: '#FFFFFF',
    gradientCss: GRADIENT_PRESETS[0].css,
    textColor: '#111827',
    accentColor: '#2563EB',
    dividerStyle: 'full',
    cardEffect: 'elevated',
    pattern: 'none',
    borderStyle: 'border border-gray-200',
  },
  {
    id: 'sonoma',
    label: 'macOS Sonoma',
    bgType: 'gradient',
    backgroundColor: '#0f172a',
    gradientCss: GRADIENT_PRESETS[0].css,
    textColor: '#FFFFFF',
    accentColor: '#7DD3FC',
    dividerStyle: 'gradient',
    cardEffect: 'glass',
    pattern: 'none',
    borderStyle: 'border border-white/25',
  },
  {
    id: 'luxury-gold',
    label: 'Black & Gold',
    bgType: 'gradient',
    backgroundColor: '#0a0a0a',
    gradientCss: GRADIENT_PRESETS[4].css,
    textColor: '#FEF3C7',
    accentColor: '#D4AF37',
    dividerStyle: 'gradient',
    cardEffect: 'metallic',
    pattern: 'dots',
    borderStyle: 'border border-amber-400/40',
  },
  {
    id: 'titanium',
    label: 'Titanium 3D',
    bgType: 'gradient',
    backgroundColor: '#1e242b',
    gradientCss: GRADIENT_PRESETS[6].css,
    textColor: '#F9FAFB',
    accentColor: '#94A3B8',
    dividerStyle: 'full',
    cardEffect: 'elevated',
    pattern: 'grid',
    borderStyle: 'border border-slate-400/25',
  },
  {
    id: 'emerald-luxe',
    label: 'Emerald Luxe',
    bgType: 'gradient',
    backgroundColor: '#064e3b',
    gradientCss: GRADIENT_PRESETS[5].css,
    textColor: '#ECFDF5',
    accentColor: '#F5C451',
    dividerStyle: 'full',
    cardEffect: 'metallic',
    pattern: 'diagonal',
    borderStyle: 'border border-amber-300/35',
  },
  {
    id: 'modern-accent',
    label: 'Executive Split',
    bgType: 'solid',
    backgroundColor: '#FFFFFF',
    gradientCss: GRADIENT_PRESETS[15].css,
    textColor: '#0F172A',
    accentColor: '#0F172A',
    dividerStyle: 'none',
    cardEffect: 'elevated',
    pattern: 'none',
    borderStyle: 'border-l-[10px]',
  },
  {
    id: 'champagne',
    label: 'Champagne Serif',
    bgType: 'gradient',
    backgroundColor: '#f5ebd6',
    gradientCss: GRADIENT_PRESETS[7].css,
    textColor: '#292014',
    accentColor: '#92400E',
    dividerStyle: 'full',
    cardEffect: 'elevated',
    pattern: 'rings',
    borderStyle: 'border-2 border-amber-900/25',
  },
  {
    id: 'brutalist',
    label: 'Neo Brutalist',
    bgType: 'solid',
    backgroundColor: '#FFFBEB',
    gradientCss: GRADIENT_PRESETS[14].css,
    textColor: '#111827',
    accentColor: '#EA580C',
    dividerStyle: 'full',
    cardEffect: 'brutalist',
    pattern: 'dots',
    borderStyle: 'border-2 border-black',
  },
];

export const PATTERN_OPTIONS: { id: PatternStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'diagonal', label: 'Lines' },
  { id: 'rings', label: 'Rings' },
];

export const CARD_3D_EFFECTS: { id: CardEffect3D; label: string }[] = [
  { id: 'flat', label: 'Flat' },
  { id: 'elevated', label: 'Elevated 3D' },
  { id: 'glass', label: 'Frosted Glass' },
  { id: 'metallic', label: 'Metallic Sheen' },
  { id: 'brutalist', label: 'Offset Block' },
];

export const TEXT_3D_EFFECTS: { id: TextEffect3D; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'extrude', label: '3D Extruded' },
  { id: 'soft', label: 'Soft Float' },
  { id: 'long', label: 'Long Shadow' },
  { id: 'emboss', label: 'Embossed' },
  { id: 'metallic', label: 'Gold / Chrome' },
  { id: 'neon', label: 'Neon Glow' },
];

export function isDarkColor(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.55;
}
