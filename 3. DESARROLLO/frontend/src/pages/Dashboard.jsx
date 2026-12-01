import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Briefcase,
  AlertTriangle,
  Plus,
  Sparkles,
  ArrowUpRight,
  X,
  AlertCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

export default function Dashboard() {
  const [proyectos, setProyectos] = useState([]);
  const [tareasPendientes, setTareasPendientes] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [mostrarModal, setMostrarModal] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [creando, setCreando] = useState(false);

  const navigate = useNavigate();

  const cargarDatos = async () => {
    setError('');
    try {
      const [dataProyectos, dataTareas] = await Promise.all([
        apiRequest('/proyectos'),
        apiRequest('/tareas').catch(() => []),
      ]);

      setProyectos(Array.isArray(dataProyectos) ? dataProyectos : []);
      const listaTareas = Array.isArray(dataTareas) ? dataTareas : [];
      setTareasPendientes(listaTareas.filter((t) => t.estado !== 'Finalizado').length);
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
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.pageTitle}>Gestión de Ficha 3413988</h1>
          <p style={styles.pageSub}>
            Panel general de seguimiento y evaluación de proyectos.
          </p>
        </div>

        <button onClick={() => setMostrarModal(true)} className="btn-green">
          <Plus size={16} />
          <span>Nuevo proyecto</span>
        </button>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* 3 Tarjetas KPI */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Total Aprendices</span>
            <Users size={16} color="#8a8f98" />
          </div>
          <div style={styles.kpiValue}>30</div>
        </div>

        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Proyectos Activos</span>
            <Briefcase size={16} color="#8a8f98" />
          </div>
          <div style={styles.kpiValue}>{proyectos.length}</div>
        </div>

        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Entregas Pendientes</span>
            <AlertTriangle size={16} color="#8a8f98" />
          </div>
          <div style={styles.kpiValue}>{tareasPendientes}</div>
        </div>
      </div>

      {/* Tabla de Proyectos */}
      <section className="panel">
        <div style={styles.panelHeader}>
          <h2 style={styles.panelTitle}>Equipos y Proyectos Activos</h2>
          <span style={styles.countMeta}>{proyectos.length} registros</span>
        </div>

        {cargando ? (
          <p style={styles.muted}>Cargando proyectos desde PostgreSQL...</p>
        ) : proyectos.length === 0 ? (
          <p style={styles.muted}>No hay proyectos registrados todavía.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Proyecto</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proyectos.map((proyecto) => (
                  <tr key={proyecto.id}>
                    <td style={styles.monoId}>PRJ-{proyecto.id}</td>
                    <td style={{ fontWeight: 500, color: '#ffffff' }}>
                      {proyecto.titulo}
                    </td>
                    <td style={{ color: '#8a8f98' }}>
                      {proyecto.descripcion || 'Sin descripción registrada'}
                    </td>
                    <td>
                      <span className="badge-green">En progreso</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => navigate(`/proyecto/${proyecto.id}`)}
                          className="btn-orange"
                        >
                          <span>Ver tablero</span>
                          <ArrowUpRight size={14} />
                        </button>
                        <button
                          onClick={() => navigate('/asistente-ia')}
                          className="btn-outline"
                        >
                          <Sparkles size={13} />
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

      {/* Modal Nuevo Proyecto */}
      {mostrarModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h3 style={{ fontSize: '16px', fontWeight: 500 }}>Nuevo proyecto</h3>
              <button onClick={() => setMostrarModal(false)} style={styles.closeBtn}>
                <X size={18} />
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

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setMostrarModal(false)}
                  className="btn-outline"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={creando} className="btn-green">
                  {creando ? 'Guardando...' : 'Crear proyecto'}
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
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' },
  pageTitle: { fontSize: '28px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginBottom: '4px' },
  pageSub: { color: '#8a8f98', fontSize: '14px' },
  kpiTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { color: '#8a8f98', fontSize: '13px', fontWeight: 400 },
  kpiValue: { fontSize: '32px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginTop: '12px' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  panelTitle: { fontSize: '16px', fontWeight: 500, color: '#ffffff' },
  countMeta: { fontFamily: 'var(--font-berkeley-mono)', fontSize: '12px', color: '#62666d' },
  monoId: { fontFamily: 'var(--font-berkeley-mono)', fontSize: '12px', color: '#8a8f98' },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(235, 87, 87, 0.12)', border: '1px solid rgba(235, 87, 87, 0.35)', color: '#f8a5a5', padding: '10px 14px', borderRadius: '6px', marginBottom: '20px', fontSize: '13px' },
  muted: { color: '#62666d', fontSize: '14px', marginTop: '12px' },
  modalOverlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(8, 9, 10, 0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '16px', zIndex: 50 },
  modal: { backgroundColor: '#0f1011', boxShadow: 'rgb(35, 37, 42) 0px 0px 0px 1px inset', borderRadius: '12px', padding: '24px', width: '100%', maxWidth: '420px' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' },
  closeBtn: { background: 'transparent', border: 'none', color: '#8a8f98', cursor: 'pointer' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px' },
  label: { fontSize: '12px', color: '#8a8f98' },
  input: { width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)', color: '#d0d6e0', fontSize: '14px' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '12px' },
};