import type { CSSProperties } from 'react';
import type { ThemeId } from '../themes';

interface ThemeBackdropProps {
  theme: ThemeId;
}

const BUBBLES = [
  { left: '6%', size: 22, dur: '11s', delay: '0s' },
  { left: '18%', size: 14, dur: '14s', delay: '3s' },
  { left: '34%', size: 28, dur: '16s', delay: '1s' },
  { left: '54%', size: 16, dur: '12s', delay: '5s' },
  { left: '72%', size: 24, dur: '15s', delay: '2s' },
  { left: '88%', size: 18, dur: '13s', delay: '4s' },
  { left: '94%', size: 12, dur: '10s', delay: '6s' },
];

const ENERGON_NODES = [
  { left: '8%', top: '18%', size: 96, dur: '7s', delay: '0s', color: '#38BDF8' },
  { left: '82%', top: '24%', size: 112, dur: '8.5s', delay: '1.5s', color: '#EF4444' },
  { left: '18%', top: '76%', size: 84, dur: '6.5s', delay: '2.5s', color: '#EF4444' },
  { left: '76%', top: '72%', size: 100, dur: '9s', delay: '0.8s', color: '#38BDF8' },
];

export function ThemeBackdrop({ theme }: ThemeBackdropProps) {
  if (theme === 'default') return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {theme === 'transformers' && (
        <>
          {/* Subtle Cybertron diagonal grid */}
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />
          {ENERGON_NODES.map((node, i) => (
            <div
              key={i}
              className="anim-energon absolute rounded-3xl border"
              style={
                {
                  left: node.left,
                  top: node.top,
                  width: node.size,
                  height: node.size,
                  borderColor: node.color,
                  background: `radial-gradient(circle, ${node.color}28 0%, transparent 72%)`,
                  transform: 'rotate(45deg)',
                  '--dur': node.dur,
                  '--delay': node.delay,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}

      {theme === 'spongebob' && (
        <>
          {BUBBLES.map((b, i) => (
            <div
              key={i}
              className="anim-bubble absolute bottom-[-40px] rounded-full border-2 border-sky-300/70 bg-white/45"
              style={
                {
                  left: b.left,
                  width: b.size,
                  height: b.size,
                  '--dur': b.dur,
                  '--delay': b.delay,
                } as CSSProperties
              }
            >
              <span className="absolute top-[20%] left-[22%] w-[26%] h-[26%] rounded-full bg-white/90" />
            </div>
          ))}
          {/* Subtle sunlit sandy glow along bottom edge */}
          <div
            className="absolute bottom-0 left-0 right-0 h-32 opacity-30"
            style={{
              background:
                'radial-gradient(ellipse 80% 100% at 50% 100%, #FDE047 0%, transparent 75%)',
            }}
          />
        </>
      )}

      {theme === 'doraemon' && (
        <>
          {/* Soft drifting sky clouds */}
          <div
            className="anim-cloud absolute top-[14%] left-[4%] w-40 h-14 rounded-full bg-white/75 blur-[1px]"
            style={{ '--dur': '16s' } as CSSProperties}
          />
          <div
            className="anim-cloud absolute top-[32%] right-[6%] w-48 h-16 rounded-full bg-white/70 blur-[1px]"
            style={{ '--dur': '19s' } as CSSProperties}
          />
          <div
            className="anim-cloud absolute bottom-[18%] left-[12%] w-36 h-12 rounded-full bg-white/65 blur-[1px]"
            style={{ '--dur': '14s' } as CSSProperties}
          />
          {/* Subtle bell-gold floating sparkle circles */}
          <div
            className="anim-energon absolute top-[22%] right-[18%] w-3 h-3 rounded-full bg-amber-300/65"
            style={{ '--dur': '5.5s', '--delay': '0.2s' } as CSSProperties}
          />
          <div
            className="anim-energon absolute bottom-[28%] right-[10%] w-2.5 h-2.5 rounded-full bg-rose-400/50"
            style={{ '--dur': '6.2s', '--delay': '1.4s' } as CSSProperties}
          />
          <div
            className="anim-energon absolute top-[54%] left-[6%] w-2.5 h-2.5 rounded-full bg-sky-400/55"
            style={{ '--dur': '7s', '--delay': '2.1s' } as CSSProperties}
          />
        </>
      )}
    </div>
  );
}
