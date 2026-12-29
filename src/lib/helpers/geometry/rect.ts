import type { Vector } from '../vectors';

import { VectorSet } from '../grid';
import { chain, range } from '../iterators';
import { vector } from '../vectors';

export interface IAxisRect {
	readonly topLeft: Vector;
	readonly size: Vector;
}

export class AxisRect {
	private _br?: Vector;

	constructor(
		public readonly topLeft: Vector,
		public readonly size: Vector
	) {}

	get bottomRight() {
		this._br ??= this.topLeft.add(this.size);
		return this._br;
	}

	get bottomLeft() {
		return vector(this.topLeft.x, this.bottomRight.y);
	}

	get topRight() {
		return vector(this.bottomRight.x, this.topLeft.y);
	}

	isPointInside(point: Vector): boolean {
		return (
			point.x > this.topLeft.x &&
			point.y > this.topLeft.y &&
			point.x < this.bottomRight.x &&
			point.y < this.bottomRight.y
		);
	}
}

export class IntegerRect extends AxisRect {
	*iterspace() {
		for (let x = this.topLeft.x; x <= this.bottomRight.x; x++) {
			for (let y = this.topLeft.y; y <= this.bottomRight.y; y++) {
				yield vector(x, y);
			}
		}
	}

	private *added(old: IntegerRect): Iterable<Vector> {
		for (const x of chain(
			range(this.topLeft.x, Math.min(this.bottomRight.x, old.topLeft.x - 1)),
			range(Math.max(this.topLeft.x, old.bottomRight.x + 1), this.bottomRight.x)
		)) {
			for (let y = this.topLeft.y; y <= this.bottomRight.y; y++) {
				yield vector(x, y);
			}
		}

		for (const y of chain(
			range(this.topLeft.y, Math.min(this.bottomRight.y, old.topLeft.y - 1)),
			range(Math.max(this.topLeft.y, old.bottomRight.y + 1), this.bottomRight.y)
		)) {
			for (let x = this.topLeft.x; x <= this.bottomRight.x; x++) {
				yield vector(x, y);
			}
		}
	}

	diff(old: IntegerRect): { added: VectorSet; removed: VectorSet; common?: IntegerRect } {
		let common: IntegerRect | undefined;
		const ctl = this.topLeft.max(old.topLeft);
		const cisz = ctl.sub(this.bottomRight.min(old.bottomRight));
		if (cisz.x < 0 && cisz.y < 0) {
			common = new IntegerRect(ctl, cisz.mul(-1));
		}
		return {
			added: new VectorSet(this.added(old)),
			removed: new VectorSet(old.added(this)),
			common
		};
	}

	override isPointInside(point: Vector): boolean {
		return (
			point.x >= this.topLeft.x &&
			point.y >= this.topLeft.y &&
			point.x <= this.bottomRight.x &&
			point.y <= this.bottomRight.y
		);
	}

	union(r: AxisRect): IntegerRect {
		const tl = this.topLeft.min(r.topLeft);
		const br = this.bottomRight.max(r.bottomRight);
		return new IntegerRect(tl, br.sub(tl));
	}
}
