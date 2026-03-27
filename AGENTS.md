# AGENTS.md - Guía para Desarrolladores

Este archivo contiene información esencial para desarrolladores que continuen trabajando en el proyecto KUKIOSCO.

## 📌 Estado del Proyecto

**Proyecto:** KUKIOSCO - Sistema de Gestión de Kiosco/POS  
**Estado:** Funcional con pruebas pasando  
**Última actualización:** 27/03/2026

## 🏗️ Arquitectura del Sistema

### Stack Tecnológico
- **Backend**: Java 21 + Spring Boot 3.2 + Spring Data JPA + Spring Security
- **Frontend**: React 18 + Vite + React Router + Axios
- **Base de datos**: SQLite (embebida)
- **Testing**: JUnit 5 + Mockito

### Estructura de Capas
```
backend/src/main/java/com/kukiosco/
├── config/         # Configuración (Security, CORS, DataInitializer)
├── model/          # Entidades JPA (Producto, Venta, Turno, Usuario, etc.)
├── repository/     # Repositorios Spring Data
├── service/        # Lógica de negocio (Service Layer)
├── controller/     # Controladores REST
└── dto/            # Objetos de transferencia (Request/Response)
```

## 🔧 Configuración del Entorno

### Variables de Entorno Requeridas
```bash
export JAVA_HOME=/tmp/jdk-21.0.2+13  # O ruta a JDK 17+
export PATH=$JAVA_HOME/bin:$PATH
```

### Puertos
- Backend: `8080`
- Frontend: `5173` (puede variar si está en uso)

### Base de Datos
- Ubicación: `backend/kiosco.db`
- Esquema: `backend/src/main/resources/schema.sql`

## 📋 Comandos Útiles

### Iniciar el Proyecto
```bash
# Terminal 1 - Backend
cd backend
export JAVA_HOME=/tmp/jdk-21.0.2+13
mvn spring-boot:run

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

### Ejecutar Tests
```bash
cd backend
mvn test
```

### Compilar
```bash
cd backend
mvn clean package
```

## 🔍 Problemas Conocidos y Soluciones

### 1. Error 403 en POST/PUT/DELETE
**Causa:** Configuración de CORS y Spring Security  
**Solución:** En `SecurityConfig.java`, asegurar:
```java
.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
```

### 2. NullPointerException en isLowStock()
**Causa:** `minStockLevel` puede ser null  
**Solución:** En `Product.java`:
```java
public boolean isLowStock() {
    int min = minStockLevel != null ? minStockLevel : 0;
    return stockQuantity <= min;
}
```

### 3. Provider/Category no se guardan en Productos
**Causa:** El frontend envía `providerId`/`categoryId` pero el backend usaba el objeto Product directamente  
**Solución:** Crear `ProductRequest.java` DTO con campos `providerId` y `categoryId`, luego en `ProductService` buscar las entidades por ID y asociarlas.

### 4. Turno no se actualiza con ventas
**Causa:** Las ventas no estaban asociadas al turno  
**Solución:** En `SaleService.createSale()`, obtener el turno abierto por `userId` y asociarlo a la venta. Luego llamar a `shiftService.addSaleToShift()` para actualizar totales.

### 5. SearchBar aparece en todas las páginas
**Solución:** Mover el componente `SearchBar` desde `App.jsx` a `Products.jsx` únicamente.

## 🎯 Funcionalidades Implementadas

### Completo
- ✅ CRUD Productos, Proveedores, Categorías
- ✅ Sistema de Ventas con carrito
- ✅ Facturación con IVA 21%
- ✅ Control de Turnos (abrir/cerrar)
- ✅ Reporte de ventas por método de pago
- ✅ Gestión de Usuarios y Roles
- ✅ Soft delete (preserva historial)
- ✅ Búsqueda de productos

### Pendientes / Mejoras Futuras
- [ ] Tests unitarios para más servicios (SaleService, ShiftService)
- [ ] Tests de integración
- [ ] Validación de formularios en frontend
- [ ] Manejo de errores mejorado
- [ ] Logs estructurados
- [ ] Documentación API (OpenAPI/Swagger)
- [ ] Dockerización

## 🔐 Roles y Permisos

### Roles Definidos
- **ADMIN**: Acceso total al sistema
- **EMPLOYEE**: Acceso a ventas, productos (solo lectura), turnos

### Permisos
Los permisos se almacenan en la tabla `role_permissions` y se verifican en `AuthContext` del frontend.

## 🗃️ Modelo de Datos

### Entidades Principales
- **User**: id, username, password, name, email, role_id
- **Role**: id, name, description
- **Product**: id, name, sku, barCode, salePrice, purchasePrice, stockQuantity, provider_id, category_id
- **Category**: id, name, description
- **Provider**: id, name, cbu, phone, email, address, city, active
- **Sale**: id, saleDate, subtotal, taxRate, taxAmount, total, paymentMethod, shift_id
- **SaleItem**: id, product_id, sale_id, quantity, unitPrice
- **Shift**: id, user_id, startTime, endTime, initialCash, finalCash, totalSales, status
- **Invoice**: id, invoiceNumber, clientName, clientDocument, sale_id

## 📦 Dependencias Clave

### Backend (pom.xml)
- spring-boot-starter-web
- spring-boot-starter-data-jpa
- spring-boot-starter-security
- sqlite-jdbc
- hibernate-core
- jbcrypt (password encoding)

### Frontend (package.json)
- react, react-dom
- react-router-dom
- axios
- recharts

## 📝 Notas para Desarrollo Futuro

1. **CORS**: El backend está configurado para permitir todos los orígenes (`*`) en desarrollo. En producción, restringir a dominio específico.

2. **Seguridad**: Las contraseñas se hashean con BCrypt. El盐 se genera automáticamente.

3. **Transacciones**: Todos los servicios usan `@Transactional` para garantizar consistencia.

4. **Soft Delete**: Los productos no se eliminan físicamente, solo se marca `active=false` para preservar historial de ventas.

5. **IVA**: El cálculo de IVA está hardcodeado en 21% (IVA general Argentina). Para productos con IVA diferenciado, sería necesario agregar un campo `taxRate` al producto.

---

Para preguntas o problemas, revisar los logs en:
- Backend: Salida de konsola donde se ejecuta `mvn spring-boot:run`
- Frontend: Salida de konsola donde se ejecuta `npm run dev`