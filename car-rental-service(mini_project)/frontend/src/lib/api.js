import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  console.log('Making API request to:', config.baseURL + config.url, 'with data:', config.data)
  return config
})

api.interceptors.response.use(
  (response) => {
    console.log('API response:', response.data)
    return response
  },
  (error) => {
    console.error('API error:', error)
    return Promise.reject(error)
  }
)

export default api


