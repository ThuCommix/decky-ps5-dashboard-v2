/**
 * Scroll offset that brings the home info-card row above Steam's button-hint footer. The footer is
 * ~8% of the screen plus 8 local px of breathing room; `screenHeight` is the root's height (the
 * scroller starts below the tabs, so its height is not the screen's). Pure so the layout math can be
 * tested at the 100% and 125% viewport sizes without a browser.
 */
export function cardScrollTop(
  sectionTop: number,
  sectionHeight: number,
  scrollerHeight: number,
  screenHeight: number,
): number {
  const footer = screenHeight * 0.08 + 8;
  return Math.max(0, sectionTop + sectionHeight - scrollerHeight + footer);
}
