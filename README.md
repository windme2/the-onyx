# The Onyx

### A rooftop restaurant booking site that takes a real reservation, from picking a table to managing it later.

The Onyx is a fictional restaurant on Level 61, above the bend of the Chao Phraya in Bangkok, with a sunset dinner buffet, a chef's tasting menu and a Sky Bar. This is a demo site built around booking it. You can choose an experience, a day, a seat and a time, confirm the table and come back later to change or cancel it. Bookings are kept in a local SQLite file, so tables really fill up as people book, and there's nothing to configure to run it.

![Hero](docs/hero.jpg)

| Find a table                                       | Booking flow                                | Confirmation                             |
| -------------------------------------------------- | ------------------------------------------- | ---------------------------------------- |
| ![Find a table on the homepage](docs/find-a-table.jpg) | ![Book a table, step one](docs/reserve.jpg) | ![Booking confirmed](docs/confirmed.jpg) |

![Menus](docs/menu.jpg)

## Features

- Find a table on the homepage: pick the experience, date, guests and seating, see that evening's times and go straight to the guest details.
- A two-step booking flow. Step one picks the evening, step two takes the name, mobile number, allergies and occasion. The summary sits in a sidebar on desktop and a bar at the bottom on phones.
- Live availability. Each time shows whether it's open, has a few tables left or is full, and sunset seatings are marked. The calendar marks each day of the 30-day window as open, few left, full or closed.
- When a time is gone, the page offers the nearest times, the same time in another seating area, or the nearest dates that still have a table.
- Four seating areas, each with its own party size: the glass dining room, the riverside terrace, the Sky Deck (18 and over) and the Orchid private room with a minimum spend and deposit.
- Prices follow the menu. The buffet costs more Friday to Sunday, children have their own price, and every total is net.
- After booking, add it to your calendar as an `.ics` file, copy the private link or save it in the browser.
- Manage booking changes the date or time, or cancels, from the private link. Lost links can be sent again to the booking's email and expire after 30 minutes.
- Try a demo booking finds an open table and fills in sample contact details, so the whole flow takes two clicks.
- Menus with a dietary filter that hides dishes containing what you avoid, plus pages for the rooms, private events (with an enquiry form) and how to get there.
- A favicon, an Apple touch icon and a share image for LINE, Facebook and X, all generated in code.

## Stack

Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript and Tailwind CSS v4. Reservations are stored with Node's built-in `node:sqlite`, so there's no database server. Confirmation emails go through the [Resend](https://resend.com) API when it's set up. Fonts are Bodoni Moda and Instrument Sans.

## Running it

Needs Node.js 22.13+ on the 22.x line, or Node.js 24+.

```bash
npm ci --legacy-peer-deps
npm run dev
```

`npm run build && npm start` for a production build, `npm run lint` to lint.

The booking system creates `.the-onyx/reservations.sqlite` in the project when it first needs the database. Git ignores the database and its SQLite companion files.

There's nothing to configure for local use. All of these are optional; put them in `.env.local` or the hosting environment:

| Variable               | What it's for                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | The public HTTPS origin used for share images. Vercel supplies the hostname automatically. Set this when deploying to another host.                               |
| `ONYX_DB_PATH`         | Where the SQLite database lives. Defaults to `.the-onyx/reservations.sqlite`, or `/tmp/the-onyx/` on Vercel.                                                   |
| `RESEND_API_KEY`       | A Resend sending key. Without it, no email is sent and the confirmation page gives the private link instead.                                                  |
| `ONYX_EMAIL_FROM`      | The sender address, on a domain verified with Resend.                                                                                                         |
| `ONYX_PUBLIC_URL`      | The public HTTPS origin used for links in the email. Turn off click tracking for booking emails so the links go straight to the site.                         |

## Notes

Availability is worked out from the bookings themselves, not from a fixed number of seats per time. Each seating area has a number of tables and each experience a length (the buffet is two and a half hours), so a 19:00 table stays taken until it's free again. A time stops being bookable 30 minutes before it starts, in Bangkok time.

Every booking is written inside a `BEGIN IMMEDIATE` transaction that checks the table is still free, so two guests can't take the last table at once. Whoever loses gets a 409, and the page takes them back to the times with the reason and the nearest alternatives. The browser sends a random request token with each booking and the private link is derived from it, so pressing Confirm twice or retrying on a bad connection returns the same booking instead of making two.

Private links are the only key to a booking. The token sits after the `#` in `/reserve/manage#…`, so it isn't sent to the server as part of the URL, and the database stores only its SHA-256 hash. Recovery links work the same way and expire after 30 minutes, and the recovery table keeps only a hash of the email they were sent to.

The database needs a persistent, writable volume, and the app should run on a single host so every process sees the same tables. Back up the file before moving the app.

On Vercel the only writable folder is `/tmp`, so the database goes there automatically. That's fine for the demo, but each instance keeps its own copy and loses it when it shuts down, so bookings there don't last. For real bookings, run it on one host with a volume, or swap the store for a hosted database.

## Where things are

- `src/app/`: the homepage, `reserve/` (the booking flow and `manage/`), `menu/`, `experiences/`, `spaces/`, `events/`, `visit/`, the layout, the branded `not-found.tsx` and `error.tsx` pages, `icon.svg`, `apple-icon.tsx` and `opengraph-image.tsx`
- `src/app/api/`: `availability/` (times, the booking calendar and the demo table), `reservations/` (create, `manage/` and `recover/`) and `enquiries/`
- `src/components/`: one file per piece, including `quick-book` (Find a table), `booking-flow`, `booking-calendar`, `manage-booking`, `menu-browser`, `event-enquiry-form`, the site header and footer, `swipe-row` (cards that swipe sideways on phones and tablets and become a grid on wider screens), `sunset-panel` (the homepage sunset timing panel), and the `reveal` and `parallax` effects
- `src/lib/data.ts`: the restaurant, experiences, prices, seating areas, menus and allergens, plus the homepage sunset slots and the Manage booking guidance
- `src/lib/brand.ts`: the logo's paths, shared by the header, the Apple touch icon and the share image. `src/app/icon.svg` is a static file with its own copy, so change both together
- `src/lib/availability.ts`: the SQLite store, table counting and booking rules
- `src/lib/dates.ts`: Bangkok dates and the 30-day booking window
- `src/lib/booking-email.ts` and `booking-calendar-file.ts`: the confirmation email and the `.ics` download
- `assets/`: the fonts and background for the share image
- `public/`: local images

Content changes don't need a component change. Prices, opening days, times, seating areas and menus all live in `src/lib/data.ts`.

## License

© 2026 The Onyx by windyoncloud. All rights reserved.
