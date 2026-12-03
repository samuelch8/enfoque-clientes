export default function ConfirmarEliminar({ cliente, onConfirmar, onCancelar, eliminando, errorApi }) {
  return (
    <div className="modal-backdrop" role="alertdialog" aria-modal="true">
      <div className="modal card small-modal">
        <h2>Eliminar cliente</h2>
        {errorApi && <div className="alert alert-error" role="alert">{errorApi}</div>}
        <p>
          ¿Seguro que desea eliminar a{" "}
          <strong>
            {cliente.nombre} {cliente.apellido1} {cliente.apellido2}
          </strong>{" "}
          (#{cliente.idCliente})? Esta acción no se puede deshacer.
        </p>
        <div className="actions">
          <button className="btn" onClick={onCancelar} disabled={eliminando}>
            Cancelar
          </button>
          <button className="btn btn-danger" onClick={onConfirmar} disabled={eliminando}>
            {eliminando ? "Eliminando…" : "Sí, eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
