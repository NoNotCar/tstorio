import { countBy } from '../iterators';
import { vector } from '../vectors';

import { IntegerRect } from './rect';

describe('IntegerRect', () => {
	describe('diff', () => {
		it('finds intersection info for two overlapping rects', () => {
			const oldRect = new IntegerRect(vector(-1, -2), vector(3, 4));
			const newRect = new IntegerRect(vector(0, -1), vector(2, 5));
			const { added, removed, common } = newRect.diff(oldRect);
			expect(common).toEqual(new IntegerRect(vector(0, -1), vector(2, 3)));
			const uRect = oldRect.union(newRect);
			for (const upos of uRect.iterspace()) {
				expect(added.has(upos)).toBe(!oldRect.isPointInside(upos) && newRect.isPointInside(upos));
				expect(removed.has(upos)).toBe(oldRect.isPointInside(upos) && !newRect.isPointInside(upos));
			}
		});

		it('handles disjoint rectangles', () => {
			const oldRect = new IntegerRect(vector(4, 6), vector(3, 4));
			const newRect = new IntegerRect(vector(-10, 12), vector(2, 5));
			const { added, removed, common } = newRect.diff(oldRect);
			expect(common).toBeUndefined();
			expect(added.size).toBe(countBy(newRect.iterspace(), () => true));
			expect(removed.size).toBe(countBy(oldRect.iterspace(), () => true));
		});

		it('handles shrunk rectangle', () => {
			const oldRect = new IntegerRect(vector(-1, -2), vector(3, 4));
			const newRect = new IntegerRect(vector(0, -1), vector(2, 2));
			const { added, removed, common } = newRect.diff(oldRect);
			expect(added.size).toBe(0);
			expect(removed.size).toBe(11);
			expect(common?.topLeft).toEqual(newRect.topLeft);
			expect(common?.size).toEqual(newRect.size);
		});
	});
});
