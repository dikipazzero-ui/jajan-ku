import { motion } from 'framer-motion';
import { Cookie } from 'lucide-react';
import type { ThemeId } from '../themes';

interface IconProps {
  className?: string;
  animateIcon?: boolean;
}

/**
 * Custom Transformers / Cybertron Mecha Crest emblem
 * Geometric angular armor shield with pulsing Energon visor & core.
 */
export function TransformersIcon({ className = 'w-6 h-6', animateIcon = true }: IconProps) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
      animate={animateIcon ? { scale: [1, 1.04, 1] } : undefined}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Outer angular crest */}
      <path
        d="M8 10L16 6H32L40 10L38 28L31 39L24 43L17 39L10 28L8 10Z"
        fill="#EF4444"
        stroke="#7DD3FC"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Side armor cheek plates */}
      <path d="M12 14L19 16L17 27L12 24L12 14Z" fill="#0F172A" opacity="0.28" />
      <path d="M36 14L29 16L31 27L36 24L36 14Z" fill="#0F172A" opacity="0.28" />
      {/* Center forehead crest */}
      <path d="M21 6H27L26 20H22L21 6Z" fill="#FFFFFF" opacity="0.92" />
      {/* Glowing Energon eyes */}
      <motion.path
        d="M13 18.5L20 20.5L19 23.5L13.5 21.5L13 18.5Z"
        fill="#38BDF8"
        animate={animateIcon ? { opacity: [0.65, 1, 0.65] } : undefined}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M35 18.5L28 20.5L29 23.5L34.5 21.5L35 18.5Z"
        fill="#38BDF8"
        animate={animateIcon ? { opacity: [0.65, 1, 0.65] } : undefined}
        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Chin / Mouthplate */}
      <path d="M17.5 29H30.5L28.5 34.5H19.5L17.5 29Z" fill="#FFFFFF" opacity="0.92" />
      <path d="M20.5 31.8H27.5" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    </motion.svg>
  );
}

/**
 * Custom SpongeBob-inspired cheerful yellow sponge mascot emblem
 */
export function SpongeBobIcon({ className = 'w-6 h-6', animateIcon = true }: IconProps) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
      animate={animateIcon ? { y: [0, -1.8, 0], rotate: [-2, 2, -2] } : undefined}
      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Yellow sponge body */}
      <rect
        x="7"
        y="6"
        width="34"
        height="30"
        rx="7"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="1.8"
      />
      {/* Cute sponge pores */}
      <circle cx="13" cy="12" r="2.1" fill="#EAB308" />
      <circle cx="35.5" cy="11.5" r="1.8" fill="#EAB308" />
      <circle cx="12.5" cy="27.5" r="1.6" fill="#EAB308" />
      <circle cx="35" cy="27" r="2" fill="#EAB308" />
      {/* Eyes */}
      <circle cx="19" cy="19" r="4.8" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.4" />
      <circle cx="29" cy="19" r="4.8" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.4" />
      <motion.g
        animate={animateIcon ? { x: [0, 0.8, 0, -0.6, 0] } : undefined}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="19.5" cy="19.2" r="2.2" fill="#0284C7" />
        <circle cx="28.5" cy="19.2" r="2.2" fill="#0284C7" />
        <circle cx="19.5" cy="19.2" r="1" fill="#0F172A" />
        <circle cx="28.5" cy="19.2" r="1" fill="#0F172A" />
      </motion.g>
      {/* Happy smile & two buck teeth */}
      <path
        d="M16 27.5C18.5 31.2 29.5 31.2 32 27.5"
        stroke="#0C4A6E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <rect x="21" y="28.6" width="2.5" height="3.2" rx="0.6" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="0.9" />
      <rect x="24.5" y="28.6" width="2.5" height="3.2" rx="0.6" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="0.9" />
      {/* Tiny shirt collar & red tie */}
      <path d="M10 36H38V41C38 42.1 37.1 43 36 43H12C10.9 43 10 42.1 10 41V36Z" fill="#FFFFFF" stroke="#0C4A6E" strokeWidth="1.4" />
      <path d="M22.2 36H25.8L26.5 40.2L24 42.4L21.5 40.2L22.2 36Z" fill="#EF4444" />
    </motion.svg>
  );
}

/**
 * Custom Doraemon-inspired blue round robot head emblem with ringing golden bell
 */
