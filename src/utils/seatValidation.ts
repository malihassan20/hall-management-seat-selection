import { SeatStatus } from "@/types/enums"

export function validateSelection(
  selectedSeatIds: Set<string>,
  seatId: string,
  seatStatus: SeatStatus
): { success: boolean; error: string | null; nextSelection: Set<string> } {
  if (seatStatus !== 'available') {
    return { success: false, error: 'Seat is occupied.', nextSelection: selectedSeatIds };
  }

  const nextSelection = new Set(selectedSeatIds);
  if (nextSelection.has(seatId)) {
    nextSelection.delete(seatId);
    return { success: true, error: null, nextSelection };
  } else {
    if (nextSelection.size >= 8) {
      return { success: false, error: 'You can only select up to 8 seats at a time.', nextSelection };
    }
    nextSelection.add(seatId);
    return { success: true, error: null, nextSelection };
  }
}
