import { useState, useEffect } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import { getYearlySummary, getExpenses, getAvailableYears } from '../api'
import { getCategoryColor, getCategoryIcon, CATEGORIES, MONTHS } from '../constants'

export default function Yearly() {
  const [year, setYear] = useState(new Date().getFullYear())
  const [availableYears, setAvailableYears] = useState([new Date().getFullYear()])
  const [monthlyData, setMonthlyData] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [allExpenses, setAllExpenses] = useState([])

  const load = async () => {
    const [years, yearly, expenses] = await Promise.all([
      getAvailableYears(),
      getYearlySummary(year),
      getExpenses({ year }),
    ])

    setAvailableYears(years.data.years)

    const totals = yearly.data.monthly_totals
    const filled = MONTHS.map((name, i) => ({
      name: name.slice(0, 3),
      total: totals[i + 1] || 0,
    }))
    setMonthlyData(filled)
    setAllExpenses(expenses.data)

    const byCategory = {}
    expenses.data.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount
    })
    const catArr = Object.entries(byCategory)
      .map(([name, total]) => ({ name, total, icon: getCategoryIcon(name), color: getCategoryColor(name) }))
      .sort((a, b) => b.total - a.total)
    setCategoryData(catArr)
  }

  useEffect(() => { load() }, [year])

  const yearTotal = monthlyData.reduce((s, m) => s + m.total, 0)
  const avgMonthly = yearTotal / 12
  const peakMonth = monthlyData.reduce((best, m) => m.total > best.total ? m : best, { total: 0, name: '—' })
  const activeMonths = monthlyData.filter(m => m.total > 0).length

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-xl px-3 py-2 text-sm">
          <p className="text-textDim font-mono text-xs mb-1">{label}</p>
          <p className="text-accent font-mono font-semibold">₱{payload[0].value.toLocaleString()}</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-text">Yearly Overview</h1>
          <p className="text-textDim text-sm mt-1">Your spending across {year}</p>
        </div>
        <select
          value={year}
          onChange={e => setYear(Number(e.target.value))}
          className="bg-card border border-border text-text text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-accent self-start"
        >
          {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Year summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Year Total</p>
          <p className="font-display text-2xl font-bold text-accent">
            ₱{yearTotal.toLocaleString('en-PH', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Monthly Avg</p>
          <p className="font-display text-2xl font-bold text-text">
            ₱{avgMonthly.toLocaleString('en-PH', { maximumFractionDigits: 0 })}
          </p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Peak Month</p>
          <p className="font-display text-2xl font-bold text-text">{peakMonth.name}</p>
          <p className="text-textDim text-xs mt-0.5">₱{peakMonth.total.toLocaleString()}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-textDim text-xs font-mono uppercase tracking-wider mb-1">Active Months</p>
          <p className="font-display text-2xl font-bold text-text">{activeMonths}<span className="text-textDim text-base"> / 12</span></p>
        </div>
      </div>

      {/* Monthly trend line chart */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-6">
        <h3 className="font-display font-semibold text-text mb-4">Monthly Trend</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#6b6b80', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b6b80', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#f0c040"
              strokeWidth={2.5}
              dot={{ fill: '#f0c040', r: 4, strokeWidth: 0 }}
              activeDot={{ r: 6, fill: '#f0c040' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Monthly bar breakdown */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-6">
        <h3 className="font-display font-semibold text-text mb-4">Month-by-Month</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyData} barSize={18}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a38" vertical={false} />
            <XAxis dataKey="name" tick={{ fill: '#6b6b80', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#6b6b80', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₱${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="total" radius={[4, 4, 0, 0]}>
              {monthlyData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.total === peakMonth.total && entry.total > 0 ? '#f0c040' : '#2a2a38'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown */}
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-display font-semibold text-text mb-4">Category Breakdown</h3>
        {categoryData.length === 0 ? (
          <p className="text-textDim text-sm text-center py-8">No data for {year}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {categoryData.map(cat => {
              const pct = yearTotal > 0 ? (cat.total / yearTotal) * 100 : 0
              return (
                <div key={cat.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{cat.icon}</span>
                      <span className="text-text text-sm">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-textDim text-xs font-mono">{pct.toFixed(1)}%</span>
                      <span className="text-accent text-sm font-mono font-semibold">
                        ₱{cat.total.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-surface rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, background: cat.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
