// clientes.js


async function cargarClientes() {
    const dynamicContent = document.getElementById("dynamicContent");

    try {
        // Usamos la variable global del config.js
        const response = await fetch(`${API_BASE_URL}/clientes/listarAll`);
        if (!response.ok) throw new Error("Error en la respuesta del servidor");
        const clientesData = await response.json();

        dynamicContent.innerHTML = `
            <div class="container mt-4">
                <h1 class="mb-4">Consulta de Clientes</h1>
                <div class="tabla-container shadow-sm">
                    <table id="tablaClientes" class="table table-hover">
                        <thead class="table-dark">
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
                <div class="pagination mt-3 d-flex justify-content-center"></div>
            </div>
        `;

        // Llamamos al paginador genérico
        renderTableWithPagination(clientesData, "tabla-body-clientes", cli => `
            <tr style="cursor: pointer;">
                <td>${cli.idCliente}</td>
                <td>${cli.nomCliente}</td>
                <td>${cli.paternoCliente}</td>
                <td>${cli.maternoCliente}</td>
                <td>${cli.telCasaCliente || 'N/A'}</td>
                <td>${cli.celularCliente}</td>
                <td>${cli.correoCliente}</td>
                <td>${cli.dirCliente}</td>
            </tr>
        `);

    } catch (error) {
        console.error("Error:", error);
        dynamicContent.innerHTML = `<div class="alert alert-danger">Error cargando clientes: ${error.message}</div>`;
    }
}