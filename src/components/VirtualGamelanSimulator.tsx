import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Circle,
  Pause,
  Play,
  RotateCcw,
  Save,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  gamelanAudio,
  InstrumentVoice,
  TUNING_SCALES,
  TuningSystem,
} from '../audio/gamelanAudio';
import { REPERTOIRE_GENDHING } from '../data/gamelanData';

type MetallophoneChoice = 'saron' | 'demung' | 'peking' | 'gender';

interface RecordedNote {
  offsetMs: number;
  voice: InstrumentVoice;
  freqHz: number;
  label: string;
}

interface SavedPhrase {
  id: string;
  name: string;
  tuning: TuningSystem;
  notes: RecordedNote[];
  createdAt: string;
}

const SAVED_PHRASES_KEY = 'gamelan_nusantara_saved_phrases_v1';

const METALLOPHONE_MODES: Array<{ id: MetallophoneChoice; label: string; rangeNote: string }> = [
  { id: 'saron', label: 'Saron Barung', rangeNote: 'Mid Bronze' },
  { id: 'demung', label: 'Demung', rangeNote: 'Low Octave' },
  { id: 'peking', label: 'Saron Peking', rangeNote: 'High Octave' },
  { id: 'gender', label: 'Gender', rangeNote: 'Tube Resonator' },
];

const KENDANG_PADS: Array<{
  voice: 'kendang_dung' | 'kendang_tong' | 'kendang_tak' | 'kendang_ket';
  name: string;
  keyHint: string;
  desc: string;
}> = [
  { voice: 'kendang_dung', name: 'Dung', keyHint: 'Q', desc: 'Deep head' },
  { voice: 'kendang_tong', name: 'Tong', keyHint: 'W', desc: 'Rim tone' },
  { voice: 'kendang_tak', name: 'Tak', keyHint: 'E', desc: 'Crisp slap' },
  { voice: 'kendang_ket', name: 'Ket', keyHint: 'R', desc: 'Muted tap' },
];

