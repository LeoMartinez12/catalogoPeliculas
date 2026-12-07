# catalogoPeliculas

# CineSpot - Explorador de Películas y Series

Proyecto desarrollado para los Temas 3 y 4 (**Programación del lado del cliente** y **Programación del lado del servidor**) de la materia de Programación Web. En esta etapa la aplicación evolucionó de un catálogo estático local a una plataforma **Full-Stack** con autenticación de usuarios, persistencia en base de datos relacional y simulación de compras y suscripciones.

## Tecnología Seleccionada

* **Frontend:** Construido con **React** y **Vite**, utilizando componentes funcionales, manejo de estado (`useState`, `useEffect`, `useMemo`) y consumo de API mediante `fetch()`.
* **Backend:** Servidor REST desarrollado con **Node.js** y **Express**, encargado de gestionar la lógica de negocio, validaciones, autenticación mediante tokens **JWT** (`jsonwebtoken`) y cifrado de contraseñas con **`bcryptjs`**.
* **Base de Datos:** **PostgreSQL** (`cinespot_db`), conectado al servidor mediante el cliente **`pg`** con consultas SQL parametrizadas para prevenir inyección SQL.

## Estructura de la Base de Datos

El arreglo estático anterior (`datos.js`) fue sustituido por un esquema relacional en PostgreSQL compuesto por cuatro tablas:

* **`usuarios`:** Almacena los datos de cada cuenta (`id`, `nombre`, `correo`, `password_hash`, `membresia`, `fecha_registro`).
* **`catalogo`:** Contiene las películas y series disponibles (`id`, `titulo`, `tipo`, `genero`, `imagen`, `sinopsis`, `anio`, `precio`).
* **`favoritos`:** Tabla intermedia (`usuario_id`, `catalogo_id`) que vincula los títulos marcados como favoritos por cada usuario.
* **`compras`:** Registra tanto las compras individuales de títulos como las suscripciones mensuales o anuales (`id`, `usuario_id`, `catalogo_id`, `tipo_compra`, `monto`, `fecha_compra`).

## Procedimiento de Instalación y Ejecución

Para correr este proyecto de manera local es necesario tener instalados **Node.js** y **PostgreSQL**.

### 1. Configuración de la Base de Datos
1. Abrir **pgAdmin 4** y crear una base de datos llamada `cinespot_db`.
2. Abrir la herramienta **Query Tool** sobre `cinespot_db`, cargar el script `cinespot.sql` (ubicado en la raíz del proyecto) y ejecutarlo para crear las tablas e insertar el catálogo inicial.

### 2. Iniciar el Servidor Backend
1. Abrir una terminal en la carpeta `backend`:
   ```bash
   cd backend
   ```
2. Instalar las dependencias ejecutando:
   ```bash
   npm install
   ```
3. Configurar el archivo `.env` con las credenciales locales de PostgreSQL (`DB_USER`, `DB_PASSWORD`, `DB_NAME=cinespot_db`, `PORT=3000`, `JWT_SECRET`).
4. Levantar el servidor ejecutando:
   ```bash
   npm run dev
   ```
   El backend quedará activo en `http://localhost:3000`.

### 3. Iniciar la Aplicación Frontend
1. Abrir una segunda terminal en la carpeta `cinespot`:
   ```bash
   cd cinespot
   ```
2. Instalar las dependencias ejecutando:
   ```bash
   npm install
   ```
3. Levantar el servidor local de Vite ejecutando:
   ```bash
   npm run dev
   ```
4. Abrir el enlace local proporcionado por la terminal (`http://localhost:5173/`).

## Explicación de los Componentes (Frontend)

* **`App.jsx`:** Componente principal y controlador de navegación. Se conecta al backend mediante `fetch()` para cargar el catálogo desde PostgreSQL, gestiona la sesión del usuario (`localStorage` + token JWT), administra la barra de búsqueda y combina los filtros por **tipo** (`Todas`, `Películas`, `Series`), **género** y **favoritos**.
* **`Tarjeta.jsx`:** Componente de presentación reutilizable. Recibe la información de cada título mediante *props* y renderiza su póster, título, género y los botones de **Favorito** y **Detalles**.
* **`DetallePelicula.jsx`:** Vista completa que se despliega al seleccionar una película o serie. Muestra la portada en gran formato, año, género, sinopsis y las opciones de **compra individual** o **suscripción (Mensual / Anual)**.
* **`AuthVista.jsx`:** Vista de autenticación que permite iniciar sesión o registrar una cuenta nueva enviando las credenciales al backend.
* **`PerfilUsuario.jsx`:** Vista privada del usuario autenticado donde se muestran sus datos básicos, el estado de su membresía, su catálogo personal adquirido y la tabla con su historial completo de compras.

## Principales Rutas HTTP (Backend)

* **`POST /api/auth/register`:** Registra un nuevo usuario cifrando su contraseña y devuelve un token JWT.
* **`POST /api/auth/login`:** Valida las credenciales e inicia sesión.
* **`GET /api/catalogo`:** Obtiene todas las películas y series desde PostgreSQL junto con el estado de favoritos del usuario autenticado.
* **`POST /api/favoritos/toggle`:** Agrega o elimina un título de la lista de favoritos del usuario en la base de datos.
* **`POST /api/compras`:** Registra una compra individual o activa una membresía mensual/anual.
* **`GET /api/perfil`:** Devuelve la información privada, catálogo adquirido e historial de compras del usuario autenticado.