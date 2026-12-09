import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Kanban,
  FileText,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

export default function Layout({ title, children }) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [usuario, setUsuario] = useState(() =>
    JSON.parse(localStorage.getItem('usuario') || '{}')
  );
  const navigate = useNavigate();

  useEffect(() => {
    const refrescarUsuario = () => {
      setUsuario(JSON.parse(localStorage.getItem('usuario') || '{}'));
    };
    window.addEventListener('usuarioActualizado', refrescarUsuario);
    window.addEventListener('storage', refrescarUsuario);
    return () => {
      window.removeEventListener('usuarioActualizado', refrescarUsuario);
      window.removeEventListener('storage', refrescarUsuario);
    };
  }, []);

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
      {/* Fondo oscuro en móvil cuando el menú está abierto */}
      <div
        className={`sidebar-overlay ${menuAbierto ? 'open' : ''}`}
        onClick={() => setMenuAbierto(false)}
      />

      <aside className={`sidebar ${menuAbierto ? 'open' : ''}`}>
        {/* Marca + botón cerrar en móvil */}
        <div style={styles.brandHeader}>
          <div style={styles.brand}>
            <img
              src="/logo-adso.png"
              alt="ADSO Hub"
              style={{ width: '34px', height: '34px', objectFit: 'contain' }}
            />
            <div>
              <div style={styles.brandTitle}>ADSO Hub</div>
              <div style={styles.brandSub}>Proyectos SENA</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setMenuAbierto(false)}
            aria-label="Cerrar menú"
          >
            <X size={18} />
          </button>
        </div>

        {/* Perfil compacto */}
        <div style={styles.profile}>
          <div style={styles.avatar}>
            {usuario.foto_perfil ? (
              <img
                src={usuario.foto_perfil}
                alt={usuario.nombre || 'Avatar'}
                style={styles.avatarImg}
              />
            ) : (
              (usuario.nombre || 'U').charAt(0).toUpperCase()
            )}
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
                onClick={() => setMenuAbierto(false)}
                style={({ isActive }) => ({
                  ...styles.navItem,
                  backgroundColor: isActive ? 'rgba(57, 169, 0, 0.12)' : 'transparent',
                  color: isActive ? '#ffffff' : '#8a8f98',
                  borderLeft: isActive ? '2px solid #39a900' : '2px solid transparent',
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
          <div style={styles.topbarLeft}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuAbierto(true)}
              aria-label="Abrir menú"
            >
              <Menu size={18} />
            </button>
            <span>{title}</span>
          </div>
          <span style={styles.fichaTag}>FICHA-3413988</span>
        </header>
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

const styles = {
  brandHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' },
  brand: { display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 6px' },
  brandTitle: { fontSize: '15px', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.015em', lineHeight: 1.2 },
  brandSub: { fontSize: '12px', color: '#8a8f98', lineHeight: 1.2 },
  profile: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', borderRadius: '6px', backgroundColor: '#161718', border: '1px solid #23252a', marginBottom: '12px' },
  avatar: {
    width: '32px',
    height: '32px',
    borderRadius: '9999px',
    backgroundColor: 'rgba(57, 169, 0, 0.15)',
    border: '1px solid rgba(57, 169, 0, 0.4)',
    color: '#5cd624',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: '13px',
    flexShrink: 0,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  userName: { fontSize: '13px', fontWeight: 500, color: '#e5e5e6', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userRole: { fontSize: '11px', color: '#8a8f98' },
  divider: { border: 'none', borderTop: '1px solid #23252a', margin: '4px 0 12px' },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', borderRadius: '6px', textDecoration: 'none', fontSize: '13px', fontWeight: 400, transition: 'all 0.12s ease' },
  logoutBtn: { marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '6px', background: 'transparent', color: '#8a8f98', border: '1px solid #23252a', cursor: 'pointer', fontSize: '13px', fontWeight: 400 },
  topbarLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  fichaTag: { fontFamily: "var(--font-berkeley-mono)", fontSize: '12px', color: '#8a8f98', backgroundColor: 'rgba(255,255,255,0.04)', padding: '3px 8px', borderRadius: '4px', border: '1px solid #23252a' },
};