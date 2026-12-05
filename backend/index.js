import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { pool } from './db.js';
import { verificarToken, tokenOpcional } from './middleware/auth.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ==========================================
// 1. AUTENTICACIÓN (Registro e Inicio de Sesión)
// ==========================================

app.post('/api/auth/register', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;

    // Validación de datos
    if (!nombre || !correo || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    // Verificar si el correo ya existe
    const existe = await pool.query('SELECT id FROM usuarios WHERE correo = $1', [correo.trim().toLowerCase()]);
    if (existe.rows.length > 0) {
      return res.status(409).json({ error: 'Este correo ya está registrado.' });
    }

    // Hashear contraseña
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insertar usuario con consulta parametrizada
    const nuevoUsuario = await pool.query(
      'INSERT INTO usuarios (nombre, correo, password_hash) VALUES ($1, $2, $3) RETURNING id, nombre, correo, membresia',
      [nombre.trim(), correo.trim().toLowerCase(), passwordHash]
    );

    const usuario = nuevoUsuario.rows[0];
    const token = jwt.sign(
      { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ mensaje: 'Usuario registrado exitosamente', token, usuario });
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error interno del servidor al registrar usuario.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ error: 'Ingresa correo y contraseña.' });
    }

    const resultado = await pool.query(
      'SELECT id, nombre, correo, password_hash, membresia FROM usuarios WHERE correo = $1',
      [correo.trim().toLowerCase()]
    );

    if (resultado.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    const usuarioDB = resultado.rows[0];
    const passwordValida = await bcrypt.compare(password, usuarioDB.password_hash);

    if (!passwordValida) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' });
    }

    const token = jwt.sign(
      { id: usuarioDB.id, correo: usuarioDB.correo, nombre: usuarioDB.nombre },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: {
        id: usuarioDB.id,
        nombre: usuarioDB.nombre,
        correo: usuarioDB.correo,
        membresia: usuarioDB.membresia,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno del servidor al iniciar sesión.' });
  }
});

// ==========================================
// 2. CATÁLOGO Y FAVORITOS
// ==========================================

app.get('/api/catalogo', tokenOpcional, async (req, res) => {
  try {
    const usuarioId = req.usuario ? req.usuario.id : null;

    // Trae el catálogo y marca favorito = true solo si el usuario logueado lo tiene guardado
    const query = `
      SELECT 
        c.id,
        c.titulo,
        c.tipo,
        c.genero,
        c.imagen,
        c.sinopsis,
        c.anio AS "año",
        c.precio,
        CASE WHEN f.usuario_id IS NOT NULL THEN true ELSE false END AS favorito
      FROM catalogo c
      LEFT JOIN favoritos f ON c.id = f.catalogo_id AND f.usuario_id = $1
      ORDER BY c.id ASC
    `;

    const resultado = await pool.query(query, [usuarioId]);
    res.json(resultado.rows);
  } catch (error) {
    console.error('Error al obtener catálogo:', error);
    res.status(500).json({ error: 'Error al consultar el catálogo.' });
  }
});

app.post('/api/favoritos/toggle', verificarToken, async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { catalogoId } = req.body;

    if (!catalogoId) {
      return res.status(400).json({ error: 'Falta el ID del título.' });
    }

    const existe = await pool.query(
      'SELECT * FROM favoritos WHERE usuario_id = $1 AND catalogo_id = $2',
      [usuarioId, catalogoId]
    );

    if (existe.rows.length > 0) {
      await pool.query(
        'DELETE FROM favoritos WHERE usuario_id = $1 AND catalogo_id = $2',
        [usuarioId, catalogoId]
      );
      return res.json({ favorito: false, mensaje: 'Eliminado de favoritos' });
    } else {
      await pool.query(
        'INSERT INTO favoritos (usuario_id, catalogo_id) VALUES ($1, $2)',
        [usuarioId, catalogoId]
      );
      return res.json({ favorito: true, mensaje: 'Agregado a favoritos' });
    }
  } catch (error) {
    console.error('Error al actualizar favorito:', error);
    res.status(500).json({ error: 'Error al actualizar favorito.' });
  }
});

// ==========================================
// 3. COMPRAS SIMULADAS Y PERFIL DE USUARIO
// ==========================================

