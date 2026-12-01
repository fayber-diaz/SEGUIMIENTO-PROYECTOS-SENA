import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Briefcase,
  AlertTriangle,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

export default function Dashboard() {
  const [proyectos, setProyectos] = useState([]);
  const [tareasPendientes, setTareasPendientes] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Modal para crear proyecto
  const [mostrarModal, setMostrarModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [creando, setCreando] = useState(false);

  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const cargarDatos = async () => {
    setError('');
    try {
      const [dataProyectos, dataTareas] = await Promise.all([
        apiRequest('/proyectos'),
        apiRequest('/tareas').catch(() => []),
      ]);

      setProyectos(Array.isArray(dataProyectos) ? dataProyectos : []);
      const listaTareas = Array.isArray(dataTareas) ? dataTareas : [];
      const pendientes = listaTareas.filter((t) => t.estado !== 'Finalizado').length;
      setTareasPendientes(pendientes);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleCrearProyecto = async (e) => {
    e.preventDefault();
    setError('');

    if (titulo.trim().length < 3) {
      setError('El título del proyecto debe tener al menos 3 caracteres.');
      return;
    }

    setCreando(true);
    try {
      const nuevo = await apiRequest('/proyectos', {
        method: 'POST',
        body: JSON.stringify({
          titulo: titulo.trim(),
          descripcion: descripcion.trim() || null,
        }),
      });

      setProyectos((prev) => [...prev, nuevo]);
      setTitulo('');
      setDescripcion('');
      setMostrarModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreando(false);
    }
  };

  return (
    <Layout title="Dashboard">
      {/* Encabezado */}
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.pageTitle}>Gestión de Ficha 3413988</h1>
          <p style={styles.pageSub}>
            Panel general de seguimiento y evaluación de proyectos.
          </p>
        </div>

        <button
          onClick={() => setMostrarModal(true)}
          className="btn-green"
        >
          <Plus size={18} />
          <span>Nuevo Proyecto</span>
        </button>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {/* 3 Tarjetas KPI con borde verde */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Total Aprendices</span>
            <Users size={24} color="#78be20" />
          </div>
          <div style={styles.kpiValue}>30</div>
        </div>

        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Proyectos Activos</span>
            <Briefcase size={24} color="#78be20" />
          </div>
          <div style={styles.kpiValue}>{proyectos.length}</div>
        </div>

        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Entregas Pendientes</span>
            <AlertTriangle size={24} color="#78be20" />
          </div>
          <div style={styles.kpiValue}>{tareasPendientes}</div>
        </div>
      </div>

      {/* Tabla de Proyectos / Equipos Activos */}
      <section className="panel">
        <h2 style={styles.panelTitle}>Equipos y Proyectos Activos</h2>

        {cargando ? (
          <p style={styles.muted}>Cargando proyectos desde PostgreSQL...</p>
        ) : proyectos.length === 0 ? (
          <p style={styles.muted}>No hay proyectos registrados todavía.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Proyecto Asignado</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proyectos.map((proyecto) => (
                  <tr key={proyecto.id}>
                    <td style={{ fontWeight: 600, color: '#f8fafc' }}>
                      {proyecto.titulo}
                    </td>
                    <td style={{ color: '#94a3b8' }}>
                      {proyecto.descripcion || 'Sin descripción registrada'}
                    </td>
                    <td>
                      <span className="badge-green">En Progreso</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => navigate(`/proyecto/${proyecto.id}`)}
                          className="btn-green"
                        >
                          Ver Tablero
                        </button>
                        <button
                          onClick={() => navigate('/asistente-ia')}
                          className="btn-orange"
                        >
                          <Sparkles size={15} />
                          <span>Reporte IA</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal para crear nuevo proyecto */}
      {mostrarModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#f8fafc' }}>Nuevo Proyecto</h3>
              <button
                onClick={() => setMostrarModal(false)}
                style={styles.closeBtn}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCrearProyecto} style={styles.form}>
              <label style={styles.label}>Título del proyecto</label>
              <input
                type="text"
                placeholder="Ej. Antojo Virtual"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                style={styles.input}
                required
              />

              <label style={styles.label}>Descripción</label>
              <textarea
                placeholder="Descripción breve del proyecto..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={3}
                style={styles.input}
              />

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setMostrarModal(false)}
                  className="btn-outline"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={creando} className="btn-green">
                  {creando ? 'Guardando...' : 'Crear Proyecto'}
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
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' },
  pageTitle: { fontSize: '1.85rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.3rem' },
  pageSub: { color: '#94a3b8', fontSize: '0.95rem' },
  kpiTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { color: '#cbd5e1', fontSize: '0.95rem', fontWeight: 500 },
  kpiValue: { fontSize: '2.4rem', fontWeight: 700, color: '#ffffff', marginTop: '0.5rem' },
  panelTitle: { fontSize: '1.2rem', fontWeight: 600, color: '#f8fafc', marginBottom: '0.5rem' },
  errorBanner: { background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#fecaca', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
  muted: { color: '#94a3b8', marginTop: '1rem' },
  modalOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem', zIndex: 50 },
  modal: { background: '#161e29', border: '1px solid #2a3441', borderRadius: '12px', padding: '1.5rem', width: '100%', maxWidth: '440px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' },
  closeBtn: { background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  label: { fontSize: '0.85rem', color: '#cbd5e1', fontWeight: 500 },
  input: { width: '100%', padding: '0.7rem', borderRadius: '6px', border: '1px solid #2a3441', background: '#0f1722', color: '#f8fafc', fontFamily: 'inherit', fontSize: '0.9rem' },
};