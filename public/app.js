// luego vamos a escribir la logica aqui
//cargar el listado desde /api/libros
//alta/edicion/baja

const API_URL = '/api/libros';

const tablaBody = document.getElementById('tabla-libros-body');
const form = document.getElementById('libro-form');
const inputId = document.getElementById('libro-id');
const inputTitulo = document.getElementById('titulo');
const inputAutor = document.getElementById('autor');
const inputAnio = document.getElementById('anio');
const inputGenero = document.getElementById('genero');
const inputDisponible = document.getElementById('disponible');
const btnCancelar = document.getElementById('btn-cancelar');

let modoEdicion = false;

// Cargar listado inicial
async function cargarLibros() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error('Error al cargar libros');
    const data = await res.json();
    renderTabla(data);
  } catch (err) {
    console.error(err);
    alert('No se pudo cargar el listado de libros.');
  }
}

function renderTabla(libros) {
  tablaBody.innerHTML = '';

  if (!libros.length) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 7;
    td.textContent = 'No hay libros cargados.';
    td.style.textAlign = 'center';
    tr.appendChild(td);
    tablaBody.appendChild(tr);
    return;
  }

  libros.forEach(libro => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${libro.id}</td>
      <td>${libro.titulo}</td>
      <td>${libro.autor}</td>
      <td>${libro.anio}</td>
      <td>${libro.genero || '-'}</td>
      <td>
        <span class="badge ${libro.disponible ? 'ok' : 'no'}">
          ${libro.disponible ? 'Sí' : 'No'}
        </span>
      </td>
      <td class="acciones-tabla">
        <button class="btn-editar">Editar</button>
        <button class="btn-eliminar">Eliminar</button>
      </td>
    `;

    // Botón editar
    tr.querySelector('.btn-editar').addEventListener('click', () => {
      cargarEnFormulario(libro);
    });

    // Botón eliminar
    tr.querySelector('.btn-eliminar').addEventListener('click', () => {
      eliminarLibro(libro.id);
    });

    tablaBody.appendChild(tr);
  });
}

function cargarEnFormulario(libro) {
  modoEdicion = true;
  inputId.value = libro.id;
  inputTitulo.value = libro.titulo;
  inputAutor.value = libro.autor;
  inputAnio.value = libro.anio;
  inputGenero.value = libro.genero || '';
  inputDisponible.checked = !!libro.disponible;
}

function limpiarFormulario() {
  modoEdicion = false;
  inputId.value = '';
  form.reset();
  inputDisponible.checked = true;
}

// Alta / modificación
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const libro = {
    titulo: inputTitulo.value.trim(),
    autor: inputAutor.value.trim(),
    anio: Number(inputAnio.value),
    genero: inputGenero.value.trim(),
    disponible: inputDisponible.checked
  };

  if (!libro.titulo || !libro.autor || !libro.anio) {
    alert('Título, autor y año son obligatorios.');
    return;
  }

  const id = inputId.value;

  try {
    let res;
    if (modoEdicion && id) {
      // Modificar
      res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(libro)
      });
    } else {
      // Alta
      res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(libro)
      });
    }

    if (!res.ok) {
      throw new Error('Error al guardar el libro');
    }

    limpiarFormulario();
    await cargarLibros();
  } catch (err) {
    console.error(err);
    alert('Ocurrió un error al guardar el libro.');
  }
});

btnCancelar.addEventListener('click', () => {
  limpiarFormulario();
});

// Baja
async function eliminarLibro(id) {
  if (!confirm('¿Seguro que querés eliminar este libro?')) return;

  try{
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!res.ok) throw new Error('Error al eliminar libro');
    await cargarLibros();
  } catch (err) {
    console.error(err);
    alert('Ocurrió un error al eliminar el libro.');
  }
}

// Inicializar
cargarLibros();