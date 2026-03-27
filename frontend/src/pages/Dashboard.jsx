import { useState, useEffect } from 'react'
import { dashboardApi } from '../api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentSales, setRecentSales] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const [statsRes, salesRes] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getRecentSales()
      ])
      setStats(statsRes.data)
      setRecentSales(salesRes.data)
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(value)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Ventas Hoy</h3>
          <div className="value">{stats?.todaySalesCount || 0}</div>
        </div>
        <div className="stat-card success">
          <h3>Recaudación Hoy</h3>
          <div className="value">{formatCurrency(stats?.todayRevenue || 0)}</div>
        </div>
        <div className="stat-card">
          <h3>Ventas del Mes</h3>
          <div className="value">{stats?.monthSalesCount || 0}</div>
        </div>
        <div className="stat-card success">
          <h3>Recaudación del Mes</h3>
          <div className="value">{formatCurrency(stats?.monthRevenue || 0)}</div>
        </div>
        <div className="stat-card warning">
          <h3>Stock Bajo</h3>
          <div className="value">{stats?.lowStockCount || 0}</div>
        </div>
        <div className="stat-card danger">
          <h3>Sin Stock</h3>
          <div className="value">{stats?.outOfStockCount || 0}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Ventas Recientes</h3>
        </div>
        {recentSales.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Pago</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {recentSales.map(sale => (
                <tr key={sale.id}>
                  <td>#{sale.id}</td>
                  <td>{formatDate(sale.saleDate)}</td>
                  <td>{formatCurrency(sale.total)}</td>
                  <td>{sale.paymentMethod}</td>
                  <td>
                    <span className="badge badge-success">{sale.paymentStatus}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No hay ventas registradas</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
