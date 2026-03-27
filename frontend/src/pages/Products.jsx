import { useState, useEffect } from 'react'
import { productApi, providerApi, categoryApi } from '../api'
import SearchBar from '../components/SearchBar'
import toast from 'react-hot-toast'

function Products() {
  const [products, setProducts] = useState([])
  const [providers, setProviders] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    barCode: '',
    salePrice: '',
    purchasePrice: '',
    stockQuantity: 0,
    minStockLevel: 5,
    taxIncluded: true,
    providerId: '',
    categoryId: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [productsRes, providersRes, categoriesRes] = await Promise.all([
        productApi.getAll(),
        providerApi.getActive(),
        categoryApi.getAll()
      ])
      setProducts(productsRes.data)
      setProviders(providersRes.data)
      setCategories(categoriesRes.data)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const openModal = (product = null) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name,
        sku: product.sku,
        barCode: product.barCode || '',
        salePrice: product.salePrice,
        purchasePrice: product.purchasePrice || '',
        stockQuantity: product.stockQuantity,
        minStockLevel: product.minStockLevel,
        taxIncluded: product.taxIncluded,
        providerId: product.providerId || '',
        categoryId: product.categoryId || ''
      })
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        sku: '',
        barCode: '',
        salePrice: '',
        purchasePrice: '',
        stockQuantity: 0,
        minStockLevel: 5,
        taxIncluded: true,
        providerId: '',
        categoryId: ''
      })
    }
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const data = {
        name: formData.name,
        sku: formData.sku,
        barCode: formData.barCode,
        salePrice: parseFloat(formData.salePrice),
        purchasePrice: formData.purchasePrice ? parseFloat(formData.purchasePrice) : null,
        stockQuantity: parseInt(formData.stockQuantity),
        minStockLevel: parseInt(formData.minStockLevel),
        taxIncluded: formData.taxIncluded,
        providerId: formData.providerId ? parseInt(formData.providerId) : null,
        categoryId: formData.categoryId ? parseInt(formData.categoryId) : null
      }

      if (editingProduct) {
        await productApi.update(editingProduct.id, data)
        toast.success('Producto actualizado correctamente')
      } else {
        await productApi.create(data)
        toast.success('Producto creado correctamente')
      }
      setShowModal(false)
      loadData()
    } catch (error) {
      console.error('Error saving product:', error)
      toast.error(error.userMessage || 'Error al guardar el producto')
    }
  }

  const handleToggleActive = async (id, currentActive) => {
    try {
      if (currentActive) {
        await productApi.delete(id)
        toast.success('Producto desactivado')
      } else {
        await productApi.activate(id)
        toast.success('Producto activado')
      }
      loadData()
    } catch (error) {
      console.error('Error toggling product:', error)
      toast.error(error.userMessage || 'Error al cambiar estado del producto')
    }
  }

  const handleDelete = async (id) => {
    try {
      await productApi.delete(id)
      toast.success('Producto eliminado correctamente')
      loadData()
    } catch (error) {
      console.error('Error deleting product:', error)
      toast.error(error.userMessage || 'Error al eliminar el producto')
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS'
    }).format(value)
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
        <h2>Productos</h2>
        <button className="btn btn-primary" onClick={() => openModal()}>
          + Nuevo Producto
        </button>
      </div>

      <SearchBar />

      <div className="card">
        {products.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Nombre</th>
                <th>Precio Venta</th>
                <th>Stock</th>
                <th>Categoría</th>
                <th>Proveedor</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map(product => (
                <tr key={product.id}>
                  <td>{product.sku}</td>
                  <td>{product.name}</td>
                  <td>{formatCurrency(product.salePrice)}</td>
                  <td>
                    <span className={`badge ${product.lowStock ? 'badge-warning' : 'badge-success'}`}>
                      {product.stockQuantity} uds
                    </span>
                  </td>
                    <td>{product.categoryName || '-'}</td>
                    <td>{product.providerName || '-'}</td>
                    <td>
                      <button className="btn btn-secondary" onClick={() => openModal(product)}>
                        Editar
                      </button>
                      <button 
                        className={`btn ${product.active ? 'btn-danger' : 'btn-success'}`} 
                        onClick={() => handleToggleActive(product.id, product.active)}
                        style={{ marginLeft: '5px' }}
                      >
                        {product.active ? 'Desactivar' : 'Activar'}
                      </button>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No hay productos registrados</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h3>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>SKU</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={e => setFormData({...formData, sku: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Código de Barras</label>
                  <input
                    type="text"
                    value={formData.barCode}
                    onChange={e => setFormData({...formData, barCode: e.target.value})}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Precio de Venta *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salePrice}
                    onChange={e => setFormData({...formData, salePrice: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Precio de Compra</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.purchasePrice}
                    onChange={e => setFormData({...formData, purchasePrice: e.target.value})}
                  />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    value={formData.stockQuantity}
                    onChange={e => setFormData({...formData, stockQuantity: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Stock Mínimo</label>
                  <input
                    type="number"
                    value={formData.minStockLevel}
                    onChange={e => setFormData({...formData, minStockLevel: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>IVA Incluido</label>
                  <select
                    value={formData.taxIncluded}
                    onChange={e => setFormData({...formData, taxIncluded: e.target.value === 'true'})}
                  >
                    <option value="true">Sí</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Categoría</label>
                  <select
                    value={formData.categoryId}
                    onChange={e => setFormData({...formData, categoryId: e.target.value})}
                  >
                    <option value="">Seleccionar...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Proveedor</label>
                  <select
                    value={formData.providerId}
                    onChange={e => setFormData({...formData, providerId: e.target.value})}
                  >
                    <option value="">Seleccionar...</option>
                    {providers.map(prov => (
                      <option key={prov.id} value={prov.id}>{prov.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Products
