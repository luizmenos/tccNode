import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Painel from './pages/Painel';
import Usuarios from './pages/Usuarios';
import FormUsuarios from './pages/FormUsuarios';
import { AuthProvider } from './context/AuthProvider';
import './assets/styles/styles.css'
import './index.css'
import "./assets/js/bootstrap.esm.min.js"



function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/painel" element={<Painel />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/adicionarUsuarios" element={<FormUsuarios />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;