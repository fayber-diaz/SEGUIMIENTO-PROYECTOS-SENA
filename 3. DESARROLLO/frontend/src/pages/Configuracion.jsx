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
          <CheckCircle2 size={16} />
          <span>{mensaje}</span>
        </div>
      )}

      <form onSubmit={handleGuardar} style={styles.stack}>
        <section className="panel">
          <h2 style={styles.sectionTitle}>Perfil de usuario</h2>
          <div style={styles.profileGrid}>
            <div style={styles.avatarCol}>
              <div style={styles.bigAvatar}>
                {(nombre || 'U').charAt(0).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={() => setMensaje('Avatar actualizado.')}
                className="btn-outline"
                style={{ fontSize: '12px', padding: '5px 10px' }}
              >
                Cambiar foto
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
                  style={{ ...styles.input, opacity: 0.55, cursor: 'not-allowed' }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="panel">
          <h2 style={styles.sectionTitle}>Ajustes de la ficha y equipos</h2>
          <div style={styles.twoCol}>
            <div>
              <label style={styles.label}>Ficha activa</label>
              <select
                value={ficha}
                onChange={(e) => setFicha(e.target.value)}
                style={styles.select}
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

        <div style={styles.twoCol}>
          <section className="panel">
            <h2 style={styles.sectionTitle}>Integración de IA (API)</h2>
            <label style={styles.label}>Clave de API (Gemini / OpenAI)</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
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
                <Key size={14} />
                <span>Guardar</span>
              </button>
            </div>

            <label style={styles.label}>Modelo de IA por defecto</label>
            <select
              value={modeloIA}
              onChange={(e) => setModeloIA(e.target.value)}
              style={styles.select}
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
                <span>Modo oscuro</span>
              </label>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-green">
            <Save size={15} />
            <span>Guardar cambios</span>
          </button>
        </div>
      </form>
    </Layout>
  );
}

const styles = {
  headerBlock: { marginBottom: '24px' },
  pageTitle: { fontSize: '28px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginBottom: '4px' },
  pageSub: { color: '#8a8f98', fontSize: '14px' },
  stack: { display: 'flex', flexDirection: 'column', gap: '16px' },
  sectionTitle: { fontSize: '15px', fontWeight: 500, color: '#ffffff', marginBottom: '16px' },
  profileGrid: { display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' },
  avatarCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' },
  bigAvatar: { width: '64px', height: '64px', borderRadius: '9999px', backgroundColor: '#161718', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 500, border: '1px solid #23252a' },
  fieldsGrid: { flex: 1, minWidth: '260px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' },
  label: { display: 'block', fontSize: '12px', color: '#8a8f98', marginBottom: '6px' },
  input: { width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)', color: '#d0d6e0', fontSize: '14px' },
  select: { width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: '#161718', color: '#d0d6e0', fontSize: '14px' },
  toggleList: { display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' },
  toggleRow: { display: 'flex', alignItems: 'center', gap: '10px', color: '#d0d6e0', fontSize: '13px', cursor: 'pointer' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(39, 166, 68, 0.12)', border: '1px solid rgba(39, 166, 68, 0.35)', color: '#86efac', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
};