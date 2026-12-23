import type { ChoiceOption } from '@lucasfeitosatech/design-core';
import { describe, expect, it } from 'vitest';
import { SEGMENTED_MAX_CHARS, gridRows, resolveSelectPresentation } from './selectPresentation';

const opts = (...labels: string[]): ChoiceOption[] => labels.map((label, i) => ({ value: `v${i}`, label }));

describe('resolveSelectPresentation', () => {
  it('respects explicit presentation overrides', () => {
    const many = opts('A', 'B', 'C', 'D', 'E', 'F');
    const shortTwo = opts('Fixo', 'Variável');
    expect(resolveSelectPresentation(many, 'segmented')).toBe('segmented');
    expect(resolveSelectPresentation(shortTwo, 'list')).toBe('list');
    expect(resolveSelectPresentation(shortTwo, 'segmented', 2)).toBe('segmented');
  });

  it('picks segmented in auto mode for 2 to 4 short options without descriptions or columns', () => {
    expect(resolveSelectPresentation(opts('Fixo', 'Variável'))).toBe('segmented');
    expect(resolveSelectPresentation(opts('Dia', 'Mês', 'Ano'))).toBe('segmented');
    expect(resolveSelectPresentation(opts('Pix', 'Débito', 'Crédito', 'Boleto'))).toBe('segmented');
  });

  it('falls back to list outside 2 to 4 options', () => {
    expect(resolveSelectPresentation([])).toBe('list');
    expect(resolveSelectPresentation(opts('Único'))).toBe('list');
    expect(resolveSelectPresentation(opts('A', 'B', 'C', 'D', 'E'))).toBe('list');
  });

  it('enforces exact 360 pt character caps per option count', () => {
    expect(SEGMENTED_MAX_CHARS).toEqual({ 2: 18, 3: 11, 4: 8 });

    expect(resolveSelectPresentation(opts('a'.repeat(18), 'b'))).toBe('segmented');
    expect(resolveSelectPresentation(opts('a'.repeat(19), 'b'))).toBe('list');

    expect(resolveSelectPresentation(opts('a'.repeat(11), 'b', 'c'))).toBe('segmented');
    expect(resolveSelectPresentation(opts('a'.repeat(12), 'b', 'c'))).toBe('list');

    expect(resolveSelectPresentation(opts('a'.repeat(8), 'b', 'c', 'd'))).toBe('segmented');
    expect(resolveSelectPresentation(opts('a'.repeat(9), 'b', 'c', 'd'))).toBe('list');
  });

  it('falls back to list when any option carries a description', () => {
    const withDesc: ChoiceOption[] = [
      { value: 'a', label: 'Fixo' },
      { value: 'b', label: 'Variável', description: 'Muda todo mês' },
    ];
    expect(resolveSelectPresentation(withDesc)).toBe('list');

    const withEmptyDesc: ChoiceOption[] = [
      { value: 'a', label: 'Fixo', description: '' },
      { value: 'b', label: 'Variável', description: undefined },
    ];
    expect(resolveSelectPresentation(withEmptyDesc)).toBe('segmented');
  });

  it('falls back to list whenever columns is provided', () => {
    expect(resolveSelectPresentation(opts('Jan', 'Fev', 'Mar'), 'auto', 3)).toBe('list');
    expect(resolveSelectPresentation(opts('A', 'B'), 'auto', 2)).toBe('list');
  });
});

describe('gridRows', () => {
  it('splits items into equal rows and pads a partial trailing row with null', () => {
    expect(gridRows(['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'], 3)).toEqual([
      ['Jan', 'Fev', 'Mar'],
      ['Abr', 'Mai', 'Jun'],
    ]);
    expect(gridRows(['Jan', 'Fev', 'Mar', 'Abr', 'Mai'], 3)).toEqual([
      ['Jan', 'Fev', 'Mar'],
      ['Abr', 'Mai', null],
    ]);
  });

  it('handles empty lists and clamps non-positive column counts to 1', () => {
    expect(gridRows([], 3)).toEqual([]);
    expect(gridRows(['A', 'B'], 0)).toEqual([['A'], ['B']]);
  });
});
