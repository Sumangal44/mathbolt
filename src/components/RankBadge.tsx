import { useMemo } from '@lynx-js/react';
import { getRankById, type RankId } from '../services/scoring/ranks.js';

function rankArtwork(id: RankId, bg: string, accent: string): string {
  switch (id) {
    case 'iron':
      return `
        <path d="M32 7 L53 16 V32 C53 45 43 53 32 57 C21 53 11 45 11 32 V16 Z" fill="${bg}" stroke="${accent}" stroke-width="2.5"/>
        <circle cx="32" cy="31" r="11" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="5 3"/>
        <circle cx="32" cy="31" r="5" fill="${accent}"/>
      `;
    case 'copper':
      return `
        <polygon points="22,8 42,8 56,22 56,42 42,56 22,56 8,42 8,22" fill="${bg}" stroke="${accent}" stroke-width="2.5"/>
        <polygon points="23,11 41,11 52,22 32,32 12,22" fill="#FFFFFF" opacity="0.18"/>
        <polygon points="32,19 42,32 32,45 22,32" fill="${accent}"/>
        <circle cx="32" cy="32" r="4" fill="${bg}"/>
      `;
    case 'bronze':
      return `
        <circle cx="32" cy="32" r="24" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <circle cx="32" cy="32" r="18" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.35"/>
        <path d="M21 25 L32 35 L43 25" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M21 34 L32 44 L43 34" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    case 'silver':
      return `
        <path d="M32 6 L54 15 V33 C54 46 44 54 32 58 C20 54 10 46 10 33 V15 Z" fill="${bg}" stroke="${accent}" stroke-width="2.5"/>
        <path d="M16 25 L29 29 L23 36 L14 33 Z" fill="${accent}"/>
        <path d="M48 25 L35 29 L41 36 L50 33 Z" fill="${accent}"/>
        <polygon points="32,16 36,27 46,27 38,33 41,43 32,37 23,43 26,33 18,27 28,27" fill="#FFFFFF"/>
      `;
    case 'gold':
      return `
        <circle cx="32" cy="32" r="25" fill="${bg}" stroke="${accent}" stroke-width="2.8"/>
        <path d="M15 41 C12 31 15 20 22 15" fill="none" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M49 41 C52 31 49 20 42 15" fill="none" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>
        <polygon points="32,14 37,26 50,26 39,34 43,46 32,39 21,46 25,34 14,26 27,26" fill="${accent}" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round"/>
      `;
    case 'platinum':
      return `
        <polygon points="32,6 55,19 55,45 32,58 9,45 9,19" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <polygon points="32,10 51,21 32,32 13,21" fill="#FFFFFF" opacity="0.24"/>
        <polygon points="32,17 44,32 32,47 20,32" fill="${accent}"/>
        <polygon points="32,22 39,32 32,42 25,32" fill="#FFFFFF" opacity="0.8"/>
      `;
    case 'emerald':
      return `
        <path d="M32 6 L54 16 V34 C54 47 44 55 32 58 C20 55 10 47 10 34 V16 Z" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <polygon points="24,18 40,18 46,27 32,46 18,27" fill="${accent}"/>
        <polygon points="24,18 40,18 36,27 28,27" fill="#FFFFFF" opacity="0.5"/>
        <polygon points="28,27 36,27 32,46" fill="#FFFFFF" opacity="0.25"/>
      `;
    case 'ruby':
      return `
        <polygon points="32,6 57,32 32,58 7,32" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <polygon points="32,10 51,29 32,29 13,29" fill="#FFFFFF" opacity="0.2"/>
        <polygon points="32,17 45,32 32,47 19,32" fill="${accent}"/>
        <polygon points="32,23 39,32 32,41 25,32" fill="#FFFFFF" opacity="0.72"/>
      `;
    case 'sapphire':
      return `
        <circle cx="32" cy="32" r="25" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <polygon points="32,11 49,24 43,46 21,46 15,24" fill="${accent}"/>
        <polygon points="32,16 43,25 39,40 25,40 21,25" fill="#FFFFFF" opacity="0.52"/>
        <circle cx="32" cy="31" r="5" fill="${bg}"/>
      `;
    case 'amethyst':
      return `
        <polygon points="32,6 55,19 55,45 32,58 9,45 9,19" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <circle cx="32" cy="32" r="14" fill="${accent}" opacity="0.92"/>
        <ellipse cx="32" cy="32" rx="20" ry="7" fill="none" stroke="#FFFFFF" stroke-width="2" transform="rotate(-24 32 32)"/>
        <circle cx="32" cy="32" r="5" fill="#FFFFFF" opacity="0.75"/>
      `;
    case 'diamond':
      return `
        <circle cx="32" cy="32" r="25" fill="${bg}" stroke="${accent}" stroke-width="2.8"/>
        <polygon points="20,21 44,21 51,30 32,50 13,30" fill="#FFFFFF" stroke="${accent}" stroke-width="1.6"/>
        <polygon points="20,21 44,21 38,30 26,30" fill="${accent}" opacity="0.65"/>
        <polygon points="26,30 38,30 32,50" fill="${accent}" opacity="0.4"/>
      `;
    case 'master':
      return `
        <path d="M32 6 L54 15 V33 C54 46 44 54 32 58 C20 54 10 46 10 33 V15 Z" fill="${bg}" stroke="${accent}" stroke-width="2.6"/>
        <path d="M17 40 L20 22 L28 30 L32 16 L36 30 L44 22 L47 40 Z" fill="${accent}"/>
        <rect x="19" y="42" width="26" height="4.5" rx="2.2" fill="#FFFFFF"/>
        <circle cx="32" cy="15" r="2.8" fill="#FFFFFF"/>
      `;
    case 'grandmaster':
      return `
        <circle cx="32" cy="32" r="25" fill="${bg}" stroke="${accent}" stroke-width="2.8"/>
        <path d="M12 24 L24 27 L20 35 L11 32 Z" fill="#FFFFFF" opacity="0.7"/>
        <path d="M52 24 L40 27 L44 35 L53 32 Z" fill="#FFFFFF" opacity="0.7"/>
        <path d="M22 19 H42 V29 C42 36 37 40 32 40 C27 40 22 36 22 29 Z" fill="${accent}"/>
        <rect x="30" y="40" width="4" height="6" fill="${accent}"/>
        <rect x="24" y="46" width="16" height="4" rx="2" fill="#FFFFFF"/>
      `;
    case 'legend':
      return `
        <circle cx="32" cy="32" r="25" fill="${bg}" stroke="${accent}" stroke-width="2.8"/>
        <circle cx="32" cy="32" r="19" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="3 3"/>
        <polygon points="32,10 37,24 52,24 40,33 45,48 32,39 19,48 24,33 12,24 27,24" fill="${accent}" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="32" cy="31" r="5" fill="#FFFFFF"/>
      `;
    case 'mythic':
    default:
      return `
        <polygon points="32,5 56,18 56,46 32,59 8,46 8,18" fill="${bg}" stroke="${accent}" stroke-width="2.8"/>
        <path d="M34 11 C40 20 48 25 48 36 C48 44 41 51 32 51 C23 51 16 44 16 36 C16 28 22 22 26 18 C26 23 29 25 31 25 C29 19 32 14 34 11 Z" fill="${accent}"/>
        <polygon points="34,24 26,36 32,36 29,46 39,34 33,34" fill="#FFFFFF"/>
      `;
  }
}

/** Custom multi-layer SVG crest for any tier of the 15-rank ladder. */
export function RankBadge({
  id,
  size = 48,
  unlocked = true,
}: {
  id: RankId;
  size?: number;
  unlocked?: boolean;
}) {
  const rank = getRankById(id);

  const content = useMemo(() => {
    const inner = rankArtwork(rank.id, rank.color, rank.accent);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">${inner}</svg>`;
  }, [rank.id, rank.color, rank.accent]);

  return (
    <view
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${Math.round(size / 2)}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: unlocked ? 1 : 0.72,
        boxShadow: unlocked ? `0 8px 18px ${rank.color}4A` : 'none',
      }}
    >
      <svg
        content={content}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    </view>
  );
}
