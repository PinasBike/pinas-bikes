// ================== DATOS ==================
let clientes = JSON.parse(localStorage.getItem("clientes")) || [];
let reparaciones = JSON.parse(localStorage.getItem("reparaciones")) || [];

// ================== GUARDAR ==================
function guardarDatos() {
  localStorage.setItem("clientes", JSON.stringify(clientes));
  localStorage.setItem("reparaciones", JSON.stringify(reparaciones));
}

// ================== TOAST ==================
function mostrarToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.style.display = "block";
  toast.style.opacity = 1;
  setTimeout(() => {
    toast.style.opacity = 0;
    setTimeout(() => toast.style.display = "none", 300);
  }, 2000);
}

// ================== CLIENTES ==================
function registrarCliente() {
  const nombre = document.getElementById("nombreCliente").value.trim();
  const telefono = document.getElementById("telefonoCliente").value.trim();

  if (!nombre || !telefono) {
    mostrarToast("Completa nombre y teléfono");
    return;
  }

  clientes.push({
    id: clientes.length ? clientes[clientes.length - 1].id + 1 : 1,
    nombre,
    telefono
  });

  document.getElementById("nombreCliente").value = "";
  document.getElementById("telefonoCliente").value = "";

  guardarDatos();
  actualizarTodo();
  mostrarToast("Cliente agregado ✅");
}

function mostrarClientes() {
  const lista = document.getElementById("listaClientes");
  lista.innerHTML = "";

  clientes.forEach(c => {
    const div = document.createElement("div");
    div.className = "card-item";
    div.innerHTML = `
      <div>
        <strong>${c.nombre}</strong><br>
        <small>📞 ${c.telefono}</small>
      </div>
      <button onclick="eliminarCliente(${c.id})">🗑️</button>
    `;
    lista.appendChild(div);
  });

  actualizarSelectClientes();
}

function eliminarCliente(id) {
  if (!confirm("¿Eliminar cliente y todas sus reparaciones?")) return;
  clientes = clientes.filter(c => c.id !== id);
  reparaciones = reparaciones.filter(r => r.clienteId !== id);
  guardarDatos();
  actualizarTodo();
  mostrarToast("Cliente eliminado 🗑️");
}

function actualizarSelectClientes() {
  const select = document.getElementById("clienteSeleccion");
  select.innerHTML = "";
  clientes.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.nombre;
    select.appendChild(opt);
  });
}

// ================== REPARACIONES ==================
function registrarReparacion() {
  const clienteId = parseInt(document.getElementById("clienteSeleccion").value);
  const descripcion = document.getElementById("descripcionReparacion").value.trim();
  const prioridad = document.getElementById("prioridadReparacion").value;

  if (!descripcion) {
    mostrarToast("Ingresa una descripción");
    return;
  }

  reparaciones.push({
    id: reparaciones.length ? reparaciones[reparaciones.length - 1].id + 1 : 1,
    clienteId,
    descripcion,
    fecha: new Date().toLocaleDateString(),
    estatus: "Pendiente",
    prioridad
  });

  document.getElementById("descripcionReparacion").value = "";
  guardarDatos();
  actualizarKanban();
  mostrarToast("Reparación registrada 🔧");
}

// ================== KANBAN ==================
function actualizarKanban() {
  ["Pendiente", "En progreso", "Terminada"].forEach(status => {
    const lista = document.getElementById(
      status.replace(" ", "").toLowerCase() + "List"
    );
    lista.innerHTML = "";

    reparaciones
      .filter(r => r.estatus === status)
      .forEach(r => {
        const cliente = clientes.find(c => c.id === r.clienteId);

        let icon = "⏳";
        if (status === "En progreso") icon = "⚙️";
        if (status === "Terminada") icon = "✅";

        const div = document.createElement("div");
        div.className = "kanban-card " + (r.prioridad === "Urgente" ? "urgente" : "");

        div.innerHTML = `
          <strong>${icon} ${r.descripcion}</strong>
          <span>👤 ${cliente ? cliente.nombre : "—"}</span>
          <span>📅 ${r.fecha}</span>
          <span>${r.prioridad === "Urgente" ? "⚠️ Urgente" : "Normal"}</span>

          <select class="status-select" onchange="cambiarEstatus(${r.id}, this.value)">
            <option ${r.estatus==="Pendiente"?"selected":""}>Pendiente</option>
            <option ${r.estatus==="En progreso"?"selected":""}>En progreso</option>
            <option ${r.estatus==="Terminada"?"selected":""}>Terminada</option>
          </select>
        `;

        lista.appendChild(div);
      });
  });

  actualizarResumen();
}

// ================== CAMBIAR ESTATUS ==================
function cambiarEstatus(id, nuevo) {
  const r = reparaciones.find(rep => rep.id === id);
  if (!r) return;
  r.estatus = nuevo;
  guardarDatos();
  actualizarKanban();
  mostrarToast("Estatus actualizado ✅");
}

// ================== RESUMEN ==================
function actualizarResumen() {
  document.getElementById("totalClientes").textContent = clientes.length;
  document.getElementById("pendientes").textContent =
    reparaciones.filter(r => r.estatus === "Pendiente").length;
  document.getElementById("enprogreso").textContent =
    reparaciones.filter(r => r.estatus === "En progreso").length;
  document.getElementById("terminadas").textContent =
    reparaciones.filter(r => r.estatus === "Terminada").length;
  document.getElementById("urgentes").textContent =
    reparaciones.filter(r => r.prioridad === "Urgente").length;
}

// ================== EXPORT / IMPORT ==================
function exportarDatos() {
  const blob = new Blob(
    [JSON.stringify({ clientes, reparaciones }, null, 2)],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "pinasbike_backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

function importarDatos(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    const data = JSON.parse(ev.target.result);
    clientes = data.clientes || [];
    reparaciones = data.reparaciones || [];
    guardarDatos();
    actualizarTodo();
    mostrarToast("Datos importados ✅");
  };
  reader.readAsText(file);
}

// ================== EXPORTAR IMAGEN ==================
function exportarImagenKanban() {
  html2canvas(document.querySelector(".kanban-columns")).then(canvas => {
    const a = document.createElement("a");
    a.href = canvas.toDataURL();
    a.download = "pinasbike_kanban.png";
    a.click();
  });
}

// ================== TEMA ==================
function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "tema",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
}

// ================== INICIO ==================
function actualizarTodo() {
  mostrarClientes();
  actualizarKanban();
}

document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("tema") === "dark") {
    document.body.classList.add("dark");
  }
  actualizarTodo();
});