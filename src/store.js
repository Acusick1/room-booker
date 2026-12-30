import { readFile, writeFile } from 'node:fs/promises';
import { Bookings } from './bookings.js';

export async function load(path) {
  try {
    const data = JSON.parse(await readFile(path, 'utf8'));
    // Files saved before cancelling existed are a bare array of bookings.
    if (Array.isArray(data)) return new Bookings(data);
    return new Bookings(data.bookings, data.nextId);
  } catch (error) {
    if (error.code === 'ENOENT') return new Bookings();
    throw error;
  }
}

export async function save(path, bookings) {
  const data = { nextId: bookings.nextId, bookings: bookings.items };
  await writeFile(path, `${JSON.stringify(data, null, 2)}\n`);
}
