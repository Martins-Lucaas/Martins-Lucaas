// node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { desenhar } from './sinal.mjs';

test('sinal: a altura segue os dados e um ano vazio não quebra o desenho', () => {
  const base = '/*QUADROS*/<!--TRACO-->';
  const cheio = desenhar(base, [...Array(300).fill(0), 1, 0, 10, 0, 0]);
  assert.ok(cheio.includes(' 58.0 ') || cheio.includes(' -58.0 '), 'o maior dia usa a altura toda');
  assert.ok(cheio.includes('opacity:1.00'), 'a mão fecha no pico');
  for (const vazio of [desenhar(base, []), desenhar(base, Array(365).fill(0))]) assert.doesNotMatch(vazio, /NaN|undefined|Infinity/);
});
