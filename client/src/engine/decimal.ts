import Decimal from 'break_infinity.js';

export { Decimal };
export type DecimalSource = Decimal | number | string;

export const D = (x: DecimalSource): Decimal => new Decimal(x);
