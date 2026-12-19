/**
 * BIO-INEXA Design System Tokens & Style Resolvers (Phase 1 Foundation)
 *
 * Pure TypeScript module decoupled from React so colour contrast, token integrity,
 * and variant mappings can be deterministically verified via node:test.
 */

export const BIO_COLOR_TOKENS = {
  primary: '#071D38',
  primaryLight: '#12385A',
  primaryHover: '#0D2D52',
  secondary: '#26B7A5',
  secondaryStrong: '#0F7A6E',
  secondaryHover: '#0C655B',
  accent: '#66DCCB',
  background: '#F7FAFD',
  surface: '#FFFFFF',
  surfaceSubtle: '#F0F6FA',
  text: '#13243B',
  muted: '#5A6B82',
  border: '#E3EAF1',
  borderStrong: '#CBD8E4',
  cards: {
    blue: '#EDF6FF',
    mint: '#EBF9F5',
    lavender: '#F3F0FF',
    peach: '#FFF4EC',
    pink: '#FDF0F6',
    aqua: '#ECF9FB'
  }
} as const;

export const BIO_TYPOGRAPHY = {
  fontSans: "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
  h1: 'bio-h1 text-[#13243B] dark:text-slate-50',
  h1Page: 'bio-h1-page text-[#13243B] dark:text-slate-50',
  h2: 'bio-h2 text-[#13243B] dark:text-slate-100',
  h3: 'bio-h3 text-[#13243B] dark:text-slate-100',
  h4: 'bio-h4 text-[#13243B] dark:text-slate-100',
  cardTitle: 'bio-card-title text-[#13243B] dark:text-slate-100',
  cardDesc: 'bio-card-desc text-[#47586E] dark:text-slate-300',
  eyebrow: 'bio-eyebrow',
  body: 'bio-body',
  bodySm: 'bio-body-sm',
  meta: 'bio-meta',
  label: 'block text-sm md:text-xs font-semibold text-[#13243B] dark:text-slate-200 mb-1.5'
} as const;

export const BIO_SPACING = {
  container: 'bio-container',
  section: 'bio-section',
  sectionTight: 'bio-section-tight',
  cardPadding: 'p-5 sm:p-6',
  cardPaddingCompact: 'p-4 sm:p-5',
  gridGap: 'gap-5 sm:gap-6',
  stackGap: 'space-y-4 sm:space-y-5'
} as const;

export type CardTint =
  | 'default'
  | 'subtle'
  | 'blue'
  | 'mint'
  | 'lavender'
  | 'peach'
  | 'pink'
  | 'aqua'
  | 'navy';

export type ButtonVariant =
  | 'primary'
  | 'accent'
  | 'navy'
  | 'secondary'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export type BadgeVariant =
  | 'verified'
  | 'external'
  | 'pending'
  | 'expired'
  | 'open'
  | 'funded'
  | 'partial'
  | 'info'
  | 'neutral';

const CARD_TINT_CLASSES: Record<CardTint, string> = {
  default:
    'bg-white dark:bg-[#0D1B2E] border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-100',
  subtle:
    'bg-[#F7FAFD] dark:bg-[#12243B] border-[#E3EAF1] dark:border-[#1E334D] text-[#13243B] dark:text-slate-100',
  blue:
    'bg-[#EDF6FF] dark:bg-[#0F233D] border-[#CFE5FC] dark:border-[#1D3E66] text-[#13243B] dark:text-slate-100',
  mint:
    'bg-[#EBF9F5] dark:bg-[#0C292A] border-[#C5ECE2] dark:border-[#18494A] text-[#13243B] dark:text-slate-100',
  lavender:
    'bg-[#F3F0FF] dark:bg-[#1D1B38] border-[#DDD5FE] dark:border-[#332F61] text-[#13243B] dark:text-slate-100',
  peach:
    'bg-[#FFF4EC] dark:bg-[#2E1F18] border-[#FDE0C8] dark:border-[#543729] text-[#13243B] dark:text-slate-100',
  pink:
    'bg-[#FDF0F6] dark:bg-[#2E1A26] border-[#F8D3E4] dark:border-[#522B42] text-[#13243B] dark:text-slate-100',
  aqua:
    'bg-[#ECF9FB] dark:bg-[#0D2632] border-[#C6ECF2] dark:border-[#1A485C] text-[#13243B] dark:text-slate-100',
  navy:
    'bg-[#071D38] dark:bg-[#071D38] border-[#12385A] text-white'
};

