import { CloudRain, Volume2, Waves, Wind, VolumeX } from 'lucide-react';
import { type AmbientTrack } from '../utils/soundEngine';

interface AmbientOption {
  id: AmbientTrack;
  label: string;
  icon: typeof VolumeX;
}

const AMBIENT_OPTIONS: AmbientOption[] = [
  { id: 'off', label: 'Tắt nền', icon: VolumeX },
  { id: 'rain', label: 'Mưa rơi', icon: CloudRain },
  { id: 'waves', label: 'Sóng biển', icon: Waves },
  { id: 'breeze', label: 'Gió nhẹ', icon: Wind },
];

interface AmbientBarProps {
  track: AmbientTrack;
  volume: number;
  soundEnabled: boolean;
  onTrackChange: (track: AmbientTrack) => void;
  onVolumeChange: (volume: number) => void;
}

export function AmbientBar({
  track,
  volume,
  soundEnabled,
  onTrackChange,
  onVolumeChange,
}: AmbientBarProps) {
  return (
    <section
      id="am-nen"
      aria-label="Âm thanh nền thư giãn"
      className="relax-card rounded-3xl px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-5 scroll-mt-24"
    >
      <div className="text-center md:text-left">
        <h2 className="text-base font-bold text-ink-primary tracking-tight">
          Âm thanh nền nhẹ nhàng
        </h2>
        <p className="text-xs text-ink-muted mt-0.5">
          {soundEnabled
            ? 'Kết hợp tiếng mưa hoặc sóng biển khi tập hít thở.'
            : 'Hãy bật âm thanh ở góc trên để nghe âm nền.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <div
          role="group"
          aria-label="Chọn âm thanh nền"
          className="inline-flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-[#eef5f4]"
        >
          {AMBIENT_OPTIONS.map(({ id, label, icon: Icon }) => {
            const active = track === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTrackChange(id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 ${
                  active
                    ? 'bg-white text-teal-deep shadow-xs'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <label
          className={`flex items-center gap-2.5 transition-opacity ${
            track === 'off' || !soundEnabled ? 'opacity-45' : 'opacity-100'
          }`}
        >
          <Volume2 className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          <span className="sr-only">Âm lượng nền</span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.01}
            value={volume}
            disabled={track === 'off' || !soundEnabled}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="calm-slider w-24 sm:w-28"
          />
          <span className="w-8 text-right text-xs text-ink-muted tabular-nums">
            {Math.round(volume * 100)}%
          </span>
        </label>
      </div>
    </section>
  );
}
