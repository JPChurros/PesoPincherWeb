import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

export const getExpenses = (params) => api.get('/expenses', { params })
export const createExpense = (data) => api.post('/expenses', data)
export const updateExpense = (id, data) => api.put(`/expenses/${id}`, data)
export const deleteExpense = (id) => api.delete(`/expenses/${id}`)

export const getBudgets = (params) => api.get('/budgets', { params })
export const setBudget = (data) => api.post('/budgets', data)

export const getSummary = (month, year) => api.get('/summary', { params: { month, year } })
export const getYearlySummary = (year) => api.get('/summary/yearly', { params: { year } })
export const getAvailableYears = () => api.get('/years')

export default api