app.post('/api/compras', verificarToken, async (req, res) => {
  try {
    const usuarioId = req.usuario.id;
    const { catalogoId, tipoCompra } = req.body;

    const tiposValidos = ['Individual', 'Membresía Mensual', 'Membresía Anual'];
    if (!tiposValidos.includes(tipoCompra)) {
      return res.status(400).json({ error: 'Tipo de compra no válido.' });
    }

    let monto = 0;

    if (tipoCompra === 'Individual') {
      if (!catalogoId) {
        return res.status(400).json({ error: 'Debes seleccionar una película o serie.' });
      }

      // Verificar si ya la compró antes
      const yaComprada = await pool.query(
        "SELECT id FROM compras WHERE usuario_id = $1 AND catalogo_id = $2 AND tipo_compra = 'Individual'",
        [usuarioId, catalogoId]
      );
      if (yaComprada.rows.length > 0) {
        return res.status(409).json({ error: 'Ya tienes este título en tu catálogo personal.' });
      }

      // Obtener precio real desde la BD
      const tituloRes = await pool.query('SELECT precio FROM catalogo WHERE id = $1', [catalogoId]);
      if (tituloRes.rows.length === 0) {
        return res.status(404).json({ error: 'El título no existe.' });
      }
      monto = tituloRes.rows[0].precio;

      await pool.query(
        'INSERT INTO compras (usuario_id, catalogo_id, tipo_compra, monto) VALUES ($1, $2, $3, $4)',
        [usuarioId, catalogoId, tipoCompra, monto]
      );

      return res.status(201).json({ mensaje: '¡Compra individual realizada con éxito!', monto });
    } else {
      // Membresía Mensual o Anual
      monto = tipoCompra === 'Membresía Mensual' ? 149.00 : 1299.00;
      const nuevaMembresia = tipoCompra === 'Membresía Mensual' ? 'Mensual' : 'Anual';

      await pool.query(
        'INSERT INTO compras (usuario_id, catalogo_id, tipo_compra, monto) VALUES ($1, NULL, $2, $3)',
        [usuarioId, tipoCompra, monto]
      );

      await pool.query(
        'UPDATE usuarios SET membresia = $1 WHERE id = $2',
        [nuevaMembresia, usuarioId]
      );

      return res.status(201).json({
        mensaje: `¡Suscripción (${nuevaMembresia}) activada con éxito!`,
        membresia: nuevaMembresia,
        monto,
      });
    }
  } catch (error) {
    console.error('Error en compra:', error);
    res.status(500).json({ error: 'Error al procesar la compra.' });
  }
});

// Perfil privado: solo el dueño del token puede ver su información y compras
app.get('/api/perfil', verificarToken, async (req, res) => {
  try {
    const usuarioId = req.usuario.id;

    // 1. Datos básicos del usuario
    const userRes = await pool.query(
      'SELECT id, nombre, correo, membresia, fecha_registro FROM usuarios WHERE id = $1',
      [usuarioId]
    );

    // 2. Películas/series adquiridas individualmente (su catálogo personal)
    const catalogoPersonalRes = await pool.query(
      `SELECT c.id, c.titulo, c.tipo, c.genero, c.imagen, c.anio AS "año", co.fecha_compra
       FROM compras co
       INNER JOIN catalogo c ON co.catalogo_id = c.id
       WHERE co.usuario_id = $1 AND co.tipo_compra = 'Individual'
       ORDER BY co.fecha_compra DESC`,
      [usuarioId]
    );

    // 3. Historial completo de transacciones (individuales + membresías)
    const historialRes = await pool.query(
      `SELECT co.id, co.tipo_compra, co.monto, co.fecha_compra, c.titulo
       FROM compras co
       LEFT JOIN catalogo c ON co.catalogo_id = c.id
       WHERE co.usuario_id = $1
       ORDER BY co.fecha_compra DESC`,
      [usuarioId]
    );

    res.json({
      usuario: userRes.rows[0],
      catalogoPersonal: catalogoPersonalRes.rows,
      historialCompras: historialRes.rows,
    });
  } catch (error) {
    console.error('Error al cargar perfil:', error);
    res.status(500).json({ error: 'Error al obtener la información del perfil.' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor backend de CineSpot corriendo en http://localhost:${PORT}`);
});