import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './App.css'
import api from './lib/api'

function Home() {
  return (
    <div className="text-center space-y-5">
      <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand to-indigo-600">
        Rent your next ride
      </h1>
      <p className="text-slate-600 max-w-2xl mx-auto">
        Discover affordable, reliable cars from owners near you. Book in seconds.
      </p>
      <div className="flex justify-center gap-3">
        <Link to="/cars" className="btn-primary">Browse Cars</Link>
        <Link to="/owner/add-car" className="btn-secondary">List your Car</Link>
      </div>
    </div>
  )
}

function Cars() {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    api
      .get('/cars')
      .then((res) => setCars(res.data))
      .catch(() => setError('Failed to load cars'))
      .finally(() => setLoading(false))
  }, [])

  const onBook = async (carId) => {
    const startDate = prompt('Start date (YYYY-MM-DD)')
    const endDate = prompt('End date (YYYY-MM-DD)')
    if (!startDate || !endDate) return
    try {
      await api.post('/bookings', { carId, startDate, endDate })
      alert('Booking confirmed')
    } catch (e) {
      alert('Booking failed. Please login?')
    }
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p>{error}</p>

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {cars.map((car) => (
        <div key={car._id} className="card p-4">
          <div className="aspect-video w-full bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg mb-3 flex items-center justify-center text-slate-400">
            Image
          </div>
          <div className="font-semibold text-lg">
            {car.make} {car.model} ({car.year})
          </div>
          <div className="text-slate-600">${car.pricePerDay}/day</div>
          <button onClick={() => onBook(car._id)} className="mt-3 w-full btn-primary">Book</button>
        </div>
      ))}
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      console.log('Attempting login with:', { email, password })
      const res = await api.post('/auth/login', { email, password })
      console.log('Login successful:', res.data)
      localStorage.setItem('token', res.data.token)
      if (res.data?.user?.role) localStorage.setItem('role', res.data.user.role)
      navigate('/')
    } catch (e) {
      console.error('Login error:', e)
      console.error('Error response:', e.response?.data)
      setError('Invalid credentials: ' + (e.response?.data?.message || e.message))
    }
  }
  return (
    <form onSubmit={onSubmit} className="max-w-md mx-auto card p-6 space-y-3">
      <h2 className="text-2xl font-semibold">Login</h2>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <input className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" className="w-full btn-primary">Login</button>
    </form>
  )
}

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('customer')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      console.log('Attempting registration with:', { name, email, password, role })
      const res = await api.post('/auth/register', { name, email, password, role })
      console.log('Registration successful:', res.data)
      localStorage.setItem('token', res.data.token)
      if (res.data?.user?.role) localStorage.setItem('role', res.data.user.role)
      navigate('/')
    } catch (e) {
      console.error('Registration error:', e)
      console.error('Error response:', e.response?.data)
      setError('Registration failed: ' + (e.response?.data?.message || e.message))
    }
  }
  return (
    <form onSubmit={onSubmit} className="max-w-md mx-auto card p-6 space-y-3">
      <h2 className="text-2xl font-semibold">Register</h2>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <input className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="w-full border border-slate-300 rounded-lg px-3 py-2" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <select className="w-full border border-slate-300 rounded-lg px-3 py-2" value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="customer">Customer</option>
        <option value="owner">Owner</option>
      </select>
      <button type="submit" className="w-full btn-primary">Create account</button>
    </form>
  )
}

function Bookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    api
      .get('/bookings/me')
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false))
  }, [])
  if (loading) return <p>Loading...</p>
  if (!bookings.length) return <p>No bookings yet</p>
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {bookings.map((b) => (
        <div key={b._id} style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
          <div>
            {b.car?.make} {b.car?.model}
          </div>
          <div>
            {new Date(b.startDate).toLocaleDateString()} → {new Date(b.endDate).toLocaleDateString()}
          </div>
          <div>Total: ${b.totalPrice}</div>
        </div>
      ))}
    </div>
  )
}

function ProtectedRoute({ children }) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  if (!token) return <Navigate to="/login" replace />
  return children
}

function ProtectedRole({ children, roles }) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null
  if (!token) return <Navigate to="/login" replace />
  if (!roles.includes(role || '')) return <Navigate to="/" replace />
  return children
}

