'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { SeatingState,SeatingAction  } from '@/types/venue';

const initialState: SeatingState = {
  flatSeats: [],
  selectedSeatIds: new Set(),
  focusedSeatId: null,
  error: null,
  isLoading: true,
};

export function seatingReducer(state: SeatingState, action: SeatingAction): SeatingState {
  switch (action.type) {
    case 'SET_SEATS':
      return {
        ...state,
        flatSeats: action.payload,
        isLoading: false,
      };

    case 'TOGGLE_SEAT': {
      const seatId = action.payload;
      const seat = state.flatSeats.find((s) => s.id === seatId);
      if (!seat) return state;
      if (seat.status !== 'available') {
        return {
          ...state,
          error: `Seat ${seat.rowName}-${seat.number} is ${seat.status} and cannot be selected.`,
        };
      }

      const newSelected = new Set(state.selectedSeatIds);
      if (newSelected.has(seatId)) {
        newSelected.delete(seatId);
        return {
          ...state,
          selectedSeatIds: newSelected,
          error: null,
        };
      } else {

        if (newSelected.size >= 8) {
          return {
            ...state,
            error: 'You can only select up to 8 seats at a time.',
          };
        }
        newSelected.add(seatId);
        return {
          ...state,
          selectedSeatIds: newSelected,
          error: null,
        };
      }
    }

    case 'SET_FOCUSED':
      return {
        ...state,
        focusedSeatId: action.payload,
      };

    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'REHYDRATE_SELECTION': {
      const validIds = action.payload.filter((id) => {
        const seat = state.flatSeats.find((s) => s.id === id);
        return seat && seat.status === 'available';
      });

      return {
        ...state,
        // Cap at the same max enforced when selecting (8) so a tampered or
        // stale persisted value can't restore an over-limit selection.
        selectedSeatIds: new Set(validIds.slice(0, 8)),
      };
    }

    default:
      return state;
  }
}

interface SeatingContextType {
  state: SeatingState;
  dispatch: React.Dispatch<SeatingAction>;
}

const SeatingContext = createContext<SeatingContextType | undefined>(undefined);

export function SeatingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(seatingReducer, initialState);

  return (
    <SeatingContext.Provider value={{ state, dispatch }}>
      {children}
    </SeatingContext.Provider>
  );
}

export function useSeating() {
  const context = useContext(SeatingContext);
  if (!context) {
    throw new Error('useSeating must be used within a SeatingProvider');
  }
  return context;
}
