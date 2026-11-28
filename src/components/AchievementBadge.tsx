import { useMemo } from '@lynx-js/react';

export interface BadgePalette {
  bg: string;
  ring: string;
  accent: string;
  glow: string;
}

export const BADGE_PALETTES: Record<string, BadgePalette> = {
  first_workout: { bg: '#0A84FF', ring: '#5AC8FA', accent: '#FFD633', glow: '#0A84FF' },
  streak_3: { bg: '#FF6B4A', ring: '#FFA07A', accent: '#FFE066', glow: '#FF6B4A' },
  streak_7: { bg: '#F59E0B', ring: '#FCD34D', accent: '#FFFBEB', glow: '#F59E0B' },
  streak_30: { bg: '#EF4444', ring: '#FCA5A5', accent: '#FFD633', glow: '#EF4444' },
  questions_100: { bg: '#10B981', ring: '#6EE7B7', accent: '#FEF08A', glow: '#10B981' },
  questions_500: { bg: '#06B6D4', ring: '#67E8F9', accent: '#FFFFFF', glow: '#06B6D4' },
  questions_1000: { bg: '#6366F1', ring: '#A5B4FC', accent: '#FFD633', glow: '#6366F1' },
  questions_5000: { bg: '#A855F7', ring: '#D8B4FE', accent: '#67E8F9', glow: '#A855F7' },
  perfect_accuracy: { bg: '#22C55E', ring: '#86EFAC', accent: '#FFD633', glow: '#22C55E' },
  speed_master: { bg: '#0284C7', ring: '#38BDF8', accent: '#FFD633', glow: '#0284C7' },
  tables_master: { bg: '#2563EB', ring: '#93C5FD', accent: '#FBBF24', glow: '#2563EB' },
  mental_expert: { bg: '#7C3AED', ring: '#C4B5FD', accent: '#5AC8FA', glow: '#7C3AED' },
  daily_challenger: { bg: '#EA580C', ring: '#FDBA74', accent: '#FEF08A', glow: '#EA580C' },
  challenge_streak: { bg: '#D97706', ring: '#FDE68A', accent: '#FFFFFF', glow: '#D97706' },
  lessons_5: { bg: '#0EA5E9', ring: '#7DD3FC', accent: '#FEF08A', glow: '#0EA5E9' },
  lessons_all: { bg: '#EC4899', ring: '#F9A8D4', accent: '#FFD633', glow: '#EC4899' },
};

