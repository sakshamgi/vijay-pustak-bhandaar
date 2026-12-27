import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { HERO_SLIDES } from '../data/heroSlides';

export function HeroCarousel({ onAction }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    const timer = setInterval(goNext, 6000);
    return () => clearInterval(timer);
  }, [paused, goNext]);

  return (
    <section
      id="home"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden bg-brand-950"
    >
      <div className="relative h-[430px] w-full sm:h-[470px] lg:h-[520px]">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isDarkText = slide.textTone === 'dark';

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                loading={idx === 0 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover object-center"
              />
              <div className={`absolute inset-0 ${slide.overlayClass}`} />

              <div className="relative mx-auto flex h-full max-w-7xl items-center px-5 sm:px-8 lg:px-12">
                <div className="max-w-xl animate-fade-up">
                  <span
                    className={`mb-4 inline-flex items-center rounded-md px-3 py-1 text-[11px] font-bold tracking-[0.14em] shadow-sm ${
                      isDarkText
                        ? 'bg-brand-900 text-saffron-400'
                        : 'bg-accent-600 text-white'
                    }`}
                  >
                    {slide.badge}
                  </span>

                  <h1
                    className={`font-display text-3xl font-bold leading-[1.12] tracking-tight sm:text-5xl lg:text-[54px] ${
                      isDarkText ? 'text-brand-950' : 'text-white'
                    }`}
                  >
                    {slide.title}
                  </h1>

                  <p
                    className={`mt-4 max-w-lg text-sm leading-relaxed sm:text-base ${
                      isDarkText ? 'text-slate-700' : 'text-brand-100'
                    }`}
                  >
                    {slide.subtitle}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onAction(slide.ctaAction)}
                      className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-lg transition hover:-translate-y-0.5 ${
                        isDarkText
                          ? 'bg-brand-900 text-white hover:bg-brand-800'
                          : 'bg-accent-600 text-white shadow-accent-600/30 hover:bg-accent-700'
                      }`}
                    >
                      {slide.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onAction(slide.secondaryAction)}
                      className={`inline-flex items-center rounded-xl border px-5 py-3 text-sm font-semibold backdrop-blur-sm transition ${
                        isDarkText
                          ? 'border-brand-900/25 bg-white/75 text-brand-900 hover:bg-white'
                          : 'border-white/35 bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      {slide.secondaryLabel}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Carousel Prev / Next Controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-brand-950/35 text-white backdrop-blur-sm transition hover:bg-brand-950/60 sm:flex"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-brand-950/35 text-white backdrop-blur-sm transition hover:bg-brand-950/60 sm:flex"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Progress Dots */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-brand-950/35 px-3 py-1.5 backdrop-blur-sm">
          {HERO_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
              aria-current={idx === activeIndex}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
