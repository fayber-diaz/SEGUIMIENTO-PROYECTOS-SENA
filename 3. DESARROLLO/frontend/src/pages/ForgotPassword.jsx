import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, AlertCircle, CheckCircle2, KeyRound, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function ForgotPassword() {
  const [paso, setPaso] = useState(1);
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [codigoDemo, setCodigoDemo] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSolicitarCodigo = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');
    setCargando(true);

    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ correo: correo.trim().toLowerCase() }),
      });
      setCodigoDemo(data.codigoDemo || '');
      setPaso(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleRestablecer = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    if (nuevaPassword.length < 6) {
      setError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (nuevaPassword !== confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          correo: correo.trim().toLowerCase(),
          codigo: codigo.trim(),
          nuevaPassword,
        }),
      });
      setExito(data.mensaje);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.brandRow}>
         <img
  src="/logo-adso.png"
  alt="ADSO Hub"
  style={{ width: '32px', height: '32px', objectFit: 'contain' }}
/>
          <span style={styles.brandName}>ADSO Hub</span>
        </div>

        <h1 style={styles.title}>Recuperar contraseña</h1>
        <p style={styles.subtitle}>
          {paso === 1
            ? 'Ingresa tu correo institucional para generar un código temporal de verificación.'
            : 'Ingresa el código de 6 dígitos y define tu nueva contraseña.'}
        </p>

        {error && (
          <div style={styles.error}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {exito && (
          <div style={styles.success}>
            <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            <span>{exito}</span>
          </div>
        )}

        {paso === 1 ? (
          <form onSubmit={handleSolicitarCodigo}>
            <label style={styles.label}>Correo institucional SENA</label>
            <input
              type="email"
              placeholder="usuario@sena.edu.co"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              style={styles.input}
              required
            />

            <button
              type="submit"
              disabled={cargando}
              className="btn-green"
              style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
            >
              {cargando ? 'Generando código...' : 'Generar código'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRestablecer}>
            {codigoDemo && (
              <div style={styles.demoBox}>
                <div style={styles.demoHeader}>
                  <KeyRound size={14} color="#5cd624" />
                  <span>Código temporal (Modo Demo)</span>
                </div>
                <div style={styles.demoCode}>{codigoDemo}</div>
                <span style={styles.demoHint}>Válido por 15 minutos.</span>
              </div>
            )}

            <label style={styles.label}>Código de verificación (6 dígitos)</label>
            <input
              type="text"
              maxLength={6}
              placeholder="Ej. 482910"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              style={styles.input}
              required
            />

            <label style={styles.label}>Nueva contraseña</label>
            <input
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
              style={styles.input}
              required
            />

            <label style={styles.label}>Confirmar nueva contraseña</label>
            <input
              type="password"
              placeholder="Repite tu nueva contraseña"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              style={styles.input}
              required
            />

            <button
              type="submit"
              disabled={cargando}
              className="btn-green"
              style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
            >
              {cargando ? 'Actualizando...' : 'Cambiar contraseña'}
            </button>
          </form>
        )}

        <p style={styles.footerText}>
          <Link to="/login" style={styles.backLink}>
            <ArrowLeft size={14} />
            <span>Volver a iniciar sesión</span>
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '16px',
    backgroundColor: '#08090a',
    backgroundImage:
      "linear-gradient(rgba(8, 9, 10, 0.55), rgba(8, 9, 10, 0.72)), url('/bg-adso.jpg')",
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  },
  card: {
    backgroundColor: 'rgba(15, 16, 17, 0.84)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
    padding: '32px',
    borderRadius: '14px',
    width: '100%',
    maxWidth: '400px',
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
  },
  logoBox: {
    width: '30px',
    height: '30px',
    borderRadius: '7px',
    backgroundColor: '#39a900',
    boxShadow: '0 0 14px rgba(57, 169, 0, 0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: '15px',
    fontWeight: 600,
    color: '#ffffff',
    letterSpacing: '-0.015em',
  },
  title: {
    fontSize: '24px',
    fontWeight: 600,
    color: '#ffffff',
    letterSpacing: '-0.022em',
    marginBottom: '6px',
  },
  subtitle: {
    fontSize: '13px',
    color: '#9ca3af',
    marginBottom: '20px',
    lineHeight: 1.5,
  },
  label: {
    display: 'block',
    marginBottom: '6px',
    fontSize: '12px',
    color: '#9ca3af',
    fontWeight: 500,
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    marginBottom: '14px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    color: '#ffffff',
    fontSize: '14px',
    transition: 'border-color 0.15s ease',
  },
  demoBox: {
    padding: '12px',
    borderRadius: '8px',
    backgroundColor: 'rgba(57, 169, 0, 0.1)',
    border: '1px solid rgba(57, 169, 0, 0.35)',
    marginBottom: '16px',
    textAlign: 'center',
  },
  demoHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontSize: '12px',
    color: '#d0d6e0',
    marginBottom: '6px',
  },
  demoCode: {
    fontFamily: 'var(--font-berkeley-mono)',
    fontSize: '24px',
    fontWeight: 700,
    letterSpacing: '0.2em',
    color: '#5cd624',
    marginBottom: '4px',
  },
  demoHint: {
    fontSize: '11px',
    color: '#9ca3af',
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(235, 87, 87, 0.12)',
    border: '1px solid rgba(235, 87, 87, 0.35)',
    color: '#f8a5a5',
    padding: '10px 12px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '13px',
  },
  success: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(57, 169, 0, 0.14)',
    border: '1px solid rgba(57, 169, 0, 0.4)',
    color: '#86efac',
    padding: '10px 12px',
    borderRadius: '6px',
    marginBottom: '16px',
    fontSize: '13px',
  },
  footerText: {
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '13px',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    color: '#9ca3af',
    textDecoration: 'none',
    fontWeight: 500,
  },
};