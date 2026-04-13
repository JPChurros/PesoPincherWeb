import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import History from './pages/History'
import Budgets from './pages/Budgets'
import Yearly from './pages/Yearly'

function NavBar() {
  const links = [
    { to: '/', label: 'Dashboard', icon: '◈' },
    { to: '/history', label: 'History', icon: '◷' },
    { to: '/budgets', label: 'Budgets', icon: '◎' },
    { to: '/yearly', label: 'Yearly', icon: '◉' },
  ]

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 min-h-screen bg-surface border-r border-border px-4 py-8 fixed left-0 top-0 z-20">
        <div className="mb-10 px-2">
          <h1 className="font-display text-2xl font-bold text-accent tracking-tight">Peso<br/>Pincher</h1>
          <p className="text-textDim text-xs mt-1 font-mono">expense tracker</p>
        </div>
        <nav className="flex flex-col gap-1">
          {links.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body transition-all ${
                  isActive
                    ? 'bg-accent text-bg font-semibold'
                    : 'text-textDim hover:text-text hover:bg-card'
                }`
              }
            >
              <span className="text-base">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-surface border-t border-border flex justify-around py-2 px-4">
        {links.map(l => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-all ${
                isActive ? 'text-accent' : 'text-muted'
              }`
            }
          >
            <span className="text-xl">{l.icon}</span>
            <span className="text-xs font-body">{l.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-bg">
        <NavBar />
        <main className="flex-1 md:ml-56 pb-20 md:pb-0 min-h-screen">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/yearly" element={<Yearly />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
