import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Painel from './pages/painel.jsx';
import useToken from './hooks/UseToken.jsx';
import Usuarios from './pages/Usuarios';
import FormUsuarios from './pages/FormUsuarios';
import ProtectedRoutes from './components/ProtectedRoutes.jsx';
import { AuthProvider } from './context/AuthProvider';
import './assets/styles/styles.css'
import './index.css'
import "./assets/js/bootstrap.esm.min.js"




function App() {
  const { token, setToken } = useToken();
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={!token ? <Login setToken={setToken} /> : <Navigate to="/painel" />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/painel" element={<Painel />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/adicionarUsuarios" element={<FormUsuarios />} />
          </Route>
          <Route path="/" element={<Navigate to={token ? "/painel" : "/login"} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;