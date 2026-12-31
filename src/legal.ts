/**
 * Facts only the owner can confirm. Leave a value null until it is true and final.
 * Sales must stay closed (SALES_OPEN_PRODUCTS empty) while sellerName or country is null.
 */
export const legal = {
  sellerName: null as string | null, // e.g. registered business name on the invoice
  country: null as string | null,    // country of registration, used for governing law
  supportEmail: "support@immersation.com",
  updated: { en: "December 31, 2026", zh: "2026年12月31日" },
};
