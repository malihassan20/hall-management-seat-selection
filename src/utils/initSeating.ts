import { FlatSeat, Venue } from '@/types/venue';

interface InitSeatingParams {
  setFlatSeats: (seats: FlatSeat[]) => void;
  setSelectedSeatIds: (ids: Set<string>) => void;
  setIsLoading: (loading: boolean) => void;
}

export async function initSeating({
  setFlatSeats,
  setSelectedSeatIds,
  setIsLoading,
}: InitSeatingParams) {
  try {
    const res = await fetch("/venue.json");
    if (!res.ok) throw new Error("Failed to fetch seating data");
    const venueData: Venue = await res.json();

    // Flatten the seat structure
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
    setFlatSeats(seats);

    // Restore saved selection from localStorage
    const stored = localStorage.getItem("metropolitan_selected_seats");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const validIds = parsed.filter((id) => {
          const seat = seats.find((s) => s.id === id);
          return seat && seat.status === "available";
        });
        setSelectedSeatIds(new Set(validIds));
      }
    }
  } catch (err) {
    console.error("Failed to load seating map:", err);
  } finally {
    setIsLoading(false);
  }
}
