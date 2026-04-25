const  API_BASE_URL = "http://localhost:8080";
//const  API_BASE_URL = "http://192.168.1.84:8080";  // para qu e te  agarren  en equipos  por medio  de wifi
// para manejar mas rapido  l a ruta en caso  de qu e cambie
// // Y luego en tus fetch usas:
  // const response = await fetch(`${API_BASE_URL}  /clientes/listarAll`);

  const CONFIG = {
      baseUrl: API_BASE_URL,
      itemsPerPage: 5
  };