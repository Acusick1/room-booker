import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cli = new URL('../src/cli.js', import.meta.url).pathname;
let env;

const run = (...args) => spawnSync(process.execPath, [cli, ...args], { env, encoding: 'utf8' });
const book = (...args) => execFileSync(process.execPath, [cli, 'book', ...args], { env });

beforeEach(() => {
  env = { ...process.env, BOOKINGS_FILE: join(mkdtempSync(join(tmpdir(), 'room-booker-')), 'bookings.json') };
});

describe('week', () => {
  it("prints a room's week grouped by day, in time order", () => {
    book('fern', '2027-01-13', '14:00', '15:00', 'Lee Park');
    book('fern', '2027-01-11', '16:00', '17:00', 'Sam Okafor');
    book('fern', '2027-01-11', '09:00', '10:00', 'Ana Silva');
    book('rowan', '2027-01-11', '09:00', '10:00', 'Kim Wu');

    const result = run('week', 'fern', '2027-01-11');

    assert.equal(result.status, 0);
    assert.equal(
      result.stdout,
      [
        'Mon 2027-01-11',
        '  #3  09:00-10:00  Ana Silva',
        '  #2  16:00-17:00  Sam Okafor',
        'Wed 2027-01-13',
        '  #1  14:00-15:00  Lee Park',
        '',
      ].join('\n'),
    );
  });

  it('says so when the room has nothing booked that week', () => {
    book('fern', '2027-01-18', '09:00', '10:00', 'Ana Silva');
    book('rowan', '2027-01-12', '09:00', '10:00', 'Kim Wu');

    const result = run('week', 'fern', '2027-01-11');

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Nothing booked for fern that week.\n');
  });
});
