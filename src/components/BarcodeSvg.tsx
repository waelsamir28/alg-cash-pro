import { useMemo } from 'react';
import { encodeBarcodeBits } from '../utils/barcode';

interface BarcodeSvgProps {
  value: string;
  height?: number;
  width?: number;
  showText?: boolean;
  className?: string;
}

export function BarcodeSvg({
  value,
  height = 46,
  width = 180,
  showText = true,
  className = '',
}: BarcodeSvgProps) {
  const bits = useMemo(() => encodeBarcodeBits(value || '2000000000000'), [value]);
  const barWidth = width / bits.length;

  return (
    <div className={`inline-flex flex-col items-center justify-center bg-white p-1.5 rounded ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block"
        role="img"
        aria-label={`باركود ${value}`}
      >
        <rect x="0" y="0" width={width} height={height} fill="#FFFFFF" />
        {bits.split('').map((bit, i) =>
          bit === '1' ? (
            <rect
              key={i}
              x={i * barWidth}
              y={0}
              width={barWidth + 0.15}
              height={height}
              fill="#000000"
            />
          ) : null
        )}
      </svg>
      {showText && (
        <span className="font-mono-num text-[11px] font-bold tracking-widest text-black mt-0.5 select-all">
          {value}
        </span>
      )}
    </div>
  );
}
