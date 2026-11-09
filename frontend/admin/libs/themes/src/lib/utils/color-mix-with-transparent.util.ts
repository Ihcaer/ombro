/**
 * Creates a CSS `color-mix` string by combining the specified color with transparency.
 * It supports both fractional values ​​(0 – 1) and percentage values ​​(0 – 100, or strings such as "70%").
 *
 * @param color - e.g. 'var(--p-primitive-brand-500)' or '{brand.500}'
 * @param opacity - e.g. 0.7, 70, or "70%"
 * @returns A complete CSS `color-mix` expression string (e.g. 'color-mix(in oklch, {brand.500} 70%, transparent)')
 */
export const colorMixWithTransparent = (color: string, opacity: number | string): string => {
  let percentage: number;

  if (typeof opacity === 'string') {
    const cleanValue = opacity.trim().replace('%', '');
    const parsed = parseFloat(cleanValue);

    percentage = opacity.includes('%') || parsed > 1 ? parsed : parsed * 100;
  } else {
    percentage = opacity <= 1 && opacity >= 0 ? opacity * 100 : opacity;
  }

  const clampedPercentage = Math.max(0, Math.min(100, Math.round(percentage)));

  return `color-mix(in oklch, ${color} ${percentage}%, transparent)`;
};
