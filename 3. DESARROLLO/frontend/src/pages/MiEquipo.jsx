import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Users, Edit3, Mail } from 'lucide-react';
import Layout from '../components/Layout';

const MIEMBROS_INICIALES = [
  {
    id: 1,
    nombre: 'Fayber Estyben Díaz',
    cargo: 'Líder de Proyecto / Full-Stack',
    correo: 'diazfayber27@sena.edu.co',
    badge: 'Líder',
    badgeColor: '#f2741f',
  },
  {
    id: 2,
    nombre: 'Carlos Pérez',
    cargo: 'Desarrollador Frontend',
    correo: 'usuario@sena.edu.co',
    badge: 'Desarrollador',
    badgeColor: '#475569',
  },
  {
    id: 3,
    nombre: 'Santiago Mesa',
    cargo: 'Desarrollador Backend',
    correo: 'smesa@sena.edu.co',
    badge: 'Desarrollador',
    badgeColor: '#475569',
  },
  {
    id: 4,
    nombre: 'Camila Torres',
    cargo: 'Diseñadora UI/UX',
    correo: 'ctorres@sena.edu.co',
    badge: 'Diseñador',
    badgeColor: '#7c3aed',
  },
];

export default function MiEquipo() {
  const [equipoSeleccionado, setEquipoSeleccionado] = useState('Innovadores ADSO');
  const [miembros] = useState(MIEMBROS_INICIALES);
  const navigate = useNavigate();

  return (
    <Layout title="Mi Equipo">
      {/* Encabezado */}
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.pageTitle}>Mi Equipo — Ficha 3413988</h1>
          <p style={styles.pageSub}>
            Gestión de aprendices, roles y asignación de equipos de trabajo.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/register')}
            className="btn-green"
          >
            <UserPlus size={17} />
            <span>Registrar Aprendiz</span>
          </button>
          <button
            onClick={() => alert('Módulo de creación de equipos disponible para Instructores.')}
            className="btn-orange"
          >
            <Users size={17} />
            <span>Crear Equipo</span>
          </button>
        </div>
      </div>

      {/* Selector de equipo */}
      <div style={styles.selectorBar}>
        <select
          value={equipoSeleccionado}
          onChange={(e) => setEquipoSeleccionado(e.target.value)}
          style={styles.select}
        >
          <option value="Innovadores ADSO">
            Equipo: Innovadores ADSO — Proyecto: Seguimiento de Proyectos
          </option>
          <option value="Los Desarrolladores">
            Equipo: Los Desarrolladores — Proyecto: Antojo Virtual
          </option>
        </select>
      </div>

      {/* Tarjetas de integrantes */}
      <div style={styles.grid}>
        {miembros.map((m) => (
          <div key={m.id} style={styles.memberCard}>
            <div style={styles.cardTop}>
              <div>
                <h3 style={styles.memberName}>{m.nombre}</h3>
                <p style={styles.memberRole}>{m.cargo}</p>
              </div>
              <span
                style={{
                  ...styles.badge,
                  backgroundColor: m.badgeColor,
                }}
              >
                {m.badge}
              </span>
            </div>

            <div style={styles.memberInfo}>
              <div style={styles.avatar}>
                {m.nombre.charAt(0).toUpperCase()}
              </div>
              <div style={styles.emailRow}>
                <Mail size={14} color="#94a3b8" />
                <span>{m.correo}</span>
              </div>
            </div>

            <div style={styles.cardActions}>
              <button
                onClick={() => alert(`Perfil de ${m.nombre}\nRol: ${m.cargo}\nCorreo: ${m.correo}`)}
                className="btn-outline"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Ver Perfil
              </button>
              <button
                onClick={() => navigate('/configuracion')}
                className="btn-outline"
                title="Editar"
                style={{ padding: '0.5rem 0.7rem', borderColor: '#f2741f', color: '#f2741f' }}
              >
                <Edit3 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' },
  pageTitle: { fontSize: '1.8rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' },
  pageSub: { color: '#94a3b8', fontSize: '0.92rem' },
  selectorBar: { marginBottom: '1.5rem' },
  select: { width: '100%', background: '#161e29', color: '#f8fafc', border: '1px solid #2a3441', padding: '0.85rem 1rem', borderRadius: '8px', fontSize: '0.95rem', fontWeight: 500 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' },
  memberCard: { background: '#161e29', border: '1px solid #2a3441', borderRadius: '10px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' },
  memberName: { margin: 0, fontSize: '1.1rem', fontWeight: 600, color: '#f8fafc' },
  memberRole: { margin: '0.2rem 0 0', fontSize: '0.85rem', color: '#94a3b8' },
  badge: { color: '#ffffff', fontSize: '0.75rem', fontWeight: 600, padding: '0.2rem 0.65rem', borderRadius: '6px', whiteSpace: 'nowrap' },
  memberInfo: { display: 'flex', alignItems: 'center', gap: '0.85rem' },
  avatar: { width: '44px', height: '44px', borderRadius: '50%', background: '#2a3441', color: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', border: '2px solid #78be20' },
  emailRow: { display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#cbd5e1', fontSize: '0.88rem', wordBreak: 'break-all' },
  cardActions: { display: 'flex', gap: '0.6rem', marginTop: '0.25rem' },
};