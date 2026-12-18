import { useState } from 'react';
import { FolkGlyph, FolkGlyphName } from './Glyphs';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGlyph?: FolkGlyphName;
  fallbackAccent?: string;
  draggable?: boolean;
}

export function MediaImage({
  src,
  alt,
  className = '',
  fallbackGlyph = 'quest',
  fallbackAccent = '#ff304f',
  draggable = false,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || 'Editorial illustration'}
        className={`relative grid place-items-center overflow-hidden bg-gradient-to-br from-[#19161b] via-[#2b171f] to-[#11131b] ${className}`}
      >
        <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-60" />
        <div
          className="relative z-10 flex flex-col items-center gap-3 px-6 text-center text-[#f4f1ea]"
          style={{ color: fallbackAccent }}
        >
          <FolkGlyph name={fallbackGlyph} className="size-12 opacity-90" />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#f4f1ea]/80">
            Ghotona Archive
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      loading="eager"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
