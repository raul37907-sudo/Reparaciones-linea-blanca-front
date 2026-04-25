//abrirModalCrearOrden.js

// --- abrirModalCrearOrden.js ---

async function abrirModalNuevaOrden(cliente = {}) {
    try {
        // 1. Limpieza total de instancias previas para evitar duplicados en el DOM
        const oldModal = document.getElementById('modalNuevaOrden');
        if (oldModal) {
            const inst = bootstrap.Modal.getInstance(oldModal);
            if (inst) inst.dispose();
            oldModal.remove();
        }
        document.querySelectorAll('.modal-backdrop').forEach(b => b.remove());

        // 2. Carga del HTML parcial
        const response = await fetch('/partials/abrirModalCrearOrden.html');
        const modalHTML = await response.text();
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // 3. Configuración interna del Modal
        setTimeout(async () => {
            const modalElem = document.getElementById('modalNuevaOrden');
            await cargarEmpleadosEnElModal();

            // --- CONFIGURACIÓN DE BOTONES (MODO CREAR) ---
            const btnNueva = document.getElementById("btnGuardarNueva");
            const btnEdit = document.getElementById("btnActualizarOrden");

            if (btnNueva && btnEdit) {
                btnNueva.classList.remove("d-none"); // Mostrar Guardar
                btnEdit.classList.add("d-none");    // Ocultar Actualizar
                btnNueva.onclick = btnguardarOrdenModal; // Asignar función de creación
            }

            // Llenado de datos de cliente (si vienen desde la búsqueda de clientes)
            if (cliente && (cliente.nombre || cliente.nomCliente)) {
                const mapping = {
                    'nomCliente': cliente.nombre || cliente.nomCliente || "",
                    'paternoCliente': cliente.paterno || cliente.paternoCliente || "",
                    'maternoCliente': cliente.materno || cliente.maternoCliente || "",
                    'telCasaCliente': cliente.telCasa || cliente.telCasaCliente || "",
                    'celularCliente': cliente.celular || cliente.celularCliente || "",
                    'dirCliente': cliente.direccion || cliente.dirCliente || "",
                    'correoCliente': cliente.correo || cliente.correoCliente || ""
                };
                Object.keys(mapping).forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.value = mapping[id];
                });
            }

            engancharCalculos();
            inicializarValidacionesTiempoReal();

            // 4. Mostrar el Modal
            const myModal = new bootstrap.Modal(modalElem, { backdrop: 'static', keyboard: false });
            myModal.show();
        }, 150);

    } catch (error) {
        console.error("Error crítico en el modal de Rylsa:", error);
    }
}

// Función de cálculo corregida (Nombre unificado para evitar ReferenceError)
function calcularTotal() {
    const insumos = parseFloat(document.getElementById('costoInsumos').value) || 0;
    const sub = parseFloat(document.getElementById('subTotal').value) || 0;
    const totalInput = document.getElementById('pagoTotal');
    if (totalInput) {
        totalInput.value = (insumos + sub).toFixed(2);
    }
}

function engancharCalculos() {
    const insumosEl = document.getElementById("costoInsumos");
    const subTotalEl = document.getElementById("subTotal");
    if (insumosEl && subTotalEl) {
        insumosEl.addEventListener("input", calcularTotal);
        subTotalEl.addEventListener("input", calcularTotal);
    }
}

// Las funciones cargarEmpleadosEnElModal y inicializarValidacionesTiempoReal
// deben permanecer igual a como las tenías anteriormente.




// 2. CARGA DE EMPLEADOS AL SELECT
async function cargarEmpleadosEnElModal() {
    const select = document.getElementById("idSelectEmpleado");
    if (!select) return;

    try {
        const res = await fetch(`${API_BASE_URL}/empleados/listarAll`);
        const data = await res.json();
        select.innerHTML = '<option value="">Selecciona un empleado...</option>';
        data.forEach(emp => {
            const option = document.createElement("option");
            option.value = emp.idEmpleado;
            option.textContent = `${emp.nomEmpleado} ${emp.paternoEmpleado} ${emp.maternoEmpleado}`;
            select.appendChild(option);
        });
    } catch (err) {
        console.error("Error cargando empleados:", err);
    }
}



