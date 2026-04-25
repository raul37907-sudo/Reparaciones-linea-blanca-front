// paginador.js

// Función genérica para renderizar tabla con paginación


// Ahora usamos CONFIG.itemsPerPage como valor por defecto
function renderTableWithPagination(data, tbodyId, rowRenderer, itemsPerPage = CONFIG.itemsPerPage) {
    let currentPage = 1;

    function renderTable(page) {
        const start = (page - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const itemsToShow = data.slice(start, end);

        const tableBody = document.getElementById(tbodyId);
        if (!tableBody) return;

        // Pintamos las filas
        tableBody.innerHTML = itemsToShow.map(rowRenderer).join("");

        // Identificamos qué tabla estamos operando
        const tablaElemento = tableBody.closest("table");
        const idTabla = tablaElemento ? tablaElemento.id : "";

        // --- LÓGICA DE ACCIONES SEGÚN LA TABLA ---
        if (idTabla === "tablaClientes") {
            // Si es clientes, activamos el modal de acciones (modificar/crear orden)
            if (typeof engancharFilasTabla === "function") {
                engancharFilasTabla(idTabla);
            }
        }
        else if (idTabla === "tablaEmpleados") {
            // Si algún día creas acciones para empleados, las pones aquí
            console.log("Tabla de empleados paginada");
        }
        else if (idTabla === "tablaOrdenServicios") {
            // Para las órdenes de servicio, quizás solo quieras ver detalles
            console.log("Tabla de órdenes paginada");
        }
    }

    function renderPagination() {
        const totalPages = Math.ceil(data.length / itemsPerPage);
        const pagination = document.querySelector(".pagination");
        if (!pagination) return;

        pagination.innerHTML = "";

        // Botón Anterior
        const prevBtn = document.createElement("button");
        prevBtn.innerHTML = "&laquo;";
        prevBtn.className = "btn btn-sm btn-outline-primary mx-1";
        prevBtn.disabled = currentPage === 1;
        prevBtn.onclick = () => {
            if (currentPage > 1) {
                currentPage--;
                actualizarVista();
            }
        };
        pagination.appendChild(prevBtn);

        // Números de página
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement("button");
            btn.textContent = i;
            btn.className = `btn btn-sm mx-1 ${i === currentPage ? 'btn-primary' : 'btn-outline-primary'}`;
            btn.onclick = () => {
                currentPage = i;
                actualizarVista();
            };
            pagination.appendChild(btn);
            attachRowClickHandlers();
        }

        // Botón Siguiente
        const nextBtn = document.createElement("button");
        nextBtn.innerHTML = "&raquo;";
        nextBtn.className = "btn btn-sm btn-outline-primary mx-1";
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.onclick = () => {
            if (currentPage < totalPages) {
                currentPage++;
                actualizarVista();
            }
        };
        pagination.appendChild(nextBtn);
    }

    function actualizarVista() {
        renderTable(currentPage);
        renderPagination();
        attachRowClickHandlers();
    }

    // Inicio inicial
    actualizarVista();
}