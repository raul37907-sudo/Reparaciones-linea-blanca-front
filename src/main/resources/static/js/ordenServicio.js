// ==========================================
// ordenServicio.js - GESTIÓN DE ÓRDENES RYLSA
// ==========================================


let listaOrdenesActuales = [];

// 1. CARGA DE PANTALLA PRINCIPAL
async function cargarOrdenServicio() {
    try {
        const response = await fetch('/partials/ordenServicio.html');
        if (!response.ok) throw new Error("No se pudo cargar la vista");

        const html = await response.text();
        const dynamicContent = document.getElementById("dynamicContent");

        if (dynamicContent) {
            dynamicContent.innerHTML = html;

            // Cargas iniciales sincronizadas
            await cargarEstatusDesdeBD(); // Filtro superior
            await cargarEstatusEnModalGlobal(); // Select del Modal

            configurarFiltrosAutomaticos();
            attachRowClickHandlers();

            // Esperar un poco a que el DOM se asiente antes de traer datos
            await new Promise(r => setTimeout(r, 250));
            await cargarTodasLasOrdenes();
        }
    } catch (error) {
        console.error("Error al iniciar sección:", error);
    }
}

// 2. OBTENER TODAS LAS ÓRDENES (BACKEND)
async function cargarTodasLasOrdenes() {
    try {
        const response = await fetch(`${API_BASE_URL}/detalles/listarAll`);
        if (!response.ok) throw new Error("Error en la petición");

        const data = await response.json();
        listaOrdenesActuales = data;

        const resultadosDiv = document.getElementById("resultados");
        if (resultadosDiv) {
            renderizarResultados(data);
        }
    } catch (error) {
        console.error("Fallo al cargar órdenes:", error);
    }
}

// 3. RENDERIZADO DE LA TABLA
function renderizarResultados(lista) {
    const resultadosDiv = document.getElementById("resultados");
    if (!resultadosDiv) return;

    resultadosDiv.innerHTML = `
        <div class="tabla-container shadow-sm">
            <table id="tablaOrdenServicios" class="table table-hover table-bordered bg-white">
                <thead class="table-dark">
                    <tr><th>Cliente</th><th>Empleado</th><th>Servicio</th><th>Cant.</th><th>Inicio</th><th>Entrega</th><th>Total</th><th>Estatus</th></tr>
                </thead>
                <tbody id="tabla-body-ordenes"></tbody>
            </table>
        </div>
        <div id="paginacionOrdenes" class="pagination mt-3 d-flex justify-content-center"></div>`;

    renderTableWithPagination(lista, "tabla-body-ordenes", item => {
        const empNom = item.empleado?.nomEmpleado || item.nomEmpleado || '';
        const empPat = item.empleado?.paternoEmpleado || item.paternoEmpleado || '';
        const empleado = `${empNom} ${empPat}`.trim() || 'No asignado';

        const cliNom = item.cliente?.nomCliente || item.nomCliente || '';
        const cliPat = item.cliente?.paternoCliente || item.paternoCliente || '';
        const cliente = `${cliNom} ${cliPat}`.trim() || 'Sin Nombre';

        const servicio = item.servicio?.nomServicio || item.nomServicio || '---';
        const estatus = item.orden?.nomEstatus || item.nomEstatus || item.nomStatus || 'NUEVO';

        const fIniRaw = item.orden?.fechaInicio || item.fechaInicio || '';
        const fEntRaw = item.orden?.fechaFin || item.fechaEntrega || item.fechaFin || '';
        const fInicio = fIniRaw ? fIniRaw.split('T')[0] : '---';
        const fEntrega = fEntRaw ? fEntRaw.split('T')[0] : '---';

        const cantidad = item.cantidad !== undefined ? item.cantidad : 0;
        const totalVal = item.orden?.Pago_Total || item.pagoTotal || 0;

        return `
            <tr data-id="${item.idDetalle}" class="fila-orden" style="cursor: pointer;">
                <td>${cliente}</td>
                <td>${empleado}</td>
                <td><small class="fw-bold">${servicio}</small></td>
                <td class="text-center">${cantidad}</td>
                <td>${fInicio}</td>
                <td class="text-danger fw-bold">${fEntrega}</td>
                <td>$${parseFloat(totalVal).toFixed(2)}</td>
                <td><span class="badge bg-info text-dark">${estatus}</span></td>
            </tr>`;
    });

    attachRowClickHandlers();
}

