// modalAccionesCliente.js

// 1. Esta función la llama el paginador automáticamente
let clienteSeleccionado = {}; // Variable global para guardar el objeto completo

function engancharFilasTabla(idTabla) {
    const filas = document.querySelectorAll(`#${idTabla} tbody tr`);
    filas.forEach(fila => {
        fila.addEventListener("click", () => {
            const celdas = fila.querySelectorAll("td");

            // Mapeo exacto de las columnas de tu tabla
            clienteSeleccionado = {
                id: celdas[0].innerText.trim(),
                nombre: celdas[1].innerText.trim(),
                paterno: celdas[2].innerText.trim(),
                materno: celdas[3].innerText.trim(),
                telCasa: celdas[4].innerText.trim(),
                celular: celdas[5].innerText.trim(),
                correo: celdas[6].innerText.trim(),
                direccion: celdas[7].innerText.trim()
            };

            console.log("Cliente detectado:", clienteSeleccionado);
            mostrarModalOpciones(clienteSeleccionado);
        });
    });
}

function mostrarModalOpciones(cliente) {
clienteSeleccionado = cliente;
    // Si ya existe un modal, lo eliminamos para que no se duplique
    const oldModal = document.getElementById('modalAcciones');
    if (oldModal) {
        const inst = bootstrap.Modal.getInstance(oldModal);
        if (inst) inst.dispose();
        oldModal.remove();
    }

    const modalHTML = `
    <div class="modal fade" id="modalAcciones" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-sm modal-dialog-centered">
            <div class="modal-content shadow-lg border-0 bg-dark text-white" style="border-radius: 15px; background: linear-gradient(145deg, #1e293b, #0f172a);">
                <div class="modal-header border-0">
                    <h6 class="modal-title">Cliente: ${cliente.id}</h6>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body text-center pb-4">
                    <h5 class="mb-4 fw-bold">${cliente.nombre} ${cliente.paterno}</h5>
                    <div class="d-grid gap-2">
                        <button class="btn btn-primary shadow-sm py-2" onclick="prepararNuevaOrden()">
                            <i class="bi bi-plus-circle me-2"></i>Crear Orden
                        </button>
                        <button class="btn btn-warning shadow-sm py-2 text-dark fw-bold">
                            <i class="bi bi-pencil-square me-2"></i>Editar Datos
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
   // 1. Guardamos el elemento (el cuerpo)
   const modalElement = document.getElementById('modalAcciones');

   // 2. Creamos la instancia (el cerebro) usando ese elemento
   const modalInstance = new bootstrap.Modal(modalElement);

   // Para limpiar cuando se cierre:
   modalElement.addEventListener('hidden.bs.modal', function () {
       modalElement.remove(); // Borra el HTML
       console.log("Modal eliminado del sistema");
   });
  // 3. Ahora puedes usar ambos para cosas distintas:
   modalInstance.show(); // Para mostrarlo
   }



function prepararNuevaOrden() {
    const modalElem = document.getElementById('modalAcciones');
    const modalInst = bootstrap.Modal.getInstance(modalElem);

    if (modalInst) {
        modalInst.hide(); // Inicia el cierre de Bootstrap
    }

    // Esperamos a que termine la animación para borrarlo físicamente
    setTimeout(() => {
        if (modalElem) {
            modalElem.remove();
            // Limpieza de seguridad por si el fondo oscuro se queda pegado
            const backdrops = document.querySelectorAll('.modal-backdrop');
            backdrops.forEach(b => b.remove());
            console.log("Primer modal (opciones) eliminado del sistema");
        }

        // Una vez limpio el primero, abrimos el segundo (el de la orden)
        console.log("Abriendo formulario de orden para:", clienteSeleccionado);
        abrirModalNuevaOrden(clienteSeleccionado);
    }, 300);
}

