import { useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { gamelanAudio, TUNING_SCALES } from '../audio/gamelanAudio';
import { QUIZ_QUESTIONS } from '../data/gamelanData';

const BEST_SCORE_KEY = 'gamelan_nusantara_quiz_best_v1';

export function GamelanQuiz() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_KEY);
      return saved ? Number(saved) : 0;
    } catch {
      return 0;
    }
  });

  const question = QUIZ_QUESTIONS[currentIdx];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === question.correctIndex;

  const handlePlayCue = () => {
    if (!question.audioCue) return;
    const { voice = 'gong', tuning = 'slendro', freqHz = 58.5 } = question.audioCue;
    if (voice === 'gambang') {
      const scale = TUNING_SCALES[tuning];
      [scale[0], scale[2], scale[3], scale[4]].forEach((n, idx) => {
        window.setTimeout(() => {
          gamelanAudio.playNote({ voice: 'gambang', freqHz: n.freqHz, tuning, velocity: 0.9 });
        }, idx * 170);
      });
      return;
    }
    gamelanAudio.playNote({ voice, freqHz, tuning, velocity: 0.95 });
  };

  const handleSelectOption = (idx: number) => {
    if (hasAnswered) return;
    setSelectedOption(idx);
    if (idx === question.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < QUIZ_QUESTIONS.length) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      setCompleted(true);
      if (score > bestScore) {
        setBestScore(score);
        try {
          localStorage.setItem(BEST_SCORE_KEY, String(score));
        } catch {
          // Ignore storage error
        }
      }
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setCompleted(false);
  };

  return (
    <section id="quiz" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#F4EFE6] py-16 lg:py-24">
      <div className="mx-auto max-w-[920px] px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
              Knowledge &amp; Ear Training
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl text-balance">
              Test Your Gamelan Mastery
            </h2>
          </div>
          <div className="text-right font-mono text-xs text-[#57534E] tabular-nums">
            Best Score: <span className="font-semibold text-[#1C1917]">{bestScore} / {QUIZ_QUESTIONS.length}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8 shadow-sm">
          {!completed ? (
            <div>
              {/* Progress Bar & Question Meta */}
              <div className="flex items-center justify-between gap-4 text-xs text-[#78716C]">
                <span>
                  Question <span className="font-mono font-semibold text-[#1C1917] tabular-nums">{currentIdx + 1}</span> of{' '}
                  <span className="font-mono tabular-nums">{QUIZ_QUESTIONS.length}</span>
                  {' · '}
                  {question.category}
                </span>
                <span className="font-mono tabular-nums">
                  Score: {score}
                </span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE3D5]">
                <div
                  className="h-full rounded-full bg-[#92400E] transition-all duration-300"
                  style={{ width: `${((currentIdx + (hasAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100}%` }}
                />
              </div>

              <h3 className="mt-6 font-serif text-2xl font-semibold leading-snug text-[#1C1917]">
                {question.prompt}
              </h3>

              {question.audioCue && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handlePlayCue}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#92400E] bg-[#FEF3C7]/60 px-4 py-2.5 text-xs font-semibold text-[#78350F] hover:bg-[#FEF3C7] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                    {question.audioCue.label}
                  </button>
                </div>
              )}

              {/* Answer Options */}
              <div className="mt-6 space-y-2.5">
                {question.options.map((option, idx) => {
                  const chosen = selectedOption === idx;
                  const rightOption = idx === question.correctIndex;
                  let btnStyle = 'border-[#E5DEC9] bg-white text-[#1C1917] hover:border-[#B45309]';

                  if (hasAnswered) {
                    if (rightOption) {
                      btnStyle = 'border-[#15803D] bg-[#DCFCE7]/60 text-[#14532D] font-semibold';
                    } else if (chosen) {
                      btnStyle = 'border-[#B91C1C] bg-[#FEE2E2]/70 text-[#7F1D1D]';
                    } else {
                      btnStyle = 'border-[#E5DEC9] bg-white/50 text-[#78716C]';
                    }
                  }

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={hasAnswered}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span>{option}</span>
                      {hasAnswered && rightOption && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
                      )}
                      {hasAnswered && chosen && !rightOption && (
                        <XCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Explanation & Next */}
              {hasAnswered && (
                <div className="mt-6 flex flex-col gap-4 rounded-xl border border-[#E5DEC9] bg-[#F4EFE6] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm leading-relaxed text-[#292524]">
                    <span className="font-semibold text-[#1C1917]">
                      {isCorrect ? 'Correct: ' : 'Note: '}
                    </span>
                    {question.explanation}
                  </div>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="shrink-0 rounded-lg bg-[#92400E] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#78350F] whitespace-nowrap cursor-pointer"
                  >
                    {currentIdx + 1 < QUIZ_QUESTIONS.length ? 'Next Question' : 'View Results'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF3C7] text-[#92400E]">
                <Award className="h-7 w-7" />
              </div>
              <h3 className="mt-4 font-serif text-3xl font-semibold text-[#1C1917]">
                Quiz Complete
              </h3>
              <p className="mt-2 font-mono text-2xl font-bold text-[#92400E] tabular-nums">
                {score} / {QUIZ_QUESTIONS.length}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E]">
                {score >= 7
                  ? 'Outstanding mastery of Indonesian gamelan instruments, scales, and cultural history.'
                  : score >= 4
                    ? 'Solid foundation! Try playing a few gendhing cycles in the simulator to sharpen your ear.'
                    : 'Great start—explore the Instruments Archive and Scale Explorer above, then try again.'}
              </p>
              <button
                type="button"
                onClick={handleRestart}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#92400E] px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#78350F] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Retake Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
