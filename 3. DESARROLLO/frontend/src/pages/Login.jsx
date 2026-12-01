import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

    // Validación básica en frontend
    if (!correo.trim() || !password.trim()) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    setCargando(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ correo, password }),
      });

      // Guardar el token JWT y datos del usuario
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
        <h2 style={styles.title}>Seguimiento Proyectos SENA</h2>
        <p style={styles.subtitle}>Inicia sesión para continuar</p>

        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>Correo institucional</label>
        <input
          type="email"
          placeholder="instructor@sena.edu.co"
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

        <button type="submit" disabled={cargando} style={styles.button}>
          {cargando ? 'Ingresando...' : 'Iniciar Sesión'}
        </button><p style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.85rem', color: '#94a3b8' }}>
  ¿No tienes cuenta?{' '}
  <Link to="/register" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' }}>
    Regístrate aquí
  </Link>
</p>
      </form>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0f172a', fontFamily: 'sans-serif' },
  card: { background: '#1e293b', padding: '2rem', borderRadius: '10px', width: '100%', maxWidth: '380px', color: '#f8fafc', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' },
  title: { margin: '0 0 0.25rem', textAlign: 'center', color: '#38bdf8' },
  subtitle: { margin: '0 0 1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' },
  label: { display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: '#cbd5e1' },
  input: { width: '100%', padding: '0.7rem', marginBottom: '1rem', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#fff', boxSizing: 'border-box' },
  button: { width: '100%', padding: '0.75rem', borderRadius: '6px', border: 'none', background: '#0284c7', color: '#fff', fontWeight: 'bold', cursor: 'pointer' },
  error: { background: '#7f1d1d', color: '#fecaca', padding: '0.7rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' },
};