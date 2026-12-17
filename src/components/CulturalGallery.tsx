import { useState } from 'react';
import { Maximize2, Volume2, X } from 'lucide-react';
import { gamelanAudio, TUNING_SCALES } from '../audio/gamelanAudio';
import { CULTURAL_GALLERY, GalleryItem } from '../data/gamelanData';
import { InstrumentSvgArtwork } from './InstrumentSvgArtwork';

export function CulturalGallery() {
  const [activeExhibition, setActiveExhibition] = useState<GalleryItem | null>(null);

  const playSoundscapeCue = (item: GalleryItem) => {
    const scale = TUNING_SCALES[item.previewTuning];
    const sequence = [scale[1], scale[2], scale[1], scale[0]];
    if (item.previewVoice === 'gong') {
      gamelanAudio.playNote({ voice: 'gong', freqHz: 58.5, tuning: item.previewTuning, velocity: 0.95 });
      return;
    }
    sequence.forEach((note, idx) => {
      window.setTimeout(() => {
        gamelanAudio.playNote({
          voice: item.previewVoice,
          freqHz: note.freqHz,
          tuning: item.previewTuning,
          velocity: 0.85,
        });
      }, idx * 280);
    });
  };

  return (
    <section id="gallery" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#FBF9F5] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
            Cultural Gallery
          </p>
          <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl text-balance">
            Living Performances, Sacred Crafts &amp; Global Echoes
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
            Explore how gamelan breathes inside shadow puppet theatres, open-air Javanese pendopo pavilions, bronze foundries, and historic recordings.
          </p>
        </div>

        {/* 2-Column Exhibition Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {CULTURAL_GALLERY.map((item) => (
            <article
              key={item.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#1C1917]">
                {item.imagePath ? (
                  <img
                    src={item.imagePath}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <InstrumentSvgArtwork variant={item.artworkVariant ?? 'pandai'} />
                )}
                <button
                  type="button"
                  onClick={() => setActiveExhibition(item)}
                  aria-label={`Inspect ${item.title}`}
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white backdrop-blur-xs transition-colors hover:bg-black/80 cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs text-[#78716C]">
                    {item.region} · {item.yearContext}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#92400E]">{item.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#44403C]">
                    {item.curatorialNote}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EAE0] pt-4">
                  <span className="font-serif text-xs italic text-[#78716C]">
                    {item.caption}
                  </span>
                  <button
                    type="button"
                    onClick={() => playSoundscapeCue(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6CEBE] bg-[#FBF9F5] px-3 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]/45 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Hear Motif
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeExhibition && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          onClick={() => setActiveExhibition(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#D6CEBE] bg-[#FBF9F5] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4">
              <div>
                <p className="text-xs text-[#78716C]">
                  {activeExhibition.region} · {activeExhibition.yearContext}
                </p>
                <h3 id="gallery-modal-title" className="mt-1 font-serif text-3xl font-semibold text-[#1C1917]">
                  {activeExhibition.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveExhibition(null)}
                aria-label="Close exhibition lightbox"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#D6CEBE] text-[#44403C] hover:bg-[#EAE3D5] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#1C1917]">
              {activeExhibition.imagePath ? (
                <img
                  src={activeExhibition.imagePath}
                  alt={activeExhibition.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <InstrumentSvgArtwork variant={activeExhibition.artworkVariant ?? 'pandai'} />
              )}
            </div>

            <p className="mt-3 font-serif text-sm italic text-[#78716C]">{activeExhibition.caption}</p>
            <p className="mt-4 text-base leading-relaxed text-[#292524]">
              {activeExhibition.curatorialNote}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
