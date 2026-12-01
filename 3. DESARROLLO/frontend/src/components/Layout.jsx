import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Kanban,
  FileText,
  Sparkles,
  Settings,
  LogOut,
  GraduationCap,
} from 'lucide-react';

export default function Layout({ title, children }) {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const menuItems = [
    { path: '/dashboard', label: '1. Dashboard', icon: LayoutDashboard },
    { path: '/equipo', label: '2. Mi Equipo', icon: Users },
    { path: '/proyecto/1', label: '3. Tablero Kanban', icon: Kanban },
    { path: '/evidencias', label: '4. Evidencias', icon: FileText },
    { path: '/asistente-ia', label: '5. Asistente IA', icon: Sparkles },
    { path: '/configuracion', label: '6. Configuración', icon: Settings },
  ];

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {/* Barra Lateral */}
      <aside className="sidebar">
        {/* Logo SENA */}
        <div style={styles.brand}>
          <div style={styles.logoCircle}>
            <GraduationCap size={24} color="#78be20" />
          </div>
          <div>
            <div style={styles.brandTitle}>Seguimiento de</div>
            <div style={styles.brandSub}>Proyectos de Aprendices</div>
          </div>
        </div>

        {/* Perfil del Usuario */}
        <div style={styles.profile}>
          <div style={styles.avatar}>
            {(usuario.nombre || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={styles.userName}>{usuario.nombre || 'Usuario SENA'}</div>
            <div style={styles.userRole}>{usuario.rol || 'Aprendiz'}</div>
          </div>
        </div>

        <hr style={styles.divider} />

        {/* Menú de 6 módulos */}
        <nav style={styles.nav}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  ...styles.navItem,
                  backgroundColor: isActive ? '#78be20' : 'transparent',
                  color: isActive ? '#ffffff' : '#cbd5e1',
                  fontWeight: isActive ? 600 : 400,
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Botón Cerrar Sesión abajo */}
        <button onClick={cerrarSesion} style={styles.logoutBtn}>
          <LogOut size={18} />
          <span>Cerrar Sesión</span>
        </button>
      </aside>

      {/* Contenido Principal */}
      <div className="main-wrapper">
        <header className="topbar">
          <span>{title}</span>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
            Ficha 3413988 — ADSO
          </span>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

const styles = {
  brand: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' },
  logoCircle: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(120, 190, 32, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandTitle: { fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.2 },
  brandSub: { fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.2 },
  profile: { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.25rem', marginBottom: '0.75rem' },
  avatar: { width: '42px', height: '42px', borderRadius: '50%', backgroundColor: '#334155', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', border: '2px solid #78be20' },
  userName: { fontSize: '0.95rem', fontWeight: 600, color: '#f8fafc' },
  userRole: { fontSize: '0.8rem', color: '#94a3b8' },
  divider: { border: 'none', borderTop: '1px solid #2d343c', margin: '0.5rem 0 1rem' },
  nav: { display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 0.9rem', borderRadius: '8px', textDecoration: 'none', fontSize: '0.92rem', transition: 'background 0.15s ease' },
  logoutBtn: { marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.7rem 0.9rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.12)', color: '#fca5a5', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 },
};