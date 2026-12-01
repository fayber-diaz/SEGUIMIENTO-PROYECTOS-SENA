import { useEffect, useState } from 'react';
import {
  Sparkles,
  Copy,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  PlusSquare,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

export default function AsistenteIA() {
  const [proyectos, setProyectos] = useState([]);
  const [proyectoId, setProyectoId] = useState(1);
  const [idea, setIdea] = useState(
    'Quiero que los aprendices e instructores puedan registrarse y entrar a la plataforma con su correo y contraseña de forma segura.'
  );
  const [resultado, setResultado] = useState(null);
  const [generando, setGenerando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  useEffect(() => {
    apiRequest('/proyectos')
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProyectos(data);
          setProyectoId(data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const generarHistoria = () => {
    setError('');
    setMensaje('');

    if (idea.trim().length < 10) {
      setError('Describe tu idea con al menos 10 caracteres.');
      return;
    }

    setGenerando(true);
    setTimeout(() => {
      const textoLimpio = idea.trim();
      const tituloCorto =
        textoLimpio.length > 48
          ? textoLimpio.slice(0, 48) + '...'
          : textoLimpio;

      setResultado({
        codigo: `HU-0${Math.floor(Math.random() * 8) + 2}`,
        titulo: tituloCorto,
        prioridad: 'Alta',
        como: 'Usuario registrado de la plataforma SENA',
        quiero: textoLimpio,
        para: 'Agilizar el seguimiento y cumplimiento de actividades del proyecto formativo.',
        criterios: [
          'El sistema debe validar todos los campos obligatorios antes de guardar.',
          'Los datos deben persistir correctamente en PostgreSQL mediante la API REST.',
          'El usuario debe recibir confirmación visual clara tras completar la acción.',
          'El acceso debe estar protegido mediante autenticación con Token JWT.',
        ],
      });
      setGenerando(false);
    }, 500);
  };

  const handleGuardarEnKanban = async () => {
    if (!resultado) return;
    setError('');
    setMensaje('');
    setGuardando(true);

    try {
      await apiRequest('/tareas', {
        method: 'POST',
        body: JSON.stringify({
          titulo: `${resultado.codigo} — ${resultado.titulo}`,
          descripcion: `Como ${resultado.como}, quiero ${resultado.quiero}`,
          proyecto_id: Number(proyectoId),
          aprendiz_id: usuario.id || 1,
        }),
      });
      setMensaje('Historia de usuario guardada como tarea en el Tablero Kanban.');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleCopiar = () => {
    if (!resultado) return;
    const texto = `Historia de Usuario: ${resultado.codigo} - ${resultado.titulo}\nPrioridad: ${resultado.prioridad}\nComo: ${resultado.como}\nQuiero: ${resultado.quiero}\nPara: ${resultado.para}\n\nCriterios de Aceptación:\n${resultado.criterios.map((c) => `- ${c}`).join('\n')}`;
    navigator.clipboard.writeText(texto);
    setMensaje('Historia copiada al portapapeles.');
  };

  return (
    <Layout title="Asistente IA">
      <div style={styles.headerBlock}>
        <h1 style={styles.pageTitle}>Asistente IA (Generador de Historias de Usuario)</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Generación de historias de usuario y requerimientos técnicos asistido por IA.
        </p>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {mensaje && (
        <div style={styles.successBanner}>
          <CheckCircle2 size={18} />
          <span>{mensaje}</span>
        </div>
      )}

      <div style={styles.grid}>
        {/* Columna izquierda: Entrada */}
        <div style={styles.leftCol}>
          <select
            value={proyectoId}
            onChange={(e) => setProyectoId(Number(e.target.value))}
            style={styles.select}
          >
            {proyectos.length === 0 ? (
              <option value={1}>Proyecto: Seguimiento de Proyectos</option>
            ) : (
              proyectos.map((p) => (
                <option key={p.id} value={p.id}>
                  Proyecto: {p.titulo}
                </option>
              ))
            )}
          </select>

          <label style={styles.label}>Cuéntale tu idea a la IA</label>
          <textarea
            rows={8}
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe la funcionalidad que necesitas para tu proyecto..."
            style={styles.textarea}
          />

          <button
            onClick={generarHistoria}
            disabled={generando}
            className="btn-green"
            style={{ width: '100%', justifyContent: 'center', padding: '0.8rem' }}
          >
            <Sparkles size={18} />
            <span>{generando ? 'Generando...' : 'Generar con IA'}</span>
          </button>
        </div>

        {/* Columna derecha: Resultado */}
        <div className="panel" style={styles.resultPanel}>
          <h2 style={styles.panelTitle}>Resultado Generado</h2>

          {!resultado ? (
            <p style={styles.muted}>
              Escribe una idea a la izquierda y presiona <strong>"Generar con IA"</strong> para crear una Historia de Usuario lista para tu Kanban.
            </p>
          ) : (
            <>
              <div style={styles.resultBox}>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: '#f8fafc', marginBottom: '0.35rem' }}>
                  Historia de Usuario: {resultado.codigo} — {resultado.titulo}
                </div>
                <div style={{ marginBottom: '0.85rem', fontSize: '0.88rem' }}>
                  Prioridad:{' '}
                  <span style={{ color: '#ef4444', fontWeight: 700 }}>
                    {resultado.prioridad}
                  </span>
                </div>

                <p style={styles.storyLine}>
                  <strong>Como:</strong> {resultado.como}
                </p>
                <p style={styles.storyLine}>
                  <strong>Quiero:</strong> {resultado.quiero}
                </p>
                <p style={styles.storyLine}>
                  <strong>Para:</strong> {resultado.para}
                </p>

                <div style={{ marginTop: '1rem', fontWeight: 600, color: '#f8fafc', marginBottom: '0.4rem' }}>
                  Criterios de Aceptación:
                </div>
                <ul style={styles.criteriaList}>
                  {resultado.criterios.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              <div style={styles.actionRow}>
                <button
                  onClick={handleGuardarEnKanban}
                  disabled={guardando}
                  className="btn-green"
                >
                  <PlusSquare size={16} />
                  <span>{guardando ? 'Guardando...' : 'Guardar en Kanban'}</span>
                </button>
                <button onClick={generarHistoria} className="btn-outline">
                  <RefreshCw size={15} />
                  <span>Regenerar</span>
                </button>
                <button onClick={handleCopiar} className="btn-outline">
                  <Copy size={15} />
                  <span>Copiar texto</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  headerBlock: { marginBottom: '1.5rem' },
  pageTitle: { fontSize: '1.75rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' },
  pageSub: { color: '#94a3b8', fontSize: '0.92rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'start' },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '0.85rem' },
  select: { background: '#161e29', color: '#f8fafc', border: '1px solid #2a3441', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: 500 },
  label: { fontSize: '1rem', fontWeight: 600, color: '#f8fafc', marginTop: '0.25rem' },
  textarea: { width: '100%', padding: '0.9rem', borderRadius: '8px', border: '1px solid #2a3441', background: '#161e29', color: '#f8fafc', fontFamily: 'inherit', fontSize: '0.92rem', lineHeight: 1.5, resize: 'vertical' },
  resultPanel: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  panelTitle: { fontSize: '1.15rem', fontWeight: 600, color: '#f8fafc', margin: 0 },
  resultBox: { background: '#0f1722', border: '1px solid #2a3441', borderRadius: '8px', padding: '1.15rem', fontSize: '0.9rem', color: '#cbd5e1', lineHeight: 1.5 },
  storyLine: { margin: '0.35rem 0' },
  criteriaList: { paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', color: '#cbd5e1' },
  actionRow: { display: 'flex', flexWrap: 'wrap', gap: '0.65rem' },
  muted: { color: '#94a3b8', fontSize: '0.92rem', lineHeight: 1.5 },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fecaca', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(120, 190, 32, 0.15)', border: '1px solid #78be20', color: '#d9f99d', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
};