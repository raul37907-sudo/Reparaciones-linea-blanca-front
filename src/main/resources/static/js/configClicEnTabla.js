/**
 * Configura el evento de clic para cualquier tabla dinámica.
 * @param {string} idTabla - El ID del elemento <table> o <tbody>.
 * @param {function} callbackAccion - La función que se ejecutará al hacer clic (recibe el ID).
 */
function configurarClicEnTabla(idTabla, callbackAccion) {
    const tabla = document.getElementById(idTabla);

    if (!tabla) {
        console.warn(`No se encontró la tabla con ID: ${idTabla}`);
        return;
    }

    tabla.addEventListener('click', function(e) {
        const fila = e.target.closest('tr');

        // Evitamos el thead y verificamos que la fila tenga un data-id
        if (fila && fila.parentElement.tagName !== 'THEAD') {

            // Si el clic fue en un botón o checkbox, quizás no quieras disparar la edición
            if (e.target.tagName === 'BUTTON' || e.target.closest('.btn') || e.target.type === 'checkbox') {
                return;
            }

            const id = fila.getAttribute('data-id');
            if (id) {
                callbackAccion(id);
            }
        }
    });
}