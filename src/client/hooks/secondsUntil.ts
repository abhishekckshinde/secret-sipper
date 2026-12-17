/** Whole seconds left until a moment, never below zero. */
export const secondsUntil = (at: number) => Math.max(0, Math.ceil((at - Date.now()) / 1000));
