import { useRef, useState } from 'react';
import {
  Save,
  Key,
  CheckCircle2,
  AlertCircle,
  Camera,
  Trash2,
} from 'lucide-react';
import Layout from '../components/Layout';
import { apiRequest } from '../services/api';

// Recorta al centro y comprime la imagen a 256x256 px para guardarla ligera en BD
const procesarImagenAvatar = (file) =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selecciona un archivo de imagen válido (JPG, PNG o WEBP).'));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      reject(new Error('La imagen supera los 8 MB. Elige una más liviana.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Error al leer el archivo desde el dispositivo.'));
    reader.readAsDataURL(file);
  });

export default function Configuracion() {
  const usuarioGuardado = JSON.parse(localStorage.getItem('usuario') || '{}');
  const fileInputRef = useRef(null);

  const [nombre, setNombre] = useState(usuarioGuardado.nombre || 'Usuario SENA');
  const [correo, setCorreo] = useState(usuarioGuardado.correo || 'usuario@sena.edu.co');
  const [fotoPerfil, setFotoPerfil] = useState(usuarioGuardado.foto_perfil || null);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const [ficha, setFicha] = useState('3413988 - ADSO');
  const [permitirEquipos, setPermitirEquipos] = useState(true);
  const [entregasTardias, setEntregasTardias] = useState(true);
  const [apiKey, setApiKey] = useState('sk-demo-sena-key-2026');
  const [modeloIA, setModeloIA] = useState('Gemini 3.5 Flash-Lite (Recomendado)');
  const [notificaciones, setNotificaciones] = useState(true);
  const [modoOscuro, setModoOscuro] = useState(true);

  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const sincronizarUsuarioLocal = (usuarioActualizado) => {
    localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));
    window.dispatchEvent(new Event('usuarioActualizado'));
  };

  const handleSeleccionarFoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setMensaje('');
    setSubiendoFoto(true);

    try {
      const imagenComprimida = await procesarImagenAvatar(file);
      const data = await apiRequest('/auth/perfil', {
        method: 'PUT',
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          foto_perfil: imagenComprimida,
        }),
      });

      setFotoPerfil(data.usuario.foto_perfil);
      sincronizarUsuarioLocal(data.usuario);
      setMensaje('Foto de perfil actualizada correctamente.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubiendoFoto(false);
      e.target.value = '';
    }
  };

  const handleQuitarFoto = async () => {
    setError('');
    setMensaje('');
    setSubiendoFoto(true);

    try {
      const data = await apiRequest('/auth/perfil', {
        method: 'PUT',
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          foto_perfil: null,
        }),
      });

      setFotoPerfil(null);
      sincronizarUsuarioLocal(data.usuario);
      setMensaje('Foto de perfil eliminada.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubiendoFoto(false);
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setGuardando(true);

    try {
      const data = await apiRequest('/auth/perfil', {
        method: 'PUT',
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          foto_perfil: fotoPerfil,
        }),
      });

      sincronizarUsuarioLocal(data.usuario);
      setMensaje('Perfil y configuración guardados correctamente.');
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Layout title="Configuración">
      <div style={styles.headerBlock}>
        <h1 style={styles.pageTitle}>Configuración</h1>
        <p style={styles.pageSub}>
          Ficha 3413988 — Ajustes de la plataforma, perfil y preferencias del sistema.
        </p>
      </div>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {mensaje && (
        <div style={styles.successBanner}>
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>{mensaje}</span>
        </div>
      )}

      <form onSubmit={handleGuardar} style={styles.stack}>
        <section className="panel">
          <h2 style={styles.sectionTitle}>Perfil de usuario</h2>
          <div style={styles.profileGrid}>
            <div style={styles.avatarCol}>
              <div
                style={styles.bigAvatar}
                onClick={() => fileInputRef.current?.click()}
                title="Haz clic para cambiar tu foto de perfil"
              >
                {fotoPerfil ? (
                  <img
                    src={fotoPerfil}
                    alt={nombre}
                    style={styles.avatarImg}
                  />
                ) : (
                  (nombre || 'U').charAt(0).toUpperCase()
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleSeleccionarFoto}
                style={{ display: 'none' }}
              />

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  disabled={subiendoFoto}
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-outline"
                  style={{ fontSize: '12px', padding: '5px 10px' }}
                >
                  <Camera size={13} />
                  <span>{subiendoFoto ? 'Subiendo...' : 'Cambiar foto'}</span>
                </button>

                {fotoPerfil && (
                  <button
                    type="button"
                    disabled={subiendoFoto}
                    onClick={handleQuitarFoto}
                    style={styles.removePhotoBtn}
                    title="Quitar foto"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>

            <div style={styles.fieldsGrid}>
              <div>
                <label style={styles.label}>Nombre completo</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
              <div>
                <label style={styles.label}>Correo electrónico</label>
                <input
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={styles.label}>Rol</label>
                <input
                  type="text"
                  value={usuarioGuardado.rol || 'Aprendiz'}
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
              <option value="Gemini 3.5 Flash-Lite (Recomendado)">
                Gemini 3.5 Flash-Lite (Recomendado)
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
          <button type="submit" disabled={guardando} className="btn-green">
            <Save size={15} />
            <span>{guardando ? 'Guardando...' : 'Guardar cambios'}</span>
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
  avatarCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', minWidth: '120px' },
  bigAvatar: {
    width: '76px',
    height: '76px',
    borderRadius: '9999px',
    backgroundColor: 'rgba(57, 169, 0, 0.14)',
    color: '#5cd624',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '26px',
    fontWeight: 600,
    border: '2px solid rgba(57, 169, 0, 0.45)',
    overflow: 'hidden',
    cursor: 'pointer',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  removePhotoBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '5px 8px',
    borderRadius: '6px',
    backgroundColor: 'rgba(235, 87, 87, 0.12)',
    border: '1px solid rgba(235, 87, 87, 0.35)',
    color: '#f8a5a5',
    cursor: 'pointer',
  },
  fieldsGrid: { flex: 1, minWidth: '260px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' },
  twoCol: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' },
  label: { display: 'block', fontSize: '12px', color: '#8a8f98', marginBottom: '6px' },
  input: { width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)', color: '#d0d6e0', fontSize: '14px' },
  select: { width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: '#161718', color: '#d0d6e0', fontSize: '14px' },
  toggleList: { display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' },
  toggleRow: { display: 'flex', alignItems: 'center', gap: '10px', color: '#d0d6e0', fontSize: '13px', cursor: 'pointer' },
  errorBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(235, 87, 87, 0.12)', border: '1px solid rgba(235, 87, 87, 0.35)', color: '#f8a5a5', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  successBanner: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(39, 166, 68, 0.12)', border: '1px solid rgba(39, 166, 68, 0.35)', color: '#86efac', padding: '10px 14px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
};