// empleados.js
async function cargarEmpleados() {
    const dynamicContent = document.getElementById("dynamicContent");

    try {
        const response = await fetch(`${API_BASE_URL}/empleados/listarAll`);
        const empleadosData = await response.json();

        dynamicContent.innerHTML = `
            <div class="container mt-4">
                <h1 class="mb-4">Gestión de Empleados</h1>
                <div class="tabla-container shadow-sm">
                    <table id="tablaEmpleados" class="table table-hover">
                        <thead class="table-primary">
                            <tr>
                                <th>Id</th>
                                <th>Nombre Completo</th>
                                <th>Celular</th>
                                <th>Dirección</th>
                                <th>Fecha Ingreso</th>
                                <th>Sueldo</th>
                            </tr>
                        </thead>
                        <tbody id="tabla-body-empleados"></tbody>
                    </table>
                </div>
                <div class="pagination mt-3 d-flex justify-content-center"></div>
            </div>
        `;

        renderTableWithPagination(empleadosData, "tabla-body-empleados", emp => `
            <tr>
                <td>${emp.idEmpleado}</td>
                <td>${emp.nomEmpleado} ${emp.paternoEmpleado} ${emp.maternoEmpleado}</td>
                <td>${emp.celularEmpleado}</td>
                <td>${emp.dirEmpleado}</td>
                <td>${new Date(emp.fechaIngreso).toLocaleDateString()}</td>
                <td>$${emp.sueldoEmpleado.toFixed(2)}</td>
            </tr>
        `);

    } catch (error) {
        dynamicContent.innerHTML = `<div class="alert alert-danger">Error cargando empleados.</div>`;
    }
}