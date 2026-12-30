import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Bookings } from '../src/bookings.js';

const slot = (start, end, extra = {}) => ({
  room: 'fern',
  date: '2027-01-11',
  who: 'Sam Okafor',
  start,
  end,
  ...extra,
});

describe('Bookings', () => {
  it('rejects an overlapping booking', () => {
    const bookings = new Bookings();
    bookings.book(slot('10:00', '11:00'));
    assert.throws(() => bookings.book(slot('10:45', '11:30')), /is taken/);
  });

  it('allows back to back bookings', () => {
    const bookings = new Bookings();
    bookings.book(slot('10:00', '11:00'));
    assert.equal(bookings.book(slot('11:00', '12:00')).id, 2);
  });

  it('allows the same time in another room', () => {
    const bookings = new Bookings();
    bookings.book(slot('10:00', '11:00'));
    assert.ok(bookings.book(slot('10:00', '11:00', { room: 'rowan' })));
  });

  it('rejects times outside opening hours', () => {
    assert.throws(() => new Bookings().book(slot('07:00', '08:30')), /open/);
  });

  it('suggests free rooms that are big enough', () => {
    const bookings = new Bookings();
    bookings.book(slot('10:00', '11:00', { room: 'juniper' }));
    const free = bookings.freeRooms('2027-01-11', '10:30', '11:30', 6);
    assert.deepEqual(free.map((r) => r.id), ['rowan']);
  });

  it('lists a day in room then time order', () => {
    const bookings = new Bookings();
    bookings.book(slot('14:00', '15:00'));
    bookings.book(slot('09:00', '10:00'));
    assert.deepEqual(bookings.forDay('2027-01-11').map((b) => b.start), ['09:00', '14:00']);
  });

  it("lists one room's week in date then time order", () => {
    const bookings = new Bookings();
    bookings.book(slot('14:00', '15:00', { date: '2027-01-13' }));
    bookings.book(slot('09:00', '10:00', { date: '2027-01-17' }));
    bookings.book(slot('16:00', '17:00', { date: '2027-01-11' }));
    bookings.book(slot('09:00', '10:00', { date: '2027-01-11' }));
    bookings.book(slot('09:00', '10:00', { date: '2027-01-12', room: 'rowan' }));
    bookings.book(slot('09:00', '10:00', { date: '2027-01-10' }));
    bookings.book(slot('09:00', '10:00', { date: '2027-01-18' }));
    assert.deepEqual(
      bookings.forWeek('fern', '2027-01-11').map((b) => `${b.date} ${b.start}`),
      ['2027-01-11 09:00', '2027-01-11 16:00', '2027-01-13 14:00', '2027-01-17 09:00'],
    );
  });

  it('refuses a week for a room that does not exist', () => {
    assert.throws(() => new Bookings().forWeek('attic', '2027-01-11'), /No such room: attic/);
  });

  it('refuses a week that does not start on a Monday', () => {
    assert.throws(() => new Bookings().forWeek('fern', '2027-01-13'), /2027-01-13 is not a Monday/);
  });

  it('refuses a week starting on a date that is not a date', () => {
    assert.throws(() => new Bookings().forWeek('fern', 'monday'), /Bad date: monday/);
  });

  it('refuses a week starting on a day that does not exist', () => {
    // 2027-02-29 would roll over to Monday 1 March.
    assert.throws(() => new Bookings().forWeek('fern', '2027-02-29'), /Bad date: 2027-02-29/);
  });
});
