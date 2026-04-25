/**
 * Carga la vista de gestión de clientes y la lista inicial
 */
async function cargarClientes() {
    const dynamicContent = document.getElementById("dynamicContent");

    try {

        const response = await fetch(`${API_BASE_URL}/clientes/listarAll`);
        if (!response.ok) throw new Error("Error al obtener la lista de clientes");
        const clientesData = await response.json();

        // Inyectamos la estructura de la vista
        dynamicContent.innerHTML = `
           <div class="container mt-4">
               <div class="card shadow-sm border-0">

                   <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center py-2">
                       <h2 class="h5 mb-0">Consulta de Clientes -- Rylsa --</h2>
                    </div>

                   <div class="card-body">
                       <div class="row mb-4">
                           <div class="col-md-6 col-lg-4">
                               <div class="input-group shadow-sm">
                                   <span class="input-group-text bg-white border-end-0">
                                       <i class="bi bi-search text-primary"></i>
                                   </span>
                                   <input type="text" id="buscarClienteInput"
                                          class="form-control border-start-0 ps-0"
                                          placeholder="Buscar por (ID o Nombre)..."
                                          autocomplete="off">

                               </div>
                                  <div
                                    class="form-text mt-1 text-muted small">La búsqueda se actualiza automáticamente.
                                </div>
                           </div>

                                 <div class="col-12 text-end mt-3">
                                     <button class="btn btn-success btn-sm" onclick=""> // en las comillas colocas asi donde se va a dirigir
                                         <i class="bi bi-person-plus"></i> opcional
                                    </button>
                                 </div>
                       </div>

                       <div class="tabla-container border rounded overflow-hidden">
                           <table id="tablaClientes" class="table table-hover mb-0">
                               <thead class="table-primary">
                                   <tr>
                                       <th>Id</th>
                                       <th>Nombre</th>
                                       <th>Paterno</th>
                                       <th>Materno</th>
                                       <th>Tel Casa</th>
                                       <th>Celular</th>
                                       <th>Correo</th>
                                       <th>Dirección</th>
                                   </tr>
                               </thead>
                               <tbody id="tabla-body-clientes"></tbody>
                           </table>
                       </div>

                       <div id="paginationContainer" class="pagination mt-3 d-flex justify-content-center"></div>
                   </div>
               </div>
           </div>
        `;
        // --- LÓGICA DEL BUSCADOR (DEBOUNCE) ---
        let timeoutBusqueda;
        const inputBuscar = document.getElementById('buscarClienteInput');

        inputBuscar.addEventListener('input', function () {
            const criterio = this.value;
            clearTimeout(timeoutBusqueda);
            timeoutBusqueda = setTimeout(() => {
                ejecutarBusquedaClientes(criterio);
            }, 300);
        });
        // Renderizado inicial con paginación
        renderizarTablaClientes(clientesData);

    } catch (error) {
        console.error("Error:", error);
        dynamicContent.innerHTML = `<div class="alert alert-danger">Error cargando clientes de Rylsa.</div>`;
    }
}
/**
 * Función genérica para renderizar la tabla con paginación
 */
function renderizarTablaClientes(lista) {
    renderTableWithPagination(lista, "tabla-body-clientes", cli => filaClienteHTML(cli));
}
/**
 * Lógica de búsqueda conectada al backend
 */
async function ejecutarBusquedaClientes(criterio) {
    const tbody = document.getElementById("tabla-body-clientes");
    const paginador = document.getElementById('paginationContainer');

    if (!criterio.trim()) {
        const response = await fetch(`${API_BASE_URL}/clientes/listarAll`);
        const data = await response.json();
        renderizarTablaClientes(data);
        return;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/clientes/buscarNomOId/${criterio}`);

        if (response.status === 200) {
            const data = await response.json();
            const lista = Array.isArray(data) ? data : [data];
            renderizarTablaClientes(lista);
        } else {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center">No hay coincidencias para "<b>${criterio}</b>"</td></tr>`;
            if (paginador) paginador.innerHTML = "";
        }
    } catch (error) {
        console.error("Error en búsqueda:", error);
    }
}
/**
 * Genera el HTML de una fila.
 * Se usa JSON.stringify escapado para pasar el objeto completo al hacer clic.
 */
function filaClienteHTML(cli) {
    const clienteJson = JSON.stringify(cli).replace(/"/g, '&quot;');
    return `
        <tr style="cursor: pointer;" onclick="abrirOpcionesCliente(${clienteJson})">
            <td>${cli.idCliente}</td>
            <td>${cli.nomCliente}</td>
            <td>${cli.paternoCliente}</td>
            <td>${cli.maternoCliente}</td>
            <td>${cli.telCasaCliente || 'N/A'}</td>
            <td>${cli.celularCliente}</td>
            <td>${cli.correoCliente}</td>
            <td>${cli.dirCliente}</td>
        </tr>
    `;
}

/**
 * Abre el modal de acciones (Editar/Eliminar) para el cliente seleccionado
 */
function abrirOpcionesCliente(cli) {
    const labelNombre = document.getElementById('clienteSeleccionadoLabel');
    if (labelNombre) {
        labelNombre.innerText = `Cliente: ${cli.nomCliente} ${cli.paternoCliente}`;
    }

    // Guardamos el ID en los botones del modal de acciones
    document.getElementById('btnEditarCliente').onclick = () => abrirFormularioEdicionCliente(cli.idCliente);
    document.getElementById('btnEliminarCliente').onclick = () => confirmarEliminarCliente(cli.idCliente);

    const modal = new bootstrap.Modal(document.getElementById('modalAccionesCliente'));
    modal.show();
}