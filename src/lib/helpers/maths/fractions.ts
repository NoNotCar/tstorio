import type { ISimpleObject, SimpleObject } from "../objects/copying";

import { gcd, lcm } from "./factors";

export class Fraction implements ISimpleObject {
  public readonly numerator: number;
  public readonly denominator: number;
  static ONE = new Fraction(1, 1);

  constructor(n: number, d: number) {
    if (d === 0) {
      throw new Error("Cannot divide by zero");
    }
    if (!Number.isInteger(n) || !Number.isInteger(d)) {
      throw new Error("Numerator and denominator must be integers");
    }
    if (n === 0) {
      this.numerator = 0;
      this.denominator = 1;
      return;
    }
    if (d < 0) {
      n = -n;
      d = -d;
    }
    const g = gcd(Math.abs(n), d);
    this.numerator = n / g;
    this.denominator = d / g;
  }

  deepEquals(other: SimpleObject): boolean {
    return (
      other instanceof Fraction &&
      this.numerator === other.numerator &&
      this.denominator === other.denominator
    );
  }

  deepCopy(): ISimpleObject {
    // Fractions are immutable so return self
    return this;
  }

  create(n: number, d: number): this {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call
    return new (this.constructor as any)(n, d);
  }

  add(other: Fraction | number): this {
    if (typeof other === "number") {
      return this.create(
        this.numerator + other * this.denominator,
        this.denominator,
      );
    }
    const commonDenominator = lcm(this.denominator, other.denominator);
    const newNumerator =
      (commonDenominator * this.numerator) / this.denominator +
      (commonDenominator * other.numerator) / other.denominator;
    return this.create(newNumerator, commonDenominator);
  }

  mul(other: Fraction | number): this {
    const n =
      (typeof other === "number" ? other : other.numerator) * this.numerator;
    const d =
      (typeof other === "number" ? 1 : other.denominator) * this.denominator;
    return this.create(n, d);
  }

  reciprocal(): this {
    return this.create(this.denominator, this.numerator);
  }

  whole(): number | undefined {
    if (this.denominator === 1) {
      return this.numerator;
    }
    return undefined;
  }

  get value() {
    return this.numerator / this.denominator;
  }
}
