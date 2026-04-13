import { useState, useEffect } from 'react'
import { CATEGORIES } from '../constants'
import dayjs from 'dayjs'

export default function ExpenseModal({ onClose, onSave, initial }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: CATEGORIES[0].name,
    note: '',
    date: dayjs().format('YYYY-MM-DD'),
  })

  useEffect(() => {
    if (initial) {
      setForm({
        title: initial.title,
        amount: String(initial.amount),
        category: initial.category,
        note: initial.note || '',
        date: dayjs(initial.date).format('YYYY-MM-DD'),
      })
    }
  }, [initial])

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = () => {
    if (!form.title || !form.amount || !form.date) return
    onSave({
      ...form,
      amount: parseFloat(form.amount),
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm px-4 pb-4 md:pb-0">
      <div className="bg-card border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display text-xl font-bold text-text">
            {initial ? 'Edit Expense' : 'Add Expense'}
          </h2>
          <button onClick={onClose} className="text-muted hover:text-text text-2xl leading-none">×</button>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-textDim font-mono uppercase tracking-wider mb-1 block">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Jollibee lunch"
              className="w-full bg-surface border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="text-xs text-textDim font-mono uppercase tracking-wider mb-1 block">Amount (₱)</label>
              <input
                name="amount"
                type="number"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                className="w-full bg-surface border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-accent font-mono"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-textDim font-mono uppercase tracking-wider mb-1 block">Date</label>
              <input
                name="date"
                type="date"
                value={form.date}
                onChange={handleChange}
                className="w-full bg-surface border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-textDim font-mono uppercase tracking-wider mb-1 block">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.name}
                  onClick={() => setForm({ ...form, category: cat.name })}
                  className={`flex flex-col items-center gap-1 p-2 rounded-lg border text-xs transition-all ${
                    form.category === cat.name
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-border text-textDim hover:border-muted'
                  }`}
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="leading-tight text-center">{cat.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-textDim font-mono uppercase tracking-wider mb-1 block">Note (optional)</label>
            <input
              name="note"
              value={form.note}
              onChange={handleChange}
              placeholder="Any additional details..."
              className="w-full bg-surface border border-border rounded-lg px-3 py-2.5 text-text text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full bg-accent text-bg font-display font-bold py-3 rounded-xl hover:bg-accentDim transition-colors mt-2"
          >
            {initial ? 'Save Changes' : 'Add Expense'}
          </button>
        </div>
      </div>
    </div>
  )
}
