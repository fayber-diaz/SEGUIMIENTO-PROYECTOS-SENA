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
    badgeBg: 'rgba(39, 166, 68, 0.14)',
    badgeColor: '#4ade80',
  },
  {
    id: 2,
    nombre: 'Carlos Pérez',
    cargo: 'Desarrollador Frontend',
    correo: 'usuario@sena.edu.co',
    badge: 'Desarrollador',
    badgeBg: 'rgba(99, 102, 241, 0.14)',
    badgeColor: '#a5b4fc',
  },
  {
    id: 3,
    nombre: 'Santiago Mesa',
    cargo: 'Desarrollador Backend',
    correo: 'smesa@sena.edu.co',
    badge: 'Desarrollador',
    badgeBg: 'rgba(99, 102, 241, 0.14)',
    badgeColor: '#a5b4fc',
  },
  {
    id: 4,
    nombre: 'Camila Torres',
    cargo: 'Diseñadora UI/UX',
    correo: 'ctorres@sena.edu.co',
    badge: 'Diseñador',
    badgeBg: 'rgba(139, 92, 246, 0.14)',
    badgeColor: '#c4b5fd',
  },
];

export default function MiEquipo() {
  const [equipoSeleccionado, setEquipoSeleccionado] = useState('Innovadores ADSO');
  const [miembros] = useState(MIEMBROS_INICIALES);
  const navigate = useNavigate();

  return (
    <Layout title="Mi Equipo">
      <div style={styles.headerRow}>
        <div>
          <h1 style={styles.pageTitle}>Mi Equipo — Ficha 3413988</h1>
          <p style={styles.pageSub}>
            Gestión de aprendices, roles y asignación de equipos de trabajo.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={() => alert('Módulo de creación de equipos disponible para Instructores.')}
            className="btn-outline"
          >
            <Users size={15} />
            <span>Crear equipo</span>
          </button>
          <button onClick={() => navigate('/register')} className="btn-green">
            <UserPlus size={16} />
            <span>Registrar aprendiz</span>
          </button>
        </div>
      </div>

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
                  backgroundColor: m.badgeBg,
                  color: m.badgeColor,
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
                <Mail size={13} color="#62666d" />
                <span>{m.correo}</span>
              </div>
            </div>

            <div style={styles.cardActions}>
              <button
                onClick={() => alert(`Perfil de ${m.nombre}\nRol: ${m.cargo}\nCorreo: ${m.correo}`)}
                className="btn-outline"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                Ver perfil
              </button>
              <button
                onClick={() => navigate('/configuracion')}
                className="btn-outline"
                title="Editar"
                style={{ padding: '8px 10px' }}
              >
                <Edit3 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Layout>
  );
}

const styles = {
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' },
  pageTitle: { fontSize: '28px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginBottom: '4px' },
  pageSub: { color: '#8a8f98', fontSize: '14px' },
  selectorBar: { marginBottom: '20px' },
  select: { width: '100%', backgroundColor: '#0f1011', color: '#d0d6e0', border: '1px solid #23252a', padding: '10px 14px', borderRadius: '6px', fontSize: '14px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' },
  memberCard: { backgroundColor: '#0f1011', boxShadow: 'rgb(35, 37, 42) 0px 0px 0px 1px inset', borderRadius: '12px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' },
  memberName: { margin: 0, fontSize: '16px', fontWeight: 500, color: '#ffffff' },
  memberRole: { margin: '3px 0 0', fontSize: '13px', color: '#8a8f98' },
  badge: { fontSize: '11px', fontWeight: 400, padding: '2px 8px', borderRadius: '4px', whiteSpace: 'nowrap' },
  memberInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar: { width: '36px', height: '36px', borderRadius: '9999px', backgroundColor: '#161718', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 500, fontSize: '14px', border: '1px solid #23252a', flexShrink: 0 },
  emailRow: { display: 'flex', alignItems: 'center', gap: '6px', color: '#8a8f98', fontSize: '13px', wordBreak: 'break-all' },
  cardActions: { display: 'flex', gap: '8px', paddingTop: '12px', borderTop: '1px solid #23252a' },
};