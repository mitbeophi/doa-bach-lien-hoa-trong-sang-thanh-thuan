import { useState } from 'react';
import { soundEngine } from '../utils/soundEngine';

type SquishyId = 'cat' | 'peach' | 'bear' | 'bunny';

interface SquishyOption {
  id: SquishyId;
  label: string;
  topColor: string;
  bottomColor: string;
  earInner: string;
  cheekColor: string;
  strokeColor: string;
  accentLabel: string;
}

const SQUISHY_OPTIONS: SquishyOption[] = [
  {
    id: 'cat',
    label: 'Mèo Cam',
    topColor: '#ffe8c7',
    bottomColor: '#f8be7d',
    earInner: '#f4a48b',
    cheekColor: '#f48fa4',
    strokeColor: '#6d4c3d',
    accentLabel: 'mềm mại',
  },
  {
    id: 'peach',
    label: 'Mochi Đào',
    topColor: '#ffe7ee',
    bottomColor: '#f9b8c8',
    earInner: '#96c9a2',
    cheekColor: '#ea6c92',
    strokeColor: '#6b3e4f',
    accentLabel: 'dẻo thơm',
  },
  {
    id: 'bear',
    label: 'Gấu Matcha',
    topColor: '#e4f3df',
    bottomColor: '#a8d1a0',
    earInner: '#d8eccf',
    cheekColor: '#ef9cab',
    strokeColor: '#3d5742',
    accentLabel: 'êm ái',
  },
  {
    id: 'bunny',
    label: 'Thỏ Sữa',
    topColor: '#fffdf9',
    bottomColor: '#ece4dc',
    earInner: '#f6cad3',
    cheekColor: '#f29eb0',
    strokeColor: '#5c4e4a',
    accentLabel: 'bồng bềnh',
  },
];

interface SquishyGraphicProps {
  option: SquishyOption;
  squeezed: boolean;
}

