import { useState } from 'react'
import { Calculator as CalculatorIcon, X } from 'lucide-react'

const keys = ['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '⌫', '=']

export default function Calculator({ onClose }) {
  const [value, setValue] = useState('0')

  function press(key) {
    if (key === 'C') return setValue('0')
    if (key === '⌫') return setValue((old) => (old.length > 1 ? old.slice(0, -1) : '0'))
    if (key === '=') {
      try {
        if (!/^[0-9+\-*/().\s]+$/.test(value)) throw new Error('Invalid')
        // The expression is restricted to numeric arithmetic characters.
        const result = Function(`"use strict"; return (${value})`)()
        setValue(Number.isFinite(result) ? String(result) : 'Error')
      } catch {
        setValue('Error')
      }
      return
    }
    setValue((old) => (old === '0' && /[0-9.]/.test(key) ? key : old === 'Error' ? key : old + key))
  }

  return (
    <div className="fixed right-4 top-28 z-40 w-60 rounded-lg border border-slate-300 bg-white p-3 shadow-xl sm:right-72">
      <div className="mb-2 flex items-center justify-between font-bold">
        <span className="flex items-center gap-2"><CalculatorIcon size={17} /> Calculator</span>
        <button onClick={onClose} className="rounded p-1 hover:bg-slate-100" aria-label="Close calculator"><X size={18} /></button>
      </div>
      <div className="mb-2 overflow-hidden rounded border bg-slate-50 px-3 py-2 text-right text-xl tabular-nums">{value}</div>
      <div className="grid grid-cols-4 gap-1.5">
        {keys.map((key) => (
          <button key={key} onClick={() => press(key)} className={`h-9 rounded border text-sm hover:bg-sky-50 ${'+-*/='.includes(key) ? 'border-sky-200 bg-sky-50 font-bold text-sky-800' : 'border-slate-200 bg-slate-50'}`}>{key === '/' ? '÷' : key === '*' ? '×' : key}</button>
        ))}
      </div>
    </div>
  )
}