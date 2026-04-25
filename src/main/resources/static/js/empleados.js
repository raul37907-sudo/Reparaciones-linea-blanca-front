// empleados.js
async function cargarEmpleados() {
    const dynamicContent = document.getElementById("dynamicContent");

    try {
        const response = await fetch(`${API_BASE_URL}/empleados/listarAll`);
        const empleadosData = await response.json();

        // 1. Inyectamos la estructura base
        dynamicContent.innerHTML = `
            <div class="container mt-4">
 <div class="card shadow-sm border-0">

                   <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center py-2">
                                          <h2 class="h5 mb-0">Gestión de Personal - Rylsa</h2>

                </div>
               <div class="card-body">
                <div class="row mb-4">
                    <div class="col-md-6 col-lg-4">
                        <div class="input-group shadow-sm">
                            <span class="input-group-text bg-white border-end-0">
                                <i class="bi bi-search text-primary"></i>
                            </span>
                            <input type="text" id="buscarEmpleadoInput"
                                   class="form-control border-start-0 ps-0"
                                   placeholder="Escriba para buscar..."
                                   autocomplete="off">
                        </div>
                        <div class="form-text mt-1">La búsqueda se actualiza automáticamente.</div>
                    </div>
                                            <div class="col-12 text-end mt-3">
                                                    <button class="btn btn-success" onclick="prepararNuevoEmpleado()">
                                                       <i class="bi bi-person-plus"></i> Nuevo Empleado
                                                    </button>
                              </div>
                </div>

                <div class="tabla-container shadow-sm border rounded">
                    <table id="tablaEmpleados" class="table table-hover mb-0">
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
                <div id="paginationContainer" class="pagination mt-3 d-flex justify-content-center"></div>
              </div>
            </div>
          </div>
        `;

        // --- LÓGICA DEL BUSCADOR AUTOMÁTICO (DEBOUNCE) ---
        let timeoutBusqueda;
        const inputBuscar = document.getElementById('buscarEmpleadoInput');

        inputBuscar.addEventListener('input', function () {
            const criterio = this.value;
            clearTimeout(timeoutBusqueda); // Cancela el conteo anterior

            // Espera 300ms antes de ejecutar la búsqueda
            timeoutBusqueda = setTimeout(() => {
                ejecutarBusqueda(criterio);
            }, 300);
        });

        // 2. Renderizamos los datos iniciales
        renderizarTablaEmpleados(empleadosData);

    } catch (error) {
        console.error("Error al cargar empleados:", error);
        dynamicContent.innerHTML = `<div class="alert alert-danger">Error al conectar con el servidor de Rylsa.</div>`;
    }
}


// Esta función se encarga de hablar con el Backend
async function ejecutarBusqueda(criterio) {
    const tbody = document.getElementById("tabla-body-empleados");

    // Si el usuario borró todo, cargamos la lista completa original
    if (!criterio.trim()) {
        try {
            const response = await fetch(`${API_BASE_URL}/empleados/listarAll`);
            const data = await response.json();
            renderizarTablaEmpleados(data);
        } catch (e) { console.error("Error recargando tabla:", e); }
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/empleados/buscar/${criterio}`);

        if (response.status === 200) {
            const data = await response.json();
            // Normalizamos: si es un objeto solo (ID), lo metemos en un array []
            const lista = Array.isArray(data) ? data : [data];
            renderizarTablaEmpleados(lista);
        } else {
            // Si es 204 o 404
            tbody.innerHTML = `<tr><td colspan="6" class="text-center">No hay coincidencias para "<b>${criterio}</b>"</td></tr>`;
        }
    } catch (error) {
        console.error("Error en búsqueda dinámica:", error);
    }
}


// Función auxiliar para no repetir código al pintar la tabla
function renderizarTablaEmpleados(lista) {
    const tbody = document.getElementById("tabla-body-empleados");

    // Si la lista está vacía
    if (lista.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center">No hay empleados registrados.</td></tr>`;
        return;
    }

    // Mapeamos la lista a filas HTML
    tbody.innerHTML = lista.map(emp => `
            <tr data-id="${emp.idEmpleado}" class="fila-empleado" style="cursor: pointer;">
            <td>${emp.idEmpleado}</td>
            <td>${emp.nomEmpleado} ${emp.paternoEmpleado} ${emp.maternoEmpleado}</td>
            <td>${emp.celularEmpleado}</td>
            <td>${emp.dirEmpleado}</td>
            <td>${new Date(emp.fechaIngreso).toLocaleDateString()}</td>
            <td>$${emp.sueldoEmpleado.toFixed(2)}</td>
        </tr>
    `).join('');

    // Activamos los clics para el modal de acciones (el que ya tenías)
  //  configurarClicEnTabla('tablaEmpleados', (id) => {
    //   abrirModalAcciones(id);
 //  });
}


// Este código solo se ejecuta UNA VEZ al cargar el script
document.addEventListener('click', function (event) {
    // Buscamos si el clic fue en una fila de empleado o dentro de ella
    const fila = event.target.closest('.fila-empleado');

    if (fila) {
        const id = fila.dataset.id;
        console.log("Clic detectado en empleado ID:", id);
        abrirModalAcciones(id);
    }
});