function Navbar() {
  const [, setTick] = useState(0)
  const navigate = useNavigate()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null
  useEffect(() => {
    const onStorage = () => setTick((t) => t + 1)
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    setTick((t) => t + 1)
    navigate('/')
  }
  return (
    <header className="bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 flex items-center gap-4">
        <Link to="/" className="text-xl font-extrabold tracking-tight text-brand">CarRent</Link>
        <nav className="flex items-center gap-4">
          <Link to="/cars" className="text-slate-700 hover:text-brand">Cars</Link>
          <Link to="/bookings" className="text-slate-700 hover:text-brand">Bookings</Link>
          {(role === 'owner' || role === 'admin') && (
            <>
              <Link to="/owner/add-car" className="text-slate-700 hover:text-brand">Add Car</Link>
              <Link to="/owner/my-cars" className="text-slate-700 hover:text-brand">My Cars</Link>
            </>
          )}
        </nav>
        <div className="ml-auto">
          {token ? (
            <button onClick={logout} className="btn-primary">Logout</button>
          ) : (
            <div className="flex gap-3">
              <Link to="/login" className="btn-secondary">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function AddCar() {
  const [form, setForm] = useState({ make: '', model: '', year: '', pricePerDay: '', location: '', description: '' })
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        make: form.make,
        model: form.model,
        year: Number(form.year),
        pricePerDay: Number(form.pricePerDay),
        location: form.location,
        description: form.description,
      }
      await api.post('/cars', payload)
      navigate('/owner/my-cars')
    } catch (e) {
      setError('Failed to add car')
    }
  }
  return (
    <form onSubmit={onSubmit} className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow space-y-3">
      <h2 className="text-2xl font-semibold">Add Car</h2>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <input className="border border-gray-300 rounded-lg px-3 py-2" name="make" placeholder="Make" value={form.make} onChange={onChange} />
        <input className="border border-gray-300 rounded-lg px-3 py-2" name="model" placeholder="Model" value={form.model} onChange={onChange} />
        <input className="border border-gray-300 rounded-lg px-3 py-2" name="year" placeholder="Year" value={form.year} onChange={onChange} />
        <input className="border border-gray-300 rounded-lg px-3 py-2" name="pricePerDay" placeholder="Price per day" value={form.pricePerDay} onChange={onChange} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 md:col-span-2" name="location" placeholder="Location" value={form.location} onChange={onChange} />
        <textarea className="border border-gray-300 rounded-lg px-3 py-2 md:col-span-2" name="description" placeholder="Description" value={form.description} onChange={onChange} />
      </div>
      <button type="submit" className="w-full px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark">Save</button>
    </form>
  )
}

function MyCars() {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editId, setEditId] = useState(null)
  const [editForm, setEditForm] = useState({})
  useEffect(() => {
    api
      .get('/cars/mine/list')
      .then((res) => setCars(res.data))
      .catch(() => setError('Failed to load my cars'))
      .finally(() => setLoading(false))
  }, [])
  const onDelete = async (id) => {
    if (!confirm('Delete this car?')) return
    try {
      await api.delete(`/cars/${id}`)
      setCars((arr) => arr.filter((c) => c._id !== id))
    } catch (e) {
      alert('Delete failed')
    }
  }
  const onStartEdit = (car) => {
    setEditId(car._id)
    setEditForm({ make: car.make, model: car.model, year: car.year, pricePerDay: car.pricePerDay, location: car.location || '', description: car.description || '' })
  }
  const onEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value })
  const onSave = async () => {
    try {
      const payload = { ...editForm, year: Number(editForm.year), pricePerDay: Number(editForm.pricePerDay) }
      const res = await api.put(`/cars/${editId}`, payload)
      setCars((arr) => arr.map((c) => (c._id === editId ? res.data : c)))
      setEditId(null)
    } catch (e) {
      alert('Update failed')
    }
  }
  if (loading) return <p className="text-center text-gray-600">Loading...</p>
  if (error) return <p className="text-center text-red-600">{error}</p>
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">My Cars</h2>
      {cars.map((car) => (
        <div key={car._id} className="bg-white rounded-xl shadow p-4">
          {editId === car._id ? (
            <div className="grid gap-3">
              <input className="border border-gray-300 rounded-lg px-3 py-2" name="make" value={editForm.make} onChange={onEditChange} />
              <input className="border border-gray-300 rounded-lg px-3 py-2" name="model" value={editForm.model} onChange={onEditChange} />
              <input className="border border-gray-300 rounded-lg px-3 py-2" name="year" value={editForm.year} onChange={onEditChange} />
              <input className="border border-gray-300 rounded-lg px-3 py-2" name="pricePerDay" value={editForm.pricePerDay} onChange={onEditChange} />
              <input className="border border-gray-300 rounded-lg px-3 py-2" name="location" value={editForm.location} onChange={onEditChange} />
              <textarea className="border border-gray-300 rounded-lg px-3 py-2" name="description" value={editForm.description} onChange={onEditChange} />
              <div className="flex gap-2">
                <button onClick={onSave} className="px-4 py-2 bg-brand text-white rounded-lg hover:bg-brand-dark">Save</button>
                <button onClick={() => setEditId(null)} className="px-4 py-2 border border-gray-300 rounded-lg">Cancel</button>
              </div>
            </div>
          ) : (
            <>
              <div className="font-semibold text-lg">{car.make} {car.model} ({car.year}) - ${car.pricePerDay}/day</div>
              <div className="text-gray-600">{car.location}</div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => onStartEdit(car)} className="px-4 py-2 border border-gray-300 rounded-lg">Edit</button>
                <button onClick={() => onDelete(car._id)} className="px-4 py-2 bg-red-600 text-white rounded-lg">Delete</button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  )
}

function App() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <div className="max-w-6xl mx-auto p-4 md:p-8">
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Cars />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/owner/add-car"
          element={
            <ProtectedRole roles={["owner", "admin"]}>
              <AddCar />
            </ProtectedRole>
          }
        />
        <Route
          path="/owner/my-cars"
          element={
            <ProtectedRole roles={["owner", "admin"]}>
              <MyCars />
            </ProtectedRole>
          }
        />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <Bookings />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