export function getCardTintClasses(tint: CardTint = 'default', interactive = false): string {
  const base =
    'rounded-2xl border shadow-[0_1px_2px_rgba(7,29,56,0.04),0_4px_12px_rgba(7,29,56,0.04)]';
  const motion = interactive
    ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(7,29,56,0.09)] hover:border-[#26B7A5]/60 dark:hover:border-[#26B7A5]/60'
    : '';
  return [base, CARD_TINT_CLASSES[tint], motion].filter(Boolean).join(' ');
}

const BUTTON_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0F7A6E] hover:bg-[#0C655B] active:bg-[#09524A] text-white border border-transparent shadow-sm',
  accent:
    'bg-[#26B7A5] hover:bg-[#38C9B7] active:bg-[#1EA392] text-[#071D38] border border-transparent shadow-sm',
  navy:
    'bg-[#071D38] hover:bg-[#12385A] active:bg-[#0B2A5B] text-white border border-transparent shadow-sm dark:bg-[#12385A] dark:hover:bg-[#1A4973]',
  secondary:
    'bg-white hover:bg-[#F7FAFD] active:bg-[#EDF6FF] text-[#13243B] border border-[#CBD8E4] hover:border-[#9AB2C9] dark:bg-[#0D1B2E] dark:hover:bg-[#12243B] dark:text-slate-100 dark:border-[#2B4566]',
  ghost:
    'bg-transparent hover:bg-[#F0F6FA] active:bg-[#E3EAF1] text-[#13243B] border border-transparent dark:text-slate-200 dark:hover:bg-[#12243B]',
  danger:
    'bg-[#BE123C] hover:bg-[#9F1239] active:bg-[#881337] text-white border border-transparent shadow-sm'
};

const BUTTON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] md:min-h-[38px] px-4 md:px-3.5 py-2 md:py-1.5 text-[15px] md:text-xs gap-1.5 rounded-xl md:rounded-lg',
  md: 'min-h-[44px] md:min-h-[42px] px-4 py-2.5 text-[15px] md:text-sm gap-2 rounded-xl',
  lg: 'min-h-[48px] px-6 py-3 text-base sm:text-[17px] md:text-base gap-2.5 rounded-xl'
};

export function getButtonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  fullWidth = false
): string {
  const base =
    'inline-flex items-center justify-center font-semibold whitespace-nowrap max-sm:whitespace-normal max-sm:text-center shrink-0 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#26B7A5]';
  return [
    base,
    BUTTON_VARIANT_CLASSES[variant],
    BUTTON_SIZE_CLASSES[size],
    fullWidth ? 'w-full' : ''
  ]
    .filter(Boolean)
    .join(' ');
}

