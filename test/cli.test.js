import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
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
});
