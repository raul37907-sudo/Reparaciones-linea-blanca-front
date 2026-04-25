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
        });
    });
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

