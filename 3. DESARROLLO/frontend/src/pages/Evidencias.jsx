import { useEffect, useState } from 'react';
import {
  Search,
  Upload,
  FileText,
  Link as LinkIcon,
  ExternalLink,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

export default function Evidencias() {
  const [evidencias, setEvidencias] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Modal subir evidencia
  const [mostrarModal, setMostrarModal] = useState(false);
  const [tareaId, setTareaId] = useState('');
  const [tipo, setTipo] = useState('PDF');
  const [urlArchivo, setUrlArchivo] = useState('');

  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const cargarDatos = async () => {
    setError('');
    try {
      const [dataEvidencias, dataTareas] = await Promise.all([
        apiRequest('/evidencias').catch(() => []),
        apiRequest('/tareas').catch(() => []),
      ]);

      setEvidencias(Array.isArray(dataEvidencias) ? dataEvidencias : []);
      const listaTareas = Array.isArray(dataTareas) ? dataTareas : [];
      setTareas(listaTareas);
      if (listaTareas.length > 0 && !tareaId) {
        setTareaId(String(listaTareas[0].id));
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleSubirEvidencia = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!urlArchivo.trim().startsWith('http')) {
      setError('La URL debe comenzar por http:// o https://');
      return;
    }

    try {
      const nueva = await apiRequest('/evidencias', {
        method: 'POST',
        body: JSON.stringify({
          tipo,
          url_archivo: urlArchivo.trim(),
          tarea_id: Number(tareaId),
        }),
      });

      setEvidencias((prev) => [nueva, ...prev]);
      setUrlArchivo('');
      setMostrarModal(false);
      setMensaje('Evidencia registrada correctamente en PostgreSQL.');
    } catch (err) {
      setError(err.message);
    }
  };

  const getNombreTarea = (idTarea) => {
    const encontrada = tareas.find((t) => Number(t.id) === Number(idTarea));
    return encontrada ? encontrada.titulo : `Tarea #${idTarea}`;
  };

  const evidenciasFiltradas = evidencias.filter((ev) => {
    const texto = `${ev.url_archivo || ''} ${ev.tipo || ''} ${getNombreTarea(ev.tarea_id)}`.toLowerCase();
    return texto.includes(busqueda.toLowerCase());
  });

  return (
    <Layout title="Evidencias">
      <div style={styles.headerBlock}>
        <h1 style={styles.pageTitle}>Evidencias de Aprendizaje</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Repositorio de evidencias, entregas de proyectos y documentos soporte.
        </p>
      </div>

      {/* Barra de búsqueda + Botón Subir */}
      <div style={styles.toolbar}>
        <div style={styles.searchBox}>
          <Search size={17} color="#94a3b8" />
          <input
            type="text"
            placeholder="Buscar evidencia o tarea..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <button
          onClick={() => setMostrarModal(true)}
          className="btn-green"
        >
          <Upload size={17} />
          <span>Subir Evidencia</span>
        </button>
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

      {/* Tabla de evidencias */}
      <section className="panel">
        {cargando ? (
          <p style={styles.muted}>Cargando evidencias...</p>
        ) : evidenciasFiltradas.length === 0 ? (
          <p style={styles.muted}>
            No se encontraron evidencias registradas. Usa "+ Subir Evidencia" para cargar la primera.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Archivo / Enlace</th>
                  <th>Tarea Asociada</th>
                  <th>Enviado Por</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {evidenciasFiltradas.map((ev) => (
                  <tr key={ev.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        {ev.tipo === 'Enlace GitHub' ? (
                          <LinkIcon size={18} color="#78be20" />
                        ) : (
                          <FileText size={18} color="#ef4444" />
                        )}
                        <div>
                          <div style={{ fontWeight: 600, color: '#f8fafc', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {ev.url_archivo}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                            Tipo: {ev.tipo}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: '#cbd5e1' }}>{getNombreTarea(ev.tarea_id)}</td>
                    <td style={{ color: '#cbd5e1' }}>{usuario.nombre || 'Aprendiz'}</td>
                    <td>
                      <span className="badge-green">Registrado</span>
                    </td>
                    <td>
                      <a
                        href={ev.url_archivo}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-green"
                        style={{ textDecoration: 'none', padding: '0.4rem 0.85rem', fontSize: '0.82rem' }}
                      >
                        <ExternalLink size={14} />
                        <span>Ver</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal Subir Evidencia */}
      {mostrarModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#f8fafc' }}>Subir Nueva Evidencia</h3>
              <button onClick={() => setMostrarModal(false)} style={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubirEvidencia} style={styles.form}>
              <label style={styles.label}>Tarea asociada</label>
              <select
                value={tareaId}
                onChange={(e) => setTareaId(e.target.value)}
                style={styles.input}
                required
              >
                {tareas.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titulo}
                  </option>
                ))}
              </select>

              <label style={styles.label}>Tipo de evidencia</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                style={styles.input}
              >
                <option value="PDF">PDF</option>
                <option value="Enlace GitHub">Enlace GitHub</option>
                <option value="Imagen">Imagen</option>
                <option value="Documento">Documento</option>
              </select>

              <label style={styles.label}>URL del archivo o repositorio</label>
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
                  onClick={() => setMostrarModal(false)}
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
  searchBox: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: '#161e29', border: '1px solid #2a3441', borderRadius: '8px', padding: '0.55rem 0.9rem', flex: 1, maxWidth: '380px' },
  searchInput: { background: 'transparent', border: 'none', color: '#f8fafc', outline: 'none', width: '100%', fontSize: '0.92rem' },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fecaca', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(120, 190, 32, 0.15)', border: '1px solid #78be20', color: '#d9f99d', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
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