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
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/equipo', label: 'Mi Equipo', icon: Users },
    { path: '/proyecto/1', label: 'Tablero Kanban', icon: Kanban },
    { path: '/evidencias', label: 'Evidencias', icon: FileText },
    { path: '/asistente-ia', label: 'Asistente IA', icon: Sparkles },
    { path: '/configuracion', label: 'Configuración', icon: Settings },
  ];

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        {/* Marca */}
        <div style={styles.brand}>
          <div style={styles.logoBox}>
            <GraduationCap size={18} color="#08090a" />
          </div>
          <div>
            <div style={styles.brandTitle}>SENA Tracker</div>
            <div style={styles.brandSub}>Proyectos ADSO</div>
          </div>
        </div>

        {/* Perfil compacto */}
        <div style={styles.profile}>
          <div style={styles.avatar}>
            {(usuario.nombre || 'U').charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={styles.userName}>{usuario.nombre || 'Usuario SENA'}</div>
            <div style={styles.userRole}>{usuario.rol || 'Aprendiz'}</div>
          </div>
        </div>

        <hr style={styles.divider} />

        {/* Navegación */}
        <nav style={styles.nav}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  ...styles.navItem,
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.06)' : 'transparent',
                  color: isActive ? '#ffffff' : '#8a8f98',
                  borderLeft: isActive ? '2px solid #e4f222' : '2px solid transparent',
                })}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Cerrar Sesión */}
        <button onClick={cerrarSesion} style={styles.logoutBtn}>
          <LogOut size={15} />
          <span>Cerrar sesión</span>
        </button>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <span>{title}</span>
          <span style={styles.fichaTag}>FICHA-3413988</span>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

const styles = {
  brand: { display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 6px', marginBottom: '16px' },
  logoBox: { width: '30px', height: '30px', borderRadius: '6px', backgroundColor: '#e4f222', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandTitle: { fontSize: '14px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.011em', lineHeight: 1.2 },
  brandSub: { fontSize: '12px', color: '#62666d', lineHeight: 1.2 },
  profile: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', borderRadius: '6px', backgroundColor: '#161718', border: '1px solid #23252a', marginBottom: '12px' },
  avatar: { width: '30px', height: '30px', borderRadius: '9999px', backgroundColor: '#23252a', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 500, fontSize: '13px', flexShrink: 0 },
  userName: { fontSize: '13px', fontWeight: 500, color: '#e5e5e6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: '11px', color: '#8a8f98' },
  divider: { border: 'none', borderTop: '1px solid #23252a', margin: '4px 0 12px' },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 400, transition: 'all 0.12s ease' },
  logoutBtn: { marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '6px', background: 'transparent', color: '#8a8f98', border: '1px solid #23252a', cursor: 'pointer', fontSize: '13px', fontWeight: 400 },
  fichaTag: { fontFamily: "var(--font-berkeley-mono)", fontSize: '12px', color: '#8a8f98', backgroundColor: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: '4px', border: '1px solid #23252a' },
};