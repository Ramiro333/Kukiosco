import { useState, useEffect } from 'react'
import { categoryApi, providerApi } from '../api'
import toast from 'react-hot-toast'

function ProductEditModal({ product, onSave, onClose }) {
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
  const [categories, setCategories] = useState([])
  const [providers, setProviders] = useState([])

  useEffect(() => {
    loadOptions()
    if (product) {
      setFormData({
        name: product.name || '',
        sku: product.sku || '',
        barCode: product.barCode || '',
        salePrice: product.salePrice || '',
        purchasePrice: product.purchasePrice || '',
        stockQuantity: product.stockQuantity || 0,
        minStockLevel: product.minStockLevel || 5,
        taxIncluded: product.taxIncluded !== false,
        providerId: product.providerId || '',
        categoryId: product.categoryId || ''
      })
    }
  }, [product])

  const loadOptions = async () => {
    try {
      const [cats, provs] = await Promise.all([
        categoryApi.getAll(),
        providerApi.getActive()
      ])
      setCategories(cats.data)
      setProviders(provs.data)
    } catch (error) {
      console.error('Error loading options:', error)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Editar Producto</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit} style={{ padding: '20px' }}>
          <div className="form-group">
            <label>Nombre *</label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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
          </div>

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

          <div className="form-group">
            <label>
              <input
                type="checkbox"
                checked={formData.taxIncluded}
                onChange={e => setFormData({...formData, taxIncluded: e.target.checked})}
              />
              {' '}IVA Incluido
            </label>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              Guardar
            </button>
            <button type="button" className="btn" onClick={onClose}>
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ProductEditModal