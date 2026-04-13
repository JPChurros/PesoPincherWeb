import { useState, useEffect } from 'react'
import { getBudgets, setBudget, getSummary } from '../api'
import { CATEGORIES, getCategoryColor, MONTHS } from '../constants'
import dayjs from 'dayjs'

const now = dayjs()

export default function Budgets() {
  const [month, setMonth] = useState(now.month() + 1)
  const [year, setYear] = useState(now.year())
  const [budgets, setBudgets] = useState({})
  const [spent, setSpent] = useState({})
  const [editing, setEditing] = useState({})
  const [inputVals, setInputVals] = useState({})

  const load = async () => {
    const [b, s] = await Promise.all([
      getBudgets({ month, year }),
      getSummary(month, year),
    ])
    const budgetMap = {}
    b.data.forEach(item => { budgetMap[item.category] = item.limit })
    setBudgets(budgetMap)
    setSpent(s.data.by_category || {})
  }

  useEffect(() => { load() }, [month, year])

  const handleEdit = (cat) => {
    setEditing({ ...editing, [cat]: true })
    setInputVals({ ...inputVals, [cat]: String(budgets[cat] || '') })
  }

  const handleSave = async (cat) => {
    const val = parseFloat(inputVals[cat])
    if (!isNaN(val) && val > 0) {
      await setBudget({ category: cat, limit: val, month, year })
      setEditing({ ...editing, [cat]: false })
      load()
    }
  }

  const totalBudget = Object.values(budgets).reduce((s, v) => s + v, 0)
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0)
  const overallPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-text">Budgets</h1>
          <p className="text-textDim text-sm mt-1">Set limits per category</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={month}
            onChange={e => setMonth(Number(e.target.value))}
            className="bg-card border border-border text-text text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-accent"
          >
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </select>
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            className="bg-card border border-border text-text text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-accent"
          >
            {[2023, 2024, 2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Overall summary */}
      {totalBudget > 0 && (
        <div className="bg-card border border-border rounded-2xl p-5 mb-6">
          <div className="flex justify-between items-end mb-3">
            <div>
              <p className="text-textDim text-xs font-mono uppercase tracking-wider">Overall Budget</p>
              <p className="font-display text-2xl font-bold text-text mt-1">
                ₱{totalSpent.toLocaleString()} <span className="text-textDim text-base font-normal">/ ₱{totalBudget.toLocaleString()}</span>
              </p>
            </div>
            <p className={`font-mono text-sm font-semibold ${overallPct >= 100 ? 'text-danger' : overallPct >= 80 ? 'text-yellow-400' : 'text-success'}`}>
              {overallPct.toFixed(0)}%
            </p>
          </div>
          <div className="w-full bg-surface rounded-full h-2">
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{
                width: `${overallPct}%`,
                background: overallPct >= 100 ? '#ff5e6c' : overallPct >= 80 ? '#facc15' : '#4ade80'
              }}
            />
          </div>
        </div>
      )}

      {/* Per category */}
      <div className="flex flex-col gap-3">
        {CATEGORIES.map(cat => {
          const limit = budgets[cat.name] || 0
          const spentAmt = spent[cat.name] || 0
          const pct = limit > 0 ? Math.min((spentAmt / limit) * 100, 100) : 0
          const isOver = limit > 0 && spentAmt > limit
          const isEditing = editing[cat.name]

          return (
            <div
              key={cat.name}
              className="bg-card border border-border rounded-2xl p-4"
              style={{ borderLeftColor: cat.color, borderLeftWidth: 3 }}
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{cat.icon}</span>
                  <span className="font-display font-semibold text-text text-sm">{cat.name}</span>
                  {isOver && (
                    <span className="text-xs bg-danger/20 text-danger px-2 py-0.5 rounded-full font-mono">Over!</span>
                  )}
                </div>
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <span className="text-textDim text-sm">₱</span>
                    <input
                      type="number"
                      value={inputVals[cat.name] || ''}
                      onChange={e => setInputVals({ ...inputVals, [cat.name]: e.target.value })}
                      onKeyDown={e => e.key === 'Enter' && handleSave(cat.name)}
                      autoFocus
                      className="w-28 bg-surface border border-accent rounded-lg px-2 py-1 text-text text-sm font-mono focus:outline-none"
                      placeholder="0.00"
                    />
                    <button
                      onClick={() => handleSave(cat.name)}
                      className="bg-accent text-bg text-xs font-bold px-3 py-1 rounded-lg hover:bg-accentDim"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditing({ ...editing, [cat.name]: false })}
                      className="text-muted text-xs px-2 py-1 rounded-lg hover:text-text"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-textDim">
                      ₱{spentAmt.toLocaleString()}
                      {limit > 0 && <span className="text-muted"> / ₱{limit.toLocaleString()}</span>}
                    </span>
                    <button
                      onClick={() => handleEdit(cat.name)}
                      className="text-xs text-accent hover:text-accentDim px-2 py-1 rounded-lg border border-accent/30 hover:border-accent transition-colors"
                    >
                      {limit > 0 ? 'Edit' : 'Set'}
                    </button>
                  </div>
                )}
              </div>

              {limit > 0 && (
                <div className="w-full bg-surface rounded-full h-1.5">
                  <div
                    className="h-1.5 rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      background: isOver ? '#ff5e6c' : pct >= 80 ? '#facc15' : cat.color,
                    }}
                  />
                </div>
              )}

              {limit === 0 && (
                <p className="text-muted text-xs mt-1">No budget set · ₱{spentAmt.toLocaleString()} spent</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
