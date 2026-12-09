const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Asegura que existan las columnas de recuperación y foto de perfil en PostgreSQL
const ensureUserColumns = async () => {
    await pool.query(`
        ALTER TABLE usuarios
        ADD COLUMN IF NOT EXISTS reset_code VARCHAR(10),
        ADD COLUMN IF NOT EXISTS reset_code_expires TIMESTAMP,
        ADD COLUMN IF NOT EXISTS foto_perfil TEXT;
    `);
};

// Registro de usuarios con verificación de dominio SENA y rol
const register = async (req, res) => {
    const { nombre, correo, password, rol, equipo_id, ficha, codigoInstructor } = req.body;

    if (!nombre || !correo || !password || !rol) {
        return res.status(400).json({ error: 'Todos los campos obligatorios deben llenarse.' });
    }

    const correoLimpio = correo.trim().toLowerCase();
    const rolesValidos = ['Aprendiz', 'Instructor'];

    if (!rolesValidos.includes(rol)) {
        return res.status(400).json({ error: 'El rol seleccionado no es válido.' });
    }

    // 1. Validación para Aprendiz (dominio SENA + número de ficha)
    if (rol === 'Aprendiz') {
        const dominiosAprendiz = ['@soy.sena.edu.co', '@misena.edu.co', '@sena.edu.co'];
        const esCorreoAprendiz = dominiosAprendiz.some((dom) => correoLimpio.endsWith(dom));

        if (!esCorreoAprendiz) {
            return res.status(400).json({
                error: 'Los aprendices deben usar un correo institucional SENA (@soy.sena.edu.co o @misena.edu.co).'
            });
        }

        const fichaAutorizada = process.env.FICHA_AUTORIZADA || '3413988';
        if (!ficha || String(ficha).trim() !== fichaAutorizada) {
            return res.status(403).json({
                error: 'Número de ficha inválido. Verifica tu número de ficha ADSO.'
            });
        }
    }

    // 2. Validación para Instructor (correo oficial @sena.edu.co + código de verificación)
    if (rol === 'Instructor') {
        if (!correoLimpio.endsWith('@sena.edu.co')) {
            return res.status(400).json({
                error: 'Los instructores deben registrarse con su correo oficial @sena.edu.co.'
            });
        }

        const codigoEsperado = process.env.INSTRUCTOR_CODE || 'ADSO-INST-3413988';
        if (!codigoInstructor || String(codigoInstructor).trim() !== codigoEsperado) {
            return res.status(403).json({
                error: 'Código de verificación de Instructor incorrecto o no autorizado.'
            });
        }
    }

    try {
        await ensureUserColumns();

        const userExists = await pool.query('SELECT id FROM usuarios WHERE correo = $1', [correoLimpio]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ error: 'El correo ya está registrado.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const result = await pool.query(
            `INSERT INTO usuarios (nombre, correo, password, rol, equipo_id)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, nombre, correo, rol, equipo_id, foto_perfil`,
            [nombre.trim(), correoLimpio, hashedPassword, rol, equipo_id || null]
        );

        res.status(201).json({
            mensaje: 'Usuario registrado exitosamente',
            usuario: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al registrar el usuario.' });
    }
};

// Inicio de sesión
const login = async (req, res) => {
    const { correo, password } = req.body;

    if (!correo || !password) {
        return res.status(400).json({ error: 'Ingresa tu correo y contraseña.' });
    }

    const correoLimpio = correo.trim().toLowerCase();

    try {
        await ensureUserColumns();

        const result = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correoLimpio]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        const usuario = result.rows[0];
        const validPassword = await bcrypt.compare(password, usuario.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        const token = jwt.sign(
            { id: usuario.id, rol: usuario.rol, equipo_id: usuario.equipo_id },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            mensaje: 'Inicio de sesión exitoso',
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol,
                equipo_id: usuario.equipo_id,
                foto_perfil: usuario.foto_perfil || null
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al iniciar sesión.' });
    }
};

// Actualizar perfil y foto de perfil (Aprendiz e Instructor)
const updateProfile = async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Sesión no válida. Inicia sesión nuevamente.' });
    }

    let decoded;
    try {
        decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({ error: 'Tu sesión ha expirado. Inicia sesión nuevamente.' });
    }

    const { nombre, correo, foto_perfil } = req.body;

    if (!nombre || nombre.trim().length < 2) {
        return res.status(400).json({ error: 'El nombre debe tener al menos 2 caracteres.' });
    }

    if (!correo || !correo.includes('@')) {
        return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    }

    if (foto_perfil !== undefined && foto_perfil !== null) {
        const esImagenValida =
            typeof foto_perfil === 'string' &&
            (foto_perfil.startsWith('data:image/') ||
                foto_perfil.startsWith('http://') ||
                foto_perfil.startsWith('https://'));

        if (!esImagenValida) {
            return res.status(400).json({ error: 'El formato de la foto de perfil no es válido.' });
        }

        if (foto_perfil.length > 1500000) {
            return res.status(400).json({ error: 'La imagen es demasiado pesada. Elige una más ligera.' });
        }
    }

    const correoLimpio = correo.trim().toLowerCase();

    try {
        await ensureUserColumns();

        const duplicado = await pool.query(
            'SELECT id FROM usuarios WHERE correo = $1 AND id <> $2',
            [correoLimpio, decoded.id]
        );
        if (duplicado.rows.length > 0) {
            return res.status(400).json({ error: 'Ese correo ya está en uso por otra cuenta.' });
        }

        const result = await pool.query(
            `UPDATE usuarios
             SET nombre = $1,
                 correo = $2,
                 foto_perfil = $3
             WHERE id = $4
             RETURNING id, nombre, correo, rol, equipo_id, foto_perfil`,
            [nombre.trim(), correoLimpio, foto_perfil || null, decoded.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        res.json({
            mensaje: 'Perfil actualizado correctamente.',
            usuario: result.rows[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar el perfil.' });
    }
};

// Paso 1 de recuperación: generar código temporal de 6 dígitos
const forgotPassword = async (req, res) => {
    const { correo } = req.body;

    if (!correo) {
        return res.status(400).json({ error: 'Ingresa tu correo institucional.' });
    }

    const correoLimpio = correo.trim().toLowerCase();

    try {
        await ensureUserColumns();

        const result = await pool.query('SELECT id FROM usuarios WHERE correo = $1', [correoLimpio]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'No existe una cuenta registrada con ese correo.' });
        }

        const codigo = Math.floor(100000 + Math.random() * 900000).toString();
        const expiracion = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

        await pool.query(
            'UPDATE usuarios SET reset_code = $1, reset_code_expires = $2 WHERE correo = $3',
            [codigo, expiracion, correoLimpio]
        );

        console.log(`[ADSO Hub] Código de recuperación para ${correoLimpio}: ${codigo}`);

        res.json({
            mensaje: 'Código de recuperación generado. Tienes 15 minutos para usarlo.',
            codigoDemo: codigo
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al generar el código de recuperación.' });
    }
};

// Paso 2 de recuperación: validar código y actualizar contraseña
const resetPassword = async (req, res) => {
    const { correo, codigo, nuevaPassword } = req.body;

    if (!correo || !codigo || !nuevaPassword) {
        return res.status(400).json({ error: 'Completa todos los campos para restablecer tu contraseña.' });
    }

    if (nuevaPassword.length < 6) {
        return res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
    }

    const correoLimpio = correo.trim().toLowerCase();

    try {
        await ensureUserColumns();

        const result = await pool.query(
            'SELECT id, reset_code, reset_code_expires FROM usuarios WHERE correo = $1',
            [correoLimpio]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        const usuario = result.rows[0];

        if (!usuario.reset_code || usuario.reset_code !== String(codigo).trim()) {
            return res.status(400).json({ error: 'El código de verificación es incorrecto.' });
        }

        if (!usuario.reset_code_expires || new Date() > new Date(usuario.reset_code_expires)) {
            return res.status(400).json({ error: 'El código ha expirado. Solicita uno nuevo.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(nuevaPassword, salt);

        await pool.query(
            'UPDATE usuarios SET password = $1, reset_code = NULL, reset_code_expires = NULL WHERE id = $2',
            [hashedPassword, usuario.id]
        );

        res.json({ mensaje: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al restablecer la contraseña.' });
    }
};

module.exports = { register, login, updateProfile, forgotPassword, resetPassword };