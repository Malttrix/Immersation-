import { PublicError } from './security.js';
/**
 * Sales are closed unless a product id is listed in SALES_OPEN_PRODUCTS (comma separated).
 * A missing or empty setting therefore means "nothing is on sale". Existing owners keep access.
 */
export function openProducts(env: NodeJS.ProcessEnv): Set<string> {
  return new Set((env.SALES_OPEN_PRODUCTS || '').split(',').map(id => id.trim()).filter(Boolean));
}
export function assertOnSale(env: NodeJS.ProcessEnv, ids: string[]) {
  const open = openProducts(env);
  if (ids.some(id => !open.has(id))) throw new PublicError(409, 'SALES_PAUSED', 'This book is not on sale at the moment. You have not been charged.');
}
