import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = new URL('../src/cli.js', import.meta.url).pathname;
let file;

const run = (...args) =>
  spawnSync(process.execPath, [cli, ...args], {
    encoding: 'utf8',
    env: { ...process.env, BOOKINGS_FILE: file },
  });

describe('cli', () => {
  beforeEach(() => {
    file = join(mkdtempSync(join(tmpdir(), 'room-booker-')), 'bookings.json');
  });

  it('cancels a booking by its id', () => {
    run('book', 'fern', '2027-01-11', '10:00', '11:00', 'Sam Okafor');
    const result = run('cancel', '1');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, 'Cancelled #1\n');
    assert.equal(run('day', '2027-01-11').stdout, 'Nothing booked.\n');
  });

  it('says when there is no booking with that id', () => {
    run('book', 'fern', '2027-01-11', '10:00', '11:00', 'Sam Okafor');
    const result = run('cancel', '7');
    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'No booking #7\n');
    assert.match(run('day', '2027-01-11').stdout, /Sam Okafor/);
  });

  it('rejects an id that is not a number', () => {
    const result = run('cancel', 'fern');
    assert.equal(result.status, 1);
    assert.equal(result.stderr, 'Bad booking id: fern\n');
  });

  it('never reuses the id of a cancelled booking', () => {
    run('book', 'fern', '2027-01-11', '10:00', '11:00', 'Sam Okafor');
    run('book', 'juniper', '2027-01-11', '10:00', '11:00', 'Ana Silva');
    run('cancel', '2');
    assert.equal(run('book', 'rowan', '2027-01-12', '09:00', '10:00', 'Lee Chen').stdout, 'Booked #3\n');
    assert.equal(run('cancel', '2').stderr, 'No booking #2\n');
  });

  it('reads a bookings file saved before cancelling existed', () => {
    const old = { id: 4, room: 'fern', date: '2027-01-11', start: '10:00', end: '11:00', who: 'Sam Okafor' };
    writeFileSync(file, JSON.stringify([old]));
    assert.match(run('day', '2027-01-11').stdout, /#4 .*Sam Okafor/);
    assert.equal(run('book', 'fern', '2027-01-11', '11:00', '12:00', 'Ana Silva').stdout, 'Booked #5\n');
  });
});
