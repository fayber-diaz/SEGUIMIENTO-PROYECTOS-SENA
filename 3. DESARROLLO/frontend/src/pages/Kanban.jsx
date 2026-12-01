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

  return (
    <Layout title="Tablero Kanban">
      <div style={styles.headerBlock}>
        <h1 style={styles.pageTitle}>Tablero Kanban</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Gestión visual de tareas y actividades.
        </p>
      </div>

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

        <button onClick={() => setMostrarModalTarea(true)} className="btn-green">
          <Plus size={16} />
          <span>Crear tarea</span>
        </button>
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
                    <div style={styles.emptyCol}>Sin tareas</div>
                  ) : (
                    tareasCol.map((tarea) => (
                      <div key={tarea.id} style={styles.taskCard}>
                        <div style={styles.cardTop}>
                          <span style={styles.taskId}>TSK-{tarea.id}</span>
                          <span
                            style={
                              col.id === 'Finalizado'
                                ? styles.badgeDone
                                : styles.badgeActive
                            }
                          >
                            {col.id === 'Finalizado' ? 'Finalizada' : 'Activa'}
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
                            style={{ padding: '4px 10px', fontSize: '12px' }}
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
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ fontSize: '16px', fontWeight: 500 }}>Nueva tarea</h3>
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
                  Guardar tarea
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
              <h3 style={{ fontSize: '16px', fontWeight: 500 }}>Adjuntar evidencia</h3>
              <button
                onClick={() => setTareaEvidencia(null)}
                style={styles.closeBtn}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ color: '#8a8f98', fontSize: '13px', marginBottom: '16px' }}>
              Tarea: <span style={{ color: '#ffffff' }}>{tareaEvidencia.titulo}</span>
            </p>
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
  headerBlock: { marginBottom: '20px' },
  pageTitle: { fontSize: '28px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginBottom: '4px' },
  pageSub: { color: '#8a8f98', fontSize: '14px' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' },
  projectSelect: { backgroundColor: '#0f1011', color: '#d0d6e0', border: '1px solid #23252a', padding: '8px 12px', borderRadius: '6px', fontSize: '14px', minWidth: '260px' },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(235, 87, 87, 0.12)', border: '1px solid rgba(235, 87, 87, 0.35)', color: '#f8a5a5', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(39, 166, 68, 0.12)', border: '1px solid rgba(39, 166, 68, 0.35)', color: '#86efac', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  board: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', alignItems: 'start' },
  column: { backgroundColor: '#0f1011', boxShadow: 'rgb(35, 37, 42) 0px 0px 0px 1px inset', borderRadius: '12px', padding: '16px', minHeight: '420px' },
  columnHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', paddingBottom: '10px', borderBottom: '1px solid #23252a' },
  columnTitle: { fontSize: '12px', fontWeight: 500, letterSpacing: '0.05em', color: '#8a8f98' },
  countBadge: { fontFamily: 'var(--font-berkeley-mono)', backgroundColor: 'rgba(255,255,255,0.05)', color: '#d0d6e0', fontSize: '11px', padding: '2px 7px', borderRadius: '4px' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  emptyCol: { color: '#62666d', fontSize: '13px', textAlign: 'center', padding: '32px 0' },
  taskCard: { backgroundColor: '#161718', border: '1px solid #23252a', borderRadius: '8px', padding: '14px' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  taskId: { fontFamily: 'var(--font-berkeley-mono)', fontSize: '11px', color: '#62666d' },
  badgeActive: { backgroundColor: 'rgba(99, 102, 241, 0.14)', color: '#a5b4fc', fontSize: '11px', padding: '1px 6px', borderRadius: '4px' },
  badgeDone: { backgroundColor: 'rgba(39, 166, 68, 0.14)', color: '#4ade80', fontSize: '11px', padding: '1px 6px', borderRadius: '4px' },
  taskTitle: { margin: '0 0 6px', fontSize: '14px', fontWeight: 500, color: '#ffffff', lineHeight: 1.35 },
  taskDesc: { color: '#8a8f98', fontSize: '13px', lineHeight: 1.45, marginBottom: '12px' },
  metaRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', fontSize: '12px', color: '#8a8f98' },
  userMini: { display: 'flex', alignItems: 'center', gap: '6px' },
  miniAvatar: { width: '20px', height: '20px', borderRadius: '9999px', backgroundColor: '#23252a', color: '#e5e5e6', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 500 },
  dateTag: { fontFamily: 'var(--font-berkeley-mono)', display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#62666d', fontSize: '11px' },
  evidenciaTag: { display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: 'rgba(39, 166, 68, 0.12)', color: '#4ade80', fontSize: '11px', padding: '2px 7px', borderRadius: '4px', marginBottom: '10px' },
  cardActions: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', paddingTop: '10px', borderTop: '1px solid #23252a' },
  stateSelect: { backgroundColor: '#0f1011', color: '#d0d6e0', border: '1px solid #23252a', padding: '4px 8px', borderRadius: '6px', fontSize: '12px' },
  muted: { color: '#62666d' },
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(8, 9, 10, 0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '16px', zIndex: 50 },
  modal: { backgroundColor: '#0f1011', boxShadow: 'rgb(35, 37, 42) 0px 0px 0px 1px inset', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '420px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  closeBtn: { background: 'transparent', border: 'none', color: '#8a8f98', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  label: { fontSize: '12px', color: '#8a8f98' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)', color: '#d0d6e0', fontSize: '14px' },
  selectModal: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: '#161718', color: '#d0d6e0', fontSize: '14px' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' },
};