import { useState, useEffect } from 'react'
import { saleApi, productApi, categoryApi, providerApi } from '../api'
import { useAuth } from '../context/AuthContext'
import ProductEditModal from '../components/ProductEditModal'
import toast from 'react-hot-toast'

function Sales() {
  const { user } = useAuth()
  const { isAdmin } = useAuth()
  const [sales, setSales] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPOS, setShowPOS] = useState(false)
  const [showProductSearch, setShowProductSearch] = useState(false)
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [clientInfo, setClientInfo] = useState({ name: '', document: '', address: '' })
  const [generateInvoice, setGenerateInvoice] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchType, setSearchType] = useState('name')
  const [sortBy, setSortBy] = useState('name')
  const [editingProduct, setEditingProduct] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [salesRes, productsRes] = await Promise.all([
        saleApi.getAll(),
        productApi.getActive()
      ])
      setSales(salesRes.data)
      setProducts(productsRes.data)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = (product) => {
    const existing = cart.find(item => item.productId === product.id)
    if (existing) {
      setCart(cart.map(item =>
        item.productId === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, {
        productId: product.id,
        name: product.name,
        price: product.salePrice,
        quantity: 1,
        stock: product.stockQuantity
      }])
    }
  }

  const updateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId)
    } else {
      setCart(cart.map(item =>
        item.productId === productId
          ? { ...item, quantity: newQuantity }
          : item
      ))
    }
  }

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.productId !== productId))
  }

  const clearCart = () => {
    if (cart.length === 0) return
    if (confirm('¿Estás seguro de vaciar el carrito?')) {
      setCart([])
    }
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setShowEditModal(true)
  }

  const handleDeleteProduct = async (productId) => {
    if (confirm('¿Estás seguro de eliminar este producto?')) {
      try {
        await productApi.delete(productId)
        toast.success('Producto eliminado correctamente')
        loadData()
      } catch (error) {
        console.error('Error deleting product:', error)
        toast.error(error.userMessage || 'Error al eliminar el producto')
      }
    }
  }

  const handleSaveProduct = async (formData) => {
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
      await productApi.update(editingProduct.id, data)
      toast.success('Producto actualizado correctamente')
      setShowEditModal(false)
      setEditingProduct(null)
      loadData()
    } catch (error) {
      console.error('Error saving product:', error)
      toast.error(error.userMessage || 'Error al guardar el producto')
    }
  }

  const getFilteredProducts = () => {
    let filtered = products
    
    if (searchTerm) {
      if (searchType === 'name') {
        filtered = filtered.filter(p => p.name?.toLowerCase().includes(searchTerm.toLowerCase()))
      } else if (searchType === 'sku') {
        filtered = filtered.filter(p => p.sku?.toLowerCase().includes(searchTerm.toLowerCase()))
      } else if (searchType === 'barcode') {
        filtered = filtered.filter(p => p.barCode?.toLowerCase().includes(searchTerm.toLowerCase()))
      }
    }

    if (sortBy === 'name') {
      filtered = [...filtered].sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    } else if (sortBy === 'stock') {
      filtered = [...filtered].sort((a, b) => (b.stockQuantity || 0) - (a.stockQuantity || 0))
    }

    return filtered
  }

  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  const calculateTax = () => {
    return calculateSubtotal() * 0.21
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax()
  }

  const handleCheckout = async () => {
    if (cart.length === 0) {
      toast.error('El carrito está vacío')
      return
    }

    try {
      const saleData = {
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        })),
        paymentMethod: paymentMethod,
        generateInvoice: generateInvoice,
        clientInfo: generateInvoice ? clientInfo : null,
        userId: user?.id
      }

      const res = await saleApi.create(saleData)
      toast.success(`¡Venta creada! Total: $${res.data.total.toFixed(2)}`)
      setCart([])
      setShowPOS(false)
      loadData()
    } catch (error) {
      console.error('Error creating sale:', error)
      toast.error(error.userMessage || 'Error al crear la venta')
    }
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
      year: 'numeric',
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
        <h2>Ventas</h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="btn" onClick={() => setShowProductSearch(true)}>
            🔍 Buscar Productos
          </button>
          <button className="btn btn-success" onClick={() => setShowPOS(true)}>
            + Nueva Venta
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Historial de Ventas</h3>
        {sales.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fecha</th>
                <th>Subtotal</th>
                <th>IVA (21%)</th>
                <th>Total</th>
                <th>Método de Pago</th>
                <th>Factura</th>
              </tr>
            </thead>
            <tbody>
              {sales.map(sale => (
                <tr key={sale.id}>
                  <td>#{sale.id}</td>
                  <td>{formatDate(sale.saleDate)}</td>
                  <td>{formatCurrency(sale.subtotal)}</td>
                  <td>{formatCurrency(sale.taxAmount)}</td>
                  <td><strong>{formatCurrency(sale.total)}</strong></td>
                  <td>{sale.paymentMethod}</td>
                  <td>{sale.invoiceNumber || '-'}</td>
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

      {showPOS && (
        <div className="modal-overlay" onClick={() => setShowPOS(false)}>
          <div className="modal" style={{ maxWidth: '900px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nuevo Pedido</h3>
              <button className="modal-close" onClick={() => setShowPOS(false)}>&times;</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '20px' }}>
              <div>
                <div className="form-group">
                  <input
                    type="text"
                    placeholder="Buscar producto por nombre o SKU..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', maxHeight: '300px', overflowY: 'auto' }}>
                  {filteredProducts.map(product => (
                    <div
                      key={product.id}
                      onClick={() => addToCart(product)}
                      style={{
                        padding: '10px',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background: 'white'
                      }}
                    >
                      <div style={{ fontWeight: '500' }}>{product.name}</div>
                      <div style={{ color: 'var(--secondary)', fontSize: '0.85rem' }}>
                        {product.sku}
                      </div>
                      <div style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                        {formatCurrency(product.salePrice)}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: product.stockQuantity < 10 ? 'var(--danger)' : 'var(--success)' }}>
                        Stock: {product.stockQuantity}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4>Carrito</h4>
                  {cart.length > 0 && (
                    <button 
                      onClick={clearCart}
                      style={{ 
                        background: 'var(--danger)', 
                        color: 'white', 
                        border: 'none', 
                        padding: '5px 10px', 
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      🗑️ Vaciar
                    </button>
                  )}
                </div>
                {cart.length === 0 ? (
                  <p style={{ color: 'var(--secondary)' }}>Carrito vacío</p>
                ) : (
                  <>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      {cart.map(item => (
                        <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                          <div>
                            <div style={{ fontWeight: '500' }}>{item.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                              <span>{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                              <span style={{ color: 'var(--secondary)', fontSize: '0.85rem' }}>
                                x {formatCurrency(item.price)}
                              </span>
                            </div>
                          </div>
                          <div>
                            <div>{formatCurrency(item.price * item.quantity)}</div>
                            <button
                              onClick={() => removeFromCart(item.productId)}
                              style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '2px solid var(--dark)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Subtotal:</span>
                        <span>{formatCurrency(calculateSubtotal())}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>IVA (21%):</span>
                        <span>{formatCurrency(calculateTax())}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '1.2rem' }}>
                        <span>Total:</span>
                        <span>{formatCurrency(calculateTotal())}</span>
                      </div>
                    </div>
                  </>
                )}
                <div className="form-group" style={{ marginTop: '15px' }}>
                  <label>Método de Pago</label>
                  <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                    <option value="CASH">Efectivo</option>
                    <option value="DEBIT">Tarjeta de Débito</option>
                    <option value="CREDIT">Tarjeta de Crédito</option>
                    <option value="TRANSFER">Transferencia</option>
                    <option value="QR">Pago QR</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={generateInvoice}
                      onChange={e => setGenerateInvoice(e.target.checked)}
                    /> Generar Factura
                  </label>
                </div>
                {generateInvoice && (
                  <>
                    <div className="form-group">
                      <label>Nombre del Cliente</label>
                      <input
                        type="text"
                        value={clientInfo.name}
                        onChange={e => setClientInfo({...clientInfo, name: e.target.value})}
                      />
                    </div>
                    <div className="form-group">
                      <label>Documento (DNI/CUIT)</label>
                      <input
                        type="text"
                        value={clientInfo.document}
                        onChange={e => setClientInfo({...clientInfo, document: e.target.value})}
                      />
                    </div>
                  </>
                )}
                <button
                  className="btn btn-success"
                  style={{ width: '100%', marginTop: '10px' }}
                  onClick={handleCheckout}
                  disabled={cart.length === 0}
                >
                  Cobrar {formatCurrency(calculateTotal())}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showProductSearch && (
        <div className="modal-overlay" onClick={() => setShowProductSearch(false)}>
          <div className="modal" style={{ maxWidth: '800px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Buscar Productos</h3>
              <button className="modal-close" onClick={() => setShowProductSearch(false)}>&times;</button>
            </div>
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{ width: '100%', padding: '10px' }}
                  />
                </div>
                <select 
                  value={searchType} 
                  onChange={e => setSearchType(e.target.value)}
                  style={{ padding: '10px' }}
                >
                  <option value="name">Por Nombre</option>
                  <option value="sku">Por SKU</option>
                  <option value="barcode">Por Código de Barras</option>
                </select>
                <select 
                  value={sortBy} 
                  onChange={e => setSortBy(e.target.value)}
                  style={{ padding: '10px' }}
                >
                  <option value="name">Ordenar por Nombre</option>
                  <option value="stock">Ordenar por Stock</option>
                </select>
              </div>
              
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>SKU</th>
                      <th>Código</th>
                      <th>Precio</th>
                      <th>Stock</th>
                      <th>Categoría</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getFilteredProducts().map(product => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.sku || '-'}</td>
                        <td>{product.barCode || '-'}</td>
                        <td>{formatCurrency(product.salePrice)}</td>
                        <td style={{ color: product.stockQuantity < 10 ? 'var(--danger)' : 'var(--success)' }}>
                          {product.stockQuantity}
                        </td>
                        <td>{product.categoryName || '-'}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '5px' }}>
                            <button 
                              className="btn btn-sm btn-primary"
                              onClick={() => {
                                addToCart(product)
                                setShowProductSearch(false)
                              }}
                              title="Agregar al carrito"
                            >
                              +
                            </button>
                            {isAdmin() && (
                              <>
                                <button 
                                  className="btn btn-sm"
                                  onClick={() => handleEditProduct(product)}
                                  title="Editar"
                                >
                                  ✏️
                                </button>
                                <button 
                                  className="btn btn-sm"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  title="Eliminar"
                                  style={{ color: 'var(--danger)' }}
                                >
                                  🗑️
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {getFilteredProducts().length === 0 && (
                  <p style={{ textAlign: 'center', padding: '20px', color: 'var(--secondary)' }}>
                    No se encontraron productos
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditModal && editingProduct && (
        <ProductEditModal 
          product={editingProduct} 
          onSave={handleSaveProduct}
          onClose={() => {
            setShowEditModal(false)
            setEditingProduct(null)
          }}
        />
      )}
    </div>
  )
}

export default Sales
