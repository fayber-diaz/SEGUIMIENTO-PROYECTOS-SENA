import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Kanban from './pages/Kanban';
import MiEquipo from './pages/MiEquipo';
import Evidencias from './pages/Evidencias';
import AsistenteIA from './pages/AsistenteIA';
import Configuracion from './pages/Configuracion';

function RutaProtegida({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/dashboard" element={<RutaProtegida><Dashboard /></RutaProtegida>} />
        <Route path="/equipo" element={<RutaProtegida><MiEquipo /></RutaProtegida>} />
        <Route path="/proyecto/:id" element={<RutaProtegida><Kanban /></RutaProtegida>} />
        <Route path="/evidencias" element={<RutaProtegida><Evidencias /></RutaProtegida>} />
        <Route path="/asistente-ia" element={<RutaProtegida><AsistenteIA /></RutaProtegida>} />
        <Route path="/configuracion" element={<RutaProtegida><Configuracion /></RutaProtegida>} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}