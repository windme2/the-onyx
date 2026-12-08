import { createHash, randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { bookingChangeHours, bookingPrice, experiences, runsOn, zones, type Experience, type ExperienceId, type Zone, type ZoneId } from "./data";
import { bangkokToday, BOOKING_DAYS, datesFrom, isDateInBookingWindow } from "./dates";

export type Slot = {
  time: string;
  tablesLeft: number;
  status: "open" | "few" | "full" | "past";
};

export type DayStatus = "open" | "few" | "full" | "closed";

type Schedule = { date: string; time: string };
type Guests = { adults: number; children: number };
export type BookingInput = Schedule & Guests & {
  experience: ExperienceId;
  zone: ZoneId;
  name: string;
  phone: string;
  email: string;
  allergies: string[];
  allergyNote: string;
  occasion: string | null;
  note: string;
};

type BookingRow = Schedule & Guests & {
  code: string;
  zone: ZoneId;
  experience: ExperienceId;
  cancelled: number;
};
type Occupied = { time: string; duration: number };
type OccupiedBooking = Occupied & { zone: ZoneId };
type Occupancy = Map<ZoneId, Occupied[]>;

const indoorDiningRoom = zones.find(({ id }) => id === "indoor")!;

let database: DatabaseSync | undefined;

function db() {
  if (database) return database;
  // Vercel functions can only write to /tmp, which is per instance and cleared when it shuts down.
  const fallback = process.env.VERCEL ? "/tmp/the-onyx/reservations.sqlite" : ".the-onyx/reservations.sqlite";
  const filename = resolve(/* turbopackIgnore: true */ process.env.ONYX_DB_PATH || fallback);
  mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(filename);
  connection.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS reservations (
      code TEXT PRIMARY KEY,
      token_hash TEXT NOT NULL UNIQUE,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      zone TEXT NOT NULL,
      experience TEXT NOT NULL,
      adults INTEGER NOT NULL,
      children INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      details TEXT NOT NULL,
      cancelled INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS reservations_schedule ON reservations (date, zone) WHERE cancelled = 0;
    CREATE INDEX IF NOT EXISTS reservations_email ON reservations (lower(trim(json_extract(details, '$.email'))), date)
      WHERE cancelled = 0;
    CREATE TABLE IF NOT EXISTS booking_recovery_links (
      token_hash TEXT PRIMARY KEY,
      booking_code TEXT NOT NULL REFERENCES reservations(code),
      email_hash TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS booking_recovery_mailbox ON booking_recovery_links (email_hash, expires_at);
  `);
  database = connection;
  return connection;
}

function transaction<T>(operation: () => T): T {
  const connection = db();
  connection.exec("BEGIN IMMEDIATE");
  try {
    const result = operation();
    connection.exec("COMMIT");
    return result;
  } catch (error) {
    connection.exec("ROLLBACK");
    throw error;
  }
}

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

function isPast(date: string, time: string) {
  const bangkok = new Date(Date.now() + 7 * 3600_000);
  const today = bangkok.toISOString().slice(0, 10);
  return date < today || (date === today && minutes(time) - 30 <= bangkok.getUTCHours() * 60 + bangkok.getUTCMinutes());
}

export function isClosed(date: string, experienceId: ExperienceId) {
  const experience = experiences.find((e) => e.id === experienceId);
  return !experience || !runsOn(experience, date);
}

function occupiedTables(bookings: Occupied[], start: number, end: number) {
  const changes = new Map<number, number>();
  for (const booking of bookings) {
    const from = Math.max(start, minutes(booking.time));
    const to = Math.min(end, minutes(booking.time) + booking.duration);
    if (from >= to) continue;
    changes.set(from, (changes.get(from) ?? 0) + 1);
    changes.set(to, (changes.get(to) ?? 0) - 1);
  }
  let occupied = 0;
  let peak = 0;
  for (const point of [...changes.keys()].sort((a, b) => a - b)) {
    occupied += changes.get(point)!;
    peak = Math.max(peak, occupied);
  }
  return peak;
}

function addOccupancy(occupancy: Occupancy, booking: OccupiedBooking) {
  // A Riverside Terrace booking holds a table in both rooms for the same interval.
  const heldZones: ZoneId[] = booking.zone === "outdoor" ? ["outdoor", "indoor"] : [booking.zone];
  for (const zone of heldZones) {
    const bookings = occupancy.get(zone) ?? [];
    bookings.push(booking);
    occupancy.set(zone, bookings);
  }
}

function tablesAt(zone: Zone, experience: Experience, occupancy: Occupancy, time: string) {
  const start = minutes(time);
  const end = start + experience.durationMinutes;
  const remaining = (room: Zone) => Math.max(0, room.tables - occupiedTables(occupancy.get(room.id) ?? [], start, end));
  const tables = remaining(zone);
  return zone.id === "outdoor" ? Math.min(tables, remaining(indoorDiningRoom)) : tables;
}

export function getCalendar(experience: Experience, party: number, zoneId?: ZoneId) {
  const dates = datesFrom(bangkokToday(Date.now()), BOOKING_DAYS);
  const compatible = zones.filter((zone) =>
    (!zoneId || zone.id === zoneId) && zone.serves.includes(experience.id) && party >= zone.party[0] && party <= zone.party[1],
  );
  // With both rooms selected, each terrace booking uses the same pool of indoor tables.
  const includesIndoor = compatible.some(({ id }) => id === "indoor");
  const countedZones = compatible.filter(({ id }) => id !== "outdoor" || !includesIndoor);
  const occupied = compatible.length ? db().prepare(`
    SELECT date, zone, time, duration FROM reservations
    WHERE date BETWEEN ? AND ? AND cancelled = 0
  `).all(dates[0], dates[dates.length - 1]) as (OccupiedBooking & { date: string })[] : [];
  const byDay = new Map<string, Occupancy>();
  for (const booking of occupied) {
    const occupancy = byDay.get(booking.date) ?? new Map();
    addOccupancy(occupancy, booking);
    byDay.set(booking.date, occupancy);
  }

  return Object.fromEntries(dates.map((date): [string, DayStatus] => {
    const times = experience.times.filter((time) => !isPast(date, time));
    if (!runsOn(experience, date) || times.length === 0) return [date, "closed"];
    const occupancy = byDay.get(date) ?? new Map();
    const mostTables = Math.max(...times.map((time) =>
      countedZones.reduce((total, zone) => total + tablesAt(zone, experience, occupancy, time), 0),
    ));
    return [date, mostTables > 2 ? "open" : mostTables > 0 ? "few" : "full"];
  }));
}

export function getSlots(date: string, zoneId: ZoneId, experienceId: ExperienceId, party: number, exceptCode = ""): Slot[] {
  if (!isDateInBookingWindow(date, bangkokToday(Date.now()))) return [];
  const zone = zones.find((z) => z.id === zoneId);
  const exp = experiences.find((e) => e.id === experienceId);
  if (!zone || !exp || !zone.serves.includes(exp.id) || !runsOn(exp, date)) return [];

  const fits = party >= zone.party[0] && party <= zone.party[1];
  const occupancy: Occupancy = new Map();
  if (fits) {
    const relatedZone = zoneId === "outdoor" ? "indoor" : zoneId === "indoor" ? "outdoor" : zoneId;
    const bookings = db().prepare(`
      SELECT zone, time, duration FROM reservations
      WHERE date = ? AND zone IN (?, ?) AND cancelled = 0 AND code <> ?
    `).all(date, zoneId, relatedZone, exceptCode) as OccupiedBooking[];
    for (const booking of bookings) addOccupancy(occupancy, booking);
  }

  return exp.times.map((time) => {
    const past = isPast(date, time);
    const tablesLeft = past || !fits ? 0 : tablesAt(zone, exp, occupancy, time);
    return {
      time,
      tablesLeft,
      status: past ? "past" : tablesLeft === 0 ? "full" : tablesLeft <= 2 ? "few" : "open",
    };
  });
}

export function createBooking(input: BookingInput, requestToken: string | null) {
  const exp = experiences.find((e) => e.id === input.experience);
  if (!exp || (exp.id === "bar" && input.children > 0)) return null;
  return transaction(() => {
    const token = requestToken
      ? createHash("sha256").update(`onyx-reservation:${requestToken}`).digest("base64url")
      : randomBytes(32).toString("base64url");
    const managePath = `/reserve/manage#${token}`;
    const saved = db().prepare(`
      SELECT code, date, time, zone, experience, adults, children, details
      FROM reservations WHERE token_hash = ?
    `).get(tokenHash(token)) as (Omit<BookingRow, "cancelled"> & { details: string }) | undefined;
    if (saved) {
      const { details, ...booking } = saved;
      const { name, email } = JSON.parse(details) as Pick<BookingInput, "name" | "email">;
      return { booking: { ...booking, name, managePath }, email, replayed: true };
    }

    const slot = getSlots(input.date, input.zone, input.experience, input.adults + input.children)
      .find((option) => option.time === input.time);
    if (!slot?.tablesLeft) return null;

    const code = `TO-${randomBytes(6).toString("hex").toUpperCase()}`;
    const { date, time, zone, experience, adults, children, ...details } = input;
    db().prepare(`
      INSERT INTO reservations (code, token_hash, date, time, zone, experience, adults, children, duration, details)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(code, tokenHash(token), date, time, zone, experience, adults, children, exp.durationMinutes, JSON.stringify(details));
    return {
      booking: { code, date, time, zone, experience, adults, children, name: input.name, managePath },
      email: input.email,
      replayed: false,
    };
  });
}

const RECOVERY_LINK_MINS = 30;
const RECOVERY_LINK_MS = RECOVERY_LINK_MINS * 60_000;
const RECOVERY_COOLDOWN_MS = 3 * 60_000;

export function createRecoveryLinks(email: string) {
  const now = Date.now();
  const emailKey = tokenHash(email.replace(/[A-Z]/g, (letter) => letter.toLowerCase()));
  return transaction(() => {
    const connection = db();
    const recent = connection.prepare(
      "SELECT 1 FROM booking_recovery_links WHERE email_hash = ? AND expires_at > ? LIMIT 1",
    ).get(emailKey, now + RECOVERY_LINK_MS - RECOVERY_COOLDOWN_MS);
    if (recent) return null;
    const bookings = connection.prepare(`
      SELECT code, date, time, json_extract(details, '$.email') AS email
      FROM reservations
      WHERE cancelled = 0 AND date >= ? AND lower(trim(json_extract(details, '$.email'))) = lower(?)
      ORDER BY date, time LIMIT 20
    `).all(bangkokToday(now), email) as (Schedule & { code: string; email: string })[];
    if (!bookings.length) return null;

    connection.prepare("DELETE FROM booking_recovery_links WHERE expires_at <= ?").run(now);
    const insert = connection.prepare(`
      INSERT INTO booking_recovery_links (token_hash, booking_code, email_hash, expires_at) VALUES (?, ?, ?, ?)
    `);
    const links = bookings.map(({ code, date, time }) => {
      const token = randomBytes(32).toString("base64url");
      insert.run(tokenHash(token), code, emailKey, now + RECOVERY_LINK_MS);
      return { code, date, time, managePath: `/reserve/manage#${token}` };
    });
    return { email: bookings[0].email, expiresInMinutes: RECOVERY_LINK_MINS, links };
  });
}