function SquishyGraphic({ option, squeezed }: SquishyGraphicProps) {
  const gradId = `squishy-grad-${option.id}`;
  const eyeY = squeezed ? 98 : 94;

  return (
    <svg
      viewBox="0 0 180 170"
      className="w-40 h-38 select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor={option.topColor} />
          <stop offset="100%" stopColor={option.bottomColor} />
        </radialGradient>
      </defs>

      {/* Character-specific ears or leaf */}
      {option.id === 'cat' && (
        <g>
          <path
            d="M42 74 L30 30 Q48 28 69 52 Z"
            fill={option.bottomColor}
          />
          <path d="M44 66 L36 39 Q49 38 61 54 Z" fill={option.earInner} opacity="0.8" />
          <path
            d="M138 74 L150 30 Q132 28 111 52 Z"
            fill={option.bottomColor}
          />
          <path d="M136 66 L144 39 Q131 38 119 54 Z" fill={option.earInner} opacity="0.8" />
        </g>
      )}

      {option.id === 'bear' && (
        <g>
          <circle cx="48" cy="52" r="22" fill={option.bottomColor} />
          <circle cx="48" cy="52" r="12" fill={option.earInner} />
          <circle cx="132" cy="52" r="22" fill={option.bottomColor} />
          <circle cx="132" cy="52" r="12" fill={option.earInner} />
        </g>
      )}

      {option.id === 'bunny' && (
        <g>
          <ellipse cx="62" cy="40" rx="15" ry="34" transform="rotate(-12 62 40)" fill={option.bottomColor} />
          <ellipse cx="62" cy="42" rx="8" ry="22" transform="rotate(-12 62 42)" fill={option.earInner} />
          <ellipse cx="118" cy="40" rx="15" ry="34" transform="rotate(12 118 40)" fill={option.bottomColor} />
          <ellipse cx="118" cy="42" rx="8" ry="22" transform="rotate(12 118 42)" fill={option.earInner} />
        </g>
      )}

      {option.id === 'peach' && (
        <g>
          <path d="M90 48 C90 32, 108 24, 118 32 C106 42, 98 48, 90 48 Z" fill={option.earInner} />
          <path d="M90 48 C88 35, 74 28, 66 35 C76 43, 83 48, 90 48 Z" fill="#b4dbb9" />
        </g>
      )}

      {/* Main mochi body */}
      <path
        d="M28 112 C24 68, 52 44, 90 44 C128 44, 156 68, 152 112 C149 144, 126 154, 90 154 C54 154, 31 144, 28 112 Z"
        fill={`url(#${gradId})`}
      />

      {/* Specular soft sheen */}
      <ellipse
        cx="64"
        cy="68"
        rx="18"
        ry="9"
        transform="rotate(-22 64 68)"
        fill="#ffffff"
        opacity="0.58"
      />
      <circle cx="48" cy="82" r="4" fill="#ffffff" opacity="0.45" />

      {/* Tabby forehead stripes for cat */}
      {option.id === 'cat' && (
        <g stroke="#e09a56" strokeWidth="3.5" strokeLinecap="round" opacity="0.72">
          <line x1="80" y1="53" x2="80" y2="63" />
          <line x1="90" y1="50" x2="90" y2="64" />
          <line x1="100" y1="53" x2="100" y2="63" />
        </g>
      )}

      {/* Blushing cheeks */}
      <ellipse
        cx="58"
        cy="112"
        rx={squeezed ? 15 : 12}
        ry={squeezed ? 9 : 7}
        fill={option.cheekColor}
        opacity={squeezed ? 0.65 : 0.42}
      />
      <ellipse
        cx="122"
        cy="112"
        rx={squeezed ? 15 : 12}
        ry={squeezed ? 9 : 7}
        fill={option.cheekColor}
        opacity={squeezed ? 0.65 : 0.42}
      />

      {/* Eyes */}
      {squeezed ? (
        <g
          fill="none"
          stroke={option.strokeColor}
          strokeWidth="3.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={`M62 ${eyeY + 2} L70 ${eyeY - 4} L76 ${eyeY + 2}`} />
          <path d={`M104 ${eyeY + 2} L110 ${eyeY - 4} L118 ${eyeY + 2}`} />
        </g>
      ) : (
        <g fill={option.strokeColor}>
          <circle cx="70" cy={eyeY} r="5.5" />
          <circle cx="110" cy={eyeY} r="5.5" />
          <circle cx="68.2" cy={eyeY - 2} r="1.9" fill="#ffffff" />
          <circle cx="108.2" cy={eyeY - 2} r="1.9" fill="#ffffff" />
        </g>
      )}

      {/* Mouth */}
      {option.id === 'cat' ? (
        <g
          fill="none"
          stroke={option.strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M83 108 Q86.5 113 90 108 Q93.5 113 97 108" />
        </g>
      ) : (
        <path
          d={squeezed ? 'M82 108 Q90 116 98 108' : 'M84 107 Q90 112 96 107'}
          fill="none"
          stroke={option.strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* Bear nose spot */}
      {option.id === 'bear' && (
        <ellipse cx="90" cy="102" rx="5" ry="3.5" fill={option.strokeColor} />
      )}
    </svg>
  );
}

interface PuffText {
  id: number;
  label: string;
}

const PUFF_PHRASES = ['Mềm quá!', 'Bóp nữa đi', 'Êm lắm!', 'Xả hết nha', 'Dễ thương!'];

interface SquishyCardProps {
  squeezeCount: number;
  onSqueeze: () => void;
}

export function SquishyCard({ squeezeCount, onSqueeze }: SquishyCardProps) {
  const [selectedId, setSelectedId] = useState<SquishyId>('cat');
  const [squeezed, setSqueezed] = useState(false);
  const [puffs, setPuffs] = useState<PuffText[]>([]);

  const selected = SQUISHY_OPTIONS.find((opt) => opt.id === selectedId) ?? SQUISHY_OPTIONS[0];

  const triggerSqueezeStart = () => {
    if (squeezed) return;
    setSqueezed(true);
    soundEngine.playSquishDown();
    onSqueeze();

    const id = Date.now() + Math.random();
    const label = PUFF_PHRASES[Math.floor(Math.random() * PUFF_PHRASES.length)];
    setPuffs((prev) => [...prev.slice(-2), { id, label }]);
    window.setTimeout(() => {
      setPuffs((prev) => prev.filter((item) => item.id !== id));
    }, 650);
  };

  const triggerSqueezeEnd = () => {
    if (!squeezed) return;
    setSqueezed(false);
    soundEngine.playSquishRelease();
  };

  return (
    <section
      id="squishy"
      className="relax-card rounded-3xl p-7 flex flex-col items-center justify-between text-center h-full scroll-mt-24"
    >
      <div className="w-full">
        <h2 className="text-xl font-bold tracking-tight text-ink-primary">
          Bóp Squishy
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
          Nhấn giữ để nén xuống rồi thả tay để xem nó phồng lại
        </p>

        <div
          role="group"
          aria-label="Chọn nhân vật squishy"
          className="mt-4 inline-flex flex-wrap justify-center items-center gap-1 p-1 rounded-xl bg-[#eef5f4]"
        >
          {SQUISHY_OPTIONS.map((opt) => {
            const active = opt.id === selectedId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedId(opt.id)}
                className={`px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 ${
                  active
                    ? 'bg-white text-teal-deep shadow-xs'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative h-52 w-full flex flex-col items-center justify-center my-4 select-none">
        {puffs.map((puff) => (
          <span
            key={puff.id}
            aria-hidden="true"
            className="animate-puff-up absolute top-7 left-1/2 text-xs font-semibold text-rose-accent whitespace-nowrap pointer-events-none"
          >
            {puff.label}
          </span>
        ))}

        <button
          type="button"
          aria-label={`Bóp squishy ${selected.label}`}
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // ignore pointer capture failures on synthetic events
            }
            triggerSqueezeStart();
          }}
          onPointerUp={triggerSqueezeEnd}
          onPointerCancel={triggerSqueezeEnd}
          onPointerLeave={triggerSqueezeEnd}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              triggerSqueezeStart();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              triggerSqueezeEnd();
            }
          }}
          className={`touch-none cursor-grab active:cursor-grabbing rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 focus-visible:ring-offset-4 ${
            squeezed ? '' : 'squishy-idle-float'
          }`}
        >
          <div className={`squishy-body ${squeezed ? 'is-squeezed' : ''}`}>
            <SquishyGraphic option={selected} squeezed={squeezed} />
          </div>
        </button>

        {/* Ground contact shadow */}
        <div
          aria-hidden="true"
          className={`squishy-shadow w-28 h-4 -mt-3 rounded-full bg-[#2f4b48]/18 blur-[2px] pointer-events-none ${
            squeezed ? 'is-squeezed' : ''
          }`}
        />
      </div>

      <div className="w-full flex flex-col items-center gap-3.5">
        <p className="text-xs text-ink-muted tabular-nums" aria-live="polite">
          <span className="font-semibold text-rose-accent">
            {squeezeCount} lần bóp
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{selected.label} {selected.accentLabel}</span>
        </p>

        <button
          type="button"
          onPointerDown={triggerSqueezeStart}
          onPointerUp={triggerSqueezeEnd}
          onPointerLeave={triggerSqueezeEnd}
          onPointerCancel={triggerSqueezeEnd}
          className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-teal-deep hover:bg-teal-deep-hover active:scale-[0.97] text-white text-sm font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-deep/40 focus-visible:ring-offset-2"
        >
          {squeezed ? 'Đang bóp...' : 'Nhấn giữ để bóp'}
        </button>
      </div>
    </section>
  );
}
