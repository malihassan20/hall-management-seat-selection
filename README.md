# Hall Management Seating Map

A Next.js application for viewing and selecting seats in a live venue seating chart.
Built with React, TypeScript, and a custom context reducer for managing selection state.

🎯 Features
Interactive seating map – Click on available seats to toggle selection.

Real‑time status display – Seats show as available, sold, reserved, or held with distinct styling.

Smart validation – Only available seats can be selected, maximum 8 seats per session.

Visual feedback – Hover and focus states, error messages for invalid actions.

Persistent state – Rehydration of selection from external sources (e.g., URL, storage).

Random venue generation – Script to produce a fresh venue.json with randomised seat statuses.

# Install dependencies
npm install
Development


bash
npm run dev
Open http://localhost:3000 in your browser.
The seating chart will load the venue.json file from the public folder automatically.


Styling Seats
Seat colours are typically defined in globals.css or a component CSS module. Look for classes like .seat-available, .seat-sold, etc. You can modify colours, sizes, and hover effects there.

Selection Limits
The maximum number of selected seats (currently 8) is defined in the reducer inside SeatingContext.tsx. Search for newSelected.size >= 8 to adjust.

🧪 Example Usage
Open the app at http://localhost:3000.

You’ll see the seating chart with coloured seats:

Green = available

Red = sold

Grey = reserved / held

Click any green seat to select it – it will highlight (e.g., turn blue).

A counter shows how many seats you have selected (max 8).

If you click an unavailable seat, an error message appears.

Click a selected seat again to deselect it.

📦 Deployment
Build the production version:

bash
npm run build
npm start
