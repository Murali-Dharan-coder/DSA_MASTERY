// Shared utilities for all DSA visualizers

export const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });

export const randomArray = (size: number, min: number, max: number): number[] =>
  Array.from({ length: size }, () => Math.floor(Math.random() * (max - min + 1)) + min);

export const clamp = (val: number, min: number, max: number) =>
  Math.max(min, Math.min(max, val));

export const isAbortError = (e: unknown) =>
  e instanceof DOMException && e.name === "AbortError";