// 4. PREPARACIÓN DEL MODAL PARA EDICIÓN (ESTO ES LO QUE FALLABA)
async function prepararModalEdicionLocal(data) {
    if (!data) return;

    await abrirModalNuevaOrden();
    await new Promise(r => setTimeout(r, 300));

    const modalElem = document.getElementById('modalNuevaOrden');
    const selectEstatus = document.getElementById("idSelectEstatus");

    if (!modalElem) return;

    // Reiniciar y cargar catálogo
    if (selectEstatus) {
        selectEstatus.innerHTML = '<option value="">Cargando...</option>';
        await cargarEstatusEnModalGlobal();
    }

    // Asignación de Estatus
    const idStatusActual = String(data.orden?.idStatus || data.idStatus || "");
    if (selectEstatus && idStatusActual) {
        selectEstatus.value = idStatusActual;
        console.log("Asignación inicial de estatus:", idStatusActual);

        if (selectEstatus.value === "") {
            console.warn("Re-intentando asignación de estatus...");
            setTimeout(() => { selectEstatus.value = idStatusActual; }, 200);
        }
    }

    // Configuración de botones
    const btnNueva = document.getElementById("btnGuardarNueva");
    const btnEdit = document.getElementById("btnActualizarOrden");
    if (btnNueva && btnEdit) {
        btnNueva.classList.add("d-none");
        btnEdit.classList.remove("d-none");
        btnEdit.onclick = () => ejecutarActualizacion(data.idDetalle);
    }

    // Guardar IDs críticos en atributos del modal
    const idOrdenVisual = data.idOrden || data.orden?.id_Orden || "---";
    modalElem.setAttribute("data-id-orden", idOrdenVisual);
    modalElem.setAttribute("data-id-cliente", data.cliente?.idCliente || data.idCliente || "");
    modalElem.setAttribute("data-id-servicio", data.servicio?.idServicio || data.idServicio || "");
    modalElem.setAttribute("data-last-status", idStatusActual);
    modalElem.querySelector(".modal-title").textContent = `Modificar Orden #${idOrdenVisual}`;

    // Mapeo de campos de texto
    const mapeo = {
        "nomCliente": data.cliente?.nomCliente || data.nomCliente || "",
        "paternoCliente": data.cliente?.paternoCliente || data.paternoCliente || "",
        "maternoCliente": data.cliente?.maternoCliente || data.maternoCliente || "",
        "telCasaCliente": data.cliente?.telCasaCliente || data.telCasaCliente || "",
        "celularCliente": data.cliente?.celularCliente || data.celularCliente || "",
        "dirCliente": data.cliente?.dirCliente || data.dirCliente || "",
        "correoCliente": data.cliente?.correoCliente || data.correoCliente || "",
        "nomServicio": data.servicio?.nomServicio || data.nomServicio || "",
        "descServicio": data.servicio?.descServicio || data.descServicio || "",
        "cantidad": data.cantidad || 1,
        "costoInsumos": data.costoInsumos || 0,
        "subTotal": data.subTotal || 0,
        "pagoTotal": data.orden?.Pago_Total || data.pagoTotal || 0
    };

    for (let id in mapeo) {
        const el = document.getElementById(id);
        if (el) el.value = mapeo[id];
    }

    const selectEmp = document.getElementById("idSelectEmpleado");
    if (selectEmp) selectEmp.value = data.empleado?.idEmpleado || data.idEmpleado || "";

    const inputFecha = document.getElementById("fechaEntrega");
    const fechaRaw = data.orden?.fechaFin || data.fechaEntrega || "";
    if (inputFecha && fechaRaw) inputFecha.value = fechaRaw.substring(0, 16);

    if (document.getElementById("contenedorEstatusModificar")) {
        document.getElementById("contenedorEstatusModificar").style.display = "block";
    }
}

// 5. CARGA DE CATÁLOGO DE ESTATUS (MODAL)
async function cargarEstatusEnModalGlobal() {
    const select = document.getElementById("idSelectEstatus");
    if (!select) return;

    try {
        // CORRECCIÓN: Usamos Date.now() para el cache-busting
        const res = await fetch(`${API_BASE_URL}/estatus/listarAll?t=${Date.now()}`);
        const data = await res.json();

        console.log("Datos reales que llegan de la BD:", data);

        let options = ['<option value="">Selecciona estatus...</option>'];
        data.forEach(est => {
            const id = est.idEstatus || est.idStatus || est.id;
            const nombre = est.nomEstatus || est.nombre;
            if (id && nombre) {
                options.push(`<option value="${id}">${nombre}</option>`);
            }
        });

        select.innerHTML = options.join('');
        console.log("Opciones del select cargadas físicamente.");
        return true;
    } catch (err) {
        console.error("Error cargando estatus modal:", err);
        return false;
    }
}


