const API_URL = '/prendas';
const ANIO_ACTUAL = new Date().getFullYear();

const formPrenda = document.getElementById('formPrenda');
const prendaIdInput = document.getElementById('prendaId');
const nombreInput = document.getElementById('nombre');
const categoriaInput = document.getElementById('categoria');
const marcaInput = document.getElementById('marca');
const tallaInput = document.getElementById('talla');
const anioInput = document.getElementById('anioColeccion');
const stockInput = document.getElementById('stock');
const tituloFormulario = document.getElementById('tituloFormulario');
const btnGuardar = document.getElementById('btnGuardar');
const btnCancelar = document.getElementById('btnCancelar');
const btnBuscarId = document.getElementById('btnBuscarId');
const btnMostrarTodos = document.getElementById('btnMostrarTodos');
const buscarIdInput = document.getElementById('buscarId');
const tablaPrendas = document.getElementById('tablaPrendas');

document.addEventListener('DOMContentLoaded', () => {
  consultarPrendas();
});

formPrenda.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (prendaIdInput.value) {
    await actualizarPrenda();
  } else {
    await guardarPrenda();
  }
});

btnCancelar.addEventListener('click', limpiarFormulario);

btnBuscarId.addEventListener('click', async () => {
  const id = buscarIdInput.value.trim();
  if (!id) {
    mostrarMensaje('Ingresa un ID para buscar una prenda.', 'error');
    return;
  }
  await buscarPrendaPorId(id);
});

btnMostrarTodos.addEventListener('click', () => {
  buscarIdInput.value = '';
  consultarPrendas();
});

function mostrarMensaje(texto, tipo = 'exito') {
  const contenedor = document.getElementById('mensajeEstado');
  contenedor.textContent = texto;
  contenedor.className = `mensaje ${tipo}`;
}

function limpiarFormulario() {
  prendaIdInput.value = '';
  nombreInput.value = '';
  categoriaInput.value = '';
  marcaInput.value = '';
  tallaInput.value = '';
  anioInput.value = '';
  stockInput.value = '';
  tituloFormulario.textContent = 'Registrar Nueva Prenda';
  btnGuardar.textContent = 'Guardar Prenda';
}

function obtenerDatosFormulario() {
  const nombre = nombreInput.value.trim();
  const categoria = categoriaInput.value.trim();
  const marca = marcaInput.value.trim();
  const talla = tallaInput.value.trim().toUpperCase();
  const anioRaw = anioInput.value.trim();
  const stockRaw = stockInput.value.trim();

  if (!nombre || !categoria || !marca || !talla || !anioRaw || !stockRaw) {
    mostrarMensaje('Todos los campos son obligatorios y no pueden contener solo espacios.', 'error');
    return null;
  }

  const anioNum = Number(anioRaw);
  if (!Number.isInteger(anioNum)) {
    mostrarMensaje('El año de colección debe ser un número entero válido.', 'error');
    return null;
  }

  if (anioNum > ANIO_ACTUAL) {
    mostrarMensaje(`El año de colección no puede ser mayor al año actual (${ANIO_ACTUAL}).`, 'error');
    return null;
  }

  const stockNum = Number(stockRaw);
  if (!Number.isInteger(stockNum) || stockNum < 0) {
    mostrarMensaje('El stock debe ser un número entero mayor o igual a cero.', 'error');
    return null;
  }

  return {
    nombre,
    categoria,
    marca,
    talla,
    anio_coleccion: anioNum,
    stock: stockNum
  };
}

function renderizarTabla(prendas) {
  tablaPrendas.innerHTML = '';

  if (!Array.isArray(prendas) || prendas.length === 0) {
    tablaPrendas.innerHTML = `
      <tr>
        <td colspan="8">No hay prendas registradas para mostrar.</td>
      </tr>
    `;
    return;
  }

  prendas.forEach((prenda) => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${prenda.id}</td>
      <td>${prenda.nombre}</td>
      <td>${prenda.categoria}</td>
      <td>${prenda.marca}</td>
      <td>${prenda.talla}</td>
      <td>${prenda.anio_coleccion}</td>
      <td>${prenda.stock}</td>
      <td>
        <div class="acciones-fila">
          <button type="button" class="btn-editar" onclick="seleccionarPrenda(${prenda.id})">Editar</button>
          <button type="button" class="btn-eliminar" onclick="eliminarPrenda(${prenda.id})">Eliminar</button>
        </div>
      </td>
    `;
    tablaPrendas.appendChild(fila);
  });
}

async function consultarPrendas() {
  try {
    const respuesta = await fetch(API_URL);
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'Error al obtener el catálogo.', 'error');
      return;
    }
    renderizarTabla(datos);
  } catch (error) {
    mostrarMensaje('Error de red al consultar las prendas.', 'error');
  }
}

async function buscarPrendaPorId(id) {
  try {
    const respuesta = await fetch(`${API_URL}/${id}`);
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'Prenda no encontrada.', 'error');
      renderizarTabla([]);
      return;
    }

    renderizarTabla([datos]);
    mostrarMensaje(`Prenda con ID ${id} localizada.`, 'exito');
  } catch (error) {
    mostrarMensaje('Error de red al buscar la prenda.', 'error');
  }
}

async function guardarPrenda() {
  const prenda = obtenerDatosFormulario();
  if (!prenda) return;

  try {
    const respuesta = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prenda)
    });

    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'No se pudo registrar la prenda.', 'error');
      return;
    }

    mostrarMensaje(datos.mensaje || 'Prenda guardada correctamente.', 'exito');
    limpiarFormulario();
    await consultarPrendas();
  } catch (error) {
    mostrarMensaje('Error de red al guardar la prenda.', 'error');
  }
}

async function seleccionarPrenda(id) {
  try {
    const respuesta = await fetch(`${API_URL}/${id}`);
    const prenda = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje(prenda.mensaje || 'No se pudo cargar la prenda.', 'error');
      return;
    }

    prendaIdInput.value = prenda.id;
    nombreInput.value = prenda.nombre;
    categoriaInput.value = prenda.categoria;
    marcaInput.value = prenda.marca;
    tallaInput.value = prenda.talla;
    anioInput.value = prenda.anio_coleccion;
    stockInput.value = prenda.stock;

    tituloFormulario.textContent = `Editando Prenda #${prenda.id}`;
    btnGuardar.textContent = 'Actualizar Prenda';
    mostrarMensaje(`Editando "${prenda.nombre}".`, 'exito');
  } catch (error) {
    mostrarMensaje('Error al seleccionar la prenda.', 'error');
  }
}

async function actualizarPrenda() {
  const id = prendaIdInput.value;
  const prenda = obtenerDatosFormulario();
  if (!prenda) return;

  try {
    const respuesta = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prenda)
    });

    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'No se pudo actualizar la prenda.', 'error');
      return;
    }

    mostrarMensaje(datos.mensaje || 'Prenda actualizada correctamente.', 'exito');
    limpiarFormulario();
    await consultarPrendas();
  } catch (error) {
    mostrarMensaje('Error de red al actualizar la prenda.', 'error');
  }
}

async function eliminarPrenda(id) {
  const confirmar = confirm(`¿Seguro que deseas eliminar la prenda con ID ${id} del catálogo KingMagic?`);
  if (!confirmar) return;

  try {
    const respuesta = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });

    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'No se pudo eliminar la prenda.', 'error');
      return;
    }

    mostrarMensaje(datos.mensaje || 'Prenda eliminada correctamente.', 'exito');
    await consultarPrendas();
  } catch (error) {
    mostrarMensaje('Error de red al eliminar la prenda.', 'error');
  }
}
