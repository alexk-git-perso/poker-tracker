import test from 'node:test';
import assert from 'node:assert/strict';
import { toHM, fromHM, fmtDur } from '../js/duree.js';

test('heures décimales → heures et minutes', () => {
  assert.deepEqual(toHM(3.73), [3, 44]);
  assert.deepEqual(toHM(3.5), [3, 30]);
  assert.deepEqual(toHM(1.999), [2, 0]);
});

test('affichage', () => {
  assert.equal(fmtDur(3.73), '3 h 44');
  assert.equal(fmtDur(3.05), '3 h 03');
  assert.equal(fmtDur(4), '4 h');
  assert.equal(fmtDur(0.75), '45 min');
  assert.equal(fmtDur(3.73, true), '3h 44m');
  assert.equal(fmtDur(0.75, true), '45m');
});

test('saisie heures + minutes', () => {
  assert.equal(fromHM('', ''), null);
  assert.equal(fromHM('3', '30'), 3.5);
  assert.equal(fromHM('', '45'), 0.75);
  assert.equal(fromHM('2', ''), 2);
});
