import { useState, useEffect } from 'react'
import { providerApi } from '../api'
import toast from 'react-hot-toast'

function Providers() {
  const [providers, setProviders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProvider, setEditingProvider] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    cbu: '',
    phone: '',
    email: '',
    address: '',
    city: ''
  })

  useEffect(() => {
    loadProviders()
  }, [])

  const loadProviders = async () => {
    try {
      const res = await providerApi.getAll()
      setProviders(res.data)
    } catch (error) {
      console.error('Error loading providers:', error)
    } finally {
      setLoading(false)
    }
  }

  const openModal = (provider = null) => {
    if (provider) {
      setEditingProvider(provider)
      setFormData({
        name: provider.name,
        cbu: provider.cbu || '',
        phone: provider.phone || '',
        email: provider.email || '',
        address: provider.address || '',
        city: provider.city || ''
      })
    } else {
      setEditingProvider(null)
      setFormData({
        name: '',
        cbu: '',
        phone: '',
        email: '',
        address: '',
        city: ''
      })
    }
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingProvider) {
        await providerApi.update(editingProvider.id, formData)
        toast.success('Proveedor actualizado correctamente')
      } else {
        await providerApi.create(formData)
        toast.success('Proveedor creado correctamente')
      }
      setShowModal(false)
      loadProviders()
    } catch (error) {
      console.error('Error saving provider:', error)
      toast.error(error.userMessage || 'Error al guardar el proveedor')
    }
  }

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar este proveedor?')) {
      try {
        await providerApi.delete(id)
        toast.success('Proveedor eliminado correctamente')
        loadProviders()
      } catch (error) {
        console.error('Error deleting provider:', error)
        toast.error(error.userMessage || 'Error al eliminar el proveedor')
      }
    }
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
        <h2>Proveedores</h2>
        <button className="btn btn-primary" onClick={() => openModal()}>
          + Nuevo Proveedor
        </button>
      </div>

      <div className="card">
        {providers.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>CBU</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Ciudad</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {providers.map(provider => (
                <tr key={provider.id}>
                  <td>{provider.name}</td>
                  <td>{provider.cbu || '-'}</td>
                  <td>{provider.phone || '-'}</td>
                  <td>{provider.email || '-'}</td>
                  <td>{provider.city || '-'}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => openModal(provider)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(provider.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No hay proveedores registrados</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProvider ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>CBU</label>
                <input
                  type="text"
                  value={formData.cbu}
                  onChange={e => setFormData({...formData, cbu: e.target.value})}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Ciudad</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProvider ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Providers
