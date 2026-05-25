import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Login } from "./components/Login";
import { PainelConsulta } from './components/PainelConsulta';
import { CadastroInvestigado } from './components/CadastroInvestigado';
import { CadastroUsuario } from './components/CadastroUsuario';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Login />} />
        <Route path='/consulta' element={<PainelConsulta />} />
        <Route path='/cadastro/:id?' element={<CadastroInvestigado />} />
        <Route path='/novo-usuario' element={<CadastroUsuario />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;