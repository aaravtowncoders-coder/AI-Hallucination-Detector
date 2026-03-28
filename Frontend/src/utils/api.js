import axios from 'axios'

const BASE = 'http://127.0.0.1:8000'

const api = axios.create({ baseURL: BASE, timeout: 60000 })

export const analyze = (text) =>
  api.post('/analyze', { text }).then((r) => r.data)

export const getHistory = () =>
  api.get('/history').then((r) => r.data)

export const getAnalysis = (id) =>
  api.get(`/history/${id}`).then((r) => r.data)

export const deleteAnalysis = (id) =>
  api.delete(`/history/${id}`).then((r) => r.data)

export const healthCheck = () =>
  api.get('/health').then((r) => r.data)

export default api