function abrirModalAcciones(id) {

   const fila = document.querySelector(`tr[data-id="${id}"]`);
       if (!fila) return; // Si no encuentra la fila, cancela

       const nombreEmpleado = fila.cells[1].innerText;
       const labelNombre = document.getElementById('empleadoSeleccionado');

       // Solo intentamos escribir si el elemento existe en el HTML
       if (labelNombre) {
           labelNombre.innerText = `Empleado: ${nombreEmpleado}`;
       }

       // Configurar IDs en los botones
       document.getElementById('btnModificarEmpleado').dataset.id = id;
       document.getElementById('btnBajaEmpleado').dataset.id = id;
    // 4. Mostramos el modal
    const modal = new bootstrap.Modal(document.getElementById('modalAccionesEmpleado'));
    modal.show();
}

// Botón Editar
document.getElementById('btnModificarEmpleado').addEventListener('click', function() {
    const id = this.dataset.id;
    // Cerramos este modal para abrir el formulario de edición
    cerrarModal('modalAccionesEmpleado');
    abrirFormularioEdicion(id);
});

// Botón Baja (Eliminar)
document.getElementById('btnBajaEmpleado').addEventListener('click', function() {
    const id = this.dataset.id;
    if(confirm("¿Estás seguro de dar de baja a este empleado?")) {
        // Tu lógica de DELETE
        ejecutarBajaEmpleado(id);
    }
});

// Función auxiliar para cerrar modales de Bootstrap 5
function cerrarModal(id) {
  const modalElement = document.getElementById(id);
      const modalInstance = bootstrap.Modal.getInstance(modalElement);

     if (modalInstance) {
          modalInstance.hide();
      }

      // Limpieza manual de los fondos negros (backdrops) que se quedan pegados
      document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());
      document.body.classList.remove('modal-open');
      document.body.style.paddingRight = '';
      document.body.style.overflow = '';
}




async function abrirFormularioEdicion(id) {
    try {
        // 1. Fetch al backend para obtener el empleado por ID
        const response = await fetch(`${API_BASE_URL}/empleados/buscar/${id}`);
        if (!response.ok) throw new Error("Error al obtener los datos del empleado");

        const emp = await response.json();

        // 2. Llenar los campos del modal de formulario
        // Asegúrate de que estos IDs coincidan con los de tu HTML
       document.getElementById('idEmpleado').value = emp.idEmpleado;
        document.getElementById('nomEmpleado').value = emp.nomEmpleado;
        document.getElementById('paternoEmpleado').value = emp.paternoEmpleado;
        document.getElementById('maternoEmpleado').value = emp.maternoEmpleado;
        document.getElementById('celularEmpleado').value = emp.celularEmpleado;
        document.getElementById('dirEmpleado').value = emp.dirEmpleado;
        document.getElementById('sueldoEmpleado').value = emp.sueldoEmpleado;



        // 3. Cambiar el título del modal para que el usuario sepa que está editando
        const tituloModal = document.querySelector('#modalCrearEmpleado .modal-title');
        if(tituloModal) tituloModal.innerText = "Actualizar Datos de Empleado";

        // 4. Mostrar el modal del formulario
        const modalElement = document.getElementById('modalCrearEmpleado'); // ID de tu modal de inputs
        const modal = new bootstrap.Modal(modalElement);
        modal.show();

    } catch (error) {
        console.error("Error:", error);
        alert("No se pudo cargar la información para editar.");
    }
}

function prepararNuevoEmpleado() {
    // 1. Limpiamos el formulario para que no aparezca el empleado que editaste antes
    const form = document.getElementById('formEmpleado');
    if (form) form.reset();

    // 2. IMPORTANTE: Vaciamos el ID oculto
    // Si no lo vaciamos, al intentar crear uno nuevo, ¡podrías sobrescribir a otro!
    const inputId = document.getElementById('idEmpleado');
    if (inputId) inputId.value = "";

    // 3. Ponemos el título correcto
    const tituloModal = document.querySelector('#modalCrearEmpleado .modal-title');
    if (tituloModal) tituloModal.innerText = "Registrar Nuevo Empleado";

    // 4. Abrimos el modal
    const modalElement = document.getElementById('modalCrearEmpleado');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}


async function guardarEmpleado() {
    const idValue = document.getElementById('idEmpleado').value;

    const empleado = {
        // Si el id está vacío, lo mandamos como null para que el backend cree uno nuevo
        idEmpleado: idValue ? parseInt(idValue) : null,
        nomEmpleado: document.getElementById('nomEmpleado').value,
        paternoEmpleado: document.getElementById('paternoEmpleado').value,
        maternoEmpleado: document.getElementById('maternoEmpleado').value,
        celularEmpleado: document.getElementById('celularEmpleado').value,
        dirEmpleado: document.getElementById('dirEmpleado').value,
        sueldoEmpleado: parseFloat(document.getElementById('sueldoEmpleado').value) || 0
    };

console.log (empleado);

    const esEdicion = empleado.idEmpleado !== null;
    // Ajusta estas URLs según tu API real de KAOSSA
    const url = esEdicion ? `${API_BASE_URL}/empleados/actualizar` : `${API_BASE_URL}/empleados/crear`;
    const metodo = esEdicion ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(empleado)
        });


        if (response.ok) {
            alert(esEdicion ? "¡Empleado actualizado!" : "¡Empleado creado!");
            cerrarModal('modalCrearEmpleado') ;
            await cargarEmpleados();

        } else {
            alert("Error al procesar la solicitud.");
        }
    } catch (error) {
        console.error("Error al guardar:", error);
        alert("Error de conexión con el servidor.");
    }
}