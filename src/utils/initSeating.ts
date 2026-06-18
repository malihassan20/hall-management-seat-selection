import React from 'react';
import { FlatSeat, Venue, SeatingAction } from '@/types/venue';

export async function initSeating(dispatch: React.Dispatch<SeatingAction>) {
  try {
    const res = await fetch('/venue.json');
    if (!res.ok) throw new Error('Failed to fetch seating data');
    const venueData: Venue = await res.json();

    const seats: FlatSeat[] = [];
    for (const section of venueData.sections) {
      for (const row of section.rows) {
        for (const seat of row.seats) {
          seats.push({
            id: seat.id,
            number: seat.number,
            status: seat.status,
            priceTier: seat.priceTier,
            price: seat.price,
            sectionId: section.id,
            sectionName: section.name,
            rowId: row.id,
            rowName: row.name,
          });
        }
      }
    }
    dispatch({ type: 'SET_SEATS', payload: seats });

    // Restore saved selection from localStorage. The reducer validates the
    // ids against loaded seats and caps the selection at the max.
    const stored = localStorage.getItem('metropolitan_selected_seats');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        dispatch({ type: 'REHYDRATE_SELECTION', payload: parsed });
      }
    }
  } catch (err) {
    console.error('Failed to load seating map:', err);
    dispatch({ type: 'SET_SEATS', payload: [] });
  }
}