const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  verified:
    'bg-[#EBF9F5] text-[#0F6C61] border-[#B8E7DC] dark:bg-[#0F3332] dark:text-[#66DCCB] dark:border-[#1E5956]',
  open:
    'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
  funded:
    'bg-[#EDF6FF] text-[#0C4A6E] border-[#BAE6FD] dark:bg-[#0F2942] dark:text-[#7DD3FC] dark:border-[#1E4B75]',
  partial:
    'bg-[#F3F0FF] text-[#4C1D95] border-[#DDD6FE] dark:bg-[#231D42] dark:text-[#C4B5FD] dark:border-[#3E3573]',
  external:
    'bg-[#F0F6FA] text-[#12385A] border-[#CBD8E4] dark:bg-[#12243B] dark:text-slate-200 dark:border-[#2B4566]',
  pending:
    'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A] dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
  expired:
    'bg-[#FFF1F2] text-[#9F1239] border-[#FECDD3] dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
  info:
    'bg-[#ECF9FB] text-[#0E5A6D] border-[#BDE8F0] dark:bg-[#0D2B36] dark:text-[#67E8F9] dark:border-[#1A4E61]',
  neutral:
    'bg-[#F7FAFD] text-[#47586E] border-[#E3EAF1] dark:bg-[#12243B] dark:text-slate-300 dark:border-[#243B57]'
};

export function getBadgeVariantClasses(variant: BadgeVariant = 'neutral'): string {
  return `inline-flex items-center gap-1.5 px-3 md:px-2.5 py-1.5 md:py-1 rounded-md border text-sm md:text-xs font-semibold leading-tight whitespace-nowrap max-sm:whitespace-normal ${BADGE_VARIANT_CLASSES[variant]}`;
}

export function mapVerificationToBadgeVariant(status?: string | null): {
  variant: BadgeVariant;
  label: string;
} {
  const normalized = (status || '').trim().toLowerCase();
  if (
    normalized === 'verified' ||
    normalized === 'approved' ||
    normalized === 'official'
  ) {
    return { variant: 'verified', label: 'Verified' };
  }
  if (
    normalized === 'pending' ||
    normalized === 'under_review' ||
    normalized === 'awaiting_verification'
  ) {
    return { variant: 'pending', label: 'Awaiting Verification' };
  }
  if (normalized === 'expired' || normalized === 'closed') {
    return { variant: 'expired', label: 'Expired' };
  }
  if (
    normalized === 'external' ||
    normalized === 'third_party' ||
    normalized === 'aggregated'
  ) {
    return { variant: 'external', label: 'External Listing' };
  }
  return { variant: 'neutral', label: status ? status : 'Listed' };
}

export function mapDeadlineStatusToBadgeVariant(
  deadlineIso?: string | null,
  referenceDate: Date = new Date()
): {
  variant: BadgeVariant;
  label: string;
  isExpired: boolean;
} {
  if (!deadlineIso) {
    return { variant: 'info', label: 'Check Official Portal', isExpired: false };
  }
  const trimmed = deadlineIso.trim();
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('rolling') ||
    lower.includes('ongoing') ||
    lower.includes('open all year')
  ) {
    return { variant: 'open', label: 'Rolling / Open', isExpired: false };
  }

  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) {
    return { variant: 'neutral', label: trimmed, isExpired: false };
  }

  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  ).getTime();
  const diffDays = Math.ceil((parsed - todayStart) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { variant: 'expired', label: 'Deadline Passed', isExpired: true };
  }
  if (diffDays <= 7) {
    return {
      variant: 'pending',
      label: diffDays === 0 ? 'Closes Today' : `Closes in ${diffDays}d`,
      isExpired: false
    };
  }
  return { variant: 'open', label: 'Open', isExpired: false };
}

/**
 * Computes WCAG 2.1 relative luminance and contrast ratio between two hex colours.
 * Used by automated design-system unit tests to guarantee WCAG AA compliance.
 */
export function computeContrastRatio(hexA: string, hexB: string): number {
  const toLinear = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((ch) => ch + ch)
            .join('')
        : clean;
    const r = parseInt(full.slice(0, 2), 16) / 255;
    const g = parseInt(full.slice(2, 4), 16) / 255;
    const b = parseInt(full.slice(4, 6), 16) / 255;
    const adjust = (c: number) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    return [adjust(r), adjust(g), adjust(b)];
  };

  const luminance = (hex: string): number => {
    const [r, g, b] = toLinear(hex);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const l1 = luminance(hexA);
  const l2 = luminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
