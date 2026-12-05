/**
 * The menu, as data.
 *
 * Real text in the page, never baked into an image (CLAUDE.md): a dish name a
 * crawler cannot read is a dish a guest cannot search for. Prices are plain
 * numbers in baht so they can be formatted once, consistently.
 *
 * To publish the menu, fill MENU below. The page renders whatever is here and
 * falls back to a holding message while it is empty, so a half-finished menu
 * is never shown to a guest.
 */

export interface Dish {
  name: string;
  /** One line. What it is, not how it makes you feel. */
  description?: string;
  /** Baht. Omit for market price, and say so in `note`. */
  price?: number;
  note?: string;
  /** Marks the dishes the house is known for. */
  signature?: boolean;
}

export interface MenuSection {
  title: string;
  /** Optional line under the section heading. */
  blurb?: string;
  dishes: Dish[];
}

/**
 * EMPTY UNTIL THE KITCHEN SUPPLIES IT — Morgan is sending the menu content.
 *
 * Shape, for when it arrives:
 *
 *   {
 *     title: "To Begin",
 *     blurb: "Served with the house's own herbs.",
 *     dishes: [
 *       { name: "Bánh Xèo", description: "Turmeric crêpe, prawn, bean sprout", price: 420, signature: true },
 *       { name: "Chả Giò", description: "Crab and pork spring rolls", price: 380 },
 *     ],
 *   }
 */
export const MENU: MenuSection[] = [];

/** A note under the menu — allergies, service charge, set menus. */
export const MENU_FOOTNOTE: string | null = null;

export function formatPrice(baht: number): string {
  return `${baht.toLocaleString("en-US")}`;
}

export const menuIsPublished = (): boolean =>
  MENU.some((s) => s.dishes.length > 0);
