import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus,
  Paperclip,
  Calendar,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

const COLUMNAS = [
  { id: 'Por Hacer', label: 'POR HACER' },
  { id: 'En Proceso', label: 'EN PROCESO' },
  { id: 'Finalizado', label: 'FINALIZADO' },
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

  // Modal Nueva Tarea
  const [mostrarModalTarea, setMostrarModalTarea] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');

  // Modal Evidencia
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

  return (
    <Layout title="Tablero Kanban">
      {/* Encabezado */}
      <div style={styles.headerBlock}>
        <h1 style={styles.pageTitle}>Tablero Kanban</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Gestión visual de tareas y actividades.
        </p>
      </div>

      {/* Barra superior: Selector de Proyecto + Botón Crear Tarea */}
      <div style={styles.toolbar}>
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
                Proyecto: {p.titulo}
              </option>
            ))
          )}
        </select>

        <button
          onClick={() => setMostrarModalTarea(true)}
          className="btn-green"
        >
          <Plus size={18} />
          <span>Crear Tarea</span>
        </button>
      </div>

      {/* Alertas */}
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

      {/* Columnas Kanban */}
      {cargando ? (
        <p style={styles.muted}>Cargando tablero desde PostgreSQL...</p>
      ) : (
        <div style={styles.board}>
          {COLUMNAS.map((col) => {
            const tareasCol = tareas.filter((t) => t.estado === col.id);
            return (
              <div key={col.id} style={styles.column}>
                <div style={styles.columnHeader}>
                  <span style={styles.columnTitle}>{col.label}</span>
                  <span style={styles.countBadge}>{tareasCol.length}</span>
                </div>

                <div style={styles.cardList}>
                  {tareasCol.length === 0 ? (
                    <div style={styles.emptyCol}>Sin tareas en esta columna</div>
                  ) : (
                    tareasCol.map((tarea) => (
                      <div key={tarea.id} style={styles.taskCard}>
                        <div style={styles.cardTop}>
                          <h4 style={styles.taskTitle}>{tarea.titulo}</h4>
                          <span style={styles.priorityBadge}>
                            {col.id === 'Finalizado' ? 'Finalizada' : 'Activa'}
                          </span>
                        </div>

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
                              <Calendar size={13} />
                              {tarea.fecha_limite.split('T')[0]}
                            </span>
                          )}
                        </div>

                        {col.id === 'Finalizado' && (
                          <div style={styles.evidenciaTag}>
                            <Paperclip size={13} />
                            <span>Evidencia Adjunta</span>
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
                            style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                          >
                            <Paperclip size={14} />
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
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#f8fafc' }}>Nueva Tarea</h3>
              <button
                onClick={() => setMostrarModalTarea(false)}
                style={styles.closeBtn}
              >
                <X size={20} />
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
                style={styles.input}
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
                  Guardar Tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Subir Evidencia */}
      {tareaEvidencia && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#f8fafc' }}>
                Adjuntar Evidencia
              </h3>
              <button
                onClick={() => setTareaEvidencia(null)}
                style={styles.closeBtn}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.88rem', marginBottom: '1rem' }}>
              Tarea: <strong style={{ color: '#f8fafc' }}>{tareaEvidencia.titulo}</strong>
            </p>
            <form onSubmit={handleGuardarEvidencia} style={styles.form}>
              <label style={styles.label}>Tipo de archivo</label>
              <select
                value={tipoEvidencia}
                onChange={(e) => setTipoEvidencia(e.target.value)}
                style={styles.input}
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
                  Guardar Evidencia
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
  headerBlock: { marginBottom: '1.25rem' },
  pageTitle: { fontSize: '1.8rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' },
  pageSub: { color: '#94a3b8', fontSize: '0.92rem' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' },
  projectSelect: { background: '#161e29', color: '#f8fafc', border: '1px solid #2a3441', padding: '0.65rem 1rem', borderRadius: '8px', fontSize: '0.95rem', minWidth: '280px', fontWeight: 500 },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fecaca', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(120, 190, 32, 0.15)', border: '1px solid #78be20', color: '#d9f99d', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
  board: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', alignItems: 'start' },
  column: { background: '#131b26', border: '1px solid #232d3b', borderRadius: '10px', padding: '1rem', minHeight: '420px' },
  columnHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.6rem', borderBottom: '1px solid #232d3b' },
  columnTitle: { fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em', color: '#cbd5e1' },
  countBadge: { background: '#2a3441', color: '#f8fafc', fontSize: '0.78rem', fontWeight: 700, padding: '0.15rem 0.55rem', borderRadius: '999px' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '0.9rem' },
  emptyCol: { color: '#64748b', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' },
  taskCard: { background: '#1c2532', border: '1px solid #2d3848', borderRadius: '10px', padding: '1rem' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' },
  taskTitle: { margin: 0, fontSize: '1rem', fontWeight: 600, color: '#f8fafc', lineHeight: 1.3 },
  priorityBadge: { background: 'rgba(120, 190, 32, 0.2)', color: '#9be142', fontSize: '0.72rem', fontWeight: 600, padding: '0.15rem 0.55rem', borderRadius: '999px', whiteSpace: 'nowrap' },
  taskDesc: { color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.4, marginBottom: '0.85rem' },
  metaRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#cbd5e1' },
  userMini: { display: 'flex', alignItems: 'center', gap: '0.45rem' },
  miniAvatar: { width: '24px', height: '24px', borderRadius: '50%', background: '#334155', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700 },
  dateTag: { display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#94a3b8' },
  evidenciaTag: { display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(120, 190, 32, 0.15)', color: '#9be142', fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '6px', marginBottom: '0.75rem' },
  cardActions: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', paddingTop: '0.65rem', borderTop: '1px solid #2a3441' },
  stateSelect: { background: '#0f1722', color: '#f8fafc', border: '1px solid #2a3441', padding: '0.35rem 0.5rem', borderRadius: '6px', fontSize: '0.82rem' },
  muted: { color: '#94a3b8' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem', zIndex: 50 },
  modal: { background: '#161e29', border: '1px solid #2a3441', borderRadius: '12px', padding: '1.5rem', width: '100%', maxWidth: '440px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  closeBtn: { background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.7rem' },
  label: { fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 500 },
  input: { width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #2a3441', background: '#0f1722', color: '#f8fafc', fontFamily: 'inherit', fontSize: '0.9rem' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' },
};