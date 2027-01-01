import { expect, it } from 'vitest';
import * as appIcons from '@/@core/components/icon/lucide';
import navigation from '..';

interface Item {
  title?: string;
  icon?: unknown;
  children?: Item[];
}

const flatten = (items: Item[]): Item[] => items.flatMap((item) => [item, ...flatten(item.children ?? [])]);

it('uses app icons in the menu, because raw lucide icons ignore the menu size', () => {
  const known = new Set<unknown>(Object.values(appIcons));
  const strays = flatten(navigation() as Item[]).filter(
    ({ icon }) => icon && typeof icon !== 'string' && !known.has(icon),
  );
  expect(strays.map(({ title }) => title)).toEqual([]);
});
