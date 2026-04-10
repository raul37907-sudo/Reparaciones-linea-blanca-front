//vista principal.js

function cargarSeccion(seccion) {
    if (seccion === "empleados") {
        cargarEmpleados(); // delega al archivo empleados.js
    }  else if (seccion === "clientes")  {
        cargarClientes();

    } else if (seccion === "orden-servicio")  {
               cargarOrdenServicio();          }
    else {
    const dynamicContent = document.getElementById("dynamicContent");
            dynamicContent.innerHTML = `<img src="/img/allproductos.jpg" alt="Imagen principal">`;
    }
}

function buscar() {
    const input = document.getElementById("searchInput").value;
    alert("Buscando: " + input);
}

