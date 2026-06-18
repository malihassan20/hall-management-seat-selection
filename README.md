# Hall Management Seating Map

A Next.js application for viewing and selecting seats in a live venue seating chart.
Built with React, TypeScript, and Tailwind CSS, with a custom context reducer for
managing selection state.

## 🎯 Features

- **Interactive seating map** – Click an available seat to toggle its selection.
- **Real-time status display** – Seats render as available, sold, reserved, or held,
  each with distinct styling.
- **Smart validation** – Only available seats can be selected, up to a maximum of 8 per session.
- **Keyboard navigation** – Move between seats with the Arrow keys or Tab; the focused
  seat drives the detail panel.
- **Persistent state** – The current selection is saved to `localStorage` and restored
  automatically on reload.

## 🚀 Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

The seating chart automatically loads `venue.json` from the `public` folder.

## ⚙️ Configuration

### Styling seats

Seat appearance is defined with Tailwind utility classes inline in
[src/app/page.tsx](src/app/page.tsx). Each seat's classes are chosen from its
`status` and `priceTier`, so adjust colors, sizes, and effects there.

### Selection limit

The maximum number of selected seats (currently 8) lives in the reducer inside
[src/context/SeatingContext.tsx](src/context/SeatingContext.tsx). Search for
`newSelected.size >= 8` to change it.

## 🧪 Example Usage

1. Open the app at [http://localhost:3000](http://localhost:3000).
2. The seating chart loads with color-coded seats:
   - **Tier colors** (emerald / blue / cyan / fuchsia) = available, by price tier
   - **Grey / dimmed** = sold
   - **Amber** = reserved
   - **Purple** = held
3. Click any available seat to select it – it highlights in indigo.
4. The summary panel shows the selected seats and running subtotal (max 8).
5. Clicking an unavailable seat shows an error message.
6. Click a selected seat again to deselect it.

## 📦 Deployment

Build and run the production version:

```bash
npm run build
npm start
```
