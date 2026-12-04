import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, AlertCircle, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function Register() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('Aprendiz');
  const [ficha, setFicha] = useState('');
  const [codigoInstructor, setCodigoInstructor] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const correoLimpio = correo.trim().toLowerCase();

    if (nombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (rol === 'Aprendiz') {
      const dominiosValidos = ['@soy.sena.edu.co', '@misena.edu.co', '@sena.edu.co'];
      if (!dominiosValidos.some((dom) => correoLimpio.endsWith(dom))) {
        setError('Usa tu correo institucional (@soy.sena.edu.co o @misena.edu.co).');
        return;
      }
      if (!ficha.trim()) {
        setError('Debes ingresar tu número de ficha ADSO.');
        return;
      }
    }

    if (rol === 'Instructor') {
      if (!correoLimpio.endsWith('@sena.edu.co')) {
        setError('Los instructores deben usar correo oficial @sena.edu.co.');
        return;
      }
      if (!codigoInstructor.trim()) {
        setError('Debes ingresar el código de verificación de Instructor.');
        return;
      }
    }

    setCargando(true);
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correoLimpio,
          password,
          rol,
          ficha: rol === 'Aprendiz' ? ficha.trim() : undefined,
          codigoInstructor: rol === 'Instructor' ? codigoInstructor.trim() : undefined,
        }),
      });
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <div style={styles.brandRow}>
         <img
  src="/logo-adso.png"
  alt="ADSO Hub"
  style={{ width: '32px', height: '32px', objectFit: 'contain' }}
/>
          <span style={styles.brandName}>ADSO Hub</span>
        </div>

        <h1 style={styles.title}>Crear cuenta</h1>
        <p style={styles.subtitle}>
          Registra tu perfil institucional de Aprendiz o Instructor.
        </p>

        {error && (
          <div style={styles.error}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <label style={styles.label}>Rol institucional</label>
        <select
          value={rol}
          onChange={(e) => {
            setRol(e.target.value);
            setError('');
          }}
          style={styles.select}
        >
          <option value="Aprendiz">Aprendiz</option>
          <option value="Instructor">Instructor</option>
        </select>

        <label style={styles.label}>Nombre completo</label>
        <input
          type="text"
          placeholder="Ej. Carlos Pérez"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={styles.input}
          required
        />

        <label style={styles.label}>Correo institucional SENA</label>
        <input
          type="email"
          placeholder={rol === 'Instructor' ? 'instructor@sena.edu.co' : 'aprendiz@soy.sena.edu.co'}
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          style={styles.input}
          required
        />

        <label style={styles.label}>Contraseña</label>
        <input
          type="password"
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
        />

        {rol === 'Aprendiz' ? (
          <>
            <label style={styles.label}>Número de ficha</label>
            <input
              type="text"
              placeholder="Ej. 3413988"
              value={ficha}
              onChange={(e) => setFicha(e.target.value)}
              style={styles.input}
              required
            />
          </>
        ) : (
          <div style={styles.verifyBox}>
            <label style={styles.verifyLabel}>
              <ShieldCheck size={14} color="#5cd624" />
              <span>Código de verificación de Instructor</span>
            </label>
            <input
              type="password"
              placeholder="Ingresa el código institucional"
              value={codigoInstructor}
              onChange={(e) => setCodigoInstructor(e.target.value)}
              style={{ ...styles.input, marginBottom: '4px' }}
              required
            />
            <span style={styles.helperText}>
              Solicita este código a la coordinación académica.
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={cargando}
          className="btn-green"
          style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
        >
          {cargando ? 'Verificando y registrando...' : 'Crear cuenta'}
        </button>

        <p style={styles.footerText}>
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" style={styles.link}>
            Inicia sesión aquí
          </Link>
        </p>
      </form>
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
  select: {
    width: '100%',
    padding: '10px 12px',
    marginBottom: '14px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backgroundColor: '#161718',
    color: '#ffffff',
    fontSize: '14px',
    transition: 'border-color 0.15s ease',
  },
  verifyBox: {
    padding: '12px',
    borderRadius: '8px',
    backgroundColor: 'rgba(57, 169, 0, 0.07)',
    border: '1px solid rgba(57, 169, 0, 0.25)',
    marginBottom: '14px',
  },
  verifyLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '8px',
    fontSize: '12px',
    color: '#d0d6e0',
    fontWeight: 500,
  },
  helperText: {
    display: 'block',
    fontSize: '11px',
    color: '#8a8f98',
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
  footerText: {
    marginTop: '20px',
    textAlign: 'center',
    fontSize: '13px',
    color: '#9ca3af',
  },
  link: {
    color: '#5cd624',
    textDecoration: 'none',
    fontWeight: 500,
  },
};