import { ArrowDownRight } from 'lucide-react';
import { CulturalGallery } from './components/CulturalGallery';
import { GamelanQuiz } from './components/GamelanQuiz';
import { Header } from './components/Header';
import { HistoryAndTypes } from './components/HistoryAndTypes';
import { InstrumentsArchive } from './components/InstrumentsArchive';
import { ScalesAndRhythmLab } from './components/ScalesAndRhythmLab';
import { VirtualGamelanSimulator } from './components/VirtualGamelanSimulator';

export default function App() {
  const scrollToQuiz = () => {
    const el = document.getElementById('quiz');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      <Header onOpenQuiz={scrollToQuiz} />

      <main>
        {/* Editorial Hero Section */}
        <section className="border-b border-[#E5DEC9] bg-[#FBF9F5] py-12 lg:py-18">
          <div className="mx-auto max-w-[1280px] px-6">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              {/* Left Narrative Column */}
              <div className="lg:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
                    Indonesian Cultural Heritage · UNESCO 2021
                  </p>
                  <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-[#1C1917] sm:text-5xl lg:text-[3.5rem] text-balance">
                    The Living Bronze Voice of Nusantara
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-[#44403C]">
                    Discover the centuries-old art of Indonesian gamelan. Play authentic bronze metallophones, kettles, gongs, and drums in our virtual pendopo simulator, explore Sléndro and Pélog tunings, and trace a musical tradition carried from Borobudur’s reliefs to the stars.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5">
                    <a
                      href="#simulator"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#92400E] px-5 py-3 text-sm font-semibold text-[#FBF9F5] transition-colors hover:bg-[#78350F] whitespace-nowrap"
                    >
                      Play Virtual Gamelan
                      <ArrowDownRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#instruments"
                      className="inline-flex items-center rounded-lg border border-[#D6CEBE] bg-white px-5 py-3 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-[#F4EFE6] whitespace-nowrap"
                    >
                      Explore Instruments
                    </a>
                  </div>
                </div>

                {/* Archival Summary Ribbon */}
                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E5DEC9] pt-6">
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#1C1917] tabular-nums">2 Laras</p>
                    <p className="mt-0.5 text-xs text-[#78716C]">Sléndro &amp; Pélog tunings</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#1C1917] tabular-nums">8 Voices</p>
                    <p className="mt-0.5 text-xs text-[#78716C]">Interactive bronze &amp; wood</p>
                  </div>
                  <div>
                    <p className="font-mono text-xl font-semibold text-[#1C1917] tabular-nums">4 Cycles</p>
                    <p className="mt-0.5 text-xs text-[#78716C]">Traditional gendhing</p>
                  </div>
                </div>
              </div>

              {/* Right Hero Media Column */}
              <div className="lg:col-span-6">
                <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#D6CEBE] bg-[#1C1917]">
                  <img
                    src="/src/assets/images/hero_gamelan_pendopo_1797518361038.jpg"
                    alt="Traditional Javanese gamelan orchestra arranged inside a carved teakwood pendopo pavilion"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover lg:h-full"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5">
                    <p className="font-serif text-sm italic text-[#F5EFE6]">
                      Pendopo Ageng · Central Javanese Gamelan Ensemble in evening lantern light
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <VirtualGamelanSimulator />
        <ScalesAndRhythmLab />
        <InstrumentsArchive />
        <HistoryAndTypes />
        <CulturalGallery />
        <GamelanQuiz />
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="bg-[#1C1917] py-10 text-[#D6C7B2]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-serif text-xl font-semibold text-[#FBF9F5]">
              Gamelan Nusantara
            </p>
            <p className="mt-1 text-xs text-[#A89882]">
              Educational Archive &amp; Interactive Bronze Acoustic Simulator
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-5 text-xs text-[#D6C7B2]">
            <a href="#simulator" className="hover:text-white">Simulator</a>
            <a href="#scales-rhythm" className="hover:text-white">Scales &amp; Rhythm</a>
            <a href="#instruments" className="hover:text-white">Instruments</a>
            <a href="#history" className="hover:text-white">History</a>
            <a href="#gallery" className="hover:text-white">Gallery</a>
            <a href="#quiz" className="hover:text-white">Quiz</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
