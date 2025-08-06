import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Painel from './pages/painel';
import Usuarios from './pages/Usuarios';
import FormUsuarios from './pages/FormUsuarios';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/painel" element={<Painel />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/adicionarUsuarios" element={<FormUsuarios />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;