import { SeatStatus } from "@/types/enums"


export type SeatingAction =
  | { type: 'SET_SEATS'; payload: FlatSeat[] }
  | { type: 'TOGGLE_SEAT'; payload: string }
  | { type: 'SET_HOVERED'; payload: string | null }
  | { type: 'SET_FOCUSED'; payload: string | null }
  | { type: 'CLEAR_ERROR' }
  | { type: 'REHYDRATE_SELECTION'; payload: string[] };

export interface Venue {
  id: string;
  name: string;
  sections: {
    id: string;
    name: string;
    rows: {
      id: string;
      name: string;
      seats: Seat[];
    }[];
  }[];
}

export interface SeatingState {
  flatSeats: FlatSeat[];
  selectedSeatIds: Set<string>;
  hoveredSeatId: string | null;
  focusedSeatId: string | null;
  error: string | null;
  isLoading: boolean;
}

export interface Seat {
  id: string;
  number: number;
  x: number;
  y: number;
  status: SeatStatus;
  priceTier: string;
  price: number;
}

export interface Row {
  id: string;
  name: string;
  seats: Seat[];
}

export interface Section {
  id: string;
  name: string;
  rows: Row[];
}



export interface Venue {
  id: string;
  name: string;
  sections: Section[];
}

export interface FlatSeat {
  id: string;
  number: number;
  status: SeatStatus;
  priceTier: string;
  price: number;
  sectionId: string;
  sectionName: string;
  rowId: string;
  rowName: string;
}


