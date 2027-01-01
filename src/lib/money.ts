import { APP } from '../config/app'

export const peso = (n: number) => new Intl.NumberFormat(APP.locale, { style: 'currency', currency: APP.currency }).format(n || 0)
/** Adds money in whole centavos so 0.1 + 0.2 stays 0.3 */
export const sum = <T,>(rows: T[], get: (r: T) => unknown) => rows.reduce((t, r) => t + Math.round(Number(get(r) || 0) * 100), 0) / 100