export function VirtualGamelanSimulator() {
  const [tuning, setTuning] = useState<TuningSystem>('slendro');
  const [metallophone, setMetallophone] = useState<MetallophoneChoice>('saron');
  const [damped, setDamped] = useState(false);
  const [volume, setVolume] = useState(85);
  const [activeHits, setActiveHits] = useState<Record<string, number>>({});
  const [lastPlayedInfo, setLastPlayedInfo] = useState<string>('Click any bronze key, kettle, gong, or drum — or use keys 1–7, Q–R, Space');

  // Repertoire sequencer state
  const [selectedPieceId, setSelectedPieceId] = useState(REPERTOIRE_GENDHING[0].id);
  const [isPlayingPiece, setIsPlayingPiece] = useState(false);
  const [bpm, setBpm] = useState(REPERTOIRE_GENDHING[0].defaultBpm);
  const [currentBeatIndex, setCurrentBeatIndex] = useState<number | null>(null);

  // Studio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedNotes, setRecordedNotes] = useState<RecordedNote[]>([]);
  const [isPlayingRecording, setIsPlayingRecording] = useState(false);
  const [savedPhrases, setSavedPhrases] = useState<SavedPhrase[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_PHRASES_KEY);
      return raw ? (JSON.parse(raw) as SavedPhrase[]) : [];
    } catch {
      return [];
    }
  });

  const recordStartRef = useRef<number>(0);
  const pieceTimerRef = useRef<number | null>(null);
  const playbackTimersRef = useRef<number[]>([]);

  const scaleNotes = useMemo(() => TUNING_SCALES[tuning], [tuning]);
  const selectedPiece = useMemo(
    () => REPERTOIRE_GENDHING.find((p) => p.id === selectedPieceId) ?? REPERTOIRE_GENDHING[0],
    [selectedPieceId]
  );

  const flashPad = useCallback((padId: string) => {
    const stamp = Date.now();
    setActiveHits((prev) => ({ ...prev, [padId]: stamp }));
    window.setTimeout(() => {
      setActiveHits((prev) => {
        if (prev[padId] !== stamp) return prev;
        const copy = { ...prev };
        delete copy[padId];
        return copy;
      });
    }, 340);
  }, []);

  const triggerSound = useCallback(
    (padId: string, voice: InstrumentVoice, freqHz: number, label: string, velocity = 0.92) => {
      gamelanAudio.playNote({
        voice,
        freqHz,
        tuning,
        damped,
        velocity,
      });
      flashPad(padId);
      setLastPlayedInfo(label);

      if (isRecording) {
        const offsetMs = Date.now() - recordStartRef.current;
        setRecordedNotes((prev) => [...prev, { offsetMs, voice, freqHz, label }]);
      }
    },
    [damped, flashPad, isRecording, tuning]
  );

  const stopPiecePlayback = useCallback(() => {
    if (pieceTimerRef.current !== null) {
      window.clearInterval(pieceTimerRef.current);
      pieceTimerRef.current = null;
    }
    setIsPlayingPiece(false);
    setCurrentBeatIndex(null);
  }, []);

  // Switch repertoire piece
  const handleSelectPiece = (pieceId: string) => {
    stopPiecePlayback();
    setSelectedPieceId(pieceId);
    const piece = REPERTOIRE_GENDHING.find((p) => p.id === pieceId);
    if (piece) {
      setTuning(piece.tuning);
      setBpm(piece.defaultBpm);
    }
  };

  // Run piece step-by-step
  useEffect(() => {
    if (!isPlayingPiece) return;

    const steps = selectedPiece.steps;
    const activeScale = TUNING_SCALES[selectedPiece.tuning];
    let stepIdx = 0;

    const playStep = () => {
      const step = steps[stepIdx];
      setCurrentBeatIndex(stepIdx);

      if (step.balunganNote) {
        const note = activeScale.find((n) => n.cipher === step.balunganNote) ?? activeScale[0];
        gamelanAudio.playNote({
          voice: metallophone,
          freqHz: note.freqHz,
          tuning: selectedPiece.tuning,
          damped: false,
          velocity: 0.9,
        });
        flashPad(`balungan-${note.cipher}`);
      }

      if (step.bonangNote) {
        const note = activeScale.find((n) => n.cipher === step.bonangNote) ?? activeScale[0];
        gamelanAudio.playNote({
          voice: 'bonang',
          freqHz: note.freqHz * 2,
          tuning: selectedPiece.tuning,
          damped: false,
          velocity: 0.52,
        });
        flashPad(`bonang-hi-${note.cipher}`);
      }

      if (step.kenong) {
        const note = activeScale.find((n) => n.cipher === step.kenong) ?? activeScale[0];
        gamelanAudio.playNote({
          voice: 'kenong',
          freqHz: note.freqHz,
          tuning: selectedPiece.tuning,
          velocity: 0.9,
        });
        flashPad(`kenong-${note.cipher}`);
      }

      if (step.kempul) {
        const note = activeScale.find((n) => n.cipher === step.kempul) ?? activeScale[0];
        gamelanAudio.playNote({
          voice: 'kempul',
          freqHz: note.freqHz,
          tuning: selectedPiece.tuning,
          velocity: 0.85,
        });
        flashPad(`kempul-${note.cipher}`);
      }

      if (step.kethuk) {
        gamelanAudio.playNote({
          voice: 'kethuk',
          freqHz: activeScale[1]?.freqHz ?? 300,
          tuning: selectedPiece.tuning,
          velocity: 0.65,
        });
        flashPad('kethuk');
      }

      if (step.gong) {
        gamelanAudio.playNote({
          voice: 'gong',
          freqHz: 58.5,
          tuning: selectedPiece.tuning,
          velocity: 1.0,
        });
        flashPad('gong-ageng');
      }

      if (step.kendang) {
        gamelanAudio.playNote({
          voice: step.kendang,
          velocity: 0.65,
        });
        flashPad(step.kendang);
      }

      stepIdx = (stepIdx + 1) % steps.length;
    };

    playStep();
    const intervalMs = Math.max(240, Math.round((60 / bpm) * 1000));
    pieceTimerRef.current = window.setInterval(playStep, intervalMs);

    return () => {
      if (pieceTimerRef.current !== null) {
        window.clearInterval(pieceTimerRef.current);
        pieceTimerRef.current = null;
      }
    };
  }, [bpm, flashPad, isPlayingPiece, metallophone, selectedPiece]);

  // Computer keyboard shortcuts for seamless live performance
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();

      // Number keys 1-7 play the main metallophone
      const numIdx = ['1', '2', '3', '4', '5', '6', '7'].indexOf(key);
      if (numIdx !== -1 && scaleNotes[numIdx]) {
        const note = scaleNotes[numIdx];
        triggerSound(
          `balungan-${note.cipher}`,
          metallophone,
          note.freqHz,
          `${METALLOPHONE_MODES.find((m) => m.id === metallophone)?.label} · ${note.cipher} (${note.javaneseName}) — ${note.freqHz} Hz`
        );
        return;
      }

      // Kendang Q W E R
      const kendangMatch = KENDANG_PADS.find((k) => k.keyHint.toLowerCase() === key);
      if (kendangMatch) {
        triggerSound(kendangMatch.voice, kendangMatch.voice, 140, `Kendang · ${kendangMatch.name} (${kendangMatch.desc})`);
        return;
      }

      // Spacebar for Gong Ageng
      if (e.code === 'Space') {
        e.preventDefault();
        triggerSound('gong-ageng', 'gong', 58.5, 'Gong Ageng · Deep Fundamental (58.5 Hz · Ombak Resonance)');
      }

      // K for Kenong, J for Kethuk
      if (key === 'k') {
        const note = scaleNotes[Math.min(3, scaleNotes.length - 1)];
        triggerSound(`kenong-${note.cipher}`, 'kenong', note.freqHz, `Kenong · ${note.cipher} (${note.javaneseName})`);
      }
      if (key === 'j') {
        triggerSound('kethuk', 'kethuk', scaleNotes[1].freqHz, 'Kethuk · Colotomic Pulse');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [metallophone, scaleNotes, triggerSound]);

  useEffect(() => {
    gamelanAudio.setVolume(volume / 100);
  }, [volume]);

  useEffect(() => {
    return () => {
      playbackTimersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const handleToggleRecord = () => {
    if (isRecording) {
      setIsRecording(false);
    } else {
      stopPiecePlayback();
      setRecordedNotes([]);
      recordStartRef.current = Date.now();
      setIsRecording(true);
    }
  };

  const handlePlayRecording = (notesToPlay: RecordedNote[] = recordedNotes) => {
    if (notesToPlay.length === 0) return;
    stopPiecePlayback();
    playbackTimersRef.current.forEach((t) => window.clearTimeout(t));
    playbackTimersRef.current = [];
    setIsPlayingRecording(true);

    const maxOffset = Math.max(...notesToPlay.map((n) => n.offsetMs));
    notesToPlay.forEach((note) => {
      const id = window.setTimeout(() => {
        gamelanAudio.playNote({
          voice: note.voice,
          freqHz: note.freqHz,
          tuning,
          damped,
        });
        setLastPlayedInfo(`Replaying: ${note.label}`);
      }, note.offsetMs);
      playbackTimersRef.current.push(id);
    });

    const endId = window.setTimeout(() => {
      setIsPlayingRecording(false);
    }, maxOffset + 450);
    playbackTimersRef.current.push(endId);
  };

  const handleSavePhrase = () => {
    if (recordedNotes.length === 0) return;
    const nextPhrase: SavedPhrase = {
      id: `phrase-${Date.now()}`,
      name: `Melodi ${tuning === 'slendro' ? 'Sléndro' : tuning === 'pelog' ? 'Pélog' : 'Kebyar'} #${savedPhrases.length + 1}`,
      tuning,
      notes: recordedNotes,
      createdAt: new Date().toLocaleDateString(),
    };
    const updated = [nextPhrase, ...savedPhrases].slice(0, 6);
    setSavedPhrases(updated);
    try {
      localStorage.setItem(SAVED_PHRASES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleDeleteSavedPhrase = (id: string) => {
    const updated = savedPhrases.filter((p) => p.id !== id);
    setSavedPhrases(updated);
    try {
      localStorage.setItem(SAVED_PHRASES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  const kenongNotes = useMemo(() => {
    if (tuning === 'pelog') return [scaleNotes[1], scaleNotes[4], scaleNotes[5]];
    return [scaleNotes[1], scaleNotes[3], scaleNotes[4]];
  }, [scaleNotes, tuning]);

  const kempulNotes = useMemo(() => {
    if (tuning === 'pelog') return [scaleNotes[2], scaleNotes[4], scaleNotes[5]];
    return [scaleNotes[2], scaleNotes[3], scaleNotes[4]];
  }, [scaleNotes, tuning]);

  const bonangLow = useMemo(() => scaleNotes.slice(0, 5), [scaleNotes]);
  const bonangHigh = useMemo(() => scaleNotes.slice(0, 5), [scaleNotes]);

  return (
    <section id="simulator" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#F4EFE6] py-14 lg:py-20">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Section Intro */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
              Interactive Virtual Ensemble
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl text-balance">
              Pendopo Gamelan Simulator
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E]">
              Strike bronze metallophones, bossed bonang kettles, hanging gongs, and kendang drums directly—or launch a traditional gendhing cycle below to watch every instrument play in harmony.
            </p>
          </div>

          {/* Tuning & Resonance Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] p-1" role="group" aria-label="Gamelan tuning system">
              {(
                [
                  { id: 'slendro', label: 'Laras Sléndro (5)' },
                  { id: 'pelog', label: 'Laras Pélog (7)' },
                  { id: 'bali', label: 'Bali Kebyar' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    stopPiecePlayback();
                    setTuning(item.id);
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tuning === item.id
                      ? 'bg-[#92400E] text-[#FBF9F5]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setDamped((d) => !d)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                damped
                  ? 'border-[#92400E] bg-[#92400E]/10 text-[#78350F]'
                  : 'border-[#D6CEBE] bg-[#FBF9F5] text-[#44403C] hover:bg-[#EAE3D5]'
              }`}
            >
              {damped ? 'Resonance: Damped' : 'Resonance: Open Ring'}
            </button>

            <button
              type="button"
              onClick={() => gamelanAudio.dampAll(0.06)}
              title="Silence all ringing bronze instruments"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-2 text-xs font-semibold text-[#44403C] transition-colors hover:bg-[#EAE3D5] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <VolumeX className="h-3.5 w-3.5" />
              Mute Ring
            </button>
          </div>
        </div>

        {/* Main Simulator Stage + Control Deck */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT / MAIN STAGE (8 cols) */}
          <div className="lg:col-span-8 rounded-2xl border border-[#3B2E22] bg-[#18130F] p-5 sm:p-7 text-[#F5EFE6] shadow-xl">
            {/* Live acoustic readout bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#342920] pb-3.5">
              <div className="flex items-center gap-2.5 text-xs text-[#D6C7B2]">
                <Volume2 className="h-4 w-4 text-[#F59E0B] shrink-0" />
                <span className="font-mono">{lastPlayedInfo}</span>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="sim-vol" className="text-xs text-[#A89882] whitespace-nowrap">
                  Volume
                </label>
                <input
                  id="sim-vol"
                  type="range"
                  min={10}
                  max={100}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="h-1.5 w-24 accent-[#D97706] cursor-pointer"
                />
                <span className="w-9 text-right font-mono text-xs text-[#D6C7B2] tabular-nums">
                  {volume}%
                </span>
              </div>
            </div>

            {/* TIER 1: Colotomic Hanging Gongs & Kenong Kettles */}
            <div className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Gong Ageng & Kempul Gayor Frame */}
              <div className="md:col-span-6 rounded-xl border border-[#342920] bg-[#211A14] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D6C7B2]">
                    Gong Ageng &amp; Kempul
                  </span>
                  <span className="font-mono text-[11px] text-[#A89882]">Space · Cycle Anchor</span>
                </div>
                <div className="flex items-center justify-around gap-3">
                  {/* Gong Ageng */}
                  <button
                    type="button"
                    onClick={() =>
                      triggerSound(
                        'gong-ageng',
                        'gong',
                        58.5,
                        'Gong Ageng · Deep Fundamental (58.5 Hz · Ombak Resonance)'
                      )
                    }
                    className={`group relative flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 transition-transform duration-150 active:scale-95 cursor-pointer ${
                      activeHits['gong-ageng']
                        ? 'border-[#FBBF24] bg-gradient-to-br from-[#F59E0B] via-[#B45309] to-[#451A03] scale-[1.03]'
                        : 'border-[#92400E] bg-gradient-to-br from-[#D97706]/85 via-[#78350F] to-[#29170B] hover:border-[#F59E0B]'
                    }`}
                  >
                    {activeHits['gong-ageng'] && (
                      <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#FBBF24] animate-bronze-ripple" />
                    )}
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FDE68A]/50 bg-[#F59E0B] font-mono text-xs font-bold text-[#1C1917] shadow-inner">
                      G
                    </span>
                    <span className="mt-1.5 text-[11px] font-semibold text-[#FEF3C7]">Gong Ageng</span>
                  </button>

                  {/* 3 Kempul Hanging Gongs */}
                  <div className="flex flex-wrap justify-center gap-2.5">
                    {kempulNotes.map((note) => {
                      const padId = `kempul-${note.cipher}`;
                      const isHit = Boolean(activeHits[padId]);
                      return (
                        <button
                          key={padId}
                          type="button"
                          onClick={() =>
                            triggerSound(
                              padId,
                              'kempul',
                              note.freqHz,
                              `Kempul · Tone ${note.cipher} (${note.javaneseName})`
                            )
                          }
                          className={`relative flex h-16 w-16 flex-col items-center justify-center rounded-full border transition-transform duration-150 active:scale-95 cursor-pointer ${
                            isHit
                              ? 'border-[#FBBF24] bg-gradient-to-br from-[#F59E0B] to-[#78350F] scale-105'
                              : 'border-[#78350F] bg-gradient-to-br from-[#B45309]/80 to-[#2E1A0D] hover:border-[#D97706]'
                          }`}
                        >
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F59E0B] font-mono text-xs font-bold text-[#1C1917]">
                            {note.cipher}
                          </span>
                          <span className="mt-0.5 text-[10px] text-[#FDE68A]">Kempul</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Kenong & Kethuk Pots */}
              <div className="md:col-span-6 rounded-xl border border-[#342920] bg-[#211A14] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D6C7B2]">
                    Kenong &amp; Kethuk
                  </span>
                  <span className="font-mono text-[11px] text-[#A89882]">Keys K / J</span>
                </div>
                <div className="flex flex-wrap items-center justify-around gap-3 pt-2">
                  {kenongNotes.map((note) => {
                    const padId = `kenong-${note.cipher}`;
                    const isHit = Boolean(activeHits[padId]);
                    return (
                      <button
                        key={padId}
                        type="button"
                        onClick={() =>
                          triggerSound(
                            padId,
                            'kenong',
                            note.freqHz,
                            `Kenong · Tone ${note.cipher} (${note.javaneseName})`
                          )
                        }
                        className={`relative flex h-20 w-20 flex-col items-center justify-center rounded-full border-2 transition-transform duration-150 active:scale-95 cursor-pointer ${
                          isHit
                            ? 'border-[#FDE68A] bg-gradient-to-b from-[#F59E0B] to-[#92400E] scale-105'
                            : 'border-[#92400E] bg-gradient-to-b from-[#B45309] to-[#451A03] hover:border-[#F59E0B]'
                        }`}
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FBBF24] font-mono text-xs font-bold text-[#1C1917]">
                          {note.cipher}
                        </span>
                        <span className="mt-1 text-[11px] font-medium text-[#FEF3C7]">Kenong</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() =>
                      triggerSound(
                        'kethuk',
                        'kethuk',
                        scaleNotes[1].freqHz,
                        'Kethuk · Dry Colotomic Pulse'
                      )
                    }
                    className={`relative flex h-16 w-16 flex-col items-center justify-center rounded-full border transition-transform duration-150 active:scale-95 cursor-pointer ${
                      activeHits['kethuk']
                        ? 'border-[#FDE68A] bg-[#D97706] scale-105'
                        : 'border-[#78350F] bg-[#5C2D0C] hover:border-[#D97706]'
                    }`}
                  >
                    <span className="font-mono text-sm font-bold text-[#FEF3C7]">+</span>
                    <span className="text-[10px] text-[#FDE68A]">Kethuk</span>
                  </button>
                </div>
              </div>
            </div>

            {/* TIER 2: Bonang Barung Double-Row Kettles */}
            <div className="mb-7 rounded-xl border border-[#342920] bg-[#211A14] p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D6C7B2]">
                  Bonang Barung (Double-Row Bronze Kettles)
                </span>
                <span className="font-mono text-[11px] text-[#A89882]">High &amp; Low Octaves</span>
              </div>
              <div className="space-y-2.5">
                {/* High Row */}
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                  {bonangHigh.map((note) => {
                    const padId = `bonang-hi-${note.cipher}`;
                    const isHit = Boolean(activeHits[padId]);
                    return (
                      <button
                        key={padId}
                        type="button"
                        onClick={() =>
                          triggerSound(
                            padId,
                            'bonang',
                            note.freqHz * 2,
                            `Bonang High · ${note.cipher} (${Math.round(note.freqHz * 2)} Hz)`
                          )
                        }
                        className={`flex h-12 items-center justify-center gap-1.5 rounded-full border transition-transform duration-100 active:scale-95 cursor-pointer ${
                          isHit
                            ? 'border-[#FDE68A] bg-gradient-to-b from-[#FBBF24] to-[#B45309] text-[#1C1917] scale-105'
                            : 'border-[#78350F] bg-gradient-to-b from-[#92400E] to-[#451A03] text-[#FEF3C7] hover:border-[#F59E0B]'
                        }`}
                      >
                        <span className="font-mono text-xs font-bold">{note.cipher}̇</span>
                      </button>
                    );
                  })}
                </div>
                {/* Low Row */}
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                  {bonangLow.map((note) => {
                    const padId = `bonang-lo-${note.cipher}`;
                    const isHit = Boolean(activeHits[padId]);
                    return (
                      <button
                        key={padId}
                        type="button"
                        onClick={() =>
                          triggerSound(
                            padId,
                            'bonang',
                            note.freqHz,
                            `Bonang Low · ${note.cipher} (${Math.round(note.freqHz)} Hz)`
                          )
                        }
                        className={`flex h-14 items-center justify-center gap-1.5 rounded-full border transition-transform duration-100 active:scale-95 cursor-pointer ${
                          isHit
                            ? 'border-[#FDE68A] bg-gradient-to-b from-[#FBBF24] to-[#B45309] text-[#1C1917] scale-105'
                            : 'border-[#78350F] bg-gradient-to-b from-[#B45309]/80 to-[#3B1706] text-[#FEF3C7] hover:border-[#F59E0B]'
                        }`}
                      >
                        <span className="font-mono text-sm font-bold">{note.cipher}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* TIER 3: Primary Metallophone Keyboard (Saron / Demung / Peking / Gender) */}
            <div className="mb-7 rounded-xl border border-[#453223] bg-[#241B14] p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#FDE68A]">
                    Balungan Metallophone · Rancakan Frame
                  </span>
                  <p className="text-xs text-[#A89882]">
                    Press number keys <span className="font-mono text-[#E7D8C0]">1–{scaleNotes.length}</span> on your keyboard or tap bronze bars
                  </p>
                </div>

                {/* Switch active metallophone voice */}
                <div className="flex flex-wrap gap-1 rounded-lg border border-[#3B2E22] bg-[#18130F] p-1">
                  {METALLOPHONE_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMetallophone(m.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        metallophone === m.id
                          ? 'bg-[#B45309] text-[#FEF3C7]'
                          : 'text-[#A89882] hover:text-[#F5EFE6]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hammered Bronze Keys */}
              <div
                className="grid gap-2.5 sm:gap-3"
                style={{ gridTemplateColumns: `repeat(${scaleNotes.length}, minmax(0, 1fr))` }}
              >
                {scaleNotes.map((note, idx) => {
                  const padId = `balungan-${note.cipher}`;
                  const isHit = Boolean(activeHits[padId]);
                  const barHeightClass =
                    idx === 0
                      ? 'h-36'
                      : idx === 1
                        ? 'h-34'
                        : idx === 2
                          ? 'h-32'
                          : idx === 3
                            ? 'h-30'
                            : idx === 4
                              ? 'h-28'
                              : 'h-26';

                  return (
                    <button
                      key={padId}
                      type="button"
                      onClick={() =>
                        triggerSound(
                          padId,
                          metallophone,
                          note.freqHz,
                          `${METALLOPHONE_MODES.find((m) => m.id === metallophone)?.label} · ${note.cipher} (${note.javaneseName}) — ${note.freqHz} Hz`
                        )
                      }
                      className={`group relative flex ${barHeightClass} flex-col items-center justify-between rounded-lg border-2 px-1.5 py-3 transition-all duration-100 active:translate-y-0.5 cursor-pointer ${
                        isHit
                          ? 'border-[#FEF08A] bg-gradient-to-b from-[#FDE047] via-[#F59E0B] to-[#B45309] text-[#1C1917] shadow-[0_0_24px_rgba(245,158,11,0.45)]'
                          : 'border-[#78350F] bg-gradient-to-b from-[#D97706] via-[#B45309] to-[#78350F] text-[#FEF3C7] hover:border-[#FBBF24] hover:from-[#F59E0B]'
                      }`}
                    >
                      <span className="font-mono text-[10px] opacity-75">[{note.keyHint}]</span>
                      <span className="font-serif text-2xl sm:text-3xl font-bold leading-none">
                        {note.cipher}
                      </span>
                      <div className="text-center">
                        <span className="block text-[10px] font-medium leading-tight opacity-90 truncate max-w-[68px]">
                          {note.javaneseName.split(' ')[0]}
                        </span>
                        <span className="block font-mono text-[9px] tabular-nums opacity-75">
                          {Math.round(note.freqHz)}Hz
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TIER 4: Kendang Drums + Gambang Wooden Strip */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Kendang Drums */}
              <div className="md:col-span-6 rounded-xl border border-[#342920] bg-[#211A14] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D6C7B2]">
                    Kendang Drums (Rhythm)
                  </span>
                  <span className="font-mono text-[11px] text-[#A89882]">Keys Q · W · E · R</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {KENDANG_PADS.map((pad) => {
                    const isHit = Boolean(activeHits[pad.voice]);
                    return (
                      <button
                        key={pad.voice}
                        type="button"
                        onClick={() =>
                          triggerSound(pad.voice, pad.voice, 140, `Kendang · ${pad.name} (${pad.desc})`)
                        }
                        className={`flex min-h-[68px] flex-col items-center justify-center rounded-lg border px-2 py-2 transition-transform duration-100 active:scale-95 cursor-pointer ${
                          isHit
                            ? 'border-[#FBBF24] bg-[#854D0E] text-[#FEF3C7]'
                            : 'border-[#4A3525] bg-[#2E2219] text-[#E7D8C0] hover:border-[#B45309]'
                        }`}
                      >
                        <span className="font-mono text-[10px] text-[#A89882]">[{pad.keyHint}]</span>
                        <span className="text-sm font-semibold">{pad.name}</span>
                        <span className="text-[10px] text-[#A89882]">{pad.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gambang Kayu Wooden Xylophone */}
              <div className="md:col-span-6 rounded-xl border border-[#342920] bg-[#211A14] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#D6C7B2]">
                    Gambang Kayu (Ironwood Bars)
                  </span>
                  <span className="font-mono text-[11px] text-[#A89882]">Cascading Wood</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {scaleNotes.slice(0, 5).map((note) => {
                    const padId = `gambang-${note.cipher}`;
                    const isHit = Boolean(activeHits[padId]);
                    return (
                      <button
                        key={padId}
                        type="button"
                        onClick={() =>
                          triggerSound(
                            padId,
                            'gambang',
                            note.freqHz,
                            `Gambang Kayu · ${note.cipher} (${Math.round(note.freqHz * 2)} Hz)`
                          )
                        }
                        className={`flex min-h-[68px] flex-col items-center justify-center rounded-md border transition-transform duration-100 active:scale-95 cursor-pointer ${
                          isHit
                            ? 'border-[#FDE68A] bg-[#9A5B25] text-[#FEF3C7]'
                            : 'border-[#5C3A21] bg-[#452814] text-[#E7D8C0] hover:border-[#D97706]'
                        }`}
                      >
                        <span className="font-mono text-base font-semibold">{note.cipher}</span>
                        <span className="text-[10px] text-[#D6C7B2]">Teak</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT DECK: Repertoire Auto-Player & Recording Studio (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Traditional Gendhing Repertoire Deck */}
            <div className="rounded-2xl border border-[#D6CEBE] bg-[#FBF9F5] p-5">
              <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-3">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                    Traditional Gendhing Player
                  </h3>
                  <p className="text-xs text-[#78716C]">Listen &amp; watch the ensemble perform</p>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {REPERTOIRE_GENDHING.map((piece) => {
                  const active = piece.id === selectedPieceId;
                  return (
                    <button
                      key={piece.id}
                      type="button"
                      onClick={() => handleSelectPiece(piece.id)}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#92400E] bg-[#FEF3C7]/45 text-[#1C1917]'
                          : 'border-[#E5DEC9] bg-white text-[#44403C] hover:border-[#B45309]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold">{piece.title}</span>
                        <span className="font-mono text-[11px] text-[#92400E]">{piece.pathet}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#78716C]">{piece.form}</p>
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
                {selectedPiece.description}
              </p>

              {/* Playback Controls + Tempo */}
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlayingPiece) {
                      stopPiecePlayback();
                    } else {
                      setIsPlayingPiece(true);
                    }
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#92400E] px-4 py-2.5 text-sm font-semibold text-[#FBF9F5] transition-colors hover:bg-[#78350F] cursor-pointer"
                >
                  {isPlayingPiece ? (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause Gendhing
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      Play Gendhing
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={stopPiecePlayback}
                  aria-label="Reset playback"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6CEBE] bg-white text-[#44403C] hover:bg-[#EAE3D5] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              {/* Tempo Slider with explicit unit */}
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="gendhing-bpm" className="font-medium text-[#44403C]">
                    Tempo (Irama)
                  </label>
                  <span className="font-mono font-semibold text-[#92400E] tabular-nums">
                    {bpm} BPM
                  </span>
                </div>
                <input
                  id="gendhing-bpm"
                  type="range"
                  min={48}
                  max={144}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="h-1.5 w-full accent-[#92400E] cursor-pointer"
                />
              </div>

              {/* Live Kepatihan Cipher Score Strip */}
              <div className="mt-4 rounded-lg border border-[#E5DEC9] bg-[#F4EFE6] p-3">
                <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#78716C]">
                  <span>Kepatihan Cipher Notation</span>
                  <span>(N) Kenong · (G) Gong</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 font-mono text-xs">
                  {selectedPiece.steps.map((step, idx) => {
                    const isCurrent = currentBeatIndex === idx;
                    return (
                      <div
                        key={step.beat}
                        className={`flex items-center justify-between rounded px-2 py-1 tabular-nums transition-colors ${
                          isCurrent
                            ? 'bg-[#92400E] text-[#FBF9F5] font-bold'
                            : 'bg-white/80 text-[#292524]'
                        }`}
                      >
                        <span>{step.balunganNote ?? '·'}</span>
                        <span className="text-[10px] opacity-75">
                          {step.gong ? 'G' : step.kenong ? 'N' : step.kempul ? 'P' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Personal Melody Recorder (localStorage) */}
            <div className="rounded-2xl border border-[#D6CEBE] bg-[#FBF9F5] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  Record Your Melody
                </h3>
                <span className="font-mono text-xs text-[#78716C] tabular-nums">
                  {recordedNotes.length} notes
                </span>
              </div>
              <p className="mt-1 text-xs text-[#78716C]">
                Capture your improvisations on any instrument and save them locally to replay later.
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleToggleRecord}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    isRecording
                      ? 'bg-[#B91C1C] text-white'
                      : 'border border-[#D6CEBE] bg-white text-[#1C1917] hover:bg-[#EAE3D5]'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5 text-[#B91C1C] fill-[#B91C1C]" />
                      Record
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={recordedNotes.length === 0 || isPlayingRecording}
                  onClick={() => handlePlayRecording()}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D6CEBE] bg-white px-3 py-2 text-xs font-semibold text-[#1C1917] hover:bg-[#EAE3D5] disabled:opacity-45 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  Replay
                </button>

                <button
                  type="button"
                  disabled={recordedNotes.length === 0}
                  onClick={handleSavePhrase}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D6CEBE] bg-white px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]/40 disabled:opacity-45 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save
                </button>
              </div>

              {savedPhrases.length > 0 && (
                <div className="mt-4 space-y-1.5 border-t border-[#E5DEC9] pt-3">
                  <span className="text-[11px] font-medium text-[#78716C]">Saved Phrases</span>
                  {savedPhrases.map((phrase) => (
                    <div
                      key={phrase.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-[#E5DEC9] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setTuning(phrase.tuning);
                          handlePlayRecording(phrase.notes);
                        }}
                        className="flex items-center gap-2 text-left font-medium text-[#1C1917] hover:text-[#92400E] truncate cursor-pointer"
                      >
                        <Play className="h-3 w-3 shrink-0 text-[#92400E]" />
                        <span className="truncate">{phrase.name}</span>
                        <span className="font-mono text-[10px] text-[#78716C]">
                          ({phrase.notes.length})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedPhrase(phrase.id)}
                        aria-label={`Delete ${phrase.name}`}
                        className="text-[#78716C] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
