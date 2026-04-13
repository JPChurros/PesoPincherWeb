export const CATEGORIES = [
  { name: "Food & Dining", icon: "🍜", color: "#f0c040" },
  { name: "Transport", icon: "🚌", color: "#60a5fa" },
  { name: "Shopping", icon: "🛍️", color: "#f472b6" },
  { name: "Entertainment", icon: "🎮", color: "#a78bfa" },
  { name: "Health", icon: "💊", color: "#4ade80" },
  { name: "Education", icon: "📚", color: "#fb923c" },
  { name: "Utilities", icon: "💡", color: "#38bdf8" },
  { name: "Savings", icon: "🏦", color: "#34d399" },
  { name: "Other", icon: "📦", color: "#9ca3af" },
]

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.name, c])
)

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
]

export const getCategoryColor = (name) => CATEGORY_MAP[name]?.color ?? "#9ca3af"
export const getCategoryIcon = (name) => CATEGORY_MAP[name]?.icon ?? "📦"
