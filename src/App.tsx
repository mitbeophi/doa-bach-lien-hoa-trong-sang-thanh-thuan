import { useCallback, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AmbientBar } from './components/AmbientBar';
import { BreathingCard } from './components/BreathingCard';
import { BubbleWrapCard } from './components/BubbleWrapCard';
import { SquishyCard } from './components/SquishyCard';
import { type AmbientTrack, soundEngine } from './utils/soundEngine';

const STORAGE_KEY = 'goc-thu-gian-stats-v1';

interface RelaxStats {
  breathCycles: number;
  bubblesPopped: number;
  squishySqueezes: number;
}

const DEFAULT_STATS: RelaxStats = {
  breathCycles: 0,
  bubblesPopped: 0,
  squishySqueezes: 0,
};

function loadStats(): RelaxStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<RelaxStats>;
    return {
      breathCycles: typeof parsed.breathCycles === 'number' ? parsed.breathCycles : 0,
      bubblesPopped: typeof parsed.bubblesPopped === 'number' ? parsed.bubblesPopped : 0,
      squishySqueezes: typeof parsed.squishySqueezes === 'number' ? parsed.squishySqueezes : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientTrack, setAmbientTrack] = useState<AmbientTrack>('off');
  const [ambientVolume, setAmbientVolume] = useState(0.35);
  const [stats, setStats] = useState<RelaxStats>(() => loadStats());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // ignore storage errors
    }
  }, [stats]);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    soundEngine.setAmbientVolume(ambientVolume);
  }, [ambientVolume]);

  useEffect(() => {
    return () => {
      soundEngine.setAmbientTrack('off');
    };
  }, []);

  const handleTrackChange = (track: AmbientTrack) => {
    setAmbientTrack(track);
    if (track !== 'off' && !soundEnabled) {
      setSoundEnabled(true);
      soundEngine.setEnabled(true);
    }
    soundEngine.setAmbientTrack(track);
  };

  const handleVolumeChange = (volume: number) => {
    setAmbientVolume(volume);
    soundEngine.setAmbientVolume(volume);
  };

  const handleBreathComplete = useCallback(() => {
    setStats((prev) => ({ ...prev, breathCycles: prev.breathCycles + 1 }));
  }, []);

  const handlePop = useCallback(() => {
    setStats((prev) => ({ ...prev, bubblesPopped: prev.bubblesPopped + 1 }));
  }, []);

  const handleSqueeze = useCallback(() => {
    setStats((prev) => ({ ...prev, squishySqueezes: prev.squishySqueezes + 1 }));
  }, []);

  const handleResetStats = () => {
    setStats(DEFAULT_STATS);
  };

  const hasAnyStats =
    stats.breathCycles > 0 || stats.bubblesPopped > 0 || stats.squishySqueezes > 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="sticky top-0 z-30 bg-white/65 backdrop-blur-md border-b border-[#0d3e39]/6">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-teal-deep whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 rounded-md"
          >
            Góc Thư Giãn
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted"
          >
            <a
              href="#hit-tho"
              className="hover:text-teal-deep transition-colors whitespace-nowrap shrink-0"
            >
              Hít thở
            </a>
            <a
              href="#bop-bong"
              className="hover:text-teal-deep transition-colors whitespace-nowrap shrink-0"
            >
              Bóp bóng
            </a>
            <a
              href="#squishy"
              className="hover:text-teal-deep transition-colors whitespace-nowrap shrink-0"
            >
              Squishy
            </a>
            <a
              href="#am-nen"
              className="hover:text-teal-deep transition-colors whitespace-nowrap shrink-0"
            >
              Âm nền
            </a>
          </nav>

          <button
            type="button"
            onClick={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              soundEngine.setEnabled(next);
              if (next) {
                soundEngine.unlock();
                soundEngine.playPop();
              }
            }}
            aria-pressed={soundEnabled}
            className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 ${
              soundEnabled
                ? 'bg-teal-deep text-white hover:bg-teal-deep-hover'
                : 'bg-white/90 text-ink-primary shadow-xs hover:bg-white'
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Âm thanh: Bật</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Âm thanh: Tắt</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-10 pb-12">
        {/* Compact balanced intro */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-teal-deep leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Hít thở sâu một chút và bỏ lại mọi căng thẳng ngoài kia nhé
          </h1>
          <p className="mt-3 text-base text-ink-muted leading-relaxed">
            Chọn một hoạt động nhỏ bên dưới để thả lỏng tâm trí vài phút.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-ink-muted tabular-nums">
            <span>{stats.breathCycles} chu kỳ thở</span>
            <span aria-hidden="true">·</span>
            <span>{stats.bubblesPopped} bóng đã bóp</span>
            <span aria-hidden="true">·</span>
            <span>{stats.squishySqueezes} lần bóp squishy</span>
            {hasAnyStats && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleResetStats}
                  className="text-teal-deep underline underline-offset-4 hover:text-teal-deep-hover font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 rounded-sm"
                >
                  Đặt lại
                </button>
              </>
            )}
          </div>
        </div>

        {/* Three balanced relaxation activity cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <BreathingCard
            cycles={stats.breathCycles}
            onCompleteCycle={handleBreathComplete}
          />
          <BubbleWrapCard
            totalPopped={stats.bubblesPopped}
            onPop={handlePop}
          />
          <SquishyCard
            squeezeCount={stats.squishySqueezes}
            onSqueeze={handleSqueeze}
          />
        </div>

        {/* Subtle ambient audio strip */}
        <div className="mt-6">
          <AmbientBar
            track={ambientTrack}
            volume={ambientVolume}
            soundEnabled={soundEnabled}
            onTrackChange={handleTrackChange}
            onVolumeChange={handleVolumeChange}
          />
        </div>
      </main>

      <footer className="py-7 px-5 text-center text-xs text-ink-muted">
        <p>Đừng quên nhắm mắt nghỉ vài giây và uống một ngụm nước ấm. Cứ thong thả nhé.</p>
      </footer>
    </div>
  );
}
