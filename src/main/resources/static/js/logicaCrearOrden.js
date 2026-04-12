//logicaCrearOrden.js   abre  el  modal  para  crear  la orden   de servicio


/// --- logicaCrearOrden.js ---

 // 1. Funciones de Cálculo
 function calcularPagoTotal() {
     const costoInsumos = parseFloat(document.getElementById("costoInsumos").value) || 0;
     const subTotal = parseFloat(document.getElementById("subTotal").value) || 0;
     document.getElementById("pagoTotal").value = (costoInsumos + subTotal).toFixed(2);
 }

 function engancharCalculos() {
     const costoInsumosInput = document.getElementById("costoInsumos");
     const subTotalInput = document.getElementById("subTotal");
     if (costoInsumosInput && subTotalInput) {
         costoInsumosInput.addEventListener("input", calcularPagoTotal);
         subTotalInput.addEventListener("input", calcularPagoTotal);
     }
 }

 // 2. Control del Modal Principal
 async function abrirModalNuevaOrden() {
     const modalElem = document.getElementById("modalCrear");
     let modal = bootstrap.Modal.getInstance(modalElem) || new bootstrap.Modal(modalElem);

     try {
         // Cargar el HTML solo si no se ha cargado antes
         const formContainer = document.getElementById("formCrearOrden");
         if (formContainer.innerHTML.trim() === "") {
             const res = await fetch(`${API_BASE_URL}/partials/formCrearOrden.html`);
             formContainer.innerHTML = await res.text();
         }

         await cargarEmpleadosEnElModal();
         inicializarValidaciones();
         engancharCalculos();

         modal.show();
     } catch (err) {
         console.error("Error cargando formulario de orden:", err);
     }
 }

 function cerrarModalCrearOrden() {
     const modal = bootstrap.Modal.getInstance(document.getElementById("modalCrear"));
     if (modal) modal.hide();
 }


 // 3. Ejecutar la función apenas cargue la página
document.addEventListener('DOMContentLoaded', () => {
    cargarEmpleadosEnElModal();
    // Aquí puedes meter cualquier otra carga inicial
});

 async function cargarEmpleadosEnElModal() {

 const select = document.getElementById("idEmpleado");// se llama  al  select

     // VALIDACIÓN CRÍTICA: Si el select no existe en el DOM actual, salimos de la función.
     if (!select) {
         console.warn("El select 'idEmpleado' no está disponible aún. Se cargará cuando sea necesario.");
         return;
     }
     try{
         // NOTA: Quité 'http://localhost:8080' para usar rutas relativas.
         // Así no se romperá cuando subas tu app a producción.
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
         console.error("Error cargando empleados en el  select :", err);
     }
 }

 // 4. Validaciones
 function validarCampo(id, regex, mensajeError) {
     const input = document.getElementById(id);
     if (!input) return;

     let errorSpan = input.nextElementSibling;
     if (!errorSpan || !errorSpan.classList.contains("error-msg")) {
         errorSpan = document.createElement("span");
         errorSpan.className = "error-msg text-danger small mt-1 d-block"; // Usando clases de Bootstrap
         input.parentNode.insertBefore(errorSpan, input.nextSibling);
     }

     input.addEventListener("input", () => {
         errorSpan.textContent = regex.test(input.value.trim()) ? "" : mensajeError;
     });
 }

 function inicializarValidaciones() {
     validarCampo("nomCliente", /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/, "Solo letras permitidas");
     validarCampo("paternoCliente", /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/, "Solo letras permitidas");
     validarCampo("maternoCliente", /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/, "Solo letras permitidas");
     validarCampo("telCasaCliente", /^[0-9]+$/, "Solo números");
     validarCampo("celularCliente", /^[0-9]+$/, "Solo números");
     validarCampo("cantidad", /^[0-9]+$/, "Debe ser un número entero");
     validarCampo("costoInsumos", /^[0-9]+(\.[0-9]{1,2})?$/, "Número válido requerido");
     validarCampo("subTotal", /^[0-9]+(\.[0-9]{1,2})?$/, "Número válido requerido");
     validarCampo("correoCliente", /^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Correo inválido");
 }

 // 5. Guardado
 async function btnguardarOrdenModal() {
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
             "Pago_Total": parseFloat(document.getElementById("pagoTotal").value),
             "fechaFin": document.getElementById("fechaEntrega").value // datetime-local ya trae el formato T
         },
         "servicio": {
             "nomServicio": document.getElementById("nomServicio").value,
             "descServicio": document.getElementById("descServicio").value
         },
         "cantidad": parseInt(document.getElementById("cantidad").value),
         "costoInsumos": parseFloat(document.getElementById("costoInsumos").value),
         "subTotal": parseFloat(document.getElementById("subTotal").value)
     };

     try {
         const response = await fetch(`${API_BASE_URL}/detalles/crearOrdenCompleta`, {
             method: "POST",
             headers: { "Content-Type": "application/json" },
             body: JSON.stringify(payload)
         });

         if (response.ok) {
             alert("Orden guardada correctamente");
             bootstrap.Modal.getInstance(document.getElementById('modalNuevaOrden')).hide();
         } else {
             alert("Error al guardar la orden");
         }
     } catch (error) {
         console.error("Error:", error);
     }
 }


