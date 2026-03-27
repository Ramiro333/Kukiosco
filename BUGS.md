# Bugs y Problemas Conocidos

Este documento registra los problemas técnicos encontrados durante el desarrollo del proyecto KUKIOSCO y sus soluciones.

---

## 1. Java - Versión No Soportada

### Problema
```
error: release version 21 not supported
BUILD FAILURE
```

### Causa
El entorno WSL tenía solo el JRE (Java Runtime) instalado, no el JDK completo. El JRE no incluye `javac` (compilador), necesario para Maven.

### Solución
Instalar el JDK completo en WSL:

```bash
sudo apt update
sudo apt install openjdk-21-jdk
```

Verificar instalación:
```bash
java -version
which javac
```

---

## 2. CORS - Método PATCH No Permitido

### Problema
```
XML parsing error: syntax error
Error: error toggling product
Status: 403 Forbidden
```

Al intentar activar/desactivar productos vía PATCH, el servidor respondía con 403.

### Causa
El método HTTP PATCH no estaba incluido en la lista de métodos permitidos en la configuración de CORS.

### Solución
Agregar `PATCH` a los métodos permitidos en `SecurityConfig.java`:

```java
configuration.setAllowedMethods(Arrays.asList(
    "GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"
));
```

---

## 3. Productos No se Asociaban a Turnos

### Problema
Las ventas no se registraban en el turno. Al cerrar el turno, figuraba como si no hubiera ventas.

### Causa
El `SaleService` no estaba asociando el turno abierto a la venta en el momento de crearla.

### Solución
En `SaleService.java`, modificar el método `createSale()`:

```java
if (request.getUserId() != null) {
    var shift = shiftService.getOpenShift(request.getUserId());
    if (shift != null) {
        sale.setShift(shift);
    }
}

// Después de guardar la venta, actualizar totales del turno
if (savedSale.getShift() != null) {
    shiftService.addSaleToShift(savedSale.getShift(), savedSale);
}
```

---

## 4. Actualizar Rol de Usuario

### Problema
Al editar un usuario y cambiar su rol, se obtenía error 500. El frontend enviaba el ID del rol pero el backend esperaba un objeto Role.

### Causa
El `UserController` recibía el objeto `User` directamente, y Spring no podía convertir el número (roleId) en un objeto `Role`.

### Solución
1. Modificar `UserController.java` para recibir `Map<String, Object>`:
```java
@PutMapping("/{id}")
public ResponseEntity<?> updateUser(@PathVariable Long id, 
                                    @RequestBody Map<String, Object> request) {
    // Extraer role como número y buscar el Role
    if (request.containsKey("role")) {
        Long roleId = ((Number) request.get("role")).longValue();
        Optional<Role> role = userService.findRoleById(roleId);
        existing.setRole(role.orElse(null));
    }
}
```

2. Lo mismo para `createUser()`.

---

## 5. Provider y Category en Productos

### Problema
Al crear o editar un producto, los campos de proveedor y categoría no se guardaban.

### Causa
El `ProductController` recibía el objeto `Product` directamente, sin manejar los IDs de provider y category.

### Solución
1. Crear `ProductRequest.java` DTO con campos `providerId` y `categoryId`
2. Modificar `ProductService.java` para buscar las entidades por ID:
```java
if (request.getProviderId() != null) {
    Provider provider = providerRepository.findById(request.getProviderId())
        .orElseThrow(() -> new IllegalArgumentException("Provider not found"));
    product.setProvider(provider);
}
```

---

## 6. Búsqueda Global de Productos

### Problema
El SearchBar aparecía en todas las páginas en lugar de solo en Productos.

### Solución
- Remover `SearchBar` de `App.jsx` (layout principal)
- Agregar `SearchBar` solo en `Products.jsx`

---

## 7. Errores 404 en Turnos

### Problema
Al consultar `/shifts/open/{userId}` cuando no había turno abierto, se lanzaba excepción.

### Solución
En `ShiftService.getOpenShift()`, retornar `null` en lugar de lanzar excepción cuando no hay turno:

```java
public Shift getOpenShift(Long userId) {
    return shiftRepository.findOpenShiftByUserId(userId).orElse(null);
}
```

En el frontend, manejar el caso de 404:
```javascript
getOpen: (userId) => api.get(`/shifts/open/${userId}`)
  .catch(err => ({ data: null }))
```

---

## 8. Soft Delete - Productos

### Problema
Al eliminar un producto, también se eliminaban las ventas históricas que referenciaban ese producto.

### Solución
Implementar soft delete (eliminación lógica):

```java
// ProductService.java
public void deleteById(Long id) {
    Product product = productRepository.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Product not found"));
    product.setActive(false);  // Solo marca como inactivo
    productRepository.save(product);
}

// Agregar método para activar
public Product activate(Long id) {
    Product product = productRepository.findById(id)
        .orElseThrow(() -> new IllegalArgumentException("Product not found"));
    product.setActive(true);
    return productRepository.save(product);
}
```

---

## 9. NullPointerException en isLowStock()

### Problema
Error al calcular si un producto tiene stock bajo.

### Causa
El campo `minStockLevel` podía ser `null`, causando NPE.

### Solución
En `Product.java`:

```java
public boolean isLowStock() {
    int min = minStockLevel != null ? minStockLevel : 0;
    return stockQuantity <= min;
}
```

---

## 10. Errores de Consola - Validaciones

### Problema
Los errores de API mostraban mensajes crípticos o 401/500 en consola.

### Solución
1. Agregar interceptor en `api/index.js`:
```javascript
api.interceptors.response.use(
  response => response,
  error => {
    let userMessage = 'Error en la solicitud'
    switch (error.response?.status) {
      case 400: userMessage = 'Datos inválidos'; break;
      case 401: userMessage = 'Credenciales incorrectas'; break;
      case 403: userMessage = 'Acceso denegado'; break;
      case 404: userMessage = 'Recurso no encontrado'; break;
      case 500: userMessage = 'Error del servidor'; break;
    }
    error.userMessage = userMessage
    return Promise.reject(error)
  }
)
```

2. Reemplazar `alert()` por `toast.error()` en todo el frontend.

3. Instalar `react-hot-toast` para notificaciones visuales.

---

## 11. Mensajes Alert en Frontend

### Problema
Uso de `alert()` y `confirm()` para mensajes de éxito/error, lo cual es mala práctica UX.

### Solución
Instalar y configurar `react-hot-toast`:

```bash
npm install react-hot-toast
```

En `main.jsx`:
```jsx
import { Toaster } from 'react-hot-toast'

<Toaster 
  position="top-right"
  toastOptions={{ duration: 3000 }}
/>
```

Reemplazar todos los `alert()` por `toast.success()` y `toast.error()`.

---

## Notas para Desarrolladores

1. **Java**: Siempre usar JDK completo, no solo JRE
2. **CORS**: Recordar incluir todos los métodos HTTP (GET, POST, PUT, DELETE, PATCH)
3. **Soft Delete**: Para sistemas POS, nunca eliminar datos históricamente relevantes
4. **DTOs**: Usar objetos de transferencia para separar la API del modelo de dominio
5. **Errores**: Manejarlos centralizadamente en el interceptor de Axios
