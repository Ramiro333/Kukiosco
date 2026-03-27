import { useState, useEffect } from 'react'
import { saleApi, productApi } from '../api'
import { useAuth } from '../context/AuthContext'

function Sales() {
  const { user } = useAuth()
  const [sales, setSales] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPOS, setShowPOS] = useState(false)
  const [cart, setCart] = useState([])
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [clientInfo, setClientInfo] = useState({ name: '', document: '', address: '' })
  const [generateInvoice, setGenerateInvoice] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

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
      alert('El carrito está vacío')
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
      alert(`Venta creada exitosamente!\nTotal: $${res.data.total.toFixed(2)}`)
      setCart([])
      setShowPOS(false)
      loadData()
    } catch (error) {
      console.error('Error creating sale:', error)
      alert(error.userMessage || 'Error al crear la venta')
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
        <button className="btn btn-success" onClick={() => setShowPOS(true)}>
          + Nueva Venta
        </button>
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
                <h4>Carrito</h4>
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
    </div>
  )
}

export default Sales
