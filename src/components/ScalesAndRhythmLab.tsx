import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2 } from 'lucide-react';
import { gamelanAudio, TUNING_SCALES, TuningSystem } from '../audio/gamelanAudio';

const CYCLE_FORMS = {
  ketawang: {
    name: 'Ketawang (16 Beats · 2 Kenong)',
    description:
      'Used for noble court pieces like Ketawang Puspawarna. Features two Kenong strokes (beats 8 and 16) and two Kempul strokes (beats 10 and 14).',
    kethukBeats: [1, 3, 5, 7, 9, 11, 13, 15],
    kempulBeats: [10, 14],
    kenongBeats: [8, 16],
    gongBeat: 16,
  },
  lancaran: {
    name: 'Lancaran (16 Beats · 4 Kenong)',
    description:
      'A brisk, energetic 16-beat cycle where every 4-beat gatra ends on Kenong (4, 8, 12, 16), punctuated by Kempul on beats 3, 7, 11, 15.',
    kethukBeats: [2, 6, 10, 14],
    kempulBeats: [3, 7, 11, 15],
    kenongBeats: [4, 8, 12, 16],
    gongBeat: 16,
  },
};

export function ScalesAndRhythmLab() {
  // Left Lab: Scale comparison
  const [selectedScale, setSelectedScale] = useState<TuningSystem>('slendro');
  const [activeNoteCipher, setActiveNoteCipher] = useState<string | null>(null);

  // Right Lab: Colotomic Cycle Visualizer
  const [cycleFormKey, setCycleFormKey] = useState<'ketawang' | 'lancaran'>('lancaran');
  const [cyclePlaying, setCyclePlaying] = useState(false);
  const [cycleBpm, setCycleBpm] = useState(88);
  const [currentBeat, setCurrentBeat] = useState<number>(0); // 1..16 (0 = idle)
  const [layers, setLayers] = useState({
    balungan: true,
    kethuk: true,
    kempul: true,
    kenong: true,
    gong: true,
  });

  const timerRef = useRef<number | null>(null);
  const activeScale = TUNING_SCALES[selectedScale];
  const cycleForm = CYCLE_FORMS[cycleFormKey];

  const handlePlayScaleNote = (cipher: string, freqHz: number) => {
    setActiveNoteCipher(cipher);
    gamelanAudio.playNote({
      voice: 'saron',
      freqHz,
      tuning: selectedScale,
      damped: false,
    });
    window.setTimeout(() => {
      setActiveNoteCipher((prev) => (prev === cipher ? null : prev));
    }, 350);
  };

  const handlePlayFullScale = () => {
    activeScale.forEach((note, idx) => {
      window.setTimeout(() => {
        handlePlayScaleNote(note.cipher, note.freqHz);
      }, idx * 320);
    });
  };

  useEffect(() => {
    if (!cyclePlaying) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    let beat = 1;
    const stepNotes = ['3', '5', '6', '5', '3', '5', '6', '1̇', '6', '5', '3', '2', '3', '2', '1', '6'];
    const slendro = TUNING_SCALES.slendro;

    const tick = () => {
      setCurrentBeat(beat);
      const form = CYCLE_FORMS[cycleFormKey];
      const cipher = stepNotes[beat - 1];
      const note = slendro.find((n) => n.cipher === cipher) ?? slendro[0];

      if (layers.balungan) {
        gamelanAudio.playNote({ voice: 'saron', freqHz: note.freqHz, tuning: 'slendro', velocity: 0.72 });
      }
      if (layers.kethuk && form.kethukBeats.includes(beat)) {
        gamelanAudio.playNote({ voice: 'kethuk', freqHz: slendro[1].freqHz, tuning: 'slendro', velocity: 0.65 });
      }
      if (layers.kempul && form.kempulBeats.includes(beat)) {
        gamelanAudio.playNote({ voice: 'kempul', freqHz: note.freqHz, tuning: 'slendro', velocity: 0.85 });
      }
      if (layers.kenong && form.kenongBeats.includes(beat)) {
        gamelanAudio.playNote({ voice: 'kenong', freqHz: note.freqHz, tuning: 'slendro', velocity: 0.88 });
      }
      if (layers.gong && beat === form.gongBeat) {
        gamelanAudio.playNote({ voice: 'gong', freqHz: 58.5, tuning: 'slendro', velocity: 1.0 });
      }

      beat = beat >= 16 ? 1 : beat + 1;
    };

    tick();
    const ms = Math.round((60 / cycleBpm) * 1000);
    timerRef.current = window.setInterval(tick, ms);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [cycleBpm, cycleFormKey, cyclePlaying, layers]);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="scales-rhythm" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#FBF9F5] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
            Interactive Music Theory
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl text-balance">
            Laras Tunings &amp; Colotomic Rhythm Cycles
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
            Unlike Western twelve-tone equal temperament, every gamelan ensemble is forged to its own unique tuning (Laras) and structured around nested circular time cycles (Gongan).
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT ZONE: Scale & Frequency Explorer */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#F4EFE6] p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] pb-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    01. Laras Scale Explorer
                  </h3>
                  <p className="text-xs text-[#57534E]">Click any pitch bar to compare intervals &amp; Hz</p>
                </div>
                <button
                  type="button"
                  onClick={handlePlayFullScale}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#92400E] px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#78350F] whitespace-nowrap cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Play Scale
                </button>
              </div>

              {/* Scale Mode Tabs */}
              <div className="mt-4 inline-flex rounded-lg border border-[#D6CEBE] bg-white p-1">
                {(
                  [
                    { id: 'slendro', label: 'Sléndro (5-Tone)' },
                    { id: 'pelog', label: 'Pélog (7-Tone)' },
                    { id: 'bali', label: 'Bali Selisir' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedScale(item.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selectedScale === item.id
                        ? 'bg-[#1C1917] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#44403C]">
                {selectedScale === 'slendro' &&
                  'Sléndro divides the octave into five roughly equidistant intervals (~240 cents each), evoking a bright, open, and balanced mood.'}
                {selectedScale === 'pelog' &&
                  'Pélog spans seven unequal pitches per octave with striking combinations of wide and narrow intervals, typically grouped into 5-note pathet modes (Lima, Nem, Barang).'}
                {selectedScale === 'bali' &&
                  'Balinese Gong Kebyar uses paired metallophones tuned slightly apart (~4 Hz) so every sustained pitch shimmers with vibrant acoustic waves (ombak).'}
              </p>

              {/* Interactive Pitch Bars */}
              <div className="mt-5 space-y-2.5">
                {activeScale.map((note) => {
                  const pct = Math.min(100, Math.max(12, (note.centsFromC / 1400) * 100));
                  const isActive = activeNoteCipher === note.cipher;
                  return (
                    <button
                      key={note.cipher}
                      type="button"
                      onClick={() => handlePlayScaleNote(note.cipher, note.freqHz)}
                      className={`group flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'border-[#92400E] bg-[#FEF3C7]/70'
                          : 'border-[#E5DEC9] bg-white hover:border-[#B45309]'
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#1C1917] font-mono text-sm font-bold text-[#FDE68A]">
                        {note.cipher}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1C1917] truncate">
                            {note.javaneseName}
                          </span>
                          <span className="font-mono text-[11px] text-[#78716C] tabular-nums shrink-0">
                            {note.freqHz.toFixed(1)} Hz · {note.westernNearest}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE3D5]">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              isActive ? 'bg-[#D97706]' : 'bg-[#92400E]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 border-t border-[#E5DEC9] pt-3 text-[11px] text-[#78716C]">
              Note: Reference cents compare each pitch against Western 12-tone equal temperament (C4 = 0¢).
            </div>
          </div>

          {/* RIGHT ZONE: Colotomic Rhythm Cycle Visualizer */}
          <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-[#E5DEC9] bg-[#F4EFE6] p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DEC9] pb-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    02. Colotomic Gong Cycle
                  </h3>
                  <p className="text-xs text-[#57534E]">Toggle instrument layers to isolate punctuation</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (cyclePlaying) {
                      setCyclePlaying(false);
                      setCurrentBeat(0);
                    } else {
                      setCyclePlaying(true);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#292524] whitespace-nowrap cursor-pointer"
                >
                  {cyclePlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {cyclePlaying ? 'Stop Cycle' : 'Play Cycle'}
                </button>
              </div>

              {/* Form Selector */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-lg border border-[#D6CEBE] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setCycleFormKey('lancaran')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      cycleFormKey === 'lancaran'
                        ? 'bg-[#92400E] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Lancaran (4 Kenong)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCycleFormKey('ketawang')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      cycleFormKey === 'ketawang'
                        ? 'bg-[#92400E] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Ketawang (2 Kenong)
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <label htmlFor="cycle-bpm" className="text-[#57534E]">
                    Speed
                  </label>
                  <input
                    id="cycle-bpm"
                    type="range"
                    min={50}
                    max={140}
                    value={cycleBpm}
                    onChange={(e) => setCycleBpm(Number(e.target.value))}
                    className="h-1.5 w-24 accent-[#92400E] cursor-pointer"
                  />
                  <span className="font-mono font-semibold text-[#1C1917] tabular-nums">
                    {cycleBpm} BPM
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#44403C]">
                {cycleForm.description}
              </p>

              {/* Circular 16-Beat Colotomic Clock */}
              <div className="my-5 flex justify-center">
                <svg viewBox="0 0 320 320" className="h-64 w-64 sm:h-72 sm:w-72" role="img" aria-label="16-beat Gamelan colotomic cycle wheel">
                  {/* Outer Gongan Ring */}
                  <circle cx="160" cy="160" r="124" fill="none" stroke="#D6CEBE" strokeWidth="1.5" />
                  <circle cx="160" cy="160" r="88" fill="none" stroke="#E5DEC9" strokeWidth="1" strokeDasharray="4 4" />

                  {/* Gatra Quadrant Dividers */}
                  <line x1="160" y1="24" x2="160" y2="296" stroke="#E5DEC9" strokeWidth="1" />
                  <line x1="24" y1="160" x2="296" y2="160" stroke="#E5DEC9" strokeWidth="1" />

                  {/* Center Gongan Label */}
                  <text x="160" y="152" textAnchor="middle" fill="#1C1917" fontSize="14" fontWeight="600" fontFamily="serif">
                    {cycleFormKey === 'lancaran' ? 'Lancaran' : 'Ketawang'}
                  </text>
                  <text x="160" y="172" textAnchor="middle" fill="#78716C" fontSize="11" fontFamily="monospace">
                    {currentBeat > 0 ? `Beat ${currentBeat} / 16` : '4 Gatra · 16 Beats'}
                  </text>

                  {/* 16 Beat Nodes arranged clockwise starting top-right */}
                  {Array.from({ length: 16 }).map((_, i) => {
                    const beatNum = i + 1;
                    const angleRad = ((beatNum / 16) * Math.PI * 2) - Math.PI / 2;
                    const r = 124;
                    const cx = 160 + Math.cos(angleRad) * r;
                    const cy = 160 + Math.sin(angleRad) * r;

                    const isGong = beatNum === cycleForm.gongBeat;
                    const isKenong = cycleForm.kenongBeats.includes(beatNum);
                    const isKempul = cycleForm.kempulBeats.includes(beatNum);
                    const isKethuk = cycleForm.kethukBeats.includes(beatNum);
                    const isNow = currentBeat === beatNum;

                    const nodeRadius = isGong ? 17 : isKenong ? 14 : isKempul ? 12 : 10;
                    const fillColor = isNow
                      ? '#D97706'
                      : isGong
                        ? '#1C1917'
                        : isKenong
                          ? '#92400E'
                          : isKempul
                            ? '#B45309'
                            : '#FBF9F5';
                    const textColor = isNow || isGong || isKenong || isKempul ? '#FBF9F5' : '#44403C';

                    return (
                      <g key={beatNum}>
                        <circle
                          cx={cx}
                          cy={cy}
                          r={nodeRadius}
                          fill={fillColor}
                          stroke={isNow ? '#F59E0B' : '#92400E'}
                          strokeWidth={isNow ? 3 : 1.2}
                        />
                        <text
                          x={cx}
                          y={cy + 4}
                          textAnchor="middle"
                          fill={textColor}
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="monospace"
                        >
                          {isGong ? 'G' : isKenong ? 'N' : isKempul ? 'P' : isKethuk ? '+' : beatNum}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Layer Toggle Buttons */}
            <div className="border-t border-[#E5DEC9] pt-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { key: 'balungan', label: 'Balungan (1-6)' },
                    { key: 'kethuk', label: 'Kethuk (+)' },
                    { key: 'kempul', label: 'Kempul (P)' },
                    { key: 'kenong', label: 'Kenong (N)' },
                    { key: 'gong', label: 'Gong Ageng (G)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleLayer(item.key)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      layers[item.key]
                        ? 'border-[#92400E] bg-[#92400E] text-[#FBF9F5]'
                        : 'border-[#D6CEBE] bg-white text-[#78716C]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
