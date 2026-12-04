import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo: correo.trim(), password }),
      });

      localStorage.setItem('token', data.token);
      if (data.usuario) {
        localStorage.setItem('usuario', JSON.stringify(data.usuario));
      }
      navigate('/dashboard');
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

        <h1 style={styles.title}>Iniciar sesión</h1>
        <p style={styles.subtitle}>
          Ingresa con tu correo institucional para acceder a tus proyectos.
        </p>

        {error && (
          <div style={styles.error}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <label style={styles.label}>Correo institucional</label>
        <input
          type="email"
          placeholder="usuario@sena.edu.co"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          style={styles.input}
          required
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
          <label style={{ ...styles.label, marginBottom: 0 }}>Contraseña</label>
          <Link to="/forgot-password" style={{ fontSize: '12px', color: '#5cd624', textDecoration: 'none' }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <input
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
        />

        <button
          type="submit"
          disabled={cargando}
          className="btn-green"
          style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
        >
          {cargando ? 'Verificando...' : 'Continuar'}
        </button>

        <p style={styles.footerText}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" style={styles.link}>
            Regístrate aquí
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
    maxWidth: '390px',
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '24px',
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
    marginBottom: '24px',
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
    marginBottom: '16px',
    borderRadius: '6px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    color: '#ffffff',
    fontSize: '14px',
    transition: 'border-color 0.15s ease',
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