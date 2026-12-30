import { ROOMS } from './rooms.js';
import { load, save } from './store.js';

const USAGE = `usage:
  rooms
  day <date>
  week <room> <monday>
  free <date> <start> <end> [seats]
  book <room> <date> <start> <end> <who>`;

const file = process.env.BOOKINGS_FILE ?? 'bookings.json';

const commands = {
  rooms() {
    for (const room of ROOMS) {
      console.log(`${room.id.padEnd(8)} ${room.seats} seats${room.screen ? ', screen' : ''}`);
    }
  },

  async day([date]) {
    const found = (await load(file)).forDay(date);
    if (found.length === 0) console.log('Nothing booked.');
    for (const b of found) {
      console.log(`#${b.id}  ${b.room.padEnd(8)} ${b.start}-${b.end}  ${b.who}`);
    }
  },

  async week([room, monday]) {
    const found = (await load(file)).forWeek(room, monday);
    if (found.length === 0) console.log(`Nothing booked for ${room} that week.`);
    let day;
    for (const b of found) {
      if (b.date !== day) {
        day = b.date;
        const weekday = new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });
        console.log(`${weekday} ${day}`);
      }
      console.log(`  #${b.id}  ${b.start}-${b.end}  ${b.who}`);
    }
  },

  async free([date, start, end, seats]) {
    const rooms = (await load(file)).freeRooms(date, start, end, Number(seats ?? 1));
    console.log(rooms.length ? rooms.map((r) => r.name).join(', ') : 'No room free.');
  },

  async book([room, date, start, end, who]) {
    const bookings = await load(file);
    const booking = bookings.book({ room, date, start, end, who });
    await save(file, bookings);
    console.log(`Booked #${booking.id}`);
  },
};

const [name, ...args] = process.argv.slice(2);

if (!Object.hasOwn(commands, name)) {
  console.error(USAGE);
  process.exitCode = 2;
} else {
  try {
    await commands[name](args);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
