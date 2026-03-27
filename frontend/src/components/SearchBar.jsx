import { useState, useEffect } from 'react'
import { searchApi } from '../api'
import { useNavigate } from 'react-router-dom'

function SearchBar() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ products: [], categories: [] })
  const [loading, setLoading] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const search = async () => {
      if (query.trim().length < 2) {
        setResults({ products: [], categories: [] })
        return
      }
      setLoading(true)
      try {
        const response = await searchApi.globalSearch(query)
        setResults(response.data)
      } catch (error) {
        console.error('Search error:', error)
      } finally {
        setLoading(false)
      }
    }

    const debounce = setTimeout(search, 300)
    return () => clearTimeout(debounce)
  }, [query])

  const handleProductClick = (productId) => {
    setShowResults(false)
    setQuery('')
    navigate('/products')
  }

  const handleCategoryClick = (categoryId) => {
    setShowResults(false)
    setQuery('')
    navigate('/categories')
  }

  return (
    <div style={{ position: 'relative', width: '300px' }}>
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value)
          setShowResults(true)
        }}
        onFocus={() => setShowResults(true)}
        placeholder="Buscar productos..."
        style={{
          width: '100%',
          padding: '10px 12px',
          border: '1px solid #e5e7eb',
          borderRadius: '6px',
          fontSize: '0.9rem',
          background: '#f8fafc'
        }}
      />
      
      {showResults && query.length >= 2 && (
        <div style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '6px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
          maxHeight: '400px',
          overflow: 'auto',
          zIndex: 1000
        }}>
          {loading ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
              Buscando...
            </div>
          ) : results.products?.length === 0 && results.categories?.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
              No se encontraron resultados
            </div>
          ) : (
            <>
              {results.categories?.length > 0 && (
                <div style={{ padding: '10px', borderBottom: '1px solid #e5e7eb' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '8px', fontWeight: '600' }}>
                    CATEGORÍAS
                  </div>
                  {results.categories.map(cat => (
                    <div
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.id)}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        color: '#374151'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                      onMouseLeave={(e) => e.target.style.background = 'transparent'}
                    >
                      {cat.name}
                    </div>
                  ))}
                </div>
              )}
              
              {results.products?.length > 0 && (
                <div style={{ padding: '10px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '8px', fontWeight: '600' }}>
                    PRODUCTOS
                  </div>
                  {results.products.map(prod => (
                    <div
                      key={prod.id}
                      onClick={() => handleProductClick(prod.id)}
                      style={{
                        padding: '8px 12px',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#f1f5f9'}
                      onMouseLeave={(e) => e.target.style.background = 'transparent'}
                    >
                      <div>
                        <div style={{ fontWeight: '500', color: '#1e293b' }}>{prod.name}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{prod.sku || prod.barCode}</div>
                      </div>
                      <div style={{ color: '#2563eb', fontWeight: '600' }}>
                        ${prod.salePrice?.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchBar