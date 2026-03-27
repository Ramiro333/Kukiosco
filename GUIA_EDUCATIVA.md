# KUKIOSCO - Guía Educativa para Estudiantes

## Introducción

Este documento explica el proyecto KUKIOSCO desde una perspectiva educativa, ideal para estudiantes de Ingeniería en Sistemas que están aprendiendo desarrollo de software.

---

## 1. Arquitectura General del Sistema

### ¿Por qué usar una arquitectura cliente-servidor?

```
┌─────────────────────┐         ┌─────────────────────┐
│     FRONTEND        │ ──────► │      BACKEND        │
│   (React + Vite)    │  HTTP   │  (Spring Boot)      │
│                     │ ◄────── │                     │
│   Navegador del    │  JSON   │   Servidor Java     │
│   usuario           │         │                     │
└─────────────────────┘         └─────────────────────┘
                                        │
                                        ▼
                                 ┌─────────────┐
                                 │   SQLite    │
                                 │ (Base de    │
                                 │  datos)     │
                                 └─────────────┘
```

**Analogía del restaurant:**
- El **Mesero** (Frontend) toma el pedido del cliente
- El **Cocinero** (Backend) prepara la comida
- El ** cuaderno de pedidos** (API REST) es la comunicación entre ambos
- El **libro de recetas** (Base de datos) guarda todas las instrucciones

---

## 2. Tecnologías Utilizadas y Por Qué

### Backend: Java + Spring Boot

**¿Por qué Java?**
- Orientado a objetos desde su nacimiento (1995)
- Máquina Virtual (JVM) = funciona en cualquier dispositivo
- Typing estático = menos errores en tiempo de ejecución
- Gran ecosistema empresarial

**¿Por qué Spring Boot?**
```java
// ANTES (Java tradicional): 50 líneas de configuración
// DESPUÉS (Spring Boot): 1 línea
@SpringBootApplication
public class KukioscoApplication {}
```

Spring Boot automatiza la configuración y permite enfocarse en la lógica de negocio.

### Frontend: React

**¿Por qué React?**
- Componentes reutilizables = código más limpio
- Virtual DOM = rápido
- Unidireccional = fácil de debuguear

```jsx
// Un componente de React es simplemente una función que retorna HTML
function Boton({ texto, onClick }) {
  return <button onClick={onClick}>{texto}</button>
}
```

### Base de Datos: SQLite

**¿Por qué SQLite?**
- Embebida = no necesita servidor separado
- Un solo archivo = fácil de respaldar
- Perfecta para aprendizaje y proyectos pequeños

---

## 3. Estructura del Proyecto (Modelo-Vista-Controlador)

### MVC - El patrón más importante

```
┌─────────────────────────────────────────────────────────────┐
│                      ARQUITECTURA MVC                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   USUARIO                                                   │
│      │                                                      │
│      ▼                                                      │
│   CONTROLLER (Recibe pedidos)                               │
│      │                                                      │
│      ├──► SERVICE (Lógica de negocio)                      │
│      │        │                                            │
│      │        ▼                                            │
│      │   REPOSITORY (Acceso a datos)                       │
│      │        │                                            │
│      │        ▼                                            │
│      │   MODEL/Entity (Tabla en la BD)                     │
│      │                                                      │
│      ▼                                                      │
│   RESPONSE (Devuelve resultado al usuario)                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Analogía del MVC

Imagina que eres un **chef** en un restaurant:

1. **El Cliente** pide una hamburguesa (Request)
2. **El Mesero** (Controller) recibe el pedido
3. **El Chef** (Service) decide cómo prepararla
4. **El Refrigerio** (Repository) tiene los ingredientes
5. **La Carne, Pan, Lechuga** (Model/Entity) son los datos
6. **El Mesero** devuelve la hamburguesa (Response)

---

## 4. Modelos/Entidades - La base de datos en código

### ¿Qué es una entidad?

Una entidad es una clase Java que representa una tabla en la base de datos.

```java
// backend/src/main/java/com/kukiosco/model/Product.java

@Entity  // ← Le dice a Spring: "Esta clase es una tabla"
public class Product {
    
    @Id  // ← Esta es la clave primaria
    @GeneratedValue  // ← Se genera automáticamente
    private Long id;
    
    private String name;      // columna: name
    private String sku;       // columna: sku
    private BigDecimal salePrice;  // columna: sale_price
    
    @ManyToOne  // ← Relación muchos a uno
    private Category category;
    
    // Getters y Setters...
}
```

### ¿Por qué usar @ManyToOne, @OneToMany?

```
┌──────────────┐       ┌──────────────┐
│   PRODUCT    │       │  CATEGORY   │
├──────────────┤       ├──────────────┤
│ id           │       │ id           │
│ name         │       │ name         │
│ category_id  │──────►│ description  │
│ (FK)         │       │              │
└──────────────┘       └──────────────┘

Un producto pertenece a UNA categoría (ManyToOne)
Una categoría tiene MUCHOS productos (OneToMany)
```

### Modelo de datos del proyecto

```
┌─────────┐     ┌─────────────┐     ┌─────────┐
│  USER   │     │   PRODUCT   │     │  SALE   │
├─────────┤     ├─────────────┤     ├─────────┤
│ id      │     │ id          │     │ id      │
│ name    │     │ name        │     │ date    │
│ username│     │ price       │     │ total   │
│ password│     │ stock       │     │ shift_id│ ◄──┐
│ role_id │────►│ category_id│     └─────────┘   │
└─────────┘     │ provider_id│                    │
               └─────────────┘                    │
                   │                               │
                   ▼                               │
              ┌──────────┐     ┌────────────┐      │
              │CATEGORY │     │  PROVIDER  │      │
              ├──────────┤     ├────────────┤      │
              │ id       │     │ id         │      │
              │ name     │     │ name       │      │
              └──────────┘     │ cbu        │      │
                              └────────────┘      │
                                                   │
                                    ┌────────────┐ │
                                    │   SHIFT    │ │
                                    ├────────────┤ │
                                    │ id         │ │
                                    │ user_id    │─┘
                                    │ start_time │
                                    │ end_time   │
                                    │ status     │
                                    └────────────┘
```

---

## 5. Repositorios - El acceso a datos

### ¿Qué es un Repository?

```java
// backend/src/main/java/com/kukiosco/repository/ProductRepository.java

@Repository  // ← Spring la detecta automáticamente
public interface ProductRepository extends JpaRepository<Product, Long> {
    // JpaRepository ya proporciona:
    // - findAll()     → SELECT * FROM products
    // - findById(id)  → SELECT * FROM products WHERE id = ?
    // - save(product) → INSERT o UPDATE
    // - deleteById(id)→ DELETE
    
    // Métodos personalizados:
    List<Product> findByActiveTrue();  // WHERE active = true
    List<Product> findByCategoryId(Long categoryId);  // JOIN
    List<Product> findLowStockProducts();  // WHERE stock < min_stock
}
```

**¿Por qué interface y no clase?**
- Spring Data JPA crea la implementación automáticamente
- Menos código repetitivo
- Más legible

---

## 6. Servicios - La lógica de negocio

### ¿Por qué separar la lógica?

```
❌ MAL: Todo en el Controller
@PostMapping("/products")
public Product createProduct(Product product) {
    // validación
    // lógica de negocio
    // guardado en BD
    // respuesta
    // Enviar email?
    // Log?
    return product;
}

✅ BUENO: Responsabilidades separadas
@Controller → Recibir pedido
Service → Procesar lógica
Repository → Guardar datos
```

### Ejemplo de Service

```java
@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    // Inyección de dependencias (constructor)
    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Product save(Product product) {
        // 1. Validar datos
        validateProduct(product);
        
        // 2. Procesar lógica
        product.setActive(true);
        
        // 3. Guardar (el Repository hace el SQL)
        return productRepository.save(product);
    }

    private void validateProduct(Product product) {
        if (product.getName() == null || product.getName().isEmpty()) {
            throw new IllegalArgumentException("El nombre no puede estar vacío");
        }
    }
}
```

### ¿Por qué @Transactional?

```java
// Imagina una transferencia bancaria:
// 1. Debitar de cuenta A
// 2. Creditar a cuenta B
// 3. Registrar en日志

// Si falla en el paso 2, ¿qué pasa con el 1?
// @Transactional asegura que TODO se ejecute o NADA
@Transactional
public void transferencia(Cuenta origen, Cuenta destino, BigDecimal monto) {
    origen.debitar(monto);      // Si esto falla...
    destino.creditar(monto);  // ...esto no se ejecuta
    log.registrar("transferencia");  // y esto tampoco
}
```

---

## 7. Controladores - La puerta de entrada

### ¿Qué es una API REST?

REST = **RE**presentational **S**tate **T**ransfer

```
┌────────────────────────────────────────────────────┐
│                    API REST                        │
├────────────────────────────────────────────────────┤
│                                                    │
│  GET    /api/products     → Obtener todos         │
│  GET    /api/products/1   → Obtener uno           │
│  POST   /api/products     → Crear nuevo           │
│  PUT    /api/products/1   → Actualizar uno        │
│  DELETE /api/products/1   → Eliminar uno          │
│                                                    │
│  Verbos HTTP:                                      │
│  - GET   = Consultar                               │
│  - POST  = Crear                                   │
│  - PUT   = Reemplazar (actualizar todo)            │
│  - PATCH = Actualizar parcialmente                │
│  - DELETE = Eliminar                               │
│                                                    │
└────────────────────────────────────────────────────┘
```

### Ejemplo de Controller

```java
@RestController  // ← Devuelve JSON, no HTML
@RequestMapping("/api/products")  // ← URL base
@CrossOrigin(origins = "*")  // ← Permite llamadas desde cualquier lado
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping  // ← GET /api/products
    public List<ProductResponse> getAllProducts() {
        // 1. Llama al service
        List<Product> products = productService.findAll();
        
        // 2. Convierte a DTO ( Data Transfer Object)
        return products.stream()
            .map(ProductResponse::fromEntity)
            .collect(Collectors.toList());
    }

    @PostMapping  // ← POST /api/products
    public ResponseEntity<ProductResponse> createProduct(
            @RequestBody ProductRequest request) {  // ← Recibe JSON
        
        try {
            Product saved = productService.saveFromRequest(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                .body(ProductResponse.fromEntity(saved));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
```

---

## 8. DTOs - Mejorando la comunicación

### ¿Qué es un DTO?

```java
// ProductRequest: Lo que el FRONTEND envía al BACKEND
public class ProductRequest {
    private String name;
    private String sku;
    private BigDecimal salePrice;
    private Long providerId;    // ← Solo envía el ID, no el objeto entero
    private Long categoryId;    // ← Esto simplifica el JSON
    // getters y setters
}

// ProductResponse: Lo que el BACKEND envía al FRONTEND
public class ProductResponse {
    private Long id;
    private String name;
    private String providerName;  // ← Incluye nombres relacionados
    private String categoryName;
    private BigDecimal salePrice;
    // getters
}
```

### ¿Por qué no usar la entidad directamente?

```json
// ❌ MAL: Devolver la entidad directamente
{
  "id": 1,
  "name": "Coca Cola",
  "provider": {
    "id": 2,
    "name": "Coca Cola FEMSA",
    "cbu": "1234567890123456789012",  // ⚠️ Información sensible
    "bankAccount": "cta ahorro..."    // ⚠️ No necesitas esto
  }
}

// ✅ BIEN: DTO con solo lo necesario
{
  "id": 1,
  "name": "Coca Cola",
  "providerId": 2,
  "providerName": "Coca Cola FEMSA"
}
```

---

## 9. Spring Security - Protegiendo la aplicación

### Conceptos básicos

```
┌─────────────────────────────────────────────────────────────┐
│                 SPRING SECURITY                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  AUTENTICACIÓN (¿Quién eres?)                               │
│  └─ Verificar identidad (usuario + contraseña)              │
│  └─ Login → "Soy admin, mi contraseña es admin123"         │
│                                                             │
│  AUTORIZACIÓN (¿Qué puedes hacer?)                          │
│  └─ Verificar permisos                                     │
│  └─ "Los ADMIN pueden todo, EMPLOYEE solo leer productos"  │
│                                                             │
│  ROLES:                                                     │
│  └─ ADMIN    → Acceso total                                 │
│  └─ EMPLOYEE → Acceso limitado                             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Contraseñas seguras con BCrypt

```java
// Las contraseñas NUNCA se guardan texto plano
// "admin123" → "$2a$10$l5PJJvbn2kKTNPXFDSwzoOe..."

// ¿Por qué?
// - Si alguien roba la BD, no ve las contraseñas
// - BCrypt añade "salt" (caracteres aleatorios) para que
//   la misma contraseña genere hash diferente cada vez
```

---

## 10. Frontend: React + Context API

### ¿Por qué React?

```jsx
// Componentización: Bloques reutilizables
function App() {
  return (
    <div>
      <Navbar />
      <Sidebar />
      <Content />
      <Footer />
    </div>
  )
}
```

### Context API - Gestión de estado global

```jsx
// AuthContext.jsx - Maneja el usuario actual en toda la app

// 1. Crear el contexto
const AuthContext = createContext(null)

// 2. Proveer el estado
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  const login = async (username, password) => {
    // Llama al backend, guarda el usuario
    setUser(response.data)
  }

  // 3. Exponer funciones al resto de la app
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

// 4. Usar en cualquier componente
function Dashboard() {
  const { user } = useAuth()  // ← Hook para acceder al contexto
  return <h1>Bienvenido {user.name}</h1>
}
```

### Axios - Cliente HTTP

```javascript
// api/index.js - Configuración centralizada

const api = axios.create({
  baseURL: '/api',  // Todas las llamadas van a /api/...
  headers: { 'Content-Type': 'application/json' }
})

// Interceptor: manejo centralizado de errores
api.interceptors.response.use(
  response => response,
  error => {
    // 401 → "Credenciales incorrectas"
    // 404 → "No encontrado"
    // 500 → "Error del servidor"
    return Promise.reject(error)
  }
)

// Endpoints organizados
export const productApi = {
  getAll: () => api.get('/products'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`)
}
```

---

## 11. Patrones de Diseño Utilizados

### Patron 1: Service Layer

```java
// Separa la lógica de negocio del acceso a datos
// Controller → Service → Repository → Entity
```

**Analogía:** El chef no va al refrigeradordirectamente, tiene un ayudante que se lo trae.

---

### Patron 2: DTO (Data Transfer Object)

```java
// Request → Service → Response
// Separa lo que entra de lo que sale
```

**Analogía:** El mesero recibe el pedido (Request) y trae el plato (Response), pero no muestra la receta al cliente.

---

### Patron 3: Repository

```java
// Interface que Spring implementa automáticamente
// Métodos: findAll, findById, save, delete
```

**Analogía:** Un librarian que sabe dónde está cada libro.

---

### Patron 4: Inyección de Dependencias

```java
// No hace: ProductService service = new ProductService();
// Hace: public ProductService(ProductRepository repo) { this.repo = repo; }
```

**Analogía:** No construir tu propio kitchen, usar la del restaurant.

---

### Patron 5: Singleton

```java
// Spring crea UNA sola instancia de cada Service
// Todas las peticiones comparten el mismo service
```

**Analogía:** Un solo chef para todo el restaurant.

---

## 12. Buenas Prácticas Aplicadas

### Soft Delete (Eliminación lógica)

```java
// ❌ MAL: DELETE FROM products WHERE id = 1
// Se pierde el historial de ventas!

// ✅ BIEN: UPDATE products SET active = false WHERE id = 1
public void deleteById(Long id) {
    Product product = repository.findById(id);
    product.setActive(false);  // Solo se marca como inactivo
    repository.save(product);
}
```

**¿Por qué?**
- Las ventas pasadas referencian ese producto
- Preservar historial para reportes
- Cumplimiento legal (facturas)

---

### Transacciones

```java
@Transactional  // Garante atomicidad
public void crearVenta(Venta venta) {
    // 1. Guardar venta
    // 2. Descontar stock de cada producto
    // 3. Si falla, TODO se revierte
}
```

---

## 13. Glosario de Términos

| Término | Significado |
|---------|-------------|
| **API** | Interfaz de programación de aplicaciones |
| **CRUD** | Create, Read, Update, Delete |
| **DTO** | Data Transfer Object - Objeto para transferir datos |
| **Entity** | Clase que mapea a una tabla de base de datos |
| **HTTP** | Protocolo de comunicación web |
| **JSON** | Formato de texto para datos |
| **JPA** | Java Persistence API - estándar para acceder a BD |
| **REST** | Estilo de arquitectura para APIs web |
| **SQL** | Lenguaje para consultar bases de datos |
| **UUID** | Identificador único universal |

---

## 14. Flujo de una Solicitud Completa

```
1. Usuario hace click en "Crear Producto"
   │
   ▼
2. React: Llama a productApi.create({ name: "Coca", price: 100 })
   │
   ▼
3. Axios: POST /api/products con JSON { name: "Coca", price: 100 }
   │
   ▼
4. Spring Security: Permite el acceso
   │
   ▼
5. ProductController: Recibe @RequestBody ProductRequest
   │
   ▼
6. ProductService.saveFromRequest(): Valida y procesa
   │
   ▼
7. ProductRepository.save(): Ejecuta INSERT en SQLite
   │
   ▼
8. Response retorna al frontend con el producto creado
   │
   ▼
9. React actualiza el estado y muestra el nuevo producto
```

---

## 15. Ejercicios para el Estudiante

1. **Agregar campo "descripción" a productos**
   - Modificar Entity, Controller y Frontend

2. **Crear nuevo rol "MANAGER"**
   - Agregar en la base de datos
   - Definir permisos específicos

3. **Agregar búsqueda por código de barras**
   - Nuevo endpoint en controller
   - Nuevo método en repository

4. **Implementarlogout**
   - Cerrar sesión del usuario

5. **Agregarvalidación de stock**
   - No permitir venta si no hay stock suficiente

---

## Conclusión

Este proyecto demuestra los conceptos fundamentales del desarrollo moderno de software:

- **Arquitectura MVC** para separar responsabilidades
- **Patrones de diseño** para código mantenible
- **APIs REST** para comunicación cliente-servidor
- **Spring Boot** para desarrollo rápido en Java
- **React** para interfaces de usuario interactivas

Estos conceptos son los que usarás en cualquier proyecto profesional. ¡Feliz aprendizaje! 🎓

---

*Material creado para fines educativos - Carrera de Ingeniería en Sistemas*