function findBooking(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const hash = tokenHash(token);
  return (db().prepare(`
    SELECT code, date, time, zone, experience, adults, children, cancelled
    FROM reservations
    WHERE token_hash = ? OR code = (
      SELECT booking_code FROM booking_recovery_links WHERE token_hash = ? AND expires_at > ?
    )
  `).get(hash, hash, Date.now()) as BookingRow | undefined) ?? null;
}

function canManage(booking: BookingRow) {
  const start = Date.parse(`${booking.date}T${booking.time}:00+07:00`);
  return !booking.cancelled && start - Date.now() >= bookingChangeHours(booking.zone) * 3600_000;
}

function bookingDetails(booking: BookingRow) {
  const exp = experiences.find((e) => e.id === booking.experience)!;
  const zone = zones.find((z) => z.id === booking.zone)!;
  return {
    ...booking,
    cancelled: Boolean(booking.cancelled),
    canManage: canManage(booking),
    total: bookingPrice(exp, zone, booking.date, booking.adults, booking.children),
    minimumSpend: zone.minimumSpend ?? null,
  };
}

export function getBooking(token: string) {
  const booking = findBooking(token);
  return booking ? bookingDetails(booking) : null;
}

export function changeBooking(token: string, next: Schedule | null) {
  return transaction(() => {
    const booking = findBooking(token);
    if (!booking) return { status: "missing" } as const;
    if (booking.cancelled && !next) return { status: "ok", booking: bookingDetails(booking) } as const;
    if (!canManage(booking)) return { status: "closed" } as const;
    if (!next) {
      db().prepare("UPDATE reservations SET cancelled = 1 WHERE code = ?").run(booking.code);
      return { status: "ok", booking: bookingDetails({ ...booking, cancelled: 1 }) } as const;
    }
    if (next.date === booking.date && next.time === booking.time) {
      return { status: "ok", booking: bookingDetails(booking) } as const;
    }
    const slot = getSlots(next.date, booking.zone, booking.experience, booking.adults + booking.children, booking.code)
      .find((option) => option.time === next.time);
    if (!slot?.tablesLeft) return { status: "unavailable" } as const;
    db().prepare("UPDATE reservations SET date = ?, time = ? WHERE code = ?").run(next.date, next.time, booking.code);
    return { status: "ok", booking: bookingDetails({ ...booking, ...next }) } as const;
  });
}
