import { HISTORY_TIMELINE, REGIONAL_STYLES } from '../data/gamelanData';

export function HistoryAndTypes() {
  return (
    <section id="history" className="scroll-mt-20 border-b border-[#E5DEC9] bg-[#F4EFE6] py-16 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Origins & Historical Lineage */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
              Origins &amp; Lineage
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] sm:text-4xl text-balance">
              From Borobudur Stone Reliefs to UNESCO World Heritage
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#44403C]">
              Derived from the Javanese root <span className="italic">gamel</span>—meaning to strike or handle—gamelan represents a communal philosophy of harmony (<span className="italic">selaras</span>). Rather than showcasing individual soloists, its beauty emerges from dozens of players breathing and interlocking as a single organism.
            </p>

            <blockquote className="mt-8 border-y border-[#D6CEBE] py-5 font-serif text-xl italic leading-relaxed text-[#292524]">
              “In gamelan, no single bronze bar stands alone; meaning is born only when melody, punctuation, and human breath converge inside the gong cycle.”
            </blockquote>
          </div>

          {/* 6-Milestone Timeline */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#D6CEBE] border-y border-[#D6CEBE]">
              {HISTORY_TIMELINE.map((item) => (
                <div key={item.era} className="py-5 sm:grid sm:grid-cols-12 sm:gap-6">
                  <div className="sm:col-span-4">
                    <span className="font-mono text-xs font-semibold text-[#92400E] tabular-nums">
                      {item.era}
                    </span>
                    <p className="mt-0.5 text-xs text-[#78716C]">{item.location}</p>
                  </div>
                  <div className="mt-2 sm:col-span-8 sm:mt-0">
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Regional Traditions / Types of Gamelan */}
        <div className="mt-16 pt-12 border-t border-[#D6CEBE]">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#92400E]">
              Regional Diversity
            </p>
            <h3 className="mt-1 font-serif text-3xl font-semibold text-[#1C1917] text-balance">
              Four Great Gamelan Traditions of Indonesia
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {REGIONAL_STYLES.map((style) => (
              <div
                key={style.id}
                className="flex flex-col justify-between rounded-xl border border-[#D6CEBE] bg-[#FBF9F5] p-6"
              >
                <div>
                  <h4 className="font-serif text-xl font-semibold text-[#1C1917]">
                    {style.name}
                  </h4>
                  <p className="mt-1 text-xs text-[#78716C]">
                    {style.region} · {style.character}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#44403C]">
                    {style.description}
                  </p>
                </div>

                <dl className="mt-5 space-y-2 border-t border-[#E5DEC9] pt-3.5 text-xs">
                  <div>
                    <dt className="font-semibold text-[#1C1917]">Signature Ensemble</dt>
                    <dd className="text-[#57534E]">{style.signatureInstruments}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#1C1917]">Tuning System</dt>
                    <dd className="text-[#57534E]">{style.tuningPreference}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
