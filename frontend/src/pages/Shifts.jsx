import { useState, useEffect } from 'react'
import { shiftApi } from '../api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

function Shifts() {
  const { user } = useAuth()
  const [currentShift, setCurrentShift] = useState(null)
  const [shifts, setShifts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showOpenModal, setShowOpenModal] = useState(false)
  const [showCloseModal, setShowCloseModal] = useState(false)
  const [initialCash, setInitialCash] = useState('0')
  const [finalCash, setFinalCash] = useState('0')
  const [notes, setNotes] = useState('')
  const [report, setReport] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const openShift = await shiftApi.getOpen(user.id)
      if (openShift.data && openShift.data.id) {
        setCurrentShift(openShift.data)
      }
      
      const allShifts = await shiftApi.getAll()
      setShifts(allShifts.data)
    } catch (error) {
      console.error('Error loading shifts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenShift = async (e) => {
    e.preventDefault()
    try {
      const response = await shiftApi.open(user.id, parseFloat(initialCash))
      setCurrentShift(response.data)
      setShowOpenModal(false)
      toast.success('Turno abierto correctamente')
      loadData()
    } catch (error) {
      toast.error(error.userMessage || 'Error al abrir turno')
    }
  }

  const handleCloseShift = async (e) => {
    e.preventDefault()
    try {
      await shiftApi.close(currentShift.id, parseFloat(finalCash), notes)
      const reportResponse = await shiftApi.getReport(currentShift.id)
      setReport(reportResponse.data)
      setCurrentShift(null)
      setShowCloseModal(false)
      setNotes('')
      toast.success('Turno cerrado correctamente')
      loadData()
    } catch (error) {
      toast.error(error.userMessage || 'Error al cerrar turno')
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(value || 0)
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleString('es-AR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>
  }

  return (
    <div>
      <div className="page-header">
        <h2>Control de Turnos</h2>
      </div>

      {/* Turno Actual */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <h3>Turno Actual</h3>
        {currentShift ? (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '15px' }}>
              <div style={{ padding: '15px', background: '#f0f9ff', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Usuario</div>
                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{currentShift.user?.name}</div>
              </div>
              <div style={{ padding: '15px', background: '#f0fdf4', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Inicio</div>
                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{formatDate(currentShift.startTime)}</div>
              </div>
              <div style={{ padding: '15px', background: '#fef3c7', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Ventas</div>
                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{currentShift.totalSalesCount || 0}</div>
              </div>
            </div>
            <div style={{ marginTop: '20px' }}>
              <button className="btn btn-danger" onClick={() => setShowCloseModal(true)}>
                Cerrar Turno
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p style={{ color: '#64748b', marginBottom: '15px' }}>No hay un turno abierto actualmente.</p>
            <button className="btn btn-success" onClick={() => setShowOpenModal(true)}>
              Abrir Turno
            </button>
          </div>
        )}
      </div>

      {/* Reporte del último turno cerrado */}
      {report && (
        <div className="card" style={{ marginBottom: '20px', border: '2px solid #22c55e' }}>
          <h3 style={{ color: '#22c55e' }}>Reporte de Cierre</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginTop: '15px' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Efectivo Inicial</div>
              <div style={{ fontWeight: '600' }}>{formatCurrency(report.initialCash)}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Efectivo Final</div>
              <div style={{ fontWeight: '600' }}>{formatCurrency(report.finalCash)}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Total Ventas</div>
              <div style={{ fontWeight: '600' }}>{formatCurrency(report.totalSales)}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Diferencia</div>
              <div style={{ 
                fontWeight: '600', 
                color: parseFloat(report.difference) >= 0 ? '#22c55e' : '#ef4444' 
              }}>
                {formatCurrency(report.difference)}
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <h4>Desglose por Método de Pago</h4>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '10px' }}>
              {Object.entries(report.byPaymentMethod || {}).map(([method, amount]) => (
                <span key={method} className="badge badge-success" style={{ padding: '8px 12px' }}>
                  {method}: {formatCurrency(amount)}
                </span>
              ))}
            </div>
          </div>
          
          <button 
            className="btn btn-secondary" 
            style={{ marginTop: '15px' }}
            onClick={() => setReport(null)}
          >
            Cerrar Reporte
          </button>
        </div>
      )}

      {/* Historial de Turnos */}
      <div className="card">
        <h3>Historial de Turnos</h3>
        {shifts.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Inicio</th>
                <th>Fin</th>
                <th>Ventas</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {shifts.map(shift => (
                <tr key={shift.id}>
                  <td>#{shift.id}</td>
                  <td>{shift.user?.name}</td>
                  <td>{formatDate(shift.startTime)}</td>
                  <td>{shift.endTime ? formatDate(shift.endTime) : '-'}</td>
                  <td>{shift.totalSalesCount || 0}</td>
                  <td>{formatCurrency(shift.totalSales)}</td>
                  <td>
                    <span className={`badge ${shift.status === 'OPEN' ? 'badge-warning' : 'badge-success'}`}>
                      {shift.status === 'OPEN' ? 'Abierto' : 'Cerrado'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No hay turnos registrados</p>
          </div>
        )}
      </div>

      {/* Modal Abrir Turno */}
      {showOpenModal && (
        <div className="modal-overlay" onClick={() => setShowOpenModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Abrir Turno</h3>
              <button className="modal-close" onClick={() => setShowOpenModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleOpenShift}>
              <div className="form-group">
                <label>Monto Inicial en Efectivo</label>
                <input
                  type="number"
                  step="0.01"
                  value={initialCash}
                  onChange={e => setInitialCash(e.target.value)}
                  required
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowOpenModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-success">
                  Abrir Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cerrar Turno */}
      {showCloseModal && (
        <div className="modal-overlay" onClick={() => setShowCloseModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Cerrar Turno</h3>
              <button className="modal-close" onClick={() => setShowCloseModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleCloseShift}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '15px',
                marginBottom: '15px',
                padding: '15px',
                background: '#f8fafc',
                borderRadius: '8px'
              }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Efectivo Inicial</div>
                  <div style={{ fontWeight: '600' }}>{formatCurrency(currentShift?.initialCash)}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Ventas del Día</div>
                  <div style={{ fontWeight: '600' }}>{formatCurrency(currentShift?.totalSales)}</div>
                </div>
              </div>
              <div className="form-group">
                <label> Efectivo en Caja (final)</label>
                <input
                  type="number"
                  step="0.01"
                  value={finalCash}
                  onChange={e => setFinalCash(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Notas</label>
                <textarea
                  rows="2"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Observaciones del cierre..."
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCloseModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-danger">
                  Cerrar Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Shifts