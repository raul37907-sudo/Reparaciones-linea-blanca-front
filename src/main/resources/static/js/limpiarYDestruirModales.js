/**
 * Limpia el DOM y la memoria después de cerrar un modal.
 * @param {string} modalId - El ID del modal a eliminar.
 * @param {Object} modalInstance - La instancia de Bootstrap Modal.
 */
function destruirModal(modalId, modalInstance) {
    // 1. Ocultar visualmente
    if (modalInstance) {
        // Quitar foco para evitar warnings de accesibilidad
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
        modalInstance.hide();
    }

    // 2. Limpieza profunda tras la animación
    setTimeout(() => {
        const modalElement = document.getElementById(modalId);
        if (modalElement) {
            modalElement.remove();
        }

        // Limpiar el body y los fondos oscuros
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';

        const backdrops = document.querySelectorAll('.modal-backdrop');
        backdrops.forEach(b => b.remove());

        console.log(`[KAOSSA] Modal ${modalId} destruido y memoria liberada.`);
    }, 500);
}