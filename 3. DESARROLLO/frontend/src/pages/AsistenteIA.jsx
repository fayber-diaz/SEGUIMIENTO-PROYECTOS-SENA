import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Sparkles,
  Copy,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  PlusSquare,
  FileBarChart2,
  Wand2,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

export default function AsistenteIA() {
  const location = useLocation();
  const proyectoDesdeDashboard = location.state?.proyecto || null;

  const [modo, setModo] = useState(proyectoDesdeDashboard ? 'reporte' : 'historia');
  const [proyectos, setProyectos] = useState([]);
  const [proyectoId, setProyectoId] = useState(proyectoDesdeDashboard?.id || 1);

  // Estado Modo Historia de Usuario
  const [idea, setIdea] = useState(
    'Quiero que los aprendices e instructores puedan registrarse y entrar a la plataforma con su correo y contraseña de forma segura.'
  );
  const [resultado, setResultado] = useState(null);
  const [generandoHistoria, setGenerandoHistoria] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Estado Modo Reporte de Proyecto
  const [reporteData, setReporteData] = useState(null);
  const [generandoReporte, setGenerandoReporte] = useState(false);

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  useEffect(() => {
    apiRequest('/proyectos')
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProyectos(data);
          if (!proyectoDesdeDashboard) {
            setProyectoId(data[0].id);
          }
        }
      })
      .catch(() => {});
  }, [proyectoDesdeDashboard]);

  const proyectoActual = proyectos.find((p) => Number(p.id) === Number(proyectoId));

  const generarHistoria = async () => {
    setError('');
    setMensaje('');

    if (idea.trim().length < 10) {
      setError('Describe tu idea con al menos 10 caracteres.');
      return;
    }

    setGenerandoHistoria(true);
    try {
      const data = await apiRequest('/ia/historia', {
        method: 'POST',
        body: JSON.stringify({
          idea: idea.trim(),
          proyectoTitulo: proyectoActual?.titulo || 'Proyecto ADSO',
        }),
      });
      setResultado(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerandoHistoria(false);
    }
  };

  const generarReporte = async () => {
    setError('');
    setMensaje('');
    setGenerandoReporte(true);

    try {
      const data = await apiRequest('/ia/reporte', {
        method: 'POST',
        body: JSON.stringify({ proyectoId: Number(proyectoId) }),
      });
      setReporteData(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerandoReporte(false);
    }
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
          descripcion: `Como ${resultado.como}, quiero ${resultado.quiero} para ${resultado.para}`,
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

  const handleCopiarHistoria = () => {
    if (!resultado) return;
    const texto = `Historia de Usuario: ${resultado.codigo} - ${resultado.titulo}\nPrioridad: ${resultado.prioridad}\nComo: ${resultado.como}\nQuiero: ${resultado.quiero}\nPara: ${resultado.para}\n\nCriterios de Aceptación:\n${(resultado.criterios || []).map((c) => `- ${c}`).join('\n')}`;
    navigator.clipboard.writeText(texto);
    setMensaje('Historia copiada al portapapeles.');
  };

  const handleCopiarReporte = () => {
    if (!reporteData) return;
    const texto = `Reporte Ejecutivo IA - ${reporteData.proyecto}\n\n${reporteData.reporte}`;
    navigator.clipboard.writeText(texto);
    setMensaje('Reporte copiado al portapapeles.');
  };

  return (
    <Layout title="Asistente IA">
      <div style={styles.headerBlock}>
        <div style={styles.headerBadge}>
          <Sparkles size={13} color="#5cd624" />
          <span>Potenciado por Google Gemini</span>
        </div>
        <h1 style={styles.pageTitle}>Asistente IA</h1>
        <p style={styles.pageSub}>
          Genera historias de usuario técnicas y reportes ejecutivos de tus proyectos ADSO.
        </p>
      </div>

      {/* Selector de modo */}
      <div style={styles.tabsRow}>
        <button
          type="button"
          onClick={() => {
            setModo('historia');
            setError('');
            setMensaje('');
          }}
          style={modo === 'historia' ? styles.tabActive : styles.tab}
        >
          <Wand2 size={15} />
          <span>Generador de Historias</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setModo('reporte');
            setError('');
            setMensaje('');
          }}
          style={modo === 'reporte' ? styles.tabActive : styles.tab}
        >
          <FileBarChart2 size={15} />
          <span>Reporte de Proyecto</span>
        </button>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}
      {mensaje && (
        <div style={styles.successBanner}>
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>{mensaje}</span>
        </div>
      )}

      {modo === 'historia' ? (
        <div style={styles.grid}>
          <div className="panel" style={styles.leftCol}>
            <label style={styles.label}>Proyecto destino</label>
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
                    PRJ-{p.id} · {p.titulo}
                  </option>
                ))
              )}
            </select>

            <label style={styles.label}>Describe la funcionalidad para Gemini</label>
            <textarea
              rows={7}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Ej. Quiero que los aprendices puedan subir evidencias en PDF y recibir calificación del instructor..."
              style={styles.textarea}
            />

            <button
              onClick={generarHistoria}
              disabled={generandoHistoria}
              className="btn-green"
              style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
            >
              <Sparkles size={16} />
              <span>{generandoHistoria ? 'Consultando a Gemini...' : 'Generar con Gemini'}</span>
            </button>
          </div>

          <div className="panel" style={styles.resultPanel}>
            <h2 style={styles.panelTitle}>Historia de Usuario generada</h2>

            {!resultado ? (
              <div style={styles.emptyBox}>
                <Sparkles size={22} color="#5cd624" style={{ marginBottom: '8px', opacity: 0.7 }} />
                <p style={styles.muted}>
                  Escribe una idea a la izquierda y presiona <strong>"Generar con Gemini"</strong> para obtener una Historia de Usuario lista para tu Kanban.
                </p>
              </div>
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
                    {(resultado.criterios || []).map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>

                <div style={styles.actionRow}>
                  <button
                    onClick={handleGuardarEnKanban}
                    disabled={guardando}
                    className="btn-green"
                    style={{ padding: '8px 14px', fontSize: '13px' }}
                  >
                    <PlusSquare size={15} />
                    <span>{guardando ? 'Guardando...' : 'Guardar en Kanban'}</span>
                  </button>
                  <button
                    onClick={generarHistoria}
                    disabled={generandoHistoria}
                    className="btn-outline"
                  >
                    <RefreshCw size={14} />
                    <span>Regenerar</span>
                  </button>
                  <button onClick={handleCopiarHistoria} className="btn-outline">
                    <Copy size={14} />
                    <span>Copiar</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={styles.reportToolbar}>
            <div style={{ flex: '1 1 240px', maxWidth: '380px' }}>
              <label style={styles.label}>Selecciona el proyecto a evaluar</label>
              <select
                value={proyectoId}
                onChange={(e) => setProyectoId(Number(e.target.value))}
                style={{ ...styles.select, width: '100%', marginTop: '6px' }}
              >
                {proyectos.length === 0 ? (
                  <option value={proyectoId}>Proyecto #{proyectoId}</option>
                ) : (
                  proyectos.map((p) => (
                    <option key={p.id} value={p.id}>
                      PRJ-{p.id} · {p.titulo}
                    </option>
                  ))
                )}
              </select>
            </div>

            <button
              onClick={generarReporte}
              disabled={generandoReporte}
              className="btn-green"
            >
              <Sparkles size={16} />
              <span>{generandoReporte ? 'Analizando proyecto...' : 'Generar Reporte IA'}</span>
            </button>
          </div>

          {!reporteData ? (
            <div style={styles.emptyBox}>
              <FileBarChart2 size={24} color="#5cd624" style={{ marginBottom: '8px', opacity: 0.7 }} />
              <p style={styles.muted}>
                Gemini leerá las tareas reales de este proyecto desde PostgreSQL y generará un diagnóstico ejecutivo con riesgos y recomendaciones.
              </p>
            </div>
          ) : (
            <>
              <div style={styles.metricsRow}>
                <div style={styles.metricChip}>
                  <span style={styles.metricLabel}>Total Tareas</span>
                  <span style={styles.metricVal}>{reporteData.metricas.total}</span>
                </div>
                <div style={styles.metricChip}>
                  <span style={styles.metricLabel}>Por Hacer</span>
                  <span style={styles.metricVal}>{reporteData.metricas.porHacer}</span>
                </div>
                <div style={styles.metricChip}>
                  <span style={styles.metricLabel}>En Proceso</span>
                  <span style={{ ...styles.metricVal, color: '#fbbf24' }}>
                    {reporteData.metricas.enProceso}
                  </span>
                </div>
                <div style={styles.metricChip}>
                  <span style={styles.metricLabel}>Finalizadas</span>
                  <span style={{ ...styles.metricVal, color: '#5cd624' }}>
                    {reporteData.metricas.finalizadas}
                  </span>
                </div>
              </div>

              <div style={styles.reportBox}>
                <div style={styles.reportTitle}>
                  Diagnóstico IA · {reporteData.proyecto}
                </div>
                <div style={styles.reportText}>{reporteData.reporte}</div>
              </div>

              <div style={styles.actionRow}>
                <button onClick={handleCopiarReporte} className="btn-outline">
                  <Copy size={14} />
                  <span>Copiar reporte</span>
                </button>
                <button
                  onClick={generarReporte}
                  disabled={generandoReporte}
                  className="btn-outline"
                >
                  <RefreshCw size={14} />
                  <span>Actualizar análisis</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </Layout>
  );
}

const styles = {
  headerBlock: { marginBottom: '20px' },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    borderRadius: '9999px',
    backgroundColor: 'rgba(57, 169, 0, 0.12)',
    border: '1px solid rgba(57, 169, 0, 0.28)',
    color: '#a3e635',
    fontSize: '12px',
    fontWeight: 500,
    marginBottom: '10px',
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: 600,
    color: '#ffffff',
    letterSpacing: '-0.024em',
    marginBottom: '4px',
  },
  pageSub: { color: '#9ca3af', fontSize: '14px' },
  tabsRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginBottom: '20px',
  },
  tab: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '9px 14px',
    borderRadius: '8px',
    backgroundColor: 'rgba(15, 16, 17, 0.72)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    color: '#9ca3af',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  tabActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '9px 14px',
    borderRadius: '8px',
    backgroundColor: 'rgba(57, 169, 0, 0.16)',
    border: '1px solid rgba(57, 169, 0, 0.45)',
    color: '#ffffff',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    alignItems: 'start',
  },
  leftCol: { display: 'flex', flexDirection: 'column', gap: '12px' },
  select: {
    backgroundColor: '#161718',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '10px 12px',
    borderRadius: '6px',
    fontSize: '14px',
  },
  label: { fontSize: '12px', fontWeight: 500, color: '#9ca3af' },
  textarea: {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    color: '#ffffff',
    fontSize: '14px',
    lineHeight: 1.55,
    resize: 'vertical',
  },
  resultPanel: { display: 'flex', flexDirection: 'column', gap: '14px' },
  panelTitle: { fontSize: '16px', fontWeight: 600, color: '#ffffff', margin: 0 },
  emptyBox: {
    textAlign: 'center',
    padding: '32px 16px',
    borderRadius: '10px',
    border: '1px dashed rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  resultBox: {
    backgroundColor: 'rgba(22, 23, 24, 0.9)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '10px',
    padding: '18px',
    fontSize: '13px',
    color: '#d0d6e0',
    lineHeight: 1.55,
  },
  storyHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  monoCode: {
    fontFamily: 'var(--font-berkeley-mono)',
    fontSize: '12px',
    color: '#5cd624',
    backgroundColor: 'rgba(57, 169, 0, 0.12)',
    padding: '2px 7px',
    borderRadius: '5px',
  },
  priorityBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    color: '#fbbf24',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '4px',
  },
  storyTitle: {
    fontSize: '16px',
    fontWeight: 600,
    color: '#ffffff',
    marginBottom: '12px',
  },
  storyLine: { margin: '5px 0', color: '#e5e5e6' },
  storyKey: { color: '#9ca3af', fontWeight: 500 },
  criteriaTitle: {
    marginTop: '14px',
    marginBottom: '6px',
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#9ca3af',
  },
  criteriaList: {
    paddingLeft: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    color: '#d0d6e0',
  },
  reportToolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '14px',
  },
  metricsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '10px',
  },
  metricChip: {
    backgroundColor: 'rgba(22, 23, 24, 0.88)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '8px',
    padding: '12px 14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  metricLabel: { fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.04em' },
  metricVal: { fontSize: '22px', fontWeight: 600, color: '#ffffff' },
  reportBox: {
    backgroundColor: 'rgba(22, 23, 24, 0.9)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '10px',
    padding: '18px',
  },
  reportTitle: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#5cd624',
    marginBottom: '12px',
  },
  reportText: {
    whiteSpace: 'pre-wrap',
    fontSize: '14px',
    lineHeight: 1.65,
    color: '#e5e5e6',
  },
  actionRow: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  muted: { color: '#9ca3af', fontSize: '14px', lineHeight: 1.5 },
  errorBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(235, 87, 87, 0.12)',
    border: '1px solid rgba(235, 87, 87, 0.35)',
    color: '#f8a5a5',
    padding: '10px 14px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '13px',
  },
  successBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(57, 169, 0, 0.14)',
    border: '1px solid rgba(57, 169, 0, 0.38)',
    color: '#86efac',
    padding: '10px 14px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontSize: '13px',
  },
};