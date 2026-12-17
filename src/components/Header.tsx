import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onOpenQuiz: () => void;
}

const NAV_LINKS = [
  { label: 'Simulator', href: '#simulator' },
  { label: 'Instruments', href: '#instruments' },
  { label: 'Scales & Rhythm', href: '#scales-rhythm' },
  { label: 'History', href: '#history' },
  { label: 'Gallery', href: '#gallery' },
];

export function Header({ onOpenQuiz }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-serif text-2xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
        >
          Gamelan Nusantara
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1C1917] hover:underline underline-offset-4 decoration-[#B45309]/60"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (plus mobile menu toggle on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenQuiz}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#92400E] px-4 py-2 text-xs font-semibold text-[#FBF9F5] transition-colors duration-150 hover:bg-[#78350F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Take Quiz
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5DEC9] text-[#1C1917] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E5DEC9] bg-[#FBF9F5] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium text-[#292524] hover:text-[#92400E]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenQuiz();
              }}
              className="mt-2 w-full rounded-lg bg-[#92400E] px-4 py-2.5 text-sm font-semibold text-[#FBF9F5] cursor-pointer"
            >
              Take Quiz
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
