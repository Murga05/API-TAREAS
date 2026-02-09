// ==========================
// IMPORTACIONES
// ==========================
const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const path = require('path');

const app = express();
const PORT = 3000;
const SECRET_KEY = 'clave_secreta';

// ==========================
// MIDDLEWARES
// ==========================
app.use(bodyParser.json());

// ==========================
// ARCHIVO DE TAREAS
// ==========================
const tareasFile = path.join(__dirname, 'tareas.json');

// Leer tareas
async function leerTareas() {
    const data = await fs.readFile(tareasFile, 'utf8');
    return JSON.parse(data);
}

// Guardar tareas
async function guardarTareas(tareas) {
    await fs.writeFile(tareasFile, JSON.stringify(tareas, null, 2));
}

// ==========================
// USUARIOS (MEMORIA)
// ==========================
let usuarios = [];

// ==========================
// AUTH MIDDLEWARE
// ==========================
function authMiddleware(req, res, next) {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ error: 'Token requerido' });
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Token inválido' });
    }
}

// ==========================
// RUTAS AUTH
// ==========================

// Registro
app.post('/register', async (req, res) => {
    const { usuario, password } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    usuarios.push({
        usuario,
        password: passwordHash
    });

    res.json({ mensaje: 'Usuario registrado correctamente' });
});

// Login
app.post('/login', async (req, res) => {
    const { usuario, password } = req.body;

    const user = usuarios.find(u => u.usuario === usuario);
    if (!user) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
        return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = jwt.sign({ usuario }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ token });
});

// ==========================
// RUTAS TAREAS (PROTEGIDAS)
// ==========================

// GET /tareas
app.get('/tareas', authMiddleware, async (req, res, next) => {
    try {
        const tareas = await leerTareas();
        res.json(tareas);
    } catch (error) {
        next(error);
    }
});

// POST /tareas
app.post('/tareas', authMiddleware, async (req, res, next) => {
    try {
        const { titulo, descripcion } = req.body;

        if (!titulo || !descripcion) {
            return res.status(400).json({ error: 'Faltan datos' });
        }

        const tareas = await leerTareas();

        const nuevaTarea = {
            id: Date.now(),
            titulo,
            descripcion
        };

        tareas.push(nuevaTarea);
        await guardarTareas(tareas);

        res.status(201).json(nuevaTarea);
    } catch (error) {
        next(error);
    }
});

// PUT /tareas/:id
app.put('/tareas/:id', authMiddleware, async (req, res, next) => {
    try {
        const { id } = req.params;
        const tareas = await leerTareas();

        const index = tareas.findIndex(t => t.id == id);
        if (index === -1) {
            return res.status(404).json({ error: 'Tarea no encontrada' });
        }

        tareas[index] = { ...tareas[index], ...req.body };
        await guardarTareas(tareas);

        res.json(tareas[index]);
    } catch (error) {
        next(error);
    }
});

// DELETE /tareas/:id
app.delete('/tareas/:id', authMiddleware, async (req, res, next) => {
    try {
        const { id } = req.params;

        let tareas = await leerTareas();
        tareas = tareas.filter(t => t.id != id);

        await guardarTareas(tareas);
        res.json({ mensaje: 'Tarea eliminada' });
    } catch (error) {
        next(error);
    }
});

// ==========================
// ERRORES
// ==========================

// 404
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// 500
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// ==========================
// SERVIDOR
// ==========================
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
