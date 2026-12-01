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
    }, 450);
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
        <h1 style={styles.pageTitle}>Asistente IA</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Generador de historias de usuario y requerimientos técnicos.
        </p>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
      {mensaje && (
        <div style={styles.successBanner}>
          <CheckCircle2 size={16} />
          <span>{mensaje}</span>
        </div>
      )}

      <div style={styles.grid}>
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
            style={{ width: '100%', justifyContent: 'center' }}
          >
            <Sparkles size={16} />
            <span>{generando ? 'Generando...' : 'Generar con IA'}</span>
          </button>
        </div>

        <div className="panel" style={styles.resultPanel}>
          <h2 style={styles.panelTitle}>Resultado generado</h2>

          {!resultado ? (
            <p style={styles.muted}>
              Escribe una idea a la izquierda y presiona "Generar con IA" para crear una Historia de Usuario lista para tu Kanban.
            </p>
          ) : (
            <>
              <div style={styles.resultBox}>
                <div style={styles.storyHeader}>
                  <span style={styles.monoCode}>{resultado.codigo}</span>
                  <span style={styles.priorityBadge}>{resultado.prioridad}</span>
                </div>
                <div style={styles.storyTitle}>{resultado.titulo}</div>

                <p style={styles.storyLine}>
                  <span style={styles.storyKey}>Como:</span> {resultado.como}
                </p>
                <p style={styles.storyLine}>
                  <span style={styles.storyKey}>Quiero:</span> {resultado.quiero}
                </p>
                <p style={styles.storyLine}>
                  <span style={styles.storyKey}>Para:</span> {resultado.para}
                </p>

                <div style={styles.criteriaTitle}>Criterios de aceptación</div>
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
                  className="btn-orange"
                >
                  <PlusSquare size={15} />
                  <span>{guardando ? 'Guardando...' : 'Guardar en Kanban'}</span>
                </button>
                <button onClick={generarHistoria} className="btn-outline">
                  <RefreshCw size={14} />
                  <span>Regenerar</span>
                </button>
                <button onClick={handleCopiar} className="btn-outline">
                  <Copy size={14} />
                  <span>Copiar</span>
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
  headerBlock: { marginBottom: '24px' },
  pageTitle: { fontSize: '28px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginBottom: '4px' },
  pageSub: { color: '#8a8f98', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', alignItems: 'start' },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '12px' },
  select: { backgroundColor: '#0f1011', color: '#d0d6e0', border: '1px solid #23252a', padding: '10px 12px', borderRadius: '6px', fontSize: '14px' },
  label: { fontSize: '13px', fontWeight: 500, color: '#d0d6e0', marginTop: '4px' },
  textarea: { width: '100%', padding: '12px 14px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)', color: '#d0d6e0', fontSize: '14px', lineHeight: 1.55, resize: 'vertical' },
  resultPanel: { display: 'flex', flexDirection: 'column', gap: '14px' },
  panelTitle: { fontSize: '16px', fontWeight: 500, color: '#ffffff', margin: 0 },
  resultBox: { backgroundColor: '#161718', border: '1px solid #23252a', borderRadius: '8px', padding: '16px', fontSize: '13px', color: '#d0d6e0', lineHeight: 1.55 },
  storyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  monoCode: { fontFamily: 'var(--font-berkeley-mono)', fontSize: '12px', color: '#8a8f98' },
  priorityBadge: { backgroundColor: 'rgba(235, 87, 87, 0.14)', color: '#f8a5a5', fontSize: '11px', padding: '1px 6px', borderRadius: '4px' },
  storyTitle: { fontSize: '15px', fontWeight: 500, color: '#ffffff', marginBottom: '12px' },
  storyLine: { margin: '4px 0', color: '#d0d6e0' },
  storyKey: { color: '#8a8f98' },
  criteriaTitle: { marginTop: '14px', marginBottom: '6px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em', color: '#8a8f98' },
  criteriaList: { paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px', color: '#d0d6e0' },
  actionRow: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  muted: { color: '#62666d', fontSize: '14px', lineHeight: 1.5 },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(235, 87, 87, 0.12)', border: '1px solid rgba(235, 87, 87, 0.35)', color: '#f8a5a5', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(39, 166, 68, 0.12)', border: '1px solid rgba(39, 166, 68, 0.35)', color: '#86efac', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
};