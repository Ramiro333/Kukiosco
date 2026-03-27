# KUKIOSCO - Sistema de Gestión de Kiosco/POS

Sistema de punto de venta (POS) para kioscos con gestión de productos, proveedores, categorías, ventas, turnos, usuarios y facturación (IVA 21% Argentina).

## 🚀 Características

### Módulos Implementados
- ✅ **Productos**: CRUD completo con gestión de stock, proveedores y categorías
- ✅ **Proveedores**: Gestión de proveedores con CBU, teléfono, email, dirección
- ✅ **Categorías**: Clasificación de productos
- ✅ **Ventas**: Carrito de compras, múltiples métodos de pago, facturación
- ✅ **Turnos**: Apertura/cierre de caja con reporte de ventas por método de pago
- ✅ **Usuarios**: Gestión de usuarios con roles y permisos (Admin/Empleado)
- ✅ **Facturación**: Cálculo automático de IVA (21%) según normativa argentina
- ✅ **Dashboard**: Estadísticas de ventas, productos con bajo stock
- ✅ **Búsqueda Global**: Buscador de productos por nombre, SKU o código de barras
- ✅ **Soft Delete**: Eliminación lógica para preservar historial de ventas

### Métodos de Pago Soportados
- Efectivo (Cash)
- Tarjeta de Débito
- Tarjeta de Crédito
- Transferencia Bancaria
- Pago QR

## 🛠️ Tecnologías

### Backend
- **Java 21** (compatible con Java 17+)
- **Spring Boot 3.2**
- **Spring Data JPA** + **Hibernate**
- **Spring Security** (autenticación y autorización)
- **SQLite** (base de datos embebida)
- **JUnit 5** + **Mockito** (testing)

### Frontend
- **React 18**
- **Vite** (build tool)
- **React Router** (navegación)
- **Axios** (HTTP client)
- **Recharts** (gráficos)
- **Context API** (gestión de estado)

## 📁 Estructura del Proyecto

```
KUKIOSCO/
├── .gitignore                  # Archivos ignorados por Git
├── README.md                   # Este archivo
├── AGENTS.md                   # Guía para desarrolladores
├── GUIA_EDUCATIVA.md           # Explicación didáctica del código
├── fix-database.sh             # Script para reparar la base de datos
├── backend/                    # API REST Spring Boot
│   ├── .gitignore
│   ├── pom.xml                 # Dependencias Maven
│   ├── kiosco.db               # Base de datos SQLite (NO subir a Git)
│   ├── mvnw                    # Maven wrapper
│   └── src/
│       └── main/
│           ├── java/com/kukiosco/
│           │   ├── KukioscoApplication.java
│           │   ├── config/    # Configuración
│           │   ├── model/      # Entidades JPA
│           │   ├── repository/ # Repositorios
│           │   ├── service/    # Lógica de negocio
│           │   ├── controller/ # Controladores REST
│           │   └── dto/        # Objetos de transferencia
│           └── resources/
│               ├── application.properties
│               └── schema.sql  # Esquema de base de datos
│
└── frontend/                   # Aplicación React
    ├── .gitignore
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/               # Servicios API
        ├── context/           # Context (Auth)
        ├── components/        # Componentes reutilizables
        └── pages/             # Páginas de la app
```

## 🚀 Cómo Ejecutar

### Prerrequisitos
1. **Java 17+** - Recomendado: [Eclipse Temurin](https://adoptium.net/)
2. **Node.js 18+** - [Node.js.org](https://nodejs.org/)
3. **Maven 3.8+** - [Maven.apache.org](https://maven.apache.org/) (o usar el wrapper)

### Paso 1: Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd KUKIOSCO
```

### Paso 2: Backend

```bash
cd backend

# En Linux/Mac
./mvnw spring-boot:run

# En Windows
mvn spring-boot:run

# O si tienes Java instalado globalmente
mvn spring-boot:run
```

**Credenciales por defecto:**
- Usuario: `admin`
- Contraseña: `admin123`

El backend estará disponible en: `http://localhost:8080`

### Paso 3: Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## 🔄 Desarrollo en Múltiples Equipos

### Compartir la base de datos

Si trabajas en múltiples computadoras y quieres compartir los datos:

1. **Opción 1: Git LFS** (Recomendado)
```bash
# Instalar Git LFS
git lfs install

# Tracking del archivo de base de datos
git lfs track "*.db"
git add .gitattributes
git add backend/kiosco.db
git commit -m "Add database"
```

2. **Opción 2: Dropbox/Google Drive/OneDrive**
- Mover `backend/kiosco.db` a una carpeta sincronizada
- Crear enlace simbólico o copiar después de cada cambio

3. **Opción 3: Exportar/Importar**
```bash
# Exportar datos (en el equipo 1)
sqlite3 backend/kiosco.db .dump > database.sql

# Importar datos (en el equipo 2)
sqlite3 backend/kiosco.db < database.sql
```

## 📋 Datos de Ejemplo

El sistema incluye datos de ejemplo precargados:

**Categorías:**
- Bebidas
- Golosinas
- Lácteos
- Panadería
- Cigarrillos

**Proveedores:**
- Coca-Cola FEMSA
- Arcor
- Danone
- Bimbo
- Tabacalera del Litoral

**Productos:**
- Bebidas: Coca-Cola, Sprite, Fanta, Agua
- Golosinas: Chocolate, Caramelos, Papas
- Lácteos: Yogur, Leche
- Panadería: Medialunas, Pan Francés
- Cigarrillos: Marlboro, Chesterfield

## 🧪 Testing

```bash
cd backend
mvn test
```

## 📡 API Endpoints

### Autenticación
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | /api/users/login | Iniciar sesión |

### Usuarios, Categorías, Proveedores, Productos, Ventas, Turnos
Ver en `AGENTS.md` para la lista completa de endpoints.

## 🔧 Solución de Problemas

### Backend no inicia - JDK no encontrado
```bash
# En Linux/Mac, agregar al ~/.bashrc o ~/.zshrc
export JAVA_HOME=/ruta/a/jdk21
export PATH=$JAVA_HOME/bin:$PATH

# Verificar
java -version
```

### Base de datos corrupta
```bash
# Eliminar y dejar que se recree automáticamente
rm backend/kiosco.db
cd backend && mvn spring-boot:run
```

### Frontend no conecta al backend
1. Verificar que el backend esté corriendo en puerto 8080
2. Verificar proxy en `vite.config.js`:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true,
  }
}
```

### Error de CORS
Si ves errores de CORS, verificar que `SecurityConfig.java` tenga:
```java
.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
```

## 📝 Licencia

Este proyecto es para fines educativos.

---

Desarrollado con ❤️ usando Java, Spring Boot y React