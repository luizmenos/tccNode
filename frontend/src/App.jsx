import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import Login from "./pages/Login";
import PrevisaoVagas from "./pages/PrevisaoVagas";

import Clientes from "./pages/Clientes.jsx";
import Painel from "./pages/Painel";
import Usuarios from "./pages/Usuarios";
import Relatorios from "./pages/Relatorios.jsx";

import FormUsuarios from "./forms/FormUsuarios.jsx";
import FormClientes from "./forms/FormClientes.jsx";

import { AuthProvider, useAuth } from "./context/AuthProvider";

import './assets/styles/styles.css'
import './index.css'
import "./assets/js/bootstrap.esm.min.js"

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* rota pública */}
          <Route path="/" element={<PublicPage />} />

          <Route path="/vagas" element={<PrevisaoVagas />} />

          {/* rotas privadas */}
          <Route element={<PrivateLayout />}>
            <Route path="/app/painel" element={<PainelRedirect />} />

            <Route path="/app/usuarios" element={<Usuarios />} />
            <Route path="/app/adicionarUsuarios" element={<FormUsuarios />} />

            <Route path="/app/clientes" element={<Clientes />} />
            <Route path="/app/adicionarClientes" element={<FormClientes />} />

            <Route path="/app/relatorios" element={<Relatorios />} />
          </Route>

          {/* fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}


function PublicPage() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <p>Carregando...</p>;

  return isAuthenticated ? <Navigate to="/app/painel" /> : <Login />;
}

// Layout privado
function PrivateLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <p>Carregando...</p>;

  if (!isAuthenticated) return <Navigate to="/" />;

  return <Outlet />;
}

function PainelRedirect() {
  const { user } = useAuth();

  if (user?.tipo === "f") {
    return <Navigate to="/app/clientes" replace />;
  }

  return <Painel />;
}