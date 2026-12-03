import { useState } from "react";
import { PROVINCIAS, TIPOS_SESION, LIMITES } from "../constants.js";

const VACIO = {
  correo: "",
  contrasena: "",
  nombre: "",
  apellido1: "",
  apellido2: "",
  telefono: "",
  provincia: "",
  idTipoSesion: "",
};

// cliente = null  -> agregar; cliente = {...} -> actualizar
export default function ClienteForm({ cliente, onGuardar, onCancelar, guardando, errorApi }) {
  const editando = !!cliente;
  const [valores, setValores] = useState(
    editando
      ? {
          correo: cliente.correo ?? "",
          contrasena: "", // la API nunca devuelve la contraseña
          nombre: cliente.nombre ?? "",
          apellido1: cliente.apellido1 ?? "",
          apellido2: cliente.apellido2 ?? "",
          telefono: cliente.telefono ?? "",
          provincia: cliente.provincia ?? "",
          idTipoSesion: String(cliente.idTipoSesion ?? ""),
        }
      : VACIO
  );
  const [errores, setErrores] = useState({});
  const [verClave, setVerClave] = useState(false);

  function cambiar(campo, valor) {
    setValores((v) => ({ ...v, [campo]: valor }));
  }

  function validar() {
    const e = {};
    const v = valores;
    if (!v.correo.trim()) e.correo = "El correo es obligatorio.";
    else if (!/^\S+@\S+\.\S+$/.test(v.correo.trim())) e.correo = "Ingrese un correo válido.";
    if (!v.contrasena) e.contrasena = "La contraseña es obligatoria.";
    if (!v.nombre.trim()) e.nombre = "El nombre es obligatorio.";
    if (!v.apellido1.trim()) e.apellido1 = "El primer apellido es obligatorio.";
    if (!v.apellido2.trim()) e.apellido2 = "El segundo apellido es obligatorio.";
    if (!v.telefono.trim()) e.telefono = "El teléfono es obligatorio.";
    else if (!/^[\d+\-\s()]{7,20}$/.test(v.telefono.trim()))
      e.telefono = "Use solo números, espacios, + o guiones (mínimo 7 dígitos).";
    if (!v.provincia) e.provincia = "Seleccione una provincia.";
    if (!v.idTipoSesion) e.idTipoSesion = "Seleccione un tipo de sesión.";
    return e;
  }

  function enviar(ev) {
    ev.preventDefault();
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length) return;
    onGuardar({
      correo: valores.correo.trim(),
      contrasena: valores.contrasena,
      nombre: valores.nombre.trim(),
      apellido1: valores.apellido1.trim(),
      apellido2: valores.apellido2.trim(),
      telefono: valores.telefono.trim(),
      provincia: valores.provincia,
      idTipoSesion: Number(valores.idTipoSesion),
    });
  }

  function campoTexto(campo, etiqueta, extra = {}) {
    return (
      <label>
        {etiqueta} <span className="req">*</span>
        <input
          value={valores[campo]}
          maxLength={LIMITES[campo]}
          onChange={(e) => cambiar(campo, e.target.value)}
          className={errores[campo] ? "invalid" : ""}
          {...extra}
        />
        {errores[campo] && <span className="field-error">{errores[campo]}</span>}
      </label>
    );
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="modal card" onSubmit={enviar} noValidate>
        <h2>{editando ? `Actualizar cliente #${cliente.idCliente}` : "Agregar cliente"}</h2>

        {errorApi && <div className="alert alert-error" role="alert">{errorApi}</div>}

        <div className="grid2">
          {campoTexto("nombre", "Nombre")}
          {campoTexto("apellido1", "Primer apellido")}
          {campoTexto("apellido2", "Segundo apellido")}
          {campoTexto("telefono", "Teléfono", { placeholder: "+506 8888-0000" })}
          {campoTexto("correo", "Correo electrónico", { type: "email" })}

          <label>
            Contraseña <span className="req">*</span>
            <div className="pw">
              <input
                type={verClave ? "text" : "password"}
                value={valores.contrasena}
                maxLength={LIMITES.contrasena}
                onChange={(e) => cambiar("contrasena", e.target.value)}
                className={errores.contrasena ? "invalid" : ""}
                autoComplete="new-password"
              />
              <button type="button" className="btn btn-ghost" onClick={() => setVerClave((x) => !x)}>
                {verClave ? "Ocultar" : "Ver"}
              </button>
            </div>
            {editando && !errores.contrasena && (
              <span className="hint">La API no devuelve la contraseña; escriba la actual o una nueva.</span>
            )}
            {errores.contrasena && <span className="field-error">{errores.contrasena}</span>}
          </label>

          <label>
            Provincia <span className="req">*</span>
            <select
              value={valores.provincia}
              onChange={(e) => cambiar("provincia", e.target.value)}
              className={errores.provincia ? "invalid" : ""}
            >
              <option value="">Seleccione…</option>
              {PROVINCIAS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {errores.provincia && <span className="field-error">{errores.provincia}</span>}
          </label>

          <label>
            Tipo de sesión <span className="req">*</span>
            <select
              value={valores.idTipoSesion}
              onChange={(e) => cambiar("idTipoSesion", e.target.value)}
              className={errores.idTipoSesion ? "invalid" : ""}
            >
              <option value="">Seleccione…</option>
              {TIPOS_SESION.map((t) => (
                <option key={t.id} value={t.id}>{t.nombre}</option>
              ))}
            </select>
            {errores.idTipoSesion && <span className="field-error">{errores.idTipoSesion}</span>}
          </label>
        </div>

        <div className="actions">
          <button type="button" className="btn" onClick={onCancelar} disabled={guardando}>
            Cancelar
          </button>
          <button className="btn btn-primary" disabled={guardando}>
            {guardando ? "Guardando…" : editando ? "Guardar cambios" : "Agregar cliente"}
          </button>
        </div>
      </form>
    </div>
  );
}
