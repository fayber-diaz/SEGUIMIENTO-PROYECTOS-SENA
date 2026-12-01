import { useState } from 'react';
import { Save, Key, CheckCircle2 } from 'lucide-react';
import Layout from '../components/Layout';

export default function Configuracion() {
  const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');

  const [nombre, setNombre] = useState(usuario.nombre || 'Usuario SENA');
  const [correo, setCorreo] = useState(usuario.correo || 'usuario@sena.edu.co');
  const [ficha, setFicha] = useState('3413988 - ADSO');
  const [permitirEquipos, setPermitirEquipos] = useState(true);
  const [entregasTardias, setEntregasTardias] = useState(true);
  const [apiKey, setApiKey] = useState('sk-demo-sena-key-2026');
  const [modeloIA, setModeloIA] = useState('Gemini 2.5 Flash (Recomendado)');
  const [notificaciones, setNotificaciones] = useState(true);
  const [modoOscuro, setModoOscuro] = useState(true);
  const [mensaje, setMensaje] = useState('');

  const handleGuardar = (e) => {
    e.preventDefault();
    const actualizado = { ...usuario, nombre: nombre.trim(), correo: correo.trim() };
    localStorage.setItem('usuario', JSON.stringify(actualizado));
    setMensaje('Cambios guardados correctamente en la configuración local.');
  };

  return (
    <Layout title="Configuración">
      <div style={styles.headerBlock}>
        <h1 style={styles.pageTitle}>Configuración</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Ajustes de la plataforma, perfil y preferencias del sistema.
        </p>
      </div>

      {mensaje && (
        <div style={styles.successBanner}>
          <CheckCircle2 size={18} />
          <span>{mensaje}</span>
        </div>
      )}

      <form onSubmit={handleGuardar} style={styles.stack}>
        {/* Perfil de Usuario */}
        <section className="panel">
          <h2 style={styles.sectionTitle}>Perfil de Usuario</h2>
          <div style={styles.profileGrid}>
            <div style={styles.avatarCol}>
              <div style={styles.bigAvatar}>
                {(nombre || 'U').charAt(0).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={() => setMensaje('Avatar actualizado.')}
                className="btn-green"
                style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}
              >
                Cambiar Foto
              </button>
            </div>

            <div style={styles.fieldsGrid}>
              <div>
                <label style={styles.label}>Nombre completo</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Correo electrónico</label>
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  style={styles.input}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={styles.label}>Rol</label>
                <input
                  type="text"
                  value={usuario.rol || 'Aprendiz'}
                  disabled
                  style={{ ...styles.input, opacity: 0.65, cursor: 'not-allowed' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Ajustes de Ficha y Equipos */}
        <section className="panel">
          <h2 style={styles.sectionTitle}>Ajustes de la Ficha y Equipos</h2>
          <div style={styles.twoCol}>
            <div>
              <label style={styles.label}>Ficha activa</label>
              <select
                value={ficha}
                onChange={(e) => setFicha(e.target.value)}
                style={styles.input}
              >
                <option value="3413988 - ADSO">3413988 - ADSO</option>
                <option value="2994102 - ADSO">2994102 - ADSO</option>
              </select>
            </div>

            <div style={styles.toggleList}>
              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={permitirEquipos}
                  onChange={(e) => setPermitirEquipos(e.target.checked)}
                />
                <span>Permitir que los aprendices creen sus propios equipos</span>
              </label>

              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={entregasTardias}
                  onChange={(e) => setEntregasTardias(e.target.checked)}
                />
                <span>Habilitar entregas de evidencias fuera de fecha límite</span>
              </label>
            </div>
          </div>
        </section>

        {/* Integración IA + Preferencias */}
        <div style={styles.twoCol}>
          <section className="panel">
            <h2 style={styles.sectionTitle}>Integración de IA (API)</h2>
            <label style={styles.label}>Clave de API (Gemini / OpenAI)</label>
            <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.85rem' }}>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                style={styles.input}
              />
              <button
                type="button"
                onClick={() => setMensaje('Clave de API guardada.')}
                className="btn-orange"
              >
                <Key size={15} />
                <span>Guardar</span>
              </button>
            </div>

            <label style={styles.label}>Modelo de IA por defecto</label>
            <select
              value={modeloIA}
              onChange={(e) => setModeloIA(e.target.value)}
              style={styles.input}
            >
              <option value="Gemini 2.5 Flash (Recomendado)">
                Gemini 2.5 Flash (Recomendado)
              </option>
              <option value="GPT-4o">GPT-4o</option>
            </select>
          </section>

          <section className="panel">
            <h2 style={styles.sectionTitle}>Preferencias</h2>
            <div style={styles.toggleList}>
              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={notificaciones}
                  onChange={(e) => setNotificaciones(e.target.checked)}
                />
                <span>Notificaciones por correo electrónico</span>
              </label>

              <label style={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={modoOscuro}
                  onChange={(e) => setModoOscuro(e.target.checked)}
                />
                <span>Modo Oscuro</span>
              </label>
            </div>
          </section>
        </div>

        {/* Botones finales */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
          <button type="submit" className="btn-green">
            <Save size={17} />
            <span>Guardar Cambios</span>
          </button>
        </div>
      </form>
    </Layout>
  );
}

const styles = {
  headerBlock: { marginBottom: '1.5rem' },
  pageTitle: { fontSize: '1.8rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' },
  pageSub: { color: '#94a3b8', fontSize: '0.92rem' },
  stack: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  sectionTitle: { fontSize: '1.1rem', fontWeight: 600, color: '#f8fafc', marginBottom: '1rem' },
  profileGrid: { display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' },
  avatarCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' },
  bigAvatar: { width: '74px', height: '74px', borderRadius: '50%', background: '#2a3441', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 700, border: '3px solid #78be20' },
  fieldsGrid: { flex: 1, minWidth: '260px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' },
  label: { display: 'block', fontSize: '0.84rem', color: '#94a3b8', marginBottom: '0.35rem' },
  input: { width: '100%', padding: '0.65rem 0.85rem', borderRadius: '6px', border: '1px solid #2a3441', background: '#0f1722', color: '#f8fafc', fontSize: '0.92rem' },
  toggleList: { display: 'flex', flexDirection: 'column', gap: '0.85rem', justifyContent: 'center' },
  toggleRow: { display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#cbd5e1', fontSize: '0.92rem', cursor: 'pointer' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '0.6rem', background: 'rgba(120, 190, 32, 0.15)', border: '1px solid #78be20', color: '#d9f99d', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1.25rem', fontSize: '0.9rem' },
};