'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { validateSelection } from '@/utils/seatValidation';
import { FlatSeat } from '@/types/venue';
import Loading from '@/components/loading';
import { initSeating } from '@/utils/initSeating';

export default function Home() {
  const [flatSeats, setFlatSeats] = useState<FlatSeat[]>([]);
  const [selectedSeatIds, setSelectedSeatIds] = useState<Set<string>>(
    new Set(),
  );
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null);
  const [focusedSeatId, setFocusedSeatId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initSeating({
      setFlatSeats,
      setSelectedSeatIds,
      setIsLoading,
    });
  }, []);

  const toggleSeat = (seatId: string) => {
    const seat = flatSeats.find((s) => s.id === seatId);
    if (!seat) return;

    const result = validateSelection(selectedSeatIds, seatId, seat.status);
    if (!result.success) {
      setError(result.error);
      return;
    }

    setError(null);
    setSelectedSeatIds(result.nextSelection);
    localStorage.setItem(
      'metropolitan_selected_seats',
      JSON.stringify(Array.from(result.nextSelection)),
    );
  };

  const rowsMap = useMemo(() => {
    const map: { [key: string]: FlatSeat[] } = {};
    for (const seat of flatSeats) {
      if (!map[seat.rowName]) {
        map[seat.rowName] = [];
      }
      map[seat.rowName].push(seat);
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, seats]) => ({
        name,
        seats: seats.sort((a, b) => a.number - b.number),
      }));
  }, [flatSeats]);

  const selectedSeats = useMemo(() => {
    return Array.from(selectedSeatIds)
      .map((id) => flatSeats.find((s) => s.id === id))
      .filter((s): s is FlatSeat => !!s);
  }, [selectedSeatIds, flatSeats]);

  const subtotal = useMemo(() => {
    return selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  }, [selectedSeats]);

  const activeSeat = useMemo(() => {
    const activeId = hoveredSeatId || focusedSeatId;
    if (!activeId) return null;
    return flatSeats.find((s) => s.id === activeId) || null;
  }, [hoveredSeatId, focusedSeatId, flatSeats]);

  const handleSeatKeyDown = (
    e: React.KeyboardEvent,
    rowIndex: number,
    seatIndex: number,
  ) => {
    let nextRowIndex = rowIndex;
    let nextSeatIndex = seatIndex;

    switch (e.key) {
      case 'ArrowUp':
        nextRowIndex--;
        break;
      case 'ArrowDown':
        nextRowIndex++;
        break;
      case 'ArrowLeft':
        nextSeatIndex--;
        break;
      case 'ArrowRight':
        nextSeatIndex++;
        break;
      default:
        return;
    }

    if (nextRowIndex >= 0 && nextRowIndex < rowsMap.length) {
      const targetRow = rowsMap[nextRowIndex].seats;
      if (nextSeatIndex >= 0 && nextSeatIndex < targetRow.length) {
        const nextSeat = targetRow[nextSeatIndex];
        const nextEl = document.getElementById(nextSeat.id);
        if (nextEl) {
          (nextEl as HTMLButtonElement).focus();
          setFocusedSeatId(nextSeat.id);
          e.preventDefault();
        }
      }
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className='h-screen bg-slate-950 flex flex-col text-slate-100 font-sans overflow-hidden'>
      <header className='border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-20 shrink-0'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <span className='w-8 h-8 rounded-lg bg-indigo-650 flex items-center justify-center font-black text-white text-base'>
              🎫
            </span>
            <span className='font-extrabold text-lg text-white tracking-tight'>
              Seating Map
            </span>
          </div>
        </div>
      </header>
      <main className='flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto w-full grow min-h-0 lg:items-stretch'>
        <div className='grow flex flex-col min-h-0 lg:h-full'>
          <div className='mb-4'>
            <h1 className='text-2xl font-black tracking-tight text-white sm:text-3xl'>
              Metropolitan Hall Seating
            </h1>
            <p className='text-slate-400 text-sm mt-1'>
              Select up to 8 seats. Use Arrow Keys or Tab to navigate.
            </p>
          </div>
          {/* colum 1  */}
          <div className='w-full flex flex-col flex-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative select-none'>
            <div className='w-full max-w-lg mx-auto bg-slate-800 border border-slate-700 text-slate-300 font-extrabold text-xs text-center py-3.5 rounded-xl shadow-inner mb-12 tracking-widest uppercase'>
              STAGE
            </div>
            <div className='flex-1 flex justify-center items-center overflow-x-auto py-4'>
              <div className='flex flex-col gap-3 min-w-max pb-2'>
                {rowsMap.map((row, rowIndex) => (
                  <div key={row.name} className='flex items-center gap-4'>
                    <span className='w-8 text-center text-xs font-black text-slate-500 uppercase tracking-wider'>
                      Row {row.name}
                    </span>
                    <div className='flex items-center gap-2'>
                      {row.seats.map((seat, seatIndex) => {
                        const isSelected = selectedSeatIds.has(seat.id);
                        return (
                          <button
                            key={seat.id}
                            id={seat.id}
                            onClick={() => {
                              setFocusedSeatId(seat.id);

                              if (seat.status === 'sold') {
                                setError(
                                  `Seat ${seat.rowName}-${seat.number} is sold`,
                                );
                                return;
                              }

                              toggleSeat(seat.id);
                            }}
                            onMouseEnter={() => setHoveredSeatId(seat.id)}
                            onMouseLeave={() => setHoveredSeatId(null)}
                            onFocus={() => setFocusedSeatId(seat.id)}
                            onBlur={() => setFocusedSeatId(null)}
                            tabIndex={0}
                            onKeyDown={(e) =>
                              handleSeatKeyDown(e, rowIndex, seatIndex)
                            }
                            className={`w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-black border transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer
                              ${
                                isSelected
                                  ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg'
                                  : seat.status === 'sold'
                                    ? 'bg-slate-800 border-slate-750 text-slate-650 cursor-not-allowed opacity-40 hover:scale-100'
                                    : seat.status === 'reserved'
                                      ? 'bg-amber-600 border-amber-500 text-white'
                                      : seat.status === 'held'
                                        ? 'bg-purple-600 border-purple-500 text-white'
                                        : seat.priceTier === 'VIP'
                                          ? 'bg-fuchsia-950/70 border-fuchsia-800 text-fuchsia-300 hover:bg-fuchsia-900/95'
                                          : seat.priceTier === 'Premium'
                                            ? 'bg-cyan-950/70 border-cyan-800 text-cyan-300 hover:bg-cyan-900/95'
                                            : seat.priceTier === 'Main'
                                              ? 'bg-blue-950/70 border-blue-800 text-blue-300 hover:bg-blue-900/95'
                                              : 'bg-emerald-950/70 border-emerald-800 text-emerald-300 hover:bg-emerald-900/95'
                              }
                              focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900
                            `}
                          >
                            {seat.number}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className='mt-8 pt-4 border-t border-slate-800 flex flex-wrap gap-4 items-center justify-between text-xs text-slate-450'>
              <div className='flex flex-wrap gap-4'>
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-[#D946EF]' />
                  <span>VIP ($250)</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-[#06B6D4]' />
                  <span>Premium ($150)</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-[#3B82F6]' />
                  <span>Main ($95)</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-[#10B981]' />
                  <span>Value ($50)</span>
                </div>
                <div className='h-3 w-px bg-slate-800' />
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-slate-800 border border-slate-700' />
                  <span>Sold</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-amber-600' />
                  <span>Reserved</span>
                </div>
                <div className='flex items-center gap-1.5'>
                  <span className='w-3 h-3 rounded bg-purple-600' />
                  <span>Held</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* colum 2  */}
        <div className='w-full lg:w-96 flex flex-col gap-6 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl'>
          {error && (
            <div className='p-3 bg-red-950/80 border border-red-800 rounded-xl flex justify-between items-center text-xs text-red-300'>
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className='font-bold cursor-pointer text-red-400 hover:text-red-200'
              >
                ✕
              </button>
            </div>
          )}

          {/* Seat position card details */}
          <div className='bg-slate-950/60 border border-slate-850 rounded-xl p-4 flex flex-col gap-2 min-h-[92px] justify-center transition-all duration-200 ease-in-out'>
            <h3 className='text-xs font-black text-slate-500 uppercase tracking-wider'>
              Position Details
            </h3>
            {activeSeat ? (
              <div className='flex flex-col gap-1 transition-opacity duration-200 ease-in-out'>
                <div className='flex justify-between items-baseline'>
                  <span className='text-lg font-extrabold text-white'>
                    {activeSeat.sectionName}
                  </span>
                  <span className='text-sm font-semibold text-indigo-400'>
                    Row {activeSeat.rowName} • Seat {activeSeat.number}
                  </span>
                </div>
                <div className='flex justify-between text-xs text-slate-400 border-t border-slate-800/60 pt-2 mt-1'>
                  <span>
                    Status:{' '}
                    <b className='text-slate-300 uppercase'>
                      {activeSeat.status}
                    </b>
                  </span>
                  <span>
                    {activeSeat.priceTier} - ${activeSeat.price}
                  </span>
                </div>
              </div>
            ) : (
              <p className='text-xs text-slate-500 italic transition-opacity duration-200 ease-in-out'>
                Hover or select a seat to view details.
              </p>
            )}
          </div>

          <div className='grow flex flex-col gap-3 min-h-[200px]'>
            <h3 className='text-xs font-black text-slate-500 uppercase tracking-wider'>
              Selected Seats ({selectedSeats.length} / 8)
            </h3>
            {selectedSeats.length > 0 ? (
              <div className='flex flex-col gap-2 overflow-y-auto pr-1'>
                {selectedSeats.map((seat) => (
                  <div
                    key={seat.id}
                    className='flex justify-between items-center p-2.5 bg-slate-950/40 border border-slate-850 rounded-xl'
                  >
                    <div className='text-xs'>
                      <p className='font-bold text-slate-200'>
                        Row {seat.rowName} • Seat {seat.number}
                      </p>
                      <p className='text-slate-500 text-[10px]'>
                        {seat.priceTier}
                      </p>
                    </div>
                    <div className='flex items-center gap-2'>
                      <span className='text-xs font-extrabold text-slate-300'>
                        ${seat.price}
                      </span>
                      <button
                        onClick={() => {
                          setFocusedSeatId(seat.id);

                          if (seat.status === 'sold') {
                            setError(
                              `Seat ${seat.rowName}-${seat.number} is sold`,
                            );
                            return;
                          }

                          toggleSeat(seat.id);
                        }}
                        className='text-slate-500 hover:text-red-400 p-1 cursor-pointer'
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className='grow flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-xl p-4 text-center text-xs text-slate-500 leading-relaxed'>
                No seats selected.
              </div>
            )}
          </div>
          <div className='bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col gap-4'>
            <div className='flex justify-between items-baseline'>
              <span className='text-sm font-bold text-slate-400'>Total</span>
              <span className='text-2xl font-black text-indigo-400'>
                ${subtotal}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
