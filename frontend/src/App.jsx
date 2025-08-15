import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "./pages/Login";
import Painel from "./pages/Painel";
import Usuarios from "./pages/Usuarios";
import FormUsuarios from "./pages/FormUsuarios";
import useToken from "./hooks/UseToken.jsx";
import { AuthProvider } from "./context/AuthProvider";
import './assets/styles/styles.css'
import './index.css'
import "./assets/js/bootstrap.esm.min.js"


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rota pública */}
          <Route path="/" element={<PublicPage />} />

          {/* Área protegida com rotas aninhadas */}
          <Route element={<PrivateLayout />}>
            <Route path="/app/painel" element={<Painel />} />
            <Route path="/app/usuarios" element={<Usuarios />} />
            <Route path="/app/adicionarUsuarios" element={<FormUsuarios />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Rota pública
function PublicPage() {
  const { token, setToken } = useToken();
  return token ? <Navigate to="/app/painel" /> : <Login setToken={setToken} />;
}

// Layout privado
function PrivateLayout() {
  const { token } = useToken();
  if (!token) return <Navigate to="/" />;
  return <Outlet />; 
}
