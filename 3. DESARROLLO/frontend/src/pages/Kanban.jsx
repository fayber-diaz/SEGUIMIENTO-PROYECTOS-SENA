import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus,
  Paperclip,
  Calendar,
  X,
  CheckCircle2,
  AlertCircle,
  FolderKanban,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

const COLUMNAS = [
  { id: 'Por Hacer', label: 'POR HACER', dot: '#9ca3af' },
  { id: 'En Proceso', label: 'EN PROCESO', dot: '#f59e0b' },
  { id: 'Finalizado', label: 'FINALIZADO', dot: '#39a900' },
];

export default function Kanban() {
  const { id } = useParams();
  const proyectoId = Number(id) || 1;
  const navigate = useNavigate();

  const [proyectos, setProyectos] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const [mostrarModalTarea, setMostrarModalTarea] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');

  const [tareaEvidencia, setTareaEvidencia] = useState(null);
  const [tipoEvidencia, setTipoEvidencia] = useState('PDF');
  const [urlArchivo, setUrlArchivo] = useState('');

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const cargarDatos = async () => {
    setError('');
    try {
      const [dataProyectos, dataTareas] = await Promise.all([
        apiRequest('/proyectos').catch(() => []),
        apiRequest('/tareas'),
      ]);

      setProyectos(Array.isArray(dataProyectos) ? dataProyectos : []);
      const lista = Array.isArray(dataTareas) ? dataTareas : [];
      setTareas(lista.filter((t) => Number(t.proyecto_id) === proyectoId));
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, [proyectoId]);

  const handleCrearTarea = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (titulo.trim().length < 3) {
      setError('El título de la tarea debe tener al menos 3 caracteres.');
      return;
    }

    try {
      const nueva = await apiRequest('/tareas', {
        method: 'POST',
        body: JSON.stringify({
          titulo: titulo.trim(),
          descripcion: descripcion.trim() || null,
          fecha_limite: fechaLimite || null,
          proyecto_id: proyectoId,
          aprendiz_id: usuario.id || 1,
        }),
      });

      setTareas((prev) => [...prev, nueva]);
      setTitulo('');
      setDescripcion('');
      setFechaLimite('');
      setMostrarModalTarea(false);
      setMensaje('Tarea creada correctamente.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCambiarEstado = async (tareaId, nuevoEstado) => {
    setError('');
    setMensaje('');
    try {
      const actualizada = await apiRequest(`/tareas/${tareaId}`, {
        method: 'PUT',
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      setTareas((prev) =>
        prev.map((t) => (t.id === tareaId ? actualizada : t))
      );
      setMensaje(`Tarea actualizada a "${nuevoEstado}".`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleGuardarEvidencia = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!urlArchivo.trim().startsWith('http')) {
      setError('La URL del archivo debe comenzar por http:// o https://');
      return;
    }

    try {
      await apiRequest('/evidencias', {
        method: 'POST',
        body: JSON.stringify({
          tipo: tipoEvidencia,
          url_archivo: urlArchivo.trim(),
          tarea_id: tareaEvidencia.id,
        }),
      });

      setMensaje(`Evidencia adjuntada a "${tareaEvidencia.titulo}". Ya puedes pasarla a Finalizado.`);
      setTareaEvidencia(null);
      setUrlArchivo('');
    } catch (err) {
      setError(err.message);
    }
  };

  const totalTareas = tareas.length;
  const totalFinalizadas = tareas.filter((t) => t.estado === 'Finalizado').length;
  const porcentajeAvance =
    totalTareas > 0 ? Math.round((totalFinalizadas / totalTareas) * 100) : 0;

  const getBadgeStyle = (estado) => {
    if (estado === 'Finalizado') return styles.badgeDone;
    if (estado === 'En Proceso') return styles.badgeProgress;
    return styles.badgeTodo;
  };

  const getBadgeLabel = (estado) => {
    if (estado === 'Finalizado') return 'Finalizada';
    if (estado === 'En Proceso') return 'En curso';
    return 'Pendiente';
  };

  return (
    <Layout title="Tablero Kanban">
      <div style={styles.headerRow}>
        <div>
          <div style={styles.headerBadge}>
            <FolderKanban size={13} color="#5cd624" />
            <span>Seguimiento Ágil · Ficha 3413988</span>
          </div>
          <h1 style={styles.pageTitle}>Tablero Kanban</h1>
          <p style={styles.pageSub}>
            Organiza entregas, cambia estados y adjunta evidencias por actividad.
          </p>
        </div>

        <button onClick={() => setMostrarModalTarea(true)} className="btn-green">
          <Plus size={16} />
          <span>Crear tarea</span>
        </button>
      </div>

      {/* Barra de selector de proyecto + progreso */}
      <div style={styles.toolbarPanel}>
        <div style={styles.selectorWrap}>
          <label style={styles.toolbarLabel}>Proyecto activo</label>
          <select
            value={proyectoId}
            onChange={(e) => navigate(`/proyecto/${e.target.value}`)}
            style={styles.projectSelect}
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

        <div style={styles.progressWrap}>
          <div style={styles.progressMeta}>
            <span>Avance del proyecto</span>
            <span style={styles.progressPercent}>
              {totalFinalizadas}/{totalTareas} ({porcentajeAvance}%)
            </span>
          </div>
          <div style={styles.progressTrack}>
            <div
              style={{
                ...styles.progressFill,
                width: `${porcentajeAvance}%`,
              }}
            />
          </div>
        </div>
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

      {cargando ? (
        <p style={styles.muted}>Cargando tablero desde PostgreSQL...</p>
      ) : (
        <div style={styles.board}>
          {COLUMNAS.map((col) => {
            const tareasCol = tareas.filter((t) => t.estado === col.id);
            return (
              <div key={col.id} style={styles.column}>
                <div style={styles.columnHeader}>
                  <div style={styles.columnTitleGroup}>
                    <span
                      style={{
                        ...styles.columnDot,
                        backgroundColor: col.dot,
                        boxShadow: `0 0 8px ${col.dot}`,
                      }}
                    />
                    <span style={styles.columnTitle}>{col.label}</span>
                  </div>
                  <span style={styles.countBadge}>{tareasCol.length}</span>
                </div>

                <div style={styles.cardList}>
                  {tareasCol.length === 0 ? (
                    <div style={styles.emptyCol}>Sin tareas en esta columna</div>
                  ) : (
                    tareasCol.map((tarea) => (
                      <div key={tarea.id} style={styles.taskCard}>
                        <div style={styles.cardTop}>
                          <span style={styles.taskId}>TSK-{tarea.id}</span>
                          <span style={getBadgeStyle(col.id)}>
                            {getBadgeLabel(col.id)}
                          </span>
                        </div>

                        <h4 style={styles.taskTitle}>{tarea.titulo}</h4>

                        {tarea.descripcion && (
                          <p style={styles.taskDesc}>{tarea.descripcion}</p>
                        )}

                        <div style={styles.metaRow}>
                          <div style={styles.userMini}>
                            <span style={styles.miniAvatar}>
                              {(usuario.nombre || 'A').charAt(0).toUpperCase()}
                            </span>
                            <span>{usuario.nombre || 'Aprendiz'}</span>
                          </div>

                          {tarea.fecha_limite && (
                            <span style={styles.dateTag}>
                              <Calendar size={12} />
                              {tarea.fecha_limite.split('T')[0]}
                            </span>
                          )}
                        </div>

                        {col.id === 'Finalizado' && (
                          <div style={styles.evidenciaTag}>
                            <Paperclip size={12} />
                            <span>Evidencia adjunta</span>
                          </div>
                        )}

                        <div style={styles.cardActions}>
                          <select
                            value={tarea.estado}
                            onChange={(e) =>
                              handleCambiarEstado(tarea.id, e.target.value)
                            }
                            style={styles.stateSelect}
                          >
                            {COLUMNAS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.id}
                              </option>
                            ))}
                          </select>

                          <button
                            onClick={() => setTareaEvidencia(tarea)}
                            className="btn-outline"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                          >
                            <Paperclip size={12} />
                            <span>Evidencia</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Crear Tarea */}
      {mostrarModalTarea && (
        <div
          style={styles.modalOverlay}
          onClick={() => setMostrarModalTarea(false)}
        >
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Nueva tarea</h3>
                <p style={{ fontSize: '12px', color: '#8a8f98', marginTop: '2px' }}>
                  Se agregará en la columna "Por Hacer".
                </p>
              </div>
              <button
                onClick={() => setMostrarModalTarea(false)}
                style={styles.closeBtn}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCrearTarea} style={styles.form}>
              <label style={styles.label}>Título de la tarea</label>
              <input
                type="text"
                placeholder="Ej. Diseñar base de datos en PostgreSQL"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                style={styles.input}
                required
              />

              <label style={styles.label}>Descripción</label>
              <textarea
                placeholder="Detalles de la actividad..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={3}
                style={{ ...styles.input, resize: 'vertical' }}
              />

              <label style={styles.label}>Fecha límite</label>
              <input
                type="date"
                value={fechaLimite}
                onChange={(e) => setFechaLimite(e.target.value)}
                style={styles.input}
              />

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setMostrarModalTarea(false)}
                  className="btn-outline"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-green">
                  Guardar tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Subir Evidencia */}
      {tareaEvidencia && (
        <div
          style={styles.modalOverlay}
          onClick={() => setTareaEvidencia(null)}
        >
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Adjuntar evidencia</h3>
                <p style={{ fontSize: '12px', color: '#8a8f98', marginTop: '2px' }}>
                  Tarea: <span style={{ color: '#ffffff' }}>{tareaEvidencia.titulo}</span>
                </p>
              </div>
              <button
                onClick={() => setTareaEvidencia(null)}
                style={styles.closeBtn}
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleGuardarEvidencia} style={styles.form}>
              <label style={styles.label}>Tipo de archivo</label>
              <select
                value={tipoEvidencia}
                onChange={(e) => setTipoEvidencia(e.target.value)}
                style={styles.selectModal}
              >
                <option value="PDF">PDF</option>
                <option value="Enlace GitHub">Enlace GitHub</option>
                <option value="Imagen">Imagen</option>
                <option value="Documento">Documento</option>
              </select>

              <label style={styles.label}>URL de la evidencia</label>
              <input
                type="url"
                placeholder="https://github.com/fayber-diaz/SEGUIMIENTO-PROYECTOS-SENA"
                value={urlArchivo}
                onChange={(e) => setUrlArchivo(e.target.value)}
                style={styles.input}
                required
              />

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setTareaEvidencia(null)}
                  className="btn-outline"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-green">
                  Guardar evidencia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '22px',
  },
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
  toolbarPanel: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    padding: '16px 20px',
    borderRadius: '12px',
    backgroundColor: 'rgba(15, 16, 17, 0.74)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    marginBottom: '22px',
  },
  selectorWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    flex: '1 1 240px',
    maxWidth: '360px',
  },
  toolbarLabel: {
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: '#8a8f98',
  },
  projectSelect: {
    width: '100%',
    backgroundColor: '#161718',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '9px 12px',
    borderRadius: '6px',
    fontSize: '14px',
  },
  progressWrap: {
    flex: '1 1 220px',
    maxWidth: '320px',
  },
  progressMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '12px',
    color: '#9ca3af',
    marginBottom: '8px',
  },
  progressPercent: {
    fontFamily: 'var(--font-berkeley-mono)',
    color: '#5cd624',
    fontWeight: 600,
  },
  progressTrack: {
    width: '100%',
    height: '8px',
    borderRadius: '9999px',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '9999px',
    backgroundColor: '#39a900',
    boxShadow: '0 0 10px rgba(57, 169, 0, 0.5)',
    transition: 'width 0.3s ease',
  },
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
  board: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
    gap: '16px',
    alignItems: 'start',
  },
  column: {
    backgroundColor: 'rgba(15, 16, 17, 0.72)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.06)',
    borderRadius: '12px',
    padding: '16px',
    minHeight: '420px',
  },
  columnHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '14px',
    paddingBottom: '12px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
  },
  columnTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  columnDot: {
    width: '8px',
    height: '8px',
    borderRadius: '9999px',
  },
  columnTitle: {
    fontSize: '12px',
    fontWeight: 600,
    letterSpacing: '0.06em',
    color: '#e5e5e6',
  },
  countBadge: {
    fontFamily: 'var(--font-berkeley-mono)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    color: '#d0d6e0',
    fontSize: '11px',
    padding: '2px 8px',
    borderRadius: '6px',
  },
  cardList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  emptyCol: {
    color: '#6b7280',
    fontSize: '13px',
    textAlign: 'center',
    padding: '36px 12px',
    border: '1px dashed rgba(255, 255, 255, 0.08)',
    borderRadius: '8px',
  },
  taskCard: {
    backgroundColor: 'rgba(22, 23, 24, 0.88)',
    border: '1px solid rgba(255, 255, 255, 0.07)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)',
    borderRadius: '10px',
    padding: '14px',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  taskId: {
    fontFamily: 'var(--font-berkeley-mono)',
    fontSize: '11px',
    color: '#9ca3af',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    padding: '2px 6px',
    borderRadius: '4px',
  },
  badgeTodo: {
    backgroundColor: 'rgba(156, 163, 175, 0.14)',
    color: '#d1d5db',
    border: '1px solid rgba(156, 163, 175, 0.25)',
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '4px',
  },
  badgeProgress: {
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    color: '#fbbf24',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '4px',
  },
  badgeDone: {
    backgroundColor: 'rgba(57, 169, 0, 0.15)',
    color: '#5cd624',
    border: '1px solid rgba(57, 169, 0, 0.35)',
    fontSize: '11px',
    padding: '2px 7px',
    borderRadius: '4px',
  },
  taskTitle: {
    margin: '0 0 6px',
    fontSize: '14px',
    fontWeight: 600,
    color: '#ffffff',
    lineHeight: 1.35,
  },
  taskDesc: {
    color: '#9ca3af',
    fontSize: '13px',
    lineHeight: 1.45,
    marginBottom: '12px',
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
    fontSize: '12px',
    color: '#9ca3af',
    gap: '8px',
  },
  userMini: { display: 'flex', alignItems: 'center', gap: '6px' },
  miniAvatar: {
    width: '22px',
    height: '22px',
    borderRadius: '9999px',
    backgroundColor: 'rgba(57, 169, 0, 0.15)',
    border: '1px solid rgba(57, 169, 0, 0.4)',
    color: '#5cd624',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '10px',
    fontWeight: 600,
  },
  dateTag: {
    fontFamily: 'var(--font-berkeley-mono)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    color: '#9ca3af',
    fontSize: '11px',
  },
  evidenciaTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    backgroundColor: 'rgba(57, 169, 0, 0.12)',
    border: '1px solid rgba(57, 169, 0, 0.28)',
    color: '#5cd624',
    fontSize: '11px',
    padding: '3px 8px',
    borderRadius: '5px',
    marginBottom: '10px',
  },
  cardActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    paddingTop: '10px',
    borderTop: '1px solid rgba(255, 255, 255, 0.07)',
  },
  stateSelect: {
    backgroundColor: '#0f1011',
    color: '#e5e5e6',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '5px 8px',
    borderRadius: '6px',
    fontSize: '12px',
  },
  muted: { color: '#8a8f98' },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(8, 9, 10, 0.78)',
    backdropFilter: 'blur(6px)',
    WebkitBackdropFilter: 'blur(6px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px',
    zIndex: 50,
  },
  modal: {
    backgroundColor: 'rgba(15, 16, 17, 0.94)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
    borderRadius: '14px',
    padding: '24px',
    width: '100%',
    maxWidth: '430px',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '18px',
  },
  closeBtn: {
    background: 'transparent',
    border: 'none',
    color: '#8a8f98',
    cursor: 'pointer',
    padding: '4px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  label: { fontSize: '12px', color: '#9ca3af', fontWeight: 500 },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    color: '#ffffff',
    fontSize: '14px',
  },
  selectModal: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backgroundColor: '#161718',
    color: '#ffffff',
    fontSize: '14px',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    marginTop: '12px',
  },
};