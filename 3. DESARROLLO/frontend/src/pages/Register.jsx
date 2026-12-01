import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function Register() {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('Aprendiz');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (nombre.trim().length < 3) {
      setError('El nombre debe tener al menos 3 caracteres.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setCargando(true);
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          password,
          rol,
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
        <h2 style={styles.title}>Crear Cuenta</h2>
        <p style={styles.subtitle}>Seguimiento Proyectos SENA</p>

        {error && <div style={styles.error}>{error}</div>}

        <label style={styles.label}>Nombre completo</label>
        <input
          type="text"
          placeholder="Ej. Carlos Pérez"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={styles.input}
          required
        />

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
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={styles.input}
          required
        />

        <label style={styles.label}>Rol</label>
        <select value={rol} onChange={(e) => setRol(e.target.value)} style={styles.input}>
          <option value="Aprendiz">Aprendiz</option>
          <option value="Instructor">Instructor</option>
        </select>

        <button type="submit" disabled={cargando} style={styles.button}>
          {cargando ? 'Registrando...' : 'Registrarse'}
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
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#0f172a', fontFamily: 'sans-serif' },
  card: { background: '#1e293b', padding: '2rem', borderRadius: '10px', width: '100%', maxWidth: '380px', color: '#f8fafc', boxShadow: '0 4px 20px rgba(0,0,0,0.4)' },
  title: { margin: '0 0 0.25rem', textAlign: 'center', color: '#38bdf8' },
  subtitle: { margin: '0 0 1.5rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' },
  label: { display: 'block', marginBottom: '0.4rem', fontSize: '0.85rem', color: '#cbd5e1' },
  input: { width: '100%', padding: '0.7rem', marginBottom: '1rem', borderRadius: '6px', border: '1px solid #334155', background: '#0f172a', color: '#fff', boxSizing: 'border-box' },
  button: { width: '100%', padding: '0.75rem', borderRadius: '6px', border: 'none', background: '#0284c7', color: '#fff', fontWeight: 'bold', cursor: 'pointer' },
  error: { background: '#7f1d1d', color: '#fecaca', padding: '0.7rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' },
  footerText: { marginTop: '1.25rem', textAlign: 'center', fontSize: '0.85rem', color: '#94a3b8' },
  link: { color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' },
};