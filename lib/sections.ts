/** Height of the fixed nav; scroll targets land just below it. */
export const NAV_OFFSET = -90;

/**
 * Where each section's link scrolls to: the section's first content, not the
 * section box itself, so its top padding doesn't end up under the nav.
 * (Lenis reads a string starting with "#" as a bare element id, not a selector.)
 */
export const SECTION_TARGETS: Record<string, string> = {
  work: "#work-list",
  shop: "#shop-title",
  about: "#about-title",
};
