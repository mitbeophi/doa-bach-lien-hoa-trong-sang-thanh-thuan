import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

type BreathModeId = 'calm' | 'box' | 'deep';
type BreathPhaseKey = 'idle' | 'inhale' | 'hold' | 'exhale';

interface PhaseStep {
  key: Exclude<BreathPhaseKey, 'idle'>;
  label: string;
  duration: number;
}

interface BreathMode {
  id: BreathModeId;
  shortLabel: string;
  description: string;
  steps: PhaseStep[];
}

const BREATH_MODES: BreathMode[] = [
  {
    id: 'calm',
    shortLabel: '4-4 Đều',
    description: 'Nhịp hít vào 4 giây và thở ra 4 giây',
    steps: [
      { key: 'inhale', label: 'Hít vào', duration: 4 },
      { key: 'exhale', label: 'Thở ra', duration: 4 },
    ],
  },
  {
    id: 'box',
    shortLabel: '4-4-4 Vuông',
    description: 'Hít vào 4s, giữ hơi 4s, thở ra 4s',
    steps: [
      { key: 'inhale', label: 'Hít vào', duration: 4 },
      { key: 'hold', label: 'Giữ hơi', duration: 4 },
      { key: 'exhale', label: 'Thở ra', duration: 4 },
    ],
  },
  {
    id: 'deep',
    shortLabel: '4-7-8 Sâu',
    description: 'Giúp dịu nhịp tim và dễ chợp mắt hơn',
    steps: [
      { key: 'inhale', label: 'Hít vào', duration: 4 },
      { key: 'hold', label: 'Giữ hơi', duration: 7 },
      { key: 'exhale', label: 'Thở ra', duration: 8 },
    ],
  },
];

interface BreathingCardProps {
  cycles: number;
  onCompleteCycle: () => void;
}

export function BreathingCard({ cycles, onCompleteCycle }: BreathingCardProps) {
  const [modeId, setModeId] = useState<BreathModeId>('calm');
  const [running, setRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [transitionSec, setTransitionSec] = useState(1.2);

  const timeoutRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const mode = BREATH_MODES.find((m) => m.id === modeId) ?? BREATH_MODES[0];
  const currentStep = running ? mode.steps[stepIndex] : null;
  const phaseKey: BreathPhaseKey = currentStep ? currentStep.key : 'idle';

  const clearTimers = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!running) {
      clearTimers();
      setSecondsLeft(0);
      setTransitionSec(0.9);
      return;
    }

    const activeStep = mode.steps[stepIndex];
    setSecondsLeft(activeStep.duration);
    setTransitionSec(activeStep.key === 'hold' ? 0.5 : activeStep.duration);
    soundEngine.playBreathCue(activeStep.key);

    let remaining = activeStep.duration;
    intervalRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining >= 1) {
        setSecondsLeft(remaining);
      }
    }, 1000);

    timeoutRef.current = window.setTimeout(() => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      const nextIndex = (stepIndex + 1) % mode.steps.length;
      if (nextIndex === 0) {
        onCompleteCycle();
      }
      setStepIndex(nextIndex);
    }, activeStep.duration * 1000);

    return clearTimers;
  }, [running, stepIndex, mode, onCompleteCycle]);

  const handleToggle = () => {
    if (running) {
      setRunning(false);
      setStepIndex(0);
    } else {
      setStepIndex(0);
      setRunning(true);
    }
  };

  const handleModeChange = (nextMode: BreathModeId) => {
    if (nextMode === modeId) return;
    clearTimers();
    setModeId(nextMode);
    setStepIndex(0);
    if (running) {
      setRunning(false);
    }
  };

  const orbScale =
    phaseKey === 'inhale'
      ? 1.3
      : phaseKey === 'hold'
        ? 1.3
        : phaseKey === 'exhale'
          ? 0.92
          : 1;

  const auraScale =
    phaseKey === 'inhale' || phaseKey === 'hold' ? 1.48 : phaseKey === 'exhale' ? 1.0 : 1.12;

  const orbBg =
    phaseKey === 'inhale'
      ? 'linear-gradient(145deg, #2d9e90, #0d6e63)'
      : phaseKey === 'hold'
        ? 'linear-gradient(145deg, #4da99c, #187a6e)'
        : phaseKey === 'exhale'
          ? 'linear-gradient(145deg, #88cbc3, #52a49b)'
          : 'linear-gradient(145deg, #98d3cb, #65b2a8)';

  return (
    <section
      id="hit-tho"
      className="relax-card rounded-3xl p-7 flex flex-col items-center justify-between text-center h-full scroll-mt-24"
    >
      <div className="w-full">
        <h2 className="text-xl font-bold tracking-tight text-ink-primary">
          Bài tập hít thở
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
          {mode.description}
        </p>

        <div
          role="group"
          aria-label="Chọn nhịp thở"
          className="mt-4 inline-flex items-center gap-1 p-1 rounded-xl bg-[#eef5f4]"
        >
          {BREATH_MODES.map((m) => {
            const active = m.id === modeId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 ${
                  active
                    ? 'bg-white text-teal-deep shadow-xs'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative flex items-center justify-center w-52 h-52 my-6 select-none">
        {/* Soft concentric breathing aura */}
        <div
          aria-hidden="true"
          className="absolute w-32 h-32 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(111, 189, 179, 0.34), rgba(111, 189, 179, 0.04) 70%)',
            transform: `scale(${auraScale})`,
            transition: `transform ${transitionSec}s ease-in-out`,
          }}
        />
        <div
          aria-live="polite"
          className="relative w-32 h-32 rounded-full flex flex-col items-center justify-center text-white shadow-[0_14px_30px_-10px_rgba(11,104,93,0.45)]"
          style={{
            background: orbBg,
            transform: `scale(${orbScale})`,
            transition: `transform ${transitionSec}s ease-in-out, background 1.1s ease`,
          }}
        >
          <span className="text-base font-semibold tracking-tight leading-tight">
            {currentStep ? currentStep.label : 'Sẵn sàng'}
          </span>
          {running && (
            <span className="mt-1 text-xs font-medium opacity-90 tabular-nums">
              {secondsLeft} giây
            </span>
          )}
        </div>
      </div>

      <div className="w-full flex flex-col items-center gap-3.5">
        <p className="text-xs text-ink-muted tabular-nums">
          <span>Đã hoàn thành {cycles} chu kỳ</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{running ? 'Đang hướng dẫn' : 'Sẵn sàng bắt đầu'}</span>
        </p>

        <button
          type="button"
          onClick={handleToggle}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-teal-deep hover:bg-teal-deep-hover active:scale-[0.97] text-white text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 focus-visible:ring-offset-2"
        >
          {running ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Dừng lại</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Bắt đầu thở</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
