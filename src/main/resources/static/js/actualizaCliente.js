// actualizaCliente.js
// Variable global para mantener los datos del cliente seleccionado
let clienteSeleccionadoGlobal = null;

// PASO 1: Abrir el modal de acciones (Blanco)
function abrirOpcionesCliente(cliente) {
    clienteSeleccionadoGlobal = cliente;

    const label = document.getElementById('clienteSeleccionado');
    if (label) {
        label.innerText = `Cliente: ${cliente.nomCliente} ${cliente.paternoCliente}`;
    }

    const modalAcciones = new bootstrap.Modal(document.getElementById('modalAccionesCliente'));
    modalAcciones.show();
}

// PASO 2: Manejo de clics en el Modal de Acciones
document.addEventListener('click', function (event) {

    // --- BOTÓN MODIFICAR ---  ya  del modal  de edicion
    if (event.target && event.target.id === 'btnModificar') {
        const modalAcciones = bootstrap.Modal.getInstance(document.getElementById('modalAccionesCliente'));
        if (modalAcciones) modalAcciones.hide();

        if (clienteSeleccionadoGlobal) {
            // Llenamos el formulario de edición
            document.getElementById('editIdCliente').value = clienteSeleccionadoGlobal.idCliente;
            document.getElementById('editNom').value = clienteSeleccionadoGlobal.nomCliente;
            document.getElementById('editPat').value = clienteSeleccionadoGlobal.paternoCliente;
            document.getElementById('editMat').value = clienteSeleccionadoGlobal.maternoCliente;
            document.getElementById('editDir').value = clienteSeleccionadoGlobal.dirCliente;
            document.getElementById('editCel').value = clienteSeleccionadoGlobal.celularCliente;
            document.getElementById('editEmail').value = clienteSeleccionadoGlobal.correoCliente;

            const modalEdicion = new bootstrap.Modal(document.getElementById('modalFormularioEdicion'));
            modalEdicion.show();
        }
    }

    // --- BOTÓN CREAR ORDEN NUEVA ---
    if (event.target && event.target.id === 'btnCrearOrden') {
        const modalAcciones = bootstrap.Modal.getInstance(document.getElementById('modalAccionesCliente'));
        if (modalAcciones) modalAcciones.hide();

        // Mapeamos los datos al formato que espera abrirModalNuevaOrden
        const datosMapeados = {
            nombre: clienteSeleccionadoGlobal.nomCliente,
            paterno: clienteSeleccionadoGlobal.paternoCliente,
            materno: clienteSeleccionadoGlobal.maternoCliente,
            telCasa: clienteSeleccionadoGlobal.telCasaCliente,
            celular: clienteSeleccionadoGlobal.celularCliente,
            direccion: clienteSeleccionadoGlobal.dirCliente,
            correo: clienteSeleccionadoGlobal.correoCliente
        };

        // Llamamos a la función de abrirModalCrearOrden.js
        if (typeof abrirModalNuevaOrden === 'function') {
            abrirModalNuevaOrden(datosMapeados);
        }
    }

    // --- BOTÓN GUARDAR CAMBIOS (Edición) ---
    if (event.target && event.target.id === 'btnGuardarCambios') {
        ejecutarActualizacionCliente();

    }
});

// PASO 3: Petición PUT al servidor
async function ejecutarActualizacionCliente() {
    const dto = {
        idCliente: document.getElementById('editIdCliente').value,
        nomCliente: document.getElementById('editNom').value,
        paternoCliente: document.getElementById('editPat').value,
        maternoCliente: document.getElementById('editMat').value,
        dirCliente: document.getElementById('editDir').value,
        celularCliente: document.getElementById('editCel').value,
        correoCliente: document.getElementById('editEmail').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/clientes/actualizar`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dto)
        });

        if (response.ok) {
            alert("¡Registro actualizado !");

          // 1. Obtener el modal
              const modalElement = document.getElementById('modalFormularioEdicion');
              const modalInstance = bootstrap.Modal.getInstance(modalElement);

              destruirModal('modalFormularioEdicion', modalInstance);
await
             cargarClientes();
        }
    } catch (error) {
        console.error("Error de conexión:", error);
    }
}