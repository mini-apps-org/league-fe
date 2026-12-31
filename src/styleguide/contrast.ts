// WCAG 2.2 contrast ratio between two `#rrggbb` colours
// (https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html#dfn-contrast-ratio).

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const toLinear = (channel: number): number => {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const getLuminance = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    return toLinear(parseInt(hex.slice(start, start + 2), 16));
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** The ratio, or undefined when either value isn't a plain hex (e.g. an rgb() scrim). */
export const getContrastRatio = (foreground: string, background: string): number | undefined => {
  if (!HEX_COLOR.test(foreground) || !HEX_COLOR.test(background)) {
    return undefined;
  }

  const [lighter, darker] = [getLuminance(foreground), getLuminance(background)].sort(
    (a, b) => b - a,
  );

  return ((lighter ?? 0) + 0.05) / ((darker ?? 0) + 0.05);
};
