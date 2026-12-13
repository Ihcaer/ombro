/**
 * Converts a pixel value to rem units.
 * @param pxValue - The pixel value to convert.
 * @returns The converted value as a string with the "rem" unit attached.
 */
export const pxToRem = (pxValue: number): string => `${pxValue / 16}rem`;
