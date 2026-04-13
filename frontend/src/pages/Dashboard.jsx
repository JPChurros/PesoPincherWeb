import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { getSummary, getExpenses, deleteExpense } from '../api'
import { CATEGORIES, CATEGORY_MAP, getCategoryColor, getCategoryIcon, MONTHS } from '../constants'
import ExpenseModal from '../components/ExpenseModal'
import { createExpense, updateExpense } from '../api'
import dayjs from 'dayjs'

const now = dayjs()

export default function Dashboard() {
  const [month, setMonth] = useState(now.month() + 1)
  const [year, setYear] = useState(now.year())
  const [summary, setSummary] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const load = async () => {
    const [s, e] = await Promise.all([
      getSummary(month, year),
      getExpenses({ month, year }),
    ])
    setSummary(s.data)
    setExpenses(e.data)
  }

  useEffect(() => { load() }, [month, year])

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

  const handleDelete = async (id) => {
    if (confirm('Delete this expense?')) {
      await deleteExpense(id)
      load()
    }
  }

  const pieData = summary
    ? Object.entries(summary.by_category).map(([name, value]) => ({
        name,
        value,
        color: getCategoryColor(name),
      }))
    : []

  const budgetData = summary
    ? CATEGORIES.filter(c => summary.by_category[c.name] || summary.budgets[c.name]).map(c => ({
        name: c.name.split(' ')[0],
        spent: summary.by_category[c.name] || 0,
        budget: summary.budgets[c.name] || 0,
      }))
    : []

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-text">Dashboard</h1>
          <p className="text-textDim text-sm mt-1">Track your spending this month</p>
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
          <button
            onClick={() => { setEditTarget(null); setShowModal(true) }}
            className="bg-accent text-bg font-display font-bold px-4 py-2 rounded-xl hover:bg-accentDim transition-colors text-sm whitespace-nowrap"
          >
            + Add
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        <div className="bg-card border border-border rounded-2xl p-4 col-span-2 md:col-span-1">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Total Spent</p>
          <p className="font-display text-3xl font-bold text-accent">
            ₱{(summary?.total || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-textDim text-xs mt-1">{MONTHS[month - 1]} {year}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Transactions</p>
          <p className="font-display text-3xl font-bold text-text">{expenses.length}</p>
          <p className="text-textDim text-xs mt-1">this month</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Top Category</p>
          <p className="font-display text-2xl font-bold text-text">
            {pieData.length > 0
              ? `${getCategoryIcon(pieData.sort((a,b) => b.value - a.value)[0].name)} ${pieData[0].name.split(' ')[0]}`
              : '—'}
          </p>
          <p className="text-textDim text-xs mt-1">highest spend</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {/* Pie chart */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-display font-semibold text-text mb-4">By Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e1e28', border: '1px solid #2a2a38', borderRadius: 8, color: '#e8e8f0', fontSize: 12 }}
                  formatter={(v) => [`₱${v.toLocaleString()}`, '']}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-textDim text-sm">No data yet</div>
          )}
          <div className="flex flex-wrap gap-2 mt-2">
            {pieData.map(d => (
              <span key={d.name} className="flex items-center gap-1 text-xs text-textDim">
                <span className="w-2 h-2 rounded-full inline-block" style={{ background: d.color }} />
                {d.name.split(' ')[0]}
              </span>
            ))}
          </div>
        </div>

        {/* Budget vs Spent bar */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="font-display font-semibold text-text mb-4">Budget vs Spent</h3>
          {budgetData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={budgetData} barSize={10}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#6b6b80', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b6b80', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1e1e28', border: '1px solid #2a2a38', borderRadius: 8, color: '#e8e8f0', fontSize: 12 }}
                  formatter={(v) => [`₱${v.toLocaleString()}`, '']}
                />
                <Bar dataKey="budget" fill="#2a2a38" radius={[4,4,0,0]} name="Budget" />
                <Bar dataKey="spent" fill="#f0c040" radius={[4,4,0,0]} name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-textDim text-sm">Set budgets to compare</div>
          )}
        </div>
      </div>

      {/* Recent expenses */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-display font-semibold text-text mb-4">Recent Expenses</h3>
        {expenses.length === 0 ? (
          <p className="text-textDim text-sm text-center py-8">No expenses yet. Add one!</p>
        ) : (
          <div className="flex flex-col gap-2">
            {expenses.slice(0, 10).map(e => (
              <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-surface transition-colors group">
                <div className="w-9 h-9 rounded-xl bg-surface flex items-center justify-center text-lg shrink-0">
                  {getCategoryIcon(e.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-text text-sm font-medium truncate">{e.title}</p>
                  <p className="text-textDim text-xs">{e.category} · {dayjs(e.date).format('MMM D')}</p>
                </div>
                <span className="font-mono font-medium text-accent text-sm">₱{e.amount.toLocaleString()}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditTarget(e); setShowModal(true) }} className="text-textDim hover:text-text text-xs px-2 py-1 rounded">Edit</button>
                  <button onClick={() => handleDelete(e.id)} className="text-danger hover:text-red-400 text-xs px-2 py-1 rounded">Del</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
