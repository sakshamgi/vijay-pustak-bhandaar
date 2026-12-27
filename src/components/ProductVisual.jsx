import { STORE_CONFIG } from '../config/store';

/**
 * Renders either a high-resolution studio product photograph OR a tactile,
 * realistic cloth-bound book cover visual with spine depth and foil accents.
 */
export function ProductVisual({ product, size = 'card' }) {
  if (product.visualType === 'photo' && product.image) {
    return (
      <div className="relative h-full w-full overflow-hidden bg-surface-soft">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
            product.imageFocus || 'object-center'
          }`}
        />
      </div>
    );
  }

  const theme = product.coverTheme || {
    bg: '#1E2952',
    accent: '#FBBF24',
    spine: '#121836',
    series: product.categoryName,
    edition: 'Store Edition',
  };

  const isThumb = size === 'thumb';

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F2F4FA] via-[#EEF1F8] to-[#E5E9F4] p-3 sm:p-5">
      {/* Ground shadow beneath book */}
      <div
        className={`relative flex flex-col justify-between overflow-hidden rounded-r-[4px] rounded-l-[2px] text-white transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-1deg] ${
          isThumb
            ? 'h-full w-[76%] shadow-md'
            : 'h-[92%] w-[68%] sm:w-[66%] shadow-[6px_12px_22px_rgba(17,19,43,0.24)]'
        }`}
        style={{ backgroundColor: theme.bg }}
      >
        {/* Book spine crease & sheen */}
        <div className="book-spine-shadow pointer-events-none absolute inset-0 z-10" />
        <div className="book-cover-sheen pointer-events-none absolute inset-0 z-10" />

        {/* Subtle geometric cover frame */}
        {!isThumb && (
          <div
            className="pointer-events-none absolute inset-2.5 rounded-[2px] border opacity-25"
            style={{ borderColor: theme.accent }}
          />
        )}

        {/* Top Series Strip */}
        <div className={isThumb ? 'relative z-20 px-1.5 pt-2' : 'relative z-20 px-4 pt-4'}>
          <div
            className={isThumb ? 'mb-1 h-[1.5px] w-4' : 'mb-2 h-[2px] w-8'}
            style={{ backgroundColor: theme.accent }}
          />
          {!isThumb && (
            <p
              className="truncate text-[9px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: theme.accent }}
            >
              {theme.series}
            </p>
          )}
        </div>

        {/* Center Title */}
        <div className={isThumb ? 'relative z-20 px-1.5 text-center' : 'relative z-20 px-4 my-auto'}>
          <p
            className={`font-display font-bold leading-snug text-white ${
              isThumb ? 'text-[8px] line-clamp-2' : 'text-[15px] sm:text-[16px] line-clamp-3'
            }`}
          >
            {product.shortTitle || product.title}
          </p>
          {!isThumb && (
            <p className="mt-1.5 truncate text-[10px] font-medium text-white/75">
              {product.authorOrBrand}
            </p>
          )}
        </div>

        {/* Bottom Edition Footer */}
        <div
          className={`relative z-20 flex items-center justify-between border-t border-white/15 ${
            isThumb ? 'px-1.5 py-1' : 'px-4 py-2.5'
          }`}
          style={{ backgroundColor: theme.spine }}
        >
          {isThumb ? (
            <span className="mx-auto block h-1 w-5 rounded-full bg-white/30" />
          ) : (
            <>
              <span className="truncate text-[9px] font-medium text-white/80">
                {theme.edition}
              </span>
              <span
                className="ml-2 shrink-0 text-[8px] font-bold uppercase tracking-wider"
                style={{ color: theme.accent }}
              >
                {STORE_CONFIG.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Subtle page edge thickness on right side */}
      {!isThumb && (
        <div
          aria-hidden="true"
          className="h-[88%] w-[5px] rounded-r-[2px] border-y border-r border-slate-300 bg-gradient-to-r from-amber-50 via-white to-slate-200 shadow-sm transition-transform duration-500 group-hover:-translate-y-1"
        />
      )}
    </div>
  );
}
