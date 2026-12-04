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
  FolderKanban,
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
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
  const primerNombre = (usuario.nombre || 'Usuario').split(' ')[0];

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
          <div style={styles.welcomeBadge}>
            <span style={styles.statusDot} />
            <span>
              Hola, {primerNombre} · {usuario.rol || 'Aprendiz'}
            </span>
          </div>
          <h1 style={styles.pageTitle}>Gestión de Ficha 3413988</h1>
          <p style={styles.pageSub}>
            Panel general de seguimiento, tableros y evaluación de proyectos ADSO.
          </p>
        </div>

        <button onClick={() => setMostrarModal(true)} className="btn-green">
          <Plus size={16} />
          <span>Nuevo proyecto</span>
        </button>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* 3 Tarjetas KPI */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Total Aprendices</span>
            <div style={styles.kpiIconGreen}>
              <Users size={16} color="#5cd624" />
            </div>
          </div>
          <div style={styles.kpiValue}>30</div>
          <span style={styles.kpiHint}>Activos en la ficha 3413988</span>
        </div>

        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Proyectos Activos</span>
            <div style={styles.kpiIconGreen}>
              <Briefcase size={16} color="#5cd624" />
            </div>
          </div>
          <div style={styles.kpiValue}>{proyectos.length}</div>
          <span style={styles.kpiHint}>En desarrollo y seguimiento</span>
        </div>

        <div className="kpi-card">
          <div style={styles.kpiTop}>
            <span style={styles.kpiLabel}>Entregas Pendientes</span>
            <div style={tareasPendientes > 0 ? styles.kpiIconAmber : styles.kpiIconNeutral}>
              <AlertTriangle
                size={16}
                color={tareasPendientes > 0 ? '#f59e0b' : '#8a8f98'}
              />
            </div>
          </div>
          <div style={styles.kpiValue}>{tareasPendientes}</div>
          <span style={styles.kpiHint}>
            {tareasPendientes > 0 ? 'Tareas abiertas por cerrar' : 'Todo al día sin pendientes'}
          </span>
        </div>
      </div>

      {/* Tabla de Proyectos */}
      <section className="panel">
        <div style={styles.panelHeader}>
          <div style={styles.panelTitleGroup}>
            <FolderKanban size={17} color="#5cd624" />
            <h2 style={styles.panelTitle}>Equipos y Proyectos Activos</h2>
          </div>
          <span style={styles.countMeta}>
            {proyectos.length} {proyectos.length === 1 ? 'registro' : 'registros'}
          </span>
        </div>

        {cargando ? (
          <p style={styles.muted}>Cargando proyectos desde PostgreSQL...</p>
        ) : proyectos.length === 0 ? (
          <div style={styles.emptyState}>
            <p style={styles.muted}>No hay proyectos registrados todavía.</p>
            <button onClick={() => setMostrarModal(true)} className="btn-outline" style={{ marginTop: '12px' }}>
              <Plus size={14} />
              <span>Crear el primer proyecto</span>
            </button>
          </div>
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
                    <td>
                      <span style={styles.monoId}>PRJ-{proyecto.id}</span>
                    </td>
                    <td style={{ fontWeight: 500, color: '#ffffff' }}>
                      {proyecto.titulo}
                    </td>
                    <td style={{ color: '#9ca3af', maxWidth: '340px' }}>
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
                          onClick={() => navigate('/asistente-ia', { state: { proyecto } })}
                          style={styles.aiBtn}
                        >
                          <Sparkles size={13} color="#5cd624" />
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
        <div
          style={styles.modalOverlay}
          onClick={() => setMostrarModal(false)}
        >
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Nuevo proyecto</h3>
                <p style={{ fontSize: '12px', color: '#8a8f98', marginTop: '2px' }}>
                  Se registrará en la ficha 3413988.
                </p>
              </div>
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
                placeholder="Descripción breve del alcance del proyecto..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={3}
                style={{ ...styles.input, resize: 'vertical' }}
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
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '28px',
  },
  welcomeBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '4px 10px',
    borderRadius: '9999px',
    backgroundColor: 'rgba(57, 169, 0, 0.12)',
    border: '1px solid rgba(57, 169, 0, 0.28)',
    color: '#a3e635',
    fontSize: '12px',
    fontWeight: 500,
    marginBottom: '10px',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '9999px',
    backgroundColor: '#39a900',
    boxShadow: '0 0 8px #39a900',
  },
  pageTitle: {
    fontSize: '28px',
    fontWeight: 600,
    color: '#ffffff',
    letterSpacing: '-0.024em',
    marginBottom: '4px',
  },
  pageSub: { color: '#9ca3af', fontSize: '14px' },
  kpiTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  kpiLabel: { color: '#9ca3af', fontSize: '13px', fontWeight: 500 },
  kpiIconGreen: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: 'rgba(57, 169, 0, 0.12)',
    border: '1px solid rgba(57, 169, 0, 0.28)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconAmber: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiIconNeutral: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: '34px',
    fontWeight: 600,
    color: '#ffffff',
    letterSpacing: '-0.03em',
    marginTop: '12px',
    lineHeight: 1.1,
  },
  kpiHint: {
    fontSize: '12px',
    color: '#6b7280',
    marginTop: '6px',
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px',
    gap: '12px',
  },
  panelTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  panelTitle: { fontSize: '16px', fontWeight: 600, color: '#ffffff' },
  countMeta: {
    fontFamily: 'var(--font-berkeley-mono)',
    fontSize: '12px',
    color: '#9ca3af',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    padding: '3px 8px',
    borderRadius: '6px',
  },
  monoId: {
    fontFamily: 'var(--font-berkeley-mono)',
    fontSize: '12px',
    color: '#d0d6e0',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    padding: '3px 7px',
    borderRadius: '5px',
    display: 'inline-block',
  },
  aiBtn: {
    backgroundColor: 'rgba(57, 169, 0, 0.08)',
    color: '#d0d6e0',
    border: '1px solid rgba(57, 169, 0, 0.28)',
    padding: '8px 12px',
    borderRadius: '6px',
    fontFamily: 'var(--font-inter-variable)',
    fontWeight: 500,
    fontSize: '13px',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.15s ease',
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
    marginBottom: '20px',
    fontSize: '13px',
  },
  emptyState: { textAlign: 'center', padding: '24px 0' },
  muted: { color: '#8a8f98', fontSize: '14px', marginTop: '12px' },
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
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    marginTop: '12px',
  },
};