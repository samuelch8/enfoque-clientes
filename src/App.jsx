import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import Login from "./components/Login.jsx";
import ClienteForm from "./components/ClienteForm.jsx";
import ConfirmarEliminar from "./components/ConfirmarEliminar.jsx";

const CLAVE_SESION = "enfoque_usuario";

function leerSesion() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
}

function fecha(valor) {
  if (!valor) return "—";
  const d = new Date(valor);
  return isNaN(d) ? "—" : d.toLocaleString("es-CR", { dateStyle: "medium", timeStyle: "short" });
}

export default function App() {
  const [usuario, setUsuario] = useState(leerSesion);
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [aviso, setAviso] = useState(null); // { tipo: "ok" | "error", texto }

  const [idConsulta, setIdConsulta] = useState("");
  const [consultando, setConsultando] = useState(false);
  const [consultado, setConsultado] = useState(null);

  const [modal, setModal] = useState(null); // { tipo: "form" | "eliminar", cliente }
  const [procesando, setProcesando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);

  const mostrar = (tipo, texto) => setAviso({ tipo, texto });

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const res = await api.listar();
      setClientes(res.valorRetorno || []);
    } catch (err) {
      mostrar("error", err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (usuario) cargar();
  }, [usuario, cargar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 6000);
    return () => clearTimeout(t);
  }, [aviso]);

  function entrar(datos) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(datos));
    setUsuario(datos);
    mostrar("ok", `Bienvenido(a), ${datos.nombreCompleto || datos.correo}.`);
  }

  function salir() {
    sessionStorage.removeItem(CLAVE_SESION);
    setUsuario(null);
    setClientes([]);
    setConsultado(null);
    setAviso(null);
  }

  async function consultar(ev) {
    ev.preventDefault();
    setConsultado(null);
    const id = Number(idConsulta);
    if (!idConsulta.trim() || !Number.isInteger(id) || id <= 0) {
      mostrar("error", "Ingrese un identificador numérico mayor a 0.");
      return;
    }
    setConsultando(true);
    try {
      const res = await api.obtener(id);
      setConsultado(res.valorRetorno);
      mostrar("ok", res.mensaje || "Cliente encontrado.");
    } catch (err) {
      mostrar("error", err.message);
    } finally {
      setConsultando(false);
    }
  }

  function abrirModal(tipo, cliente = null) {
    setErrorModal(null);
    setModal({ tipo, cliente });
  }

  function cerrarModal() {
    if (procesando) return;
    setModal(null);
    setErrorModal(null);
  }

  async function guardar(datos) {
    setProcesando(true);
    setErrorModal(null);
    try {
      const editando = !!modal.cliente;
      const res = editando
        ? await api.actualizar(modal.cliente.idCliente, datos)
        : await api.crear(datos);
      mostrar("ok", res.mensaje || (editando ? "Cliente actualizado." : "Cliente agregado."));
      setModal(null);
      if (editando && consultado && consultado.idCliente === modal.cliente.idCliente) {
        try {
          const r = await api.obtener(modal.cliente.idCliente);
          setConsultado(r.valorRetorno);
        } catch {
          setConsultado(null);
        }
      }
      await cargar();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setProcesando(false);
    }
  }

  async function eliminar() {
    setProcesando(true);
    setErrorModal(null);
    try {
      const res = await api.eliminar(modal.cliente.idCliente);
      mostrar("ok", res.mensaje || "Cliente eliminado.");
      if (consultado && consultado.idCliente === modal.cliente.idCliente) setConsultado(null);
      setModal(null);
      await cargar();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setProcesando(false);
    }
  }

  if (!usuario) return <Login onLogin={entrar} />;

  return (
    <>
      <header className="topbar">
        <strong>Estudio Enfoque</strong>
        <span className="spacer" />
        <span className="muted">{usuario.nombreCompleto || usuario.correo}</span>
        <button className="btn" onClick={salir}>Cerrar sesión</button>
      </header>

      <main className="container">
        {aviso && (
          <div
            className={`alert ${aviso.tipo === "ok" ? "alert-ok" : "alert-error"}`}
            role={aviso.tipo === "ok" ? "status" : "alert"}
          >
            {aviso.texto}
            <button className="close" onClick={() => setAviso(null)} aria-label="Cerrar aviso">×</button>
          </div>
        )}

        <section className="card">
          <h2>Consultar cliente por identificador</h2>
          <form className="inline" onSubmit={consultar}>
            <input
              type="number"
              min="1"
              placeholder="ID del cliente"
              value={idConsulta}
              onChange={(e) => setIdConsulta(e.target.value)}
            />
            <button className="btn btn-primary" disabled={consultando}>
              {consultando ? "Consultando…" : "Consultar"}
            </button>
            {consultado && (
              <button type="button" className="btn" onClick={() => setConsultado(null)}>
                Limpiar
              </button>
            )}
          </form>

          {consultado && (
            <div className="detalle">
              <h3>
                #{consultado.idCliente} · {consultado.nombre} {consultado.apellido1} {consultado.apellido2}
              </h3>
              <dl>
                <dt>Correo</dt><dd>{consultado.correo}</dd>
                <dt>Teléfono</dt><dd>{consultado.telefono}</dd>
                <dt>Provincia</dt><dd>{consultado.provincia}</dd>
                <dt>Tipo de sesión</dt><dd>{consultado.nombreTipoSesion}</dd>
                <dt>Registrado</dt><dd>{fecha(consultado.fechaRegistro)}</dd>
              </dl>
              <div className="actions left">
                <button className="btn" onClick={() => abrirModal("form", consultado)}>Editar</button>
                <button className="btn btn-danger" onClick={() => abrirModal("eliminar", consultado)}>
                  Eliminar
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <div className="row-between">
            <h2>Clientes ({clientes.length})</h2>
            <div>
              <button className="btn" onClick={cargar} disabled={cargando}>
                {cargando ? "Actualizando…" : "Recargar"}
              </button>{" "}
              <button className="btn btn-primary" onClick={() => abrirModal("form")}>
                + Agregar cliente
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Provincia</th>
                  <th>Sesión</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.idCliente}>
                    <td>{c.idCliente}</td>
                    <td>{c.nombre} {c.apellido1} {c.apellido2}</td>
                    <td>{c.correo}</td>
                    <td>{c.telefono}</td>
                    <td>{c.provincia}</td>
                    <td>{c.nombreTipoSesion}</td>
                    <td>{fecha(c.fechaRegistro)}</td>
                    <td className="nowrap">
                      <button className="btn btn-sm" onClick={() => abrirModal("form", c)}>Editar</button>{" "}
                      <button className="btn btn-sm btn-danger" onClick={() => abrirModal("eliminar", c)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {!cargando && clientes.length === 0 && (
                  <tr><td colSpan="8" className="muted center">No hay clientes registrados.</td></tr>
                )}
                {cargando && clientes.length === 0 && (
                  <tr><td colSpan="8" className="muted center">Cargando…</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {modal?.tipo === "form" && (
        <ClienteForm
          key={modal.cliente ? modal.cliente.idCliente : "nuevo"}
          cliente={modal.cliente}
          onGuardar={guardar}
          onCancelar={cerrarModal}
          guardando={procesando}
          errorApi={errorModal}
        />
      )}
      {modal?.tipo === "eliminar" && (
        <ConfirmarEliminar
          cliente={modal.cliente}
          onConfirmar={eliminar}
          onCancelar={cerrarModal}
          eliminando={procesando}
          errorApi={errorModal}
        />
      )}
    </>
  );
}
