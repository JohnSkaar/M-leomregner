/// <reference types="node" />
// Kjør med: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, applyKey, convert, formatInput, formatNumber } from './units.ts';

const close = (a: number, b: number, rel = 1e-9) =>
  assert.ok(Math.abs(a - b) <= Math.abs(b) * rel + 1e-12, `${a} ≠ ${b}`);

test('lengde mot kjente fasitverdier', () => {
  close(convert('len', 25, 'm', 'ft'), 82.02099737532808);
  close(convert('len', 25, 'ft', 'm'), 7.62);
  close(convert('len', 1, 'nmi', 'm'), 1852);
  close(convert('len', 1, 'mil', 'km'), 10);
  close(convert('len', 1, 'mi', 'km'), 1.609344);
  close(convert('len', 12, 'in', 'ft'), 1);
});

test('volum, vekt, areal og fart', () => {
  close(convert('vol', 1, 'galus', 'l'), 3.785411784);
  close(convert('vol', 1, 'l', 'dl'), 10);
  close(convert('vol', 8, 'floz', 'cup'), 1);
  close(convert('wt', 1, 'lb', 'kg'), 0.45359237);
  close(convert('wt', 16, 'oz', 'lb'), 1);
  close(convert('wt', 1, 'st', 'lb'), 14);
  close(convert('area', 1, 'ha', 'daa'), 10);
  close(convert('area', 1, 'ac', 'ft2'), 43560);
  close(convert('spd', 100, 'kmh', 'ms'), 27.77777777777778);
  close(convert('spd', 1, 'kn', 'kmh'), 1.852);
});

test('temperatur', () => {
  close(convert('tmp', 100, 'c', 'f'), 212);
  close(convert('tmp', 32, 'f', 'c'), 0);
  close(convert('tmp', 0, 'c', 'k'), 273.15);
  close(convert('tmp', -40, 'c', 'f'), -40);
});

test('hver enhet går fram og tilbake uten tap', () => {
  for (const cat of CATEGORIES) {
    for (const a of cat.units) {
      for (const b of cat.units) {
        close(convert(cat.id, convert(cat.id, 25, a.id, b.id), b.id, a.id), 25, 1e-9);
      }
    }
  }
});

test('enhets-id er unike i hver kategori, og standardenheten finnes', () => {
  for (const cat of CATEGORIES) {
    const ids = cat.units.map((u) => u.id);
    assert.equal(new Set(ids).size, ids.length, cat.id);
    assert.ok(ids.includes(cat.defaultUnit), cat.id);
  }
});

test('norsk tallformat', () => {
  assert.equal(formatNumber(82.02099737532808), '82,020997');
  assert.equal(formatNumber(25000000), '25 000 000');
  assert.equal(formatNumber(0.1 + 0.2), '0,3');
  assert.equal(formatNumber(-40), '−40');
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(2.5e-9), '2,5×10^-9');
  assert.equal(formatInput('-1234.5'), '−1 234,5');
  assert.equal(formatInput('12.'), '12,');
});

test('tastatur', () => {
  assert.equal(applyKey('0', '7'), '7');
  assert.equal(applyKey('25', '.'), '25.');
  assert.equal(applyKey('25.', '.'), '25.');
  assert.equal(applyKey('25', 'neg'), '-25');
  assert.equal(applyKey('-25', 'neg'), '25');
  assert.equal(applyKey('0', 'neg'), '0');
  assert.equal(applyKey('-5', 'back'), '0');
  assert.equal(applyKey('25', 'back'), '2');
  assert.equal(applyKey('25', 'C'), '0');
  assert.equal(applyKey('123456789012', '3'), '123456789012');
});
