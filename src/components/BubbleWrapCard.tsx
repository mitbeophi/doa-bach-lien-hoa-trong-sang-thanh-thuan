import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const TOTAL_BUBBLES = 25;

interface BubbleWrapCardProps {
  totalPopped: number;
  onPop: () => void;
}

export function BubbleWrapCard({ totalPopped, onPop }: BubbleWrapCardProps) {
  const [popped, setPopped] = useState<boolean[]>(() => Array(TOTAL_BUBBLES).fill(false));
  const [ringIds, setRingIds] = useState<number[]>([]);
  const [refillKey, setRefillKey] = useState(0);
  const draggingRef = useRef(false);

  const sheetPoppedCount = popped.filter(Boolean).length;
  const allPopped = sheetPoppedCount === TOTAL_BUBBLES;

  const popBubble = (index: number) => {
    if (popped[index]) return;
    setPopped((prev) => {
      if (prev[index]) return prev;
      const next = [...prev];
      next[index] = true;
      return next;
    });
    soundEngine.playPop();
    onPop();

    setRingIds((prev) => [...prev, index]);
    window.setTimeout(() => {
      setRingIds((prev) => prev.filter((id) => id !== index));
    }, 360);
  };

  const handleRefill = () => {
    setPopped(Array(TOTAL_BUBBLES).fill(false));
    setRefillKey((k) => k + 1);
    soundEngine.playRefillChime();
  };

  return (
    <section
      id="bop-bong"
      className="relax-card rounded-3xl p-7 flex flex-col items-center justify-between text-center h-full scroll-mt-24"
    >
      <div className="w-full">
        <h2 className="text-xl font-bold tracking-tight text-ink-primary">
          Bóp bóng xốp
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
          Chạm hoặc trượt tay qua từng hạt bóng để nghe tiếng tách giòn
        </p>
      </div>

      <div
        role="group"
        aria-label="Tấm bóng xốp 25 hạt"
        onPointerDown={() => {
          draggingRef.current = true;
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerLeave={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current || e.pointerType === 'mouse') return;
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const btn = el?.closest<HTMLButtonElement>('[data-bubble-index]');
          if (btn) {
            const targetIdx = Number(btn.dataset.bubbleIndex);
            if (!Number.isNaN(targetIdx)) {
              popBubble(targetIdx);
            }
          }
        }}
        className="my-5 grid grid-cols-5 gap-2.5 touch-none select-none"
      >
        {popped.map((isPopped, idx) => {
          const showingRing = ringIds.includes(idx);
          return (
            <div key={`${refillKey}-${idx}`} className="relative flex items-center justify-center">
              {showingRing && (
                <span
                  aria-hidden="true"
                  className="animate-pop-ring absolute inset-0 rounded-full border-2 border-[#7bc2b9] pointer-events-none"
                />
              )}
              <button
                type="button"
                data-bubble-index={idx}
                aria-label={`Hạt bóng ${idx + 1} ${isPopped ? 'đã bóp' : 'chưa bóp'}`}
                aria-pressed={isPopped}
                onPointerDown={() => {
                  draggingRef.current = true;
                  popBubble(idx);
                }}
                onPointerEnter={() => {
                  if (draggingRef.current) {
                    popBubble(idx);
                  }
                }}
                onClick={(e) => {
                  // Supports keyboard Enter / Space activations cleanly
                  if (e.detail === 0) {
                    popBubble(idx);
                  }
                }}
                style={
                  refillKey > 0 && !isPopped
                    ? { animationDelay: `${(idx % 5) * 28 + Math.floor(idx / 5) * 22}ms` }
                    : undefined
                }
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 focus-visible:ring-offset-1 ${
                  refillKey > 0 && !isPopped ? 'animate-bubble-inflate' : ''
                } ${
                  isPopped
                    ? 'bubble-popped cursor-default'
                    : 'bubble-dome cursor-pointer'
                }`}
              >
                {!isPopped && (
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2 rounded-full bg-white/85 -translate-x-2 -translate-y-2.5 -rotate-35 pointer-events-none"
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="w-full flex flex-col items-center gap-3.5">
        <p className="text-xs text-ink-muted tabular-nums" aria-live="polite">
          <span>
            {allPopped
              ? 'Đã bóp hết tấm này rồi'
              : `Tấm này: ${sheetPoppedCount}/${TOTAL_BUBBLES}`}
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Tổng cộng {totalPopped} bóng</span>
        </p>

        <button
          type="button"
          onClick={handleRefill}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-teal-deep hover:bg-teal-deep-hover active:scale-[0.97] text-white text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 focus-visible:ring-offset-2"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Tạo tấm mới</span>
        </button>
      </div>
    </section>
  );
}
