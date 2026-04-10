const  API_BASE_URL = "http://localhost:8080";   // para manejar mas rapido  l a ruta en caso  de qu e cambie
// // Y luego en tus fetch usas:
  // const response = await fetch(`${API_BASE_URL}  /clientes/listarAll`);

  const CONFIG = {
      baseUrl: API_BASE_URL,
      itemsPerPage: 5
  };