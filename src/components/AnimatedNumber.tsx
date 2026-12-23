import { useEffect, useRef } from 'react';
import { animate, useInView } from 'framer-motion';

interface AnimatedNumberProps {
  value: number;
  formatter?: (val: number) => string;
  className?: string;
}

export function AnimatedNumber({
  value,
  formatter = (val) => Math.round(val).toLocaleString('id-ID'),
  className = '',
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef<number>(value);
  const isInView = useInView(ref, { once: false });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const from = prevValueRef.current;
    const to = value;
    prevValueRef.current = to;

    if (from === to || !isInView) {
      node.textContent = formatter(to);
      return;
    }

    const controls = animate(from, to, {
      duration: 0.42,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(latest) {
        if (ref.current) {
          ref.current.textContent = formatter(latest);
        }
      },
      onComplete() {
        if (ref.current) {
          ref.current.textContent = formatter(to);
        }
      },
    });

    return () => controls.stop();
  }, [value, formatter, isInView]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {formatter(value)}
    </span>
  );
}
