import { useState, useEffect } from 'react'
import { getExpenses, deleteExpense, createExpense, updateExpense } from '../api'
import { getCategoryColor, getCategoryIcon, CATEGORIES, MONTHS } from '../constants'
import ExpenseModal from '../components/ExpenseModal'
import dayjs from 'dayjs'

export default function History() {
  const [expenses, setExpenses] = useState([])
  const [filterMonth, setFilterMonth] = useState(0)
  const [filterYear, setFilterYear] = useState(0)
  const [filterCategory, setFilterCategory] = useState('')
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const load = async () => {
    const params = {}
    if (filterMonth) params.month = filterMonth
    if (filterYear) params.year = filterYear
    if (filterCategory) params.category = filterCategory
    const res = await getExpenses(params)
    setExpenses(res.data)
  }

  useEffect(() => { load() }, [filterMonth, filterYear, filterCategory])

  const handleDelete = async (id) => {
    if (confirm('Delete this expense?')) {
      await deleteExpense(id)
      load()
    }
  }

  const handleSave = async (form) => {
    if (editTarget) {
      await updateExpense(editTarget.id, form)
    } else {
      await createExpense(form)
    }
    setShowModal(false)
    setEditTarget(null)
    load()
  }

  const filtered = expenses.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase()) ||
    (e.note && e.note.toLowerCase().includes(search.toLowerCase()))
  )

  const total = filtered.reduce((sum, e) => sum + e.amount, 0)

  // Group by month+year
  const grouped = {}
  filtered.forEach(e => {
    const key = `${MONTHS[e.month - 1]} ${e.year}`
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(e)
  })

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-text">History</h1>
          <p className="text-textDim text-sm mt-1">All your recorded expenses</p>
        </div>
        <button
          onClick={() => { setEditTarget(null); setShowModal(true) }}
          className="bg-accent text-bg font-display font-bold px-4 py-2 rounded-xl hover:bg-accentDim transition-colors text-sm self-start md:self-auto"
        >
          + Add Expense
        </button>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-3">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search expenses..."
          className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-text text-sm focus:outline-none focus:border-accent"
        />
        <select
          value={filterMonth}
          onChange={e => setFilterMonth(Number(e.target.value))}
          className="bg-surface border border-border text-text text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-accent"
        >
          <option value={0}>All Months</option>
          {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
        </select>
        <select
          value={filterYear}
          onChange={e => setFilterYear(Number(e.target.value))}
          className="bg-surface border border-border text-text text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-accent"
        >
          <option value={0}>All Years</option>
          {[2023, 2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="bg-surface border border-border text-text text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-accent"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c.name} value={c.name}>{c.icon} {c.name}</option>)}
        </select>
      </div>

      {/* Summary bar */}
      <div className="flex items-center justify-between mb-4 px-1">
        <p className="text-textDim text-sm">{filtered.length} transactions</p>
        <p className="font-mono font-semibold text-accent">
          ₱{total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
        </p>
      </div>

      {/* Grouped list */}
      {Object.keys(grouped).length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center text-textDim text-sm">
          No expenses found.
        </div>
      ) : (
        Object.entries(grouped).map(([group, items]) => (
          <div key={group} className="mb-6">
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="font-display font-semibold text-textDim text-sm uppercase tracking-wider">{group}</h3>
              <span className="font-mono text-xs text-muted">
                ₱{items.reduce((s, e) => s + e.amount, 0).toLocaleString()}
              </span>
            </div>
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              {items.map((e, idx) => (
                <div
                  key={e.id}
                  className={`flex items-center gap-3 px-4 py-3 group hover:bg-surface transition-colors ${
                    idx !== items.length - 1 ? 'border-b border-border' : ''
                  }`}
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0"
                    style={{ background: getCategoryColor(e.category) + '22' }}
                  >
                    {getCategoryIcon(e.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-text text-sm font-medium truncate">{e.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span
                        className="text-xs px-1.5 py-0.5 rounded-md font-mono"
                        style={{
                          background: getCategoryColor(e.category) + '22',
                          color: getCategoryColor(e.category)
                        }}
                      >
                        {e.category}
                      </span>
                      <span className="text-textDim text-xs">{dayjs(e.date).format('MMM D, YYYY')}</span>
                      {e.note && <span className="text-muted text-xs truncate hidden md:block">· {e.note}</span>}
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-accent text-sm shrink-0">
                    ₱{e.amount.toLocaleString()}
                  </span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      onClick={() => { setEditTarget(e); setShowModal(true) }}
                      className="text-xs text-textDim hover:text-text px-2 py-1 rounded hover:bg-border"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(e.id)}
                      className="text-xs text-danger hover:text-red-400 px-2 py-1 rounded hover:bg-border"
                    >
                      Del
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {showModal && (
        <ExpenseModal
          onClose={() => { setShowModal(false); setEditTarget(null) }}
          onSave={handleSave}
          initial={editTarget}
        />
      )}
    </div>
  )
}
