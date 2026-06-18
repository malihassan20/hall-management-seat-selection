import React from 'react'

export default function loading() {
  return (
     <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-100 font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold tracking-wide text-slate-400 animate-pulse">
            Loading Seating Grid...
          </p>
        </div>
      </div>
  )
}
