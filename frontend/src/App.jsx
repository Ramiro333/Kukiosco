import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Providers from './pages/Providers'
import Categories from './pages/Categories'
import Sales from './pages/Sales'
import Users from './pages/Users'
import Shifts from './pages/Shifts'
import Login from './pages/Login'
import './index.css'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  
  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>
  }
  
  if (!user) {
    return <Navigate to="/login" />
  }
  
  return children
}

function LogoutButton() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  
  const handleLogout = () => {
    logout()
    navigate('/login')
  }
  
  return (
    <button 
      onClick={handleLogout}
      style={{
        background: 'transparent',
        border: '1px solid #ef4444',
        color: '#ef4444',
        padding: '8px 12px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontSize: '0.85rem'
      }}
    >
      Cerrar Sesión
    </button>
  )
}

function AppLayout() {
  const { user, isAdmin } = useAuth()
  
  return (
    <div className="app-container">
      <aside className="sidebar">
        <h1>KUKIOSCO</h1>
        <nav>
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/products">Productos</NavLink>
          <NavLink to="/providers">Proveedores</NavLink>
          <NavLink to="/categories">Categorías</NavLink>
          <NavLink to="/sales">Ventas</NavLink>
          <NavLink to="/shifts">Turnos</NavLink>
          {isAdmin() && <NavLink to="/users">Usuarios</NavLink>}
        </nav>
        <div style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #334155' }}>
          <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '10px' }}>
            {user?.name}
          </div>
          <LogoutButton />
        </div>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/shifts" element={<Shifts />} />
          <Route path="/users" element={<Users />} />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          } />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App