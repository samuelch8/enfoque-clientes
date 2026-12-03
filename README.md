# Estudio Enfoque · Gestión de clientes (React)

Aplicación web en React (Vite) que consume la API publicada del proyecto anterior (`API.Samuel`) para gestionar los clientes del estudio fotográfico.

- **API utilizada:** https://apisamuel.somee.com
- **Repositorio de la API:** https://github.com/samuelch8/API.Samuel (rama `main`)
- **Credenciales de prueba:** `valeria.mora@ejemplo.com` / `Enfoque2026*`

## Funcionalidades

1. Inicio de sesión con `POST /api/InicioSesion`.
2. Listado de todos los clientes (`GET /api/Clientes`).
3. Consulta de un cliente por identificador (`GET /api/Clientes/{id}`).
4. Agregar clientes con formulario (`POST /api/Clientes`).
5. Actualizar clientes (`PUT /api/Clientes/{id}`).
6. Eliminar clientes con confirmación previa (`DELETE /api/Clientes/{id}`).

Validación de campos obligatorios en el formulario y mensajes de éxito o error para cada operación, incluidos errores de conexión y los mensajes que devuelve la API.

> Nota: la API exige la contraseña en el `PUT` y nunca la devuelve en las consultas, por eso al editar un cliente se debe escribir su contraseña (la actual o una nueva).

## Instalación y ejecución local

Requisitos: Node.js 18 o superior.

```bash
npm install
npm run dev        # http://localhost:5173
```

Compilar para producción: `npm run build` (genera la carpeta `dist`).

Por defecto usa la API publicada. Para apuntar a otra, copie `.env.example` a `.env` y cambie `VITE_API_URL`.

## Estructura

```
src/
  api.js                      cliente HTTP y manejo de errores de la API
  constants.js                provincias, tipos de sesión y longitudes máximas
  App.jsx                     sesión, listado, consulta por id, alta/edición/baja
  components/Login.jsx
  components/ClienteForm.jsx
  components/ConfirmarEliminar.jsx
  styles.css
```
