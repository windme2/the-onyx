/**
 * The Onyx mark: two nested hexagons with softened (rounded) corners, plus the spokes joining them.
 * Drawn on a 28×28 grid. Shared by the header logo, the Apple touch icon and the Open Graph image
 * (src/app/icon.svg repeats these paths, because a static SVG can't import them).
 */
export const markPaths = {
  outer:
    "M15.89 3.38 L22.11 7.12 Q24 8.25 24 10.45 L24 17.55 Q24 19.75 22.11 20.88 L15.89 24.62 Q14 25.75 12.11 24.62 L5.89 20.88 Q4 19.75 4 17.55 L4 10.45 Q4 8.25 5.89 7.12 L12.11 3.38 Q14 2.25 15.89 3.38Z",
  inner:
    "M15.19 7.23 L18.81 9.47 Q20 10.2 20 11.6 L20 16.4 Q20 17.8 18.81 18.53 L15.19 20.77 Q14 21.5 12.81 20.77 L9.19 18.53 Q8 17.8 8 16.4 L8 11.6 Q8 10.2 9.19 9.47 L12.81 7.23 Q14 6.5 15.19 7.23Z",
  spokes:
    "M14 2.82v4.05M14 21.14v4.05M4.47 8.52 8.3 10.37M23.53 8.52 19.7 10.37M4.47 19.48 8.3 17.63M23.53 19.48 19.7 17.63",
};
