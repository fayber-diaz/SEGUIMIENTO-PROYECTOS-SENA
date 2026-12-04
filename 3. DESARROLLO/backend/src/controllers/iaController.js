const pool = require('../config/db');

const MODELOS_GEMINI = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const llamarGemini = async (prompt, esperarJson = false) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error('Falta configurar GEMINI_API_KEY en el archivo .env del backend.');
    }

    const body = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
            temperature: 0.7,
            ...(esperarJson ? { responseMimeType: 'application/json' } : {}),
        },
    };

    let ultimoError = 'Error al comunicarse con la API de Gemini.';

    for (const modelo of MODELOS_GEMINI) {
        // Hasta 2 intentos por modelo si hay pico de demanda (503)
        for (let intento = 1; intento <= 2; intento++) {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${apiKey}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (response.ok) {
                const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (texto) return texto;
            }

            ultimoError = data?.error?.message || ultimoError;

            // Si es alta demanda temporal (503), espera 1.5s y reintenta
            if (response.status === 503 && intento === 1) {
                console.warn(`[Gemini] ${modelo} con alta demanda, reintentando...`);
                await esperar(1500);
                continue;
            }

            // Si falló por otro motivo o siguió saturado, pasa al siguiente modelo
            break;
        }
    }

    if (ultimoError.toLowerCase().includes('high demand')) {
        throw new Error('Los servidores de Gemini tienen alta demanda en este instante. Intenta de nuevo en unos segundos.');
    }

    throw new Error(ultimoError);
};

// POST /api/ia/historia — Genera una Historia de Usuario en formato JSON
const generarHistoria = async (req, res) => {
    const { idea, proyectoTitulo } = req.body;

    if (!idea || idea.trim().length < 10) {
        return res.status(400).json({ error: 'Describe tu idea con al menos 10 caracteres.' });
    }

    const prompt = `Eres un experto en ingeniería de software y metodologías ágiles (Scrum) para proyectos formativos ADSO del SENA.
Transforma la siguiente idea en una Historia de Usuario profesional para el proyecto "${proyectoTitulo || 'Proyecto ADSO'}".

Idea del usuario:
"${idea.trim()}"

Responde EXCLUSIVAMENTE con un objeto JSON válido con esta estructura exacta (en español):
{
  "codigo": "HU-01",
  "titulo": "Título corto y claro (máximo 60 caracteres)",
  "prioridad": "Alta | Media | Baja",
  "como": "Rol específico del usuario",
  "quiero": "Funcionalidad concreta que necesita",
  "para": "Beneficio o valor que aporta al proyecto",
  "criterios": [
    "Criterio de aceptación verificable 1",
    "Criterio de aceptación verificable 2",
    "Criterio de aceptación verificable 3",
    "Criterio de aceptación verificable 4"
  ]
}`;

    try {
        const respuesta = await llamarGemini(prompt, true);
        const limpio = respuesta.replace(/```json|```/g, '').trim();
        const historia = JSON.parse(limpio);
        res.json(historia);
    } catch (error) {
        console.error('[Error Gemini Historia]:', error.message);
        res.status(500).json({ error: error.message || 'Error al generar la historia con Gemini.' });
    }
};

// POST /api/ia/reporte — Analiza el estado real de un proyecto en PostgreSQL
const generarReporte = async (req, res) => {
    const { proyectoId } = req.body;

    if (!proyectoId) {
        return res.status(400).json({ error: 'Debes seleccionar un proyecto para analizar.' });
    }

    try {
        const projRes = await pool.query('SELECT * FROM proyectos WHERE id = $1', [proyectoId]);
        if (projRes.rows.length === 0) {
            return res.status(404).json({ error: 'Proyecto no encontrado.' });
        }

        const proyecto = projRes.rows[0];
        const tareasRes = await pool.query(
            'SELECT titulo, estado, fecha_limite FROM tareas WHERE proyecto_id = $1 ORDER BY id ASC',
            [proyectoId]
        );
        const tareas = tareasRes.rows;

        const porHacer = tareas.filter((t) => t.estado === 'Por Hacer').length;
        const enProceso = tareas.filter((t) => t.estado === 'En Proceso').length;
        const finalizadas = tareas.filter((t) => t.estado === 'Finalizado').length;

        const resumenTareas =
            tareas.length === 0
                ? 'Aún no hay tareas registradas en el tablero Kanban.'
                : tareas
                      .map((t) => `- [${t.estado}] ${t.titulo}${t.fecha_limite ? ` (Límite: ${String(t.fecha_limite).split('T')[0]})` : ''}`)
                      .join('\n');

        const prompt = `Eres un instructor evaluador senior de ADSO (SENA). Genera un reporte ejecutivo claro y conciso sobre el estado actual de este proyecto formativo:

Proyecto: ${proyecto.titulo}
Descripción: ${proyecto.descripcion || 'Sin descripción registrada'}
Métricas actuales: ${tareas.length} tareas en total (${porHacer} Por Hacer, ${enProceso} En Proceso, ${finalizadas} Finalizadas).

Lista de tareas:
${resumenTareas}

Estructura tu respuesta en español con estos 4 bloques breves (sin usar tablas ni código):
1. Estado general del proyecto
2. Avances destacados
3. Riesgos o cuellos de botella detectados
4. Próximos pasos recomendados para el equipo`;

        const reporte = await llamarGemini(prompt, false);

        res.json({
            proyecto: proyecto.titulo,
            metricas: {
                total: tareas.length,
                porHacer,
                enProceso,
                finalizadas,
            },
            reporte,
        });
    } catch (error) {
        console.error('[Error Gemini Reporte]:', error.message);
        res.status(500).json({ error: error.message || 'Error al generar el reporte con Gemini.' });
    }
};

module.exports = { generarHistoria, generarReporte };