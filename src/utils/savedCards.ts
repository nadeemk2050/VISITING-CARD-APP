import type { CardDetails, CardStyle } from '../components/VisitingCardPreview';

export interface SavedCard {
  id: string;
  label: string;
  details: CardDetails;
  style: CardStyle;
  logo: string | null;
  createdAt: number;
  updatedAt: number;
}

const STORAGE_KEY = 'visto_studio_saved_cards_v1';

export function loadSavedCards(): SavedCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedCards(cards: SavedCard[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    return true;
  } catch {
    return false;
  }
}

export function generateCardId(): string {
  return `card_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getCardBackgroundPreview(style: CardStyle): string {
  if (style.bgType === 'solid') return style.backgroundColor;
  if (style.bgType === 'custom-gradient') {
    return `linear-gradient(${style.gradAngle}deg, ${style.gradColor1} 0%, ${style.gradColor2} 100%)`;
  }
  return style.gradientCss;
}