// 6. ACTUALIZACIÓN (PUT)
async function ejecutarActualizacion(idDetalle) {
    const modal = document.getElementById("modalNuevaOrden");
    const idOrdenReal = modal.getAttribute("data-id-orden");
    const idCliente = modal.getAttribute("data-id-cliente");
    const idServicio = modal.getAttribute("data-id-servicio");

    const selectEstatus = document.getElementById("idSelectEstatus");
    let idStatusValue = selectEstatus && selectEstatus.value ? parseInt(selectEstatus.value) : null;

    if (!idStatusValue || isNaN(idStatusValue)) {
        idStatusValue = parseInt(modal.getAttribute("data-last-status"));
    }

    const payload = {
        idDetalle: parseInt(idDetalle),
        cliente: {
            idCliente: idCliente ? parseInt(idCliente) : null,
            nomCliente: document.getElementById("nomCliente").value.trim(),
            paternoCliente: document.getElementById("paternoCliente").value.trim(),
            maternoCliente: document.getElementById("maternoCliente").value.trim(),
            telCasaCliente: document.getElementById("telCasaCliente").value.trim(),
            celularCliente: document.getElementById("celularCliente").value.trim(),
            dirCliente: document.getElementById("dirCliente").value.trim(),
            correoCliente: document.getElementById("correoCliente").value.trim()
        },
        orden: {
            id_Orden: parseInt(idOrdenReal),
            id_Empleado: parseInt(document.getElementById("idSelectEmpleado").value),
            Pago_Total: parseFloat(document.getElementById("pagoTotal").value) || 0,
            fechaFin: document.getElementById("fechaEntrega").value,
            idStatus: idStatusValue
        },
        servicio: {
            idServicio: idServicio ? parseInt(idServicio) : null,
            nomServicio: document.getElementById("nomServicio").value.trim(),
            descServicio: document.getElementById("descServicio").value.trim()
        },
        cantidad: parseInt(document.getElementById("cantidad").value) || 1,
        costoInsumos: parseFloat(document.getElementById("costoInsumos").value) || 0,
        subTotal: parseFloat(document.getElementById("subTotal").value) || 0
    };

    try {
        const response = await fetch(`${API_BASE_URL}/detalles/modificar`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert("¡Orden Rylsa actualizada correctamente!");
            const modalInstance = bootstrap.Modal.getInstance(modal);
            if (modalInstance) modalInstance.hide();

            // Limpieza manual necesaria en algunos casos de Bootstrap
            setTimeout(() => {
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) backdrop.remove();
                document.body.classList.remove('modal-open');
                cargarTodasLasOrdenes();
            }, 300);
        } else {
            const msg = await response.text();
            alert("Error: " + msg);
        }
    } catch (err) {
        console.error("Error en PUT:", err);
    }
}

// 7. FUNCIONES DE APOYO (MENÚ, FILTROS, CLICS)
function abrirMenuOpciones(id, datos) {
    const modalElem = document.getElementById('modalOpcionesOrden');
    if (!modalElem) return;
    const modalOpciones = bootstrap.Modal.getOrCreateInstance(modalElem);

    document.getElementById("btnDescargarPDF").onclick = () => {
        window.open(`${API_BASE_URL}/ordenes/pdf/${id}`, '_blank');
    };

    document.getElementById("btnModificarOrden").onclick = () => {
        modalOpciones.hide();
        setTimeout(() => { prepararModalEdicionLocal(datos); }, 300);
    };
    modalOpciones.show();
}

async function cargarEstatusDesdeBD() {
    const select = document.getElementById("busquedaStatus");
    if (!select) return;
    try {
        const res = await fetch(`${API_BASE_URL}/estatus/listarAll`);
        const lista = await res.json();
        select.innerHTML = '<option value="">--Selecciona un estatus...--</option>';
        lista.forEach(e => select.innerHTML += `<option value="${e.nomEstatus}">${e.nomEstatus}</option>`);
    } catch (e) { console.error(e); }
}

function configurarFiltrosAutomaticos() {
    ["busqueda", "busquedaStatus", "fechaInicio", "fechaFin"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.onchange = ejecutarBusquedaDinamica;
    });
    const input = document.getElementById("searchInput");
    if (input) input.oninput = debounce(ejecutarBusquedaDinamica, 500);
}

function debounce(func, wait) {
    let timeout;
    return function() {
        clearTimeout(timeout);
        timeout = setTimeout(func, wait);
    };
}

async function ejecutarBusquedaDinamica() {
    const tipoBusqueda = document.getElementById("busqueda").value;
    const searchValue = document.getElementById("searchInput").value.trim();

    let body = {
        idOrden: tipoBusqueda === "idOrden" ? (parseInt(searchValue) || null) : null,
        nomEstatus: document.getElementById("busquedaStatus").value || null,
        fechaInicio: document.getElementById("fechaInicio").value || null,
        fechaFin: document.getElementById("fechaFin").value || null,
        nomCliente: tipoBusqueda === "Cliente" ? (searchValue.split(/\s+/)[0] || null) : null,
        paternoCliente: tipoBusqueda === "Cliente" ? (searchValue.split(/\s+/)[1] || null) : null,
        nomEmpleado: tipoBusqueda === "Empleado" ? (searchValue.split(/\s+/)[0] || null) : null,
        paternoEmpleado: tipoBusqueda === "Empleado" ? (searchValue.split(/\s+/)[1] || null) : null
    };

    try {
        const response = await fetch(`${API_BASE_URL}/clientes/buscar`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });
        const data = await response.json();
        listaOrdenesActuales = data;
        renderizarResultados(data);
    } catch (error) {
        console.error("Error en búsqueda:", error);
    }
}

function attachRowClickHandlers() {
    const tbody = document.getElementById("tabla-body-ordenes");
    if (!tbody) return;

    tbody.querySelectorAll("tr[data-id]").forEach(fila => {
        fila.onclick = (e) => {
            if (e.target.closest("button, a, input")) return;
            const id = fila.dataset.id;
            const item = listaOrdenesActuales.find(o => String(o.idDetalle) === String(id));
            if (item) abrirMenuOpciones(id, item);
        };
    });
}



