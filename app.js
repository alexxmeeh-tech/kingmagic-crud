const express = require('express');
const path = require('path');
const pool = require('./conexion');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const ANIO_ACTUAL = new Date().getFullYear();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function validarPrenda(datos) {
  const { nombre, categoria, marca, talla, anio_coleccion, stock } = datos;

  if (
    nombre === undefined ||
    categoria === undefined ||
    marca === undefined ||
    talla === undefined ||
    anio_coleccion === undefined ||
    anio_coleccion === '' ||
    stock === undefined ||
    stock === ''
  ) {
    return 'Todos los campos son obligatorios.';
  }

  if (
    typeof nombre !== 'string' ||
    typeof categoria !== 'string' ||
    typeof marca !== 'string' ||
    typeof talla !== 'string' ||
    nombre.trim() === '' ||
    categoria.trim() === '' ||
    marca.trim() === '' ||
    talla.trim() === ''
  ) {
    return 'Nombre, categoria, marca y talla no pueden estar vacios ni contener solo espacios.';
  }

  const anioNum = Number(anio_coleccion);
  if (!Number.isInteger(anioNum)) {
    return 'El anio de coleccion debe ser un numero entero valido.';
  }

  if (anioNum > ANIO_ACTUAL) {
    return `El anio de coleccion no puede ser mayor al anio actual (${ANIO_ACTUAL}).`;
  }

  const stockNum = Number(stock);
  if (!Number.isInteger(stockNum) || stockNum < 0) {
    return 'El stock debe ser un numero entero mayor o igual a cero.';
  }

  return null;
}

app.get('/prendas', async (req, res) => {
  try {
    const [filas] = await pool.query('SELECT * FROM prendas ORDER BY id DESC');
    res.status(200).json(filas);
  } catch (error) {
    console.error('Error al consultar prendas:', error);
    res.status(500).json({ mensaje: 'Error interno al consultar las prendas.' });
  }
});

app.get('/prendas/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un numero entero positivo.' });
  }

  try {
    const [filas] = await pool.query('SELECT * FROM prendas WHERE id = ?', [id]);
    if (filas.length === 0) {
      return res.status(404).json({ mensaje: `No se encontro ninguna prenda con el ID ${id}.` });
    }
    res.status(200).json(filas[0]);
  } catch (error) {
    console.error('Error al buscar prenda:', error);
    res.status(500).json({ mensaje: 'Error interno al buscar la prenda.' });
  }
});

app.post('/prendas', async (req, res) => {
  const errorValidacion = validarPrenda(req.body);
  if (errorValidacion) {
    return res.status(400).json({ mensaje: errorValidacion });
  }

  const nombre = req.body.nombre.trim();
  const categoria = req.body.categoria.trim();
  const marca = req.body.marca.trim();
  const talla = req.body.talla.trim().toUpperCase();
  const anioColeccion = Number(req.body.anio_coleccion);
  const stock = Number(req.body.stock);

  try {
    const [resultado] = await pool.query(
      'INSERT INTO prendas (nombre, categoria, marca, talla, anio_coleccion, stock) VALUES (?, ?, ?, ?, ?, ?)',
      [nombre, categoria, marca, talla, anioColeccion, stock]
    );

    res.status(201).json({
      mensaje: 'Prenda registrada correctamente en KingMagic.',
      id: resultado.insertId
    });
  } catch (error) {
    console.error('Error al registrar prenda:', error);
    res.status(500).json({ mensaje: 'Error interno al registrar la prenda.' });
  }
});

app.put('/prendas/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un numero entero positivo.' });
  }

  const errorValidacion = validarPrenda(req.body);
  if (errorValidacion) {
    return res.status(400).json({ mensaje: errorValidacion });
  }

  const nombre = req.body.nombre.trim();
  const categoria = req.body.categoria.trim();
  const marca = req.body.marca.trim();
  const talla = req.body.talla.trim().toUpperCase();
  const anioColeccion = Number(req.body.anio_coleccion);
  const stock = Number(req.body.stock);

  try {
    const [resultado] = await pool.query(
      'UPDATE prendas SET nombre = ?, categoria = ?, marca = ?, talla = ?, anio_coleccion = ?, stock = ? WHERE id = ?',
      [nombre, categoria, marca, talla, anioColeccion, stock, id]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: `No existe una prenda con el ID ${id} para actualizar.` });
    }

    res.status(200).json({ mensaje: 'Prenda actualizada correctamente.' });
  } catch (error) {
    console.error('Error al actualizar prenda:', error);
    res.status(500).json({ mensaje: 'Error interno al actualizar la prenda.' });
  }
});

app.delete('/prendas/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensaje: 'El identificador debe ser un numero entero positivo.' });
  }

  try {
    const [resultado] = await pool.query('DELETE FROM prendas WHERE id = ?', [id]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ mensaje: `No existe una prenda con el ID ${id} para eliminar.` });
    }

    res.status(200).json({ mensaje: 'Prenda eliminada correctamente del catalogo.' });
  } catch (error) {
    console.error('Error al eliminar prenda:', error);
    res.status(500).json({ mensaje: 'Error interno al eliminar la prenda.' });
  }
});

app.use((req, res) => {
  res.status(404).json({ mensaje: 'Ruta o recurso no encontrado en el servidor KingMagic.' });
});

app.listen(PORT, () => {
  console.log(`Servidor KingMagic corriendo en http://localhost:${PORT}`);
});
