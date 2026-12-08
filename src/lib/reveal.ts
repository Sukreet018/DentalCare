// Scroll-reveal presets built only from Tailwind utilities.
// Plain transitions (no keyframes) avoid the flash-then-replay that
// `intersect:motion-*` causes, and `intersect-once` plays each reveal one time.
const base =
  "transition duration-700 ease-out will-change-transform intersect-once motion-reduce:transition-none motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:opacity-100";

export const revealUp = `${base} opacity-0 translate-y-8 intersect:translate-y-0 intersect:opacity-100`;
export const revealLeft = `${base} opacity-0 translate-x-10 intersect:translate-x-0 intersect:opacity-100`;
export const revealRight = `${base} opacity-0 -translate-x-10 intersect:translate-x-0 intersect:opacity-100`;
