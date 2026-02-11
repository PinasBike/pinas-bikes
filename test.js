const axios = require("axios");

const BASE_URL = 
"https://stackblitzstartersbi7jmj9m-uool--5000--e5af05b3.local-corp.webcontainer.io";

// Registrar un cliente
axios.post(`${BASE_URL}/clientes`, {
  nombre: "Juan",
  telefono: "123456789"
})
.then(res => {
  console.log("Cliente registrado:", res.data);

  // Registrar una reparación para este cliente
  return axios.post(`${BASE_URL}/reparaciones`, {
    clienteId: res.data.id,
    descripcion: "Cambio de frenos"
  });
})
.then(res => {
  console.log("Reparación registrada:", res.data);
})
.catch(err => {
  console.error("Error:", err.message);
});