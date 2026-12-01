import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, AlertCircle } from 'lucide-react';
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
          <div style={styles.logoBox}>
            <GraduationCap size={18} color="#08090a" />
          </div>
          <span style={styles.brandName}>SENA Tracker</span>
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

        <label style={styles.label}>Contraseña</label>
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
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: '#08090a', padding: '16px' },
  card: { backgroundColor: '#0f1011', boxShadow: 'rgb(35, 37, 42) 0px 0px 0px 1px inset', padding: '32px', borderRadius: '12px', width: '100%', maxWidth: '380px' },
  brandRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' },
  logoBox: { width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#e4f222', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: '14px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.011em' },
  title: { fontSize: '24px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.022em', marginBottom: '6px' },
  subtitle: { fontSize: '13px', color: '#8a8f98', marginBottom: '24px', lineHeight: 1.5 },
  label: { display: 'block', marginBottom: '6px', fontSize: '12px', color: '#8a8f98', fontWeight: 400 },
  input: { width: '100%', padding: '10px 12px', marginBottom: '16px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.02)', color: '#d0d6e0', fontSize: '14px' },
  error: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(235, 87, 87, 0.12)', border: '1px solid rgba(235, 87, 87, 0.35)', color: '#f8a5a5', padding: '10px 12px', borderRadius: '6px', marginBottom: '16px', fontSize: '13px' },
  footerText: { marginTop: '20px', textAlign: 'center', fontSize: '13px', color: '#8a8f98' },
  link: { color: '#ffffff', textDecoration: 'none', fontWeight: 500 },
};