/**
 * Largest whole font size (px) between `min` and `max` for which `fits` is
 * true. Returns `min` when nothing fits. Assumes that if a size fits, every
 * smaller one does too.
 */
export function largestFittingSize(
  min: number,
  max: number,
  fits: (size: number) => boolean,
): number {
  let low = Math.floor(min);
  let high = Math.max(low, Math.floor(max));
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(middle)) low = middle;
    else high = middle - 1;
  }
  return low;
}
