import { useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { gamelanAudio } from '../audio/gamelanAudio';
import { GamelanInstrumentInfo, INSTRUMENTS_DATA } from '../data/gamelanData';
import { InstrumentSvgArtwork } from './InstrumentSvgArtwork';

type FamilyFilter = 'All' | GamelanInstrumentInfo['family'];

const FAMILIES: FamilyFilter[] = ['All', 'Balungan', 'Colotomic', 'Elaboration', 'Rhythm'];

export function InstrumentsArchive() {
  const [filter, setFilter] = useState<FamilyFilter>('All');
  const [selectedInstrument, setSelectedInstrument] = useState<GamelanInstrumentInfo | null>(null);

  const visibleInstruments =
    filter === 'All'
      ? INSTRUMENTS_DATA
      : INSTRUMENTS_DATA.filter((item) => item.family === filter);

  const handlePreviewAudio = (inst: GamelanInstrumentInfo) => {
    gamelanAudio.playNote({
      voice: inst.demoVoice,
      freqHz: inst.demoFreq,
      tuning: 'slendro',
      damped: false,
      velocity: 0.95,
    });
  };

  return (
    <section id="instruments" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#FBF9F5] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Header + Filter Bar */}
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
              Curatorial Instrument Catalog
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl text-balance">
              Instruments of the Gamelan Ensemble
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              A complete Javanese gamelan comprises dozens of interlocking bronze, wood, parchment, and string instruments grouped by musical responsibility.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#D6CEBE] bg-[#F4EFE6] p-1"
            role="tablist"
            aria-label="Filter instruments by family"
          >
            {FAMILIES.map((fam) => (
              <button
                key={fam}
                type="button"
                role="tab"
                aria-selected={filter === fam}
                onClick={() => setFilter(fam)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === fam
                    ? 'bg-[#FBF9F5] text-[#1C1917] shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {fam}
              </button>
            ))}
          </div>
        </div>

        {/* 4-column Museum Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleInstruments.map((inst) => (
            <article
              key={inst.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-[#E5DEC9] bg-white transition-colors hover:border-[#B45309]"
            >
              {/* Visual Frame */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE3D5]">
                {inst.imagePath ? (
                  <img
                    src={inst.imagePath}
                    alt={`${inst.name} traditional Indonesian gamelan instrument`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <InstrumentSvgArtwork variant={inst.svgType ?? 'kenong'} />
                )}
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                    {inst.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#78716C]">
                    <span>{inst.family}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{inst.javaneseRole}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#44403C] line-clamp-3">
                    {inst.summary}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#F0EAE0] pt-3.5">
                  <button
                    type="button"
                    onClick={() => handlePreviewAudio(inst)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]/40 whitespace-nowrap cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Hear Tone
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedInstrument(inst)}
                    className="text-xs font-semibold text-[#1C1917] underline-offset-4 hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Read Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Curatorial Detail Modal */}
      {selectedInstrument && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inst-modal-title"
          onClick={() => setSelectedInstrument(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#D6CEBE] bg-[#FBF9F5] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E5DEC9] pb-4">
              <div>
                <p className="text-xs font-medium text-[#78716C]">
                  {selectedInstrument.family} Family · {selectedInstrument.javaneseRole}
                </p>
                <h3 id="inst-modal-title" className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                  {selectedInstrument.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInstrument(null)}
                aria-label="Close instrument details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6CEBE] text-[#44403C] hover:bg-[#EAE3D5] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#EAE3D5]">
              {selectedInstrument.imagePath ? (
                <img
                  src={selectedInstrument.imagePath}
                  alt={selectedInstrument.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <InstrumentSvgArtwork variant={selectedInstrument.svgType ?? 'kenong'} />
              )}
            </div>

            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#292524]">
              <p>{selectedInstrument.summary}</p>

              <dl className="divide-y divide-[#E5DEC9] border-y border-[#E5DEC9]">
                <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-[#1C1917]">Materials</dt>
                  <dd className="mt-1 text-[#57534E] sm:col-span-2 sm:mt-0">{selectedInstrument.materials}</dd>
                </div>
                <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-[#1C1917]">Historical Origin</dt>
                  <dd className="mt-1 text-[#57534E] sm:col-span-2 sm:mt-0">{selectedInstrument.origin}</dd>
                </div>
                <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-[#1C1917]">Musical Role</dt>
                  <dd className="mt-1 text-[#57534E] sm:col-span-2 sm:mt-0">{selectedInstrument.musicalFunction}</dd>
                </div>
                <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                  <dt className="font-semibold text-[#1C1917]">Technique</dt>
                  <dd className="mt-1 text-[#57534E] sm:col-span-2 sm:mt-0">{selectedInstrument.playingTechnique}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => handlePreviewAudio(selectedInstrument)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#92400E] px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#78350F] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" />
                Listen to Acoustic Voice
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
