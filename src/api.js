// Cliente HTTP para la API publicada (API.Samuel).
// Todas las respuestas de la API tienen el formato { ok, mensaje, valorRetorno }.

const BASE = (import.meta.env.VITE_API_URL || "https://apisamuel.somee.com").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, { network = false } = {}) {
    super(message);
    this.name = "ApiError";
    this.network = network;
  }
}

async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "No se pudo conectar con la API. Revise su conexión a internet e intente de nuevo.",
      { network: true }
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // la respuesta no era JSON
  }

  if (!res.ok) {
    const detalle = (data && (data.mensaje || data.title)) || `HTTP ${res.status}`;
    throw new ApiError(`La API respondió con un error: ${detalle}`);
  }
  if (!data) {
    throw new ApiError("La API devolvió una respuesta inesperada.");
  }
  if (data.ok === false) {
    throw new ApiError(data.mensaje || "La API no pudo completar la operación.");
  }
  return data; // { ok: true, mensaje, valorRetorno }
}

export const api = {
  iniciarSesion: (correo, contrasena) =>
    request("/api/InicioSesion", { method: "POST", body: { correo, contrasena } }),
  listar: () => request("/api/Clientes"),
  obtener: (id) => request(`/api/Clientes/${encodeURIComponent(id)}`),
  crear: (cliente) => request("/api/Clientes", { method: "POST", body: cliente }),
  actualizar: (id, cliente) =>
    request(`/api/Clientes/${encodeURIComponent(id)}`, { method: "PUT", body: cliente }),
  eliminar: (id) => request(`/api/Clientes/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export const API_BASE = BASE;
