/** Touch-first device (phones, tablets): smaller GPU/CPU budget, no hover. */
export const isCoarsePointer = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** Phone-width viewport, matching Tailwind's `sm` breakpoint. */
export const isCompactViewport = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches

/** Pixel-density ceiling for canvases on touch devices (their DPR is often 3). */
export const TOUCH_MAX_DPR = 1.5
