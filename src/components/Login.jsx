import { useState } from "react";
import { api, API_BASE } from "../api.js";

export default function Login({ onLogin }) {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  function validar() {
    const e = {};
    if (!correo.trim()) e.correo = "El correo es obligatorio.";
    else if (!/^\S+@\S+\.\S+$/.test(correo.trim())) e.correo = "Ingrese un correo válido.";
    if (!contrasena) e.contrasena = "La contraseña es obligatoria.";
    return e;
  }

  async function enviar(ev) {
    ev.preventDefault();
    setMensaje(null);
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length) return;

    setCargando(true);
    try {
      const res = await api.iniciarSesion(correo.trim(), contrasena);
      onLogin(res.valorRetorno);
    } catch (err) {
      setMensaje(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="login-wrap">
      <form className="card login" onSubmit={enviar} noValidate>
        <h1>Estudio Enfoque</h1>
        <p className="muted">Inicie sesión para gestionar los clientes.</p>

        {mensaje && <div className="alert alert-error" role="alert">{mensaje}</div>}

        <label>
          Correo electrónico
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            autoComplete="username"
            className={errores.correo ? "invalid" : ""}
          />
          {errores.correo && <span className="field-error">{errores.correo}</span>}
        </label>

        <label>
          Contraseña
          <input
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            autoComplete="current-password"
            className={errores.contrasena ? "invalid" : ""}
          />
          {errores.contrasena && <span className="field-error">{errores.contrasena}</span>}
        </label>

        <button className="btn btn-primary" disabled={cargando}>
          {cargando ? "Validando…" : "Ingresar"}
        </button>
        <p className="muted small">API: {API_BASE}</p>
      </form>
    </main>
  );
}
