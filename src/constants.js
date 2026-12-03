// La API no expone un endpoint de tipos de sesión; estos valores son los de la tabla TiposSesion.
export const TIPOS_SESION = [
  { id: 1, nombre: "Boda" },
  { id: 2, nombre: "Quince años" },
  { id: 3, nombre: "Retrato profesional" },
  { id: 4, nombre: "Familiar" },
  { id: 5, nombre: "Producto / comercial" },
  { id: 6, nombre: "Graduación" },
];

export const PROVINCIAS = [
  "San José",
  "Alajuela",
  "Cartago",
  "Heredia",
  "Guanacaste",
  "Puntarenas",
  "Limón",
];

// Longitudes máximas según la base de datos
export const LIMITES = {
  correo: 100,
  contrasena: 50,
  nombre: 50,
  apellido1: 50,
  apellido2: 50,
  telefono: 20,
};
