// ordenServicio.js

async function cargarOrdenServicio() { //llama al  html
    try {
        // 1. Cargamos el archivo parcial
        // Recuerda: en Spring Boot usa '/partials/...' sin 'static'
        const response = await fetch('/partials/ordenServicio.html');

        if (!response.ok) throw new Error("No se pudo cargar la vista de consulta");

        const html = await response.text();

        // 2. Inyectamos el contenido en el contenedor principal de tu página
        const dynamicContent = document.getElementById("dynamicContent");
        if (dynamicContent) {
            dynamicContent.innerHTML = html;
            console.log("Vista de consulta de órdenes cargada.");
        }

        // 3. (Opcional) Si necesitas limpiar modales que se hayan quedado abiertos
        const oldModal = document.getElementById('modalNuevaOrden');
        if (oldModal) {
            const inst = bootstrap.Modal.getInstance(oldModal);
            if (inst) inst.dispose();
            oldModal.remove();
        }

    } catch (error) {
        console.error("Error al cargar el parcial:", error);
        alert("Error al cargar la pantalla de búsqueda.");
    }
}


async function buscarOrdenServicio() {
    const tipoBusqueda = document.getElementById("busqueda").value;
    const searchValue = document.getElementById("searchInput").value.trim();
    const fechaInicio = document.getElementById("fechaInicio").value;
    const fechaFin = document.getElementById("fechaFin").value;
    const resultadosDiv = document.getElementById("resultados");

    let endpoint = "";
    let body = {};

    // Configuración según el tipo de búsqueda
    switch (tipoBusqueda) {
        case "idOrden":
            endpoint = `${API_BASE_URL}/ordenes/buscar`;
            body = {
                idOrden: parseInt(searchValue) || 0,
                inicio: fechaInicio,
                fin: fechaFin
            };
            break;
        case "Cliente":
            endpoint = `${API_BASE_URL}/clientes/buscar`;
            const partesCli = searchValue.split(/\s+/);
            body = {
                nomCliente: partesCli[0] || "",
                paternoCliente: partesCli[1] || "",
                fechaInicio: fechaInicio,
                fechaFin: fechaFin
            };
            break;
        case "Empleado":
            endpoint = `${API_BASE_URL}/empleados/buscar`;
            const partesEmp = searchValue.split(/\s+/);
            body = {
                nomEmpleado: partesEmp[0] || "",
                paternoEmpleado: partesEmp[1] || "",
                maternoEmpleado: partesEmp[2] || "",
                inicio: fechaInicio,
                fin: fechaFin
            };
            break;
        default:
            resultadosDiv.innerHTML = `<div class="alert alert-warning">Tipo de búsqueda no válido.</div>`;
            return;
    }

    try {
        resultadosDiv.innerHTML = `<div class="text-center"><div class="spinner-border text-primary" role="status"></div></div>`;

        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (!response.ok) throw new Error("Error en la búsqueda");

        const ordenesData = await response.json();

        if (!ordenesData || ordenesData.length === 0) {
            resultadosDiv.innerHTML = `<div class="alert alert-info">No se encontraron órdenes con esos criterios.</div>`;
            return;
        }

        // Estructura de la tabla de resultados
        resultadosDiv.innerHTML = `
            <div class="tabla-container shadow-sm">
                <table id="tablaOrdenServicios" class="table table-hover table-bordered bg-white">
                    <thead class="table-dark">
                        <tr>
                            <th>Cliente</th>
                            <th>Empleado</th>
                            <th>Servicio</th>
                            <th>Cant.</th>
                            <th>Inicio</th>
                            <th>Entrega</th>
                            <th>Total</th>
                            <th>Estatus</th>
                        </tr>
                    </thead>
                    <tbody id="tabla-body-ordenes"></tbody>
                </table>
            </div>
            <div class="pagination mt-3 d-flex justify-content-center"></div>
        `;

        // Renderizado con paginación usando CONFIG.itemsPerPage (automático)
        renderTableWithPagination(ordenesData, "tabla-body-ordenes", item => `
            <tr>
                <td>${item.nomCliente} ${item.paternoCliente}</td>
                <td>${item.nomEmpleado} ${item.paternoEmpleado}</td>
                <td><small class="fw-bold">${item.nomServicio}</small></td>
                <td class="text-center">${item.cantidad}</td>
                <td>${item.fechaInicio || '---'}</td>
                <td class="text-danger fw-bold">${item.fechaEntrega || '---'}</td>
                <td>$${(item.subTotal + (item.costoInsumo || 0)).toFixed(2)}</td>
                <td><span class="badge bg-info text-dark">${item.nomEstatus || 'Pendiente'}</span></td>
            </tr>
        `);

    } catch (error) {
        console.error("Error en búsqueda:", error);
        resultadosDiv.innerHTML = `<div class="alert alert-danger">Error al conectar con el servidor.</div>`;
    }
}