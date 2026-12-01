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

      <div style={styles.toolbar}>
        <div style={styles.searchBox}>
          <Search size={15} color="#62666d" />
          <input
            type="text"
            placeholder="Buscar evidencia o tarea..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <button onClick={() => setMostrarModal(true)} className="btn-green">
          <Upload size={15} />
          <span>Subir evidencia</span>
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

      <section className="panel">
        {cargando ? (
          <p style={styles.muted}>Cargando evidencias...</p>
        ) : evidenciasFiltradas.length === 0 ? (
          <p style={styles.muted}>
            No se encontraron evidencias registradas. Usa "Subir evidencia" para cargar la primera.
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
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {ev.tipo === 'Enlace GitHub' ? (
                          <LinkIcon size={16} color="#02b8cc" />
                        ) : (
                          <FileText size={16} color="#8a8f98" />
                        )}
                        <div>
                          <div style={styles.urlText}>{ev.url_archivo}</div>
                          <div style={styles.typeMeta}>{ev.tipo}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: '#d0d6e0' }}>{getNombreTarea(ev.tarea_id)}</td>
                    <td style={{ color: '#8a8f98' }}>{usuario.nombre || 'Aprendiz'}</td>
                    <td>
                      <span className="badge-green">Registrado</span>
                    </td>
                    <td>
                      <a
                        href={ev.url_archivo}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline"
                        style={{ textDecoration: 'none', padding: '5px 10px', fontSize: '12px' }}
                      >
                        <ExternalLink size={13} />
                        <span>Abrir</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {mostrarModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ fontSize: '16px', fontWeight: 500 }}>Subir nueva evidencia</h3>
              <button onClick={() => setMostrarModal(false)} style={styles.closeBtn}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubirEvidencia} style={styles.form}>
              <label style={styles.label}>Tarea asociada</label>
              <select
                value={tareaId}
                onChange={(e) => setTareaId(e.target.value)}
                style={styles.selectModal}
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
                style={styles.selectModal}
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
  searchBox: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '6px', padding: '8px 12px', flex: 1, maxWidth: '360px' },
  searchInput: { background: 'transparent', border: 'none', color: '#d0d6e0', outline: 'none', width: '100%', fontSize: '13px' },
  urlText: { fontWeight: 500, color: '#ffffff', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '13px' },
  typeMeta: { fontFamily: 'var(--font-berkeley-mono)', fontSize: '11px', color: '#62666d', marginTop: '2px' },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(235, 87, 87, 0.12)', border: '1px solid rgba(235, 87, 87, 0.35)', color: '#f8a5a5', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(39, 166, 68, 0.12)', border: '1px solid rgba(39, 166, 68, 0.35)', color: '#86efac', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  muted: { color: '#62666d', fontSize: '14px' },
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