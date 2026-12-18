import { useEffect, useState } from 'react';
import { Film, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { FeedItem } from '../types';
import { MediaImage } from './MediaImage';

interface DocumentaryModalProps {
  item: FeedItem | null;
  onClose: () => void;
}

export function DocumentaryModal({ item, onClose }: DocumentaryModalProps) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    if (!item || !playing) return;
    const t = window.setInterval(() => {
      setProgress((p) => (p >= 100 ? 0 : p + 0.4));
    }, 250);
    return () => window.clearInterval(t);
  }, [item, playing]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} landscape player`}
      className="absolute inset-0 z-50 flex flex-col justify-center bg-black p-2.5 text-white"
      onClick={onClose}
    >
      <div
        className="w-full overflow-hidden rounded-lg border border-white/25 bg-[#09090b] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 rounded-sm bg-[var(--color-amber-crt)] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#141004]">
              <Film className="size-3" />
              Original Film
            </span>
            <h2 className="truncate font-display text-sm font-bold sm:text-base">{item.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close documentary player"
            className="grid size-9 place-items-center rounded-sm hover:bg-white/10"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <MediaImage
            src={item.img}
            alt={item.title}
            className={`h-full w-full object-cover ${
              playing ? 'animate-reel' : 'animate-reel animate-reel-paused'
            }`}
          />
          <div className="crt-scanlines pointer-events-none absolute inset-0 opacity-30" />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent p-4">
            <div className="mb-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause documentary' : 'Play documentary'}
                className="grid size-10 place-items-center rounded-sm bg-[var(--color-signal)] text-white"
              >
                {playing ? <Pause className="size-5" /> : <Play className="ml-0.5 size-5 fill-current" />}
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="grid size-10 place-items-center rounded-sm border border-white/30 bg-black/50 text-white"
              >
                {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress)}
                onChange={(e) => setProgress(Number(e.target.value))}
                aria-label="Documentary timeline"
                className="h-1.5 flex-1 accent-[var(--color-amber-crt)]"
              />
              <span className="font-mono text-xs tabular-nums text-white/85">{item.durationLabel}</span>
            </div>

            {item.chapters && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {item.chapters.map((ch) => (
                  <button
                    key={ch.time}
                    type="button"
                    onClick={() => setProgress(ch.progress)}
                    className="shrink-0 rounded-sm border border-white/25 bg-black/60 px-2.5 py-1 font-mono text-[11px] text-white/90 hover:border-[var(--color-amber-crt)] hover:text-[var(--color-amber-crt)]"
                  >
                    <span className="tabular-nums opacity-70">{ch.time}</span> · {ch.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
