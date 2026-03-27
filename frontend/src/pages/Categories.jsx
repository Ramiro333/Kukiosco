import { useState, useEffect } from 'react'
import { categoryApi } from '../api'
import toast from 'react-hot-toast'

function Categories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const res = await categoryApi.getAll()
      setCategories(res.data)
    } catch (error) {
      console.error('Error loading categories:', error)
    } finally {
      setLoading(false)
    }
  }

  const openModal = (category = null) => {
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name,
        description: category.description || ''
      })
    } else {
      setEditingCategory(null)
      setFormData({
        name: '',
        description: ''
      })
    }
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingCategory) {
        await categoryApi.update(editingCategory.id, formData)
        toast.success('Categoría actualizada correctamente')
      } else {
        await categoryApi.create(formData)
        toast.success('Categoría creada correctamente')
      }
      setShowModal(false)
      loadCategories()
    } catch (error) {
      console.error('Error saving category:', error)
      toast.error(error.userMessage || 'Error al guardar la categoría')
    }
  }

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro de eliminar esta categoría?')) {
      try {
        await categoryApi.delete(id)
        toast.success('Categoría eliminada correctamente')
        loadCategories()
      } catch (error) {
        console.error('Error deleting category:', error)
        toast.error(error.userMessage || 'Error al eliminar la categoría')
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
        <h2>Categorías</h2>
        <button className="btn btn-primary" onClick={() => openModal()}>
          + Nueva Categoría
        </button>
      </div>

      <div className="card">
        {categories.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(category => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.description || '-'}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => openModal(category)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(category.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No hay categorías registradas</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}</h3>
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
                <label>Descripción</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCategory ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Categories