// 4. GUARDADO DE DATOS
async function btnguardarOrdenModal() {
    const modalElement = document.getElementById('modalNuevaOrden');
    const modalInstance = bootstrap.Modal.getInstance(modalElement);

    // Validación de campos obligatorios
    const campos = [
        { id: "nomCliente", nombre: "Nombre" },
        { id: "paternoCliente", nombre: "Apellido Paterno" },
        { id: "idSelectEmpleado", nombre: "Empleado" },
        { id: "nomServicio", nombre: "Servicio" },
        { id: "fechaEntrega", nombre: "Fecha de Entrega" }
    ];

    for (let c of campos) {
        const el = document.getElementById(c.id);
        if (!el || !el.value.trim()) {
            alert(`El campo ${c.nombre} es obligatorio.`);
            if(el) el.focus();
            return;
        }
    }

    if (!validarFormatos()) return;

    const payload = {
        "cliente": {
            "nomCliente": document.getElementById("nomCliente").value,
            "paternoCliente": document.getElementById("paternoCliente").value,
            "maternoCliente": document.getElementById("maternoCliente").value,
            "telCasaCliente": document.getElementById("telCasaCliente").value,
            "celularCliente": document.getElementById("celularCliente").value,
            "dirCliente": document.getElementById("dirCliente").value,
            "correoCliente": document.getElementById("correoCliente").value
        },
        "orden": {
            "id_Empleado": parseInt(document.getElementById("idSelectEmpleado").value),
            "Pago_Total": parseFloat(document.getElementById("pagoTotal").value) || 0,
            "fechaFin": document.getElementById("fechaEntrega").value
        },
        "servicio": {
            "nomServicio": document.getElementById("nomServicio").value,
            "descServicio": document.getElementById("descServicio").value
        },
        "cantidad": parseInt(document.getElementById("cantidad").value) || 1,
        "costoInsumos": parseFloat(document.getElementById("costoInsumos").value) || 0,
        "subTotal": parseFloat(document.getElementById("subTotal").value) || 0
    };

    try {
        const response = await fetch(`${API_BASE_URL}/detalles/crearOrdenCompleta`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert("¡Orden Creada Exitosamente!");
            if (typeof cargarOrdenServicio === 'function') cargarOrdenServicio();
            modalInstance.hide();
        } else {
            const err = await response.text();
            alert("Error al guardar: " + err);
        }
    } catch (error) {
        console.error("Error de conexión:", error);
    }
}

// 5. VALIDACIONES
function validarCampo(id, regex, mensajeError) {
    const input = document.getElementById(id);
    if (!input) return;

    let errorSpan = input.parentNode.querySelector(`.error-msg-${id}`);
    if (!errorSpan) {
        errorSpan = document.createElement("span");
        errorSpan.className = `error-msg error-msg-${id} text-danger small d-block mt-1`;
        input.parentNode.appendChild(errorSpan);
    }

    input.addEventListener("input", () => {
        const valor = input.value.trim();
        if (valor === "" || regex.test(valor)) {
            errorSpan.textContent = "";
            input.classList.remove("is-invalid");
        } else {
            errorSpan.textContent = mensajeError;
            input.classList.add("is-invalid");
        }
    });
}

function inicializarValidacionesTiempoReal() {
    const regexLetras = /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]*$/;
    validarCampo("nomCliente", regexLetras, "Solo letras");
    validarCampo("paternoCliente", regexLetras, "Solo letras");
    validarCampo("maternoCliente", regexLetras, "Solo letras");
    validarCampo("telCasaCliente", /^[0-9]{0,10}$/, "Máximo 10 números");
    validarCampo("celularCliente", /^[0-9]{0,10}$/, "Máximo 10 números");
    validarCampo("correoCliente", /^[^\s@]*@[^\s@]*\.[^\s@]*$/, "Correo inválido");
}

function validarFormatos() {
    const correo = document.getElementById("correoCliente").value.trim();
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (correo && !regexCorreo.test(correo)) {
        alert("El formato del correo no es válido.");
        return false;
    }
    return true;
}