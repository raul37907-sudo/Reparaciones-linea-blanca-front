//abrirModalCrearOrden.js



async function abrirModalNuevaOrden(cliente = {}) {
    try {
        // 1. Cargamos el diseño desde el archivo externo
        const response = await fetch('/partials/abrirModalCrearOrden.html');
        const modalHTML = await response.text();

        // 2. Limpieza de modales anteriores (esto es vital)
        const oldModal = document.getElementById('modalNuevaOrden');
        if (oldModal) {
            const inst = bootstrap.Modal.getInstance(oldModal);
            if (inst) inst.dispose();
            oldModal.remove();
        }

        // 3. Inyectamos el HTML en la página
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        const modalElem = document.getElementById('modalNuevaOrden');

        // 4. Llenamos los campos con los datos del cliente
        const inputs = {
            'nomCliente': cliente.nombre,
            'paternoCliente': cliente.paterno,
            'maternoCliente': cliente.materno,
            'telCasaCliente': cliente.telCasa,
            'celularCliente': cliente.celular,
            'dirCliente': cliente.direccion,
            'correoCliente': cliente.correo
        };

        Object.keys(inputs).forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = inputs[id] || '';
        });

        // 5. Configuración de Bootstrap y Limpieza al cerrar
        const modalInst = new bootstrap.Modal(modalElem);

        modalElem.addEventListener('hidden.bs.modal', () => {
            modalElem.remove();
            document.querySelectorAll('.modal-backdrop').forEach(b => b.remove());
            console.log("Sistema KAOSSA: Modal destruido para liberar memoria.");
        });

        modalInst.show();

        // 6. Activar tus validaciones en tiempo real y cargar empleados
        inicializarValidacionesTiempoReal();
        await cargarEmpleadosSelect();

    } catch (error) {
        console.error("Error al cargar el parcial del modal:", error);
        alert("No se pudo cargar el formulario. Intenta de nuevo.");
    }
}

async function cargarEmpleadosSelect() {
    try {
        const response = await fetch(`http://localhost:8080/empleados/listarAll`);
        const empleados = await response.json();
        const select = document.getElementById("idEmpleado");

        select.innerHTML = empleados.map(emp =>
            `<option value="${emp.idEmpleado}">${emp.nomEmpleado} ${emp.paternoEmpleado}</option>`
        ).join('');
    } catch (error) {
        console.error("Error al cargar empleados:", error);
    }
}


async function btnguardarOrdenModal() {
    const modalElement = document.getElementById('modalNuevaOrden');
    const modalInstance = bootstrap.Modal.getInstance(modalElement);

    // A. LISTA DE CAMPOS OBLIGATORIOS
        const camposObligatorios = [
            { id: "nomCliente", nombre: "Nombre del cliente" },
            { id: "paternoCliente", nombre: "Apellido paterno" },
            { id: "maternoCliente", nombre: "Apellido materno" },
            { id: "telCasaCliente", nombre: "Teléfono de casa" },
            { id: "celularCliente", nombre: "Celular" },
            { id: "dirCliente", nombre: "Dirección" },
            { id: "correoCliente", nombre: "Correo" },
            { id: "idEmpleado", nombre: "Empleado" },
            { id: "nomServicio", nombre: "Servicio" },
            { id: "descServicio", nombre: "Descripción del servicio" },
            { id: "cantidad", nombre: "Cantidad" },
            { id: "costoInsumos", nombre: "Costo de insumos" },
            { id: "subTotal", nombre: "Subtotal" },
            { id: "fechaEntrega", nombre: "Fecha de entrega" }
        ];

        // B. VALIDACIÓN 1: ¿ESTÁN VACÍOS?
        for (let campo of camposObligatorios) {
            const el = document.getElementById(campo.id);
            if (!el || !el.value.trim()) {
                alert(`Debes llenar el campo: ${campo.nombre}`);
                if(el) el.focus();
                return; // Detiene el proceso
            }
        }

        // C. VALIDACIÓN 2: ¿TIENEN FORMATO CORRECTO?
        if (!validarFormatos()) {
            return; // Si validarFormatos devuelve false, se detiene
        }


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
            "id_Empleado": parseInt(document.getElementById("idEmpleado").value),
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
        const response = await fetch(`http://localhost:8080/detalles/crearOrdenCompleta`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert("¡Orden Creada Exitosamente!");
        } else {
            const errorText = await response.text();
            alert("Error en el servidor al guardar: " + errorText);
        }
    } catch (error) {
        console.error("Error de conexión:", error);
        alert("No se pudo conectar con el servidor.");
    } finally {
        // --- ESTO SE EJECUTA SIEMPRE (ÉXITO O ERROR) ---

        // 1. Ocultar el modal visualmente
        if (modalInstance) {
            modalInstance.hide();
        }

        // 2. Limpieza forzada del DOM tras la animación
        setTimeout(() => {
            if (modalElement) {
                modalElement.remove(); // Elimina el HTML del modal
            }

            // Limpiar rastro de Bootstrap en el body (clases y estilos)
            document.body.classList.remove('modal-open');
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';

            // Eliminar cualquier fondo oscuro (backdrop) huérfano
            const backdrops = document.querySelectorAll('.modal-backdrop');
            backdrops.forEach(b => b.remove());

            console.log("DOM Limpio y warnings prevenidos.");
        }, 300);
    }
}


// Función auxiliar para calcular el total en tiempo real


function calcularTotal() {
    const insumos = parseFloat(document.getElementById('costoInsumos').value) || 0;
    const sub = parseFloat(document.getElementById('subTotal').value) || 0;
    document.getElementById('pagoTotal').value = (insumos + sub).toFixed(2);
}


function validarCampo(id, regex, mensajeError) {
    const input = document.getElementById(id);
    if (!input) return;

    // Buscamos si ya existe el mensaje de error para no duplicarlo
    let errorSpan = input.parentNode.querySelector(`.error-msg-${id}`);
    if (!errorSpan) {
        errorSpan = document.createElement("span");
        errorSpan.className = `error-msg error-msg-${id}`;
        errorSpan.style.color = "#dc3545"; // Rojo Bootstrap
        errorSpan.style.fontSize = "11px";
        errorSpan.style.marginTop = "4px";
        errorSpan.style.display = "block";
        input.parentNode.appendChild(errorSpan);
    }

    input.addEventListener("input", () => {
        const valor = input.value.trim();

        // Si el campo está vacío, no mostrar error
        if (valor === "") {
            errorSpan.textContent = "";
            input.classList.remove("is-invalid");
            return;
        }

        // Validar contra el regex
        if (!regex.test(valor)) {
            errorSpan.textContent = mensajeError;
            input.classList.add("is-invalid"); // Borde rojo
            input.classList.remove("is-valid");
        } else {
            errorSpan.textContent = "";
            input.classList.remove("is-invalid");
            input.classList.add("is-valid"); // Borde verde si es correcto
        }
    });



  input.addEventListener("input", () => {
    if (!regex.test(input.value.trim())) {
      errorSpan.textContent = mensajeError;
    } else {
      errorSpan.textContent = "";
    }
  });
}


function validarFormatos() {
    const validaciones = [
        { id: "nomCliente", reg: /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/, msg: "El nombre solo debe contener letras" },
        { id: "paternoCliente", reg: /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/, msg: "El apellido paterno solo debe contener letras" },
        { id: "maternoCliente", reg: /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/, msg: "El apellido materno solo debe contener letras" },
        { id: "telCasaCliente", reg: /^[0-9]{10}$/, msg: "El teléfono de casa debe tener 10 dígitos numéricos" },
        { id: "celularCliente", reg: /^[0-9]{10}$/, msg: "El celular debe tener 10 dígitos numéricos" },
        { id: "correoCliente", reg: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, msg: "El correo no tiene un formato válido" },
        { id: "cantidad", reg: /^[0-9]+$/, msg: "La cantidad debe ser un número entero" },
        { id: "costoInsumos", reg: /^[0-9]+(\.[0-9]{1,2})?$/, msg: "El costo de insumos debe ser un número válido" },
        { id: "subTotal", reg: /^[0-9]+(\.[0-9]{1,2})?$/, msg: "El subtotal debe ser un número válido" }
    ];

    for (let v of validaciones) {
        const input = document.getElementById(v.id);
        if (input && !v.reg.test(input.value.trim())) {
            alert(v.msg);
            input.focus();
            return false;
        }
    }
    return true;
}

function inicializarValidacionesTiempoReal() {
    // Letras para nombres y apellidos
    const regexLetras = /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]*$/;
    validarCampo("nomCliente", regexLetras, "Ingrese solo letras");
    validarCampo("paternoCliente", regexLetras, "Ingrese solo letras");
    validarCampo("maternoCliente", regexLetras, "Ingrese solo letras");

    // Números exactos (10 dígitos) para teléfonos
    validarCampo("telCasaCliente", /^[0-9]{0,10}$/, "Solo números (máx 10)");
    validarCampo("celularCliente", /^[0-9]{0,10}$/, "Solo números (máx 10)");

    // Correo electrónico
    validarCampo("correoCliente", /^[^\s@]*@[^\s@]*\.[^\s@]*$/, "Formato de correo inválido (ejemplo@dominio.com)");

    // Números para costos y cantidades
    const regexMoneda = /^[0-9]*(\.[0-9]{0,2})?$/;
    validarCampo("cantidad", /^[0-9]*$/, "Solo números enteros");
    validarCampo("costoInsumos", regexMoneda, "Monto inválido (ej: 100.00)");
    validarCampo("subTotal", regexMoneda, "Monto inválido (ej: 500.00)");
}