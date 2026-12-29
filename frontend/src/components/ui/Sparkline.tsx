import { useEffect, useRef, useState } from 'react';
import { TONE_STYLES, type Tone } from './tokens';

interface SparklineProps {
  values: number[];
  tone: Tone;
  className?: string;
}

function buildSparkPath(values: number[]): string {
  if (values.length === 0) return '';
  if (values.length === 1) return 'M0 18 L200 18';

  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const range = Math.max(1, max - min);
  const stepX = 200 / (values.length - 1);

  return values
    .map((v, i) => {
      const x = (i * stepX).toFixed(1);
      const y = (32 - ((v - min) / range) * 26).toFixed(1);
      return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
    })
    .join(' ');
}

export function Sparkline({ values, tone, className = '' }: SparklineProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [areaVisible, setAreaVisible] = useState(false);
  const d = buildSparkPath(values);
  const style = TONE_STYLES[tone];

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !d) return;

    setAreaVisible(false);
    const len = path.getTotalLength();
    path.style.transition = 'none';
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = `${len}`;
    path.getBoundingClientRect();
    path.style.transition =
      'stroke-dashoffset var(--d-count) var(--e-emphasized)';
    path.style.strokeDashoffset = '0';

    const timer = window.setTimeout(() => setAreaVisible(true), 450);
    return () => window.clearTimeout(timer);
  }, [d]);

  if (!d) return null;

  return (
    <svg
      viewBox="0 0 200 36"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-9 w-full overflow-visible ${className}`.trim()}
    >
      <path
        d={`${d} L200 36 L0 36 Z`}
        fill={style.areaFill}
        className="transition-opacity duration-500"
        style={{ opacity: areaVisible ? 1 : 0 }}
      />
      <path
        ref={pathRef}
        d={d}
        fill="none"
        stroke={style.stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