export function DoraemonIcon({ className = 'w-6 h-6', animateIcon = true }: IconProps) {
  return (
    <motion.svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Blue head */}
      <circle cx="24" cy="22" r="16" fill="#0096D6" stroke="#0277BD" strokeWidth="1.5" />
      {/* White inner face */}
      <ellipse cx="24" cy="25.5" rx="12.5" ry="11.2" fill="#FFFFFF" />
      {/* Eyes */}
      <ellipse cx="20.2" cy="15.8" rx="3.4" ry="4.2" fill="#FFFFFF" stroke="#0F2942" strokeWidth="1.3" />
      <ellipse cx="27.8" cy="15.8" rx="3.4" ry="4.2" fill="#FFFFFF" stroke="#0F2942" strokeWidth="1.3" />
      <circle cx="21.3" cy="16.2" r="1.4" fill="#0F2942" />
      <circle cx="26.7" cy="16.2" r="1.4" fill="#0F2942" />
      {/* Red nose */}
      <circle cx="24" cy="20.8" r="2.6" fill="#E53935" />
      <circle cx="23.2" cy="20" r="0.8" fill="#FFFFFF" opacity="0.85" />
      {/* Whiskers & smile */}
      <path d="M24 23.4V30" stroke="#0F2942" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M16.5 27.5C19 31.8 29 31.8 31.5 27.5" stroke="#0F2942" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M10.5 21.5L17 22.8M10 25L16.5 25M37.5 21.5L31 22.8M38 25L31.5 25" stroke="#0F2942" strokeWidth="1.15" strokeLinecap="round" />
      {/* Red collar */}
      <rect x="12" y="34.5" width="24" height="4.2" rx="2.1" fill="#E53935" />
      {/* Gently swinging golden bell */}
      <motion.g
        style={{ transformOrigin: '24px 36.5px' }}
        animate={animateIcon ? { rotate: [-8, 8, -8] } : undefined}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="24" cy="40" r="4.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.3" />
        <path d="M19.8 39.2H28.2" stroke="#B45309" strokeWidth="1.1" />
        <circle cx="24" cy="41.4" r="1.1" fill="#78350F" />
      </motion.g>
    </motion.svg>
  );
}

/**
 * Spinning Bamboo Copter (Baling-Baling Bambu) supporting icon for Doraemon
 */
export function BambooCopterIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
      animate={{ y: [0, -3, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <rect x="18.2" y="13" width="3.6" height="17" rx="1.8" fill="#FBBF24" stroke="#B45309" strokeWidth="1.2" />
      <motion.ellipse
        cx="20"
        cy="12"
        rx="15"
        ry="2.6"
        fill="#FDE047"
        stroke="#D97706"
        strokeWidth="1.2"
        style={{ transformOrigin: '20px 12px' }}
        animate={{ scaleX: [1, 0.25, 1] }}
        transition={{ duration: 0.38, repeat: Infinity, ease: 'linear' }}
      />
      <circle cx="20" cy="12" r="2.6" fill="#F59E0B" />
      <path d="M15.5 29.5H24.5C24.5 32.2 22.5 33.8 20 33.8C17.5 33.8 15.5 32.2 15.5 29.5Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.1" />
    </motion.svg>
  );
}

/**
 * Energon Cube supporting icon for Transformers
 */
export function EnergonCubeIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
      animate={{ rotate: [0, 360] }}
      transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
    >
      <polygon
        points="20,4 34,12 34,28 20,36 6,28 6,12"
        fill="#38BDF8"
        fillOpacity="0.24"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="20,10 28,15 28,25 20,30 12,25 12,15"
        fill="#EF4444"
        fillOpacity="0.82"
        stroke="#E0F2FE"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </motion.svg>
  );
}

/**
 * Ocean Bubbles / Pineapple Flower supporting icon for SpongeBob
 */
export function BubblesIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
      animate={{ y: [0, -2.5, 0] }}
      transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="15" cy="24" r="9.5" fill="#7DD3FC" fillOpacity="0.45" stroke="#E0F2FE" strokeWidth="1.8" />
      <path d="M10.5 21.5C11.2 19 13 17.8 15 17.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="28" cy="14" r="6" fill="#FDE047" fillOpacity="0.55" stroke="#FEF9C3" strokeWidth="1.6" />
      <circle cx="26" cy="12" r="1.4" fill="#FFFFFF" />
      <circle cx="28.5" cy="29" r="3.8" fill="#BAE6FD" fillOpacity="0.65" stroke="#FFFFFF" strokeWidth="1.3" />
    </motion.svg>
  );
}

/**
 * Unified Theme Emblem dispatcher
 */
export function ThemeEmblem({
  theme,
  className = 'w-6 h-6',
  animateIcon = true,
}: {
  theme: ThemeId;
  className?: string;
  animateIcon?: boolean;
}) {
  if (theme === 'transformers') {
    return <TransformersIcon className={className} animateIcon={animateIcon} />;
  }
  if (theme === 'spongebob') {
    return <SpongeBobIcon className={className} animateIcon={animateIcon} />;
  }
  if (theme === 'doraemon') {
    return <DoraemonIcon className={className} animateIcon={animateIcon} />;
  }
  return <Cookie className={className} strokeWidth={2.2} />;
}

/**
 * Supporting floating accent icon for the active theme
 */
export function ThemeAccentIcon({
  theme,
  className = 'w-6 h-6',
}: {
  theme: ThemeId;
  className?: string;
}) {
  if (theme === 'transformers') return <EnergonCubeIcon className={className} />;
  if (theme === 'spongebob') return <BubblesIcon className={className} />;
  if (theme === 'doraemon') return <BambooCopterIcon className={className} />;
  return null;
}