function badgeArtwork(id: string, p: BadgePalette): string {
  switch (id) {
    case 'first_workout':
      return `
        <path d="M32 7 L53 16 V32 C53 45 43 53 32 57 C21 53 11 45 11 32 V16 Z" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M32 10 L50 18 V30 H14 V18 Z" fill="#FFFFFF" opacity="0.16"/>
        <polygon points="32,16 36,26 46,26 38,32 41,42 32,36 23,42 26,32 18,26 28,26" fill="${p.accent}"/>
        <circle cx="32" cy="30" r="4" fill="#FFFFFF" opacity="0.55"/>
      `;
    case 'streak_3':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M12 24 A22 22 0 0 1 52 24 Z" fill="#FFFFFF" opacity="0.14"/>
        <path d="M33 13 C36 21 44 25 44 35 C44 43 38 49 32 49 C25 49 20 43 20 35 C20 29 24 24 26 21 C26 25 29 26 30 26 C29 21 31 16 33 13 Z" fill="${p.accent}"/>
        <path d="M32 28 C35 32 38 35 38 39 C38 43 35 46 32 46 C29 46 26 43 26 39 C26 36 28 33 32 28 Z" fill="#FFFFFF" opacity="0.7"/>
      `;
    case 'streak_7':
      return `
        <polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <polygon points="32,9 51,20 32,31 13,20" fill="#FFFFFF" opacity="0.18"/>
        <path d="M33 14 C38 22 45 27 45 36 C45 43 39 49 32 49 C25 49 19 43 19 36 C19 29 24 24 27 21 C27 25 29 27 31 27 C30 22 31 17 33 14 Z" fill="${p.accent}"/>
        <polygon points="32,31 34,36 39,36 35,39 36,44 32,41 28,44 29,39 25,36 30,36" fill="${p.bg}"/>
      `;
    case 'streak_30':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="20" fill="none" stroke="${p.accent}" stroke-width="1.6" stroke-dasharray="4 3"/>
        <path d="M18 40 L21 22 L28 30 L32 16 L36 30 L43 22 L46 40 Z" fill="${p.accent}"/>
        <rect x="20" y="42" width="24" height="5" rx="2.5" fill="#FFFFFF"/>
        <circle cx="32" cy="15" r="3" fill="#FFFFFF"/>
      `;
    case 'questions_100':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M16 42 C13 33 15 22 22 17" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>
        <path d="M48 42 C51 33 49 22 42 17" fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>
        <polygon points="32,14 45,27 32,48 19,27" fill="${p.accent}"/>
        <polygon points="32,14 45,27 32,30 19,27" fill="#FFFFFF" opacity="0.45"/>
      `;
    case 'questions_500':
      return `
        <polygon points="32,7 57,32 32,57 7,32" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <polygon points="32,10 52,30 32,30 12,30" fill="#FFFFFF" opacity="0.16"/>
        <polygon points="32,18 37,27 47,32 37,37 32,46 27,37 17,32 27,27" fill="${p.accent}"/>
        <circle cx="32" cy="32" r="4.5" fill="${p.bg}"/>
      `;
    case 'questions_1000':
      return `
        <path d="M32 6 L54 15 V33 C54 46 44 54 32 58 C20 54 10 46 10 33 V15 Z" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M22 20 H42 V29 C42 35 37 39 32 39 C27 39 22 35 22 29 Z" fill="${p.accent}"/>
        <path d="M22 22 H17 C17 28 19 31 22 31" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M42 22 H47 C47 28 45 31 42 31" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="30" y="39" width="4" height="6" fill="${p.accent}"/>
        <rect x="24" y="45" width="16" height="4" rx="2" fill="#FFFFFF"/>
      `;
    case 'questions_5000':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="16" fill="none" stroke="${p.accent}" stroke-width="4" stroke-dasharray="6 4"/>
        <circle cx="32" cy="32" r="11" fill="#FFFFFF" opacity="0.22"/>
        <polygon points="35,17 24,33 32,33 29,47 40,31 32,31" fill="${p.accent}"/>
      `;
    case 'perfect_accuracy':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <circle cx="32" cy="32" r="16" fill="none" stroke="#FFFFFF" stroke-width="3.2"/>
        <circle cx="32" cy="32" r="9" fill="none" stroke="${p.accent}" stroke-width="3.2"/>
        <circle cx="32" cy="32" r="4" fill="${p.accent}"/>
        <path d="M42 14 L34 30" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
      `;
    case 'speed_master':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M13 28 L25 24 L21 31 L11 33 Z" fill="#FFFFFF" opacity="0.55"/>
        <path d="M51 28 L39 24 L43 31 L53 33 Z" fill="#FFFFFF" opacity="0.55"/>
        <polygon points="36,13 21,34 31,34 27,51 43,29 33,29" fill="${p.accent}" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>
      `;
    case 'tables_master':
      return `
        <rect x="9" y="9" width="46" height="46" rx="15" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <rect x="17" y="17" width="12" height="12" rx="3.5" fill="#FFFFFF" opacity="0.88"/>
        <rect x="35" y="17" width="12" height="12" rx="3.5" fill="${p.accent}"/>
        <rect x="17" y="35" width="12" height="12" rx="3.5" fill="${p.accent}"/>
        <rect x="35" y="35" width="12" height="12" rx="3.5" fill="#FFFFFF" opacity="0.88"/>
        <circle cx="32" cy="32" r="5" fill="${p.bg}"/>
      `;
    case 'mental_expert':
      return `
        <polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M31 19 C25 19 21 23 21 28 C19 30 19 34 21 36 C21 41 25 45 31 45 Z" fill="#FFFFFF" opacity="0.9"/>
        <path d="M33 19 C39 19 43 23 43 28 C45 30 45 34 43 36 C43 41 39 45 33 45 Z" fill="${p.accent}"/>
        <circle cx="32" cy="14" r="3" fill="${p.accent}"/>
      `;
    case 'daily_challenger':
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <circle cx="32" cy="33" r="11" fill="${p.accent}"/>
        <path d="M32 14 V18 M32 48 V52 M13 33 H17 M47 33 H51 M19 20 L22 23 M45 20 L42 23 M19 46 L22 43 M45 46 L42 43" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
      `;
    case 'challenge_streak':
      return `
        <path d="M32 7 L54 16 V33 C54 46 44 54 32 58 C20 54 10 46 10 33 V16 Z" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M19 41 L22 23 L29 31 L32 18 L35 31 L42 23 L45 41 Z" fill="#FFFFFF"/>
        <polygon points="32,27 34,32 39,32 35,35 36,40 32,37 28,40 29,35 25,32 30,32" fill="${p.bg}"/>
      `;
    case 'lessons_5':
      return `
        <rect x="9" y="9" width="46" height="46" rx="15" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <path d="M16 21 H29 C31 21 32 22.5 32 24.5 V44 C30 42 27 41.5 24 41.5 H16 Z" fill="#FFFFFF" opacity="0.92"/>
        <path d="M48 21 H35 C33 21 32 22.5 32 24.5 V44 C34 42 37 41.5 40 41.5 H48 Z" fill="${p.accent}"/>
        <circle cx="32" cy="16" r="3" fill="#FFFFFF"/>
      `;
    case 'lessons_all':
    default:
      return `
        <circle cx="32" cy="32" r="25" fill="${p.bg}" stroke="${p.ring}" stroke-width="2.5"/>
        <polygon points="32,12 46,28 32,50 18,28" fill="${p.accent}" stroke="#FFFFFF" stroke-width="2"/>
        <polygon points="32,12 46,28 32,30 18,28" fill="#FFFFFF" opacity="0.45"/>
        <circle cx="17" cy="18" r="2.3" fill="#FFFFFF"/>
        <circle cx="47" cy="18" r="2.3" fill="#FFFFFF"/>
        <circle cx="32" cy="54" r="2.3" fill="#FFFFFF"/>
      `;
  }
}

/** Custom multi-color SVG badge logo for each achievement. */
export function AchievementBadge({
  id,
  unlocked = true,
  size = 54,
}: {
  id: string;
  unlocked?: boolean;
  size?: number;
}) {
  const palette = BADGE_PALETTES[id] ?? BADGE_PALETTES.first_workout;

  const content = useMemo(() => {
    const inner = badgeArtwork(id, palette);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${inner}</svg>`;
  }, [id, palette]);

  return (
    <view
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${Math.round(size / 2)}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: unlocked ? 1 : 0.78,
        boxShadow: unlocked ? `0 8px 18px ${palette.glow}4D` : 'none',
      }}
    >
      <svg
        content={content}
        style={{
          width: `${size}px`,
          height: `${size}px`,
        }}
      />
    </view>
  );
}
