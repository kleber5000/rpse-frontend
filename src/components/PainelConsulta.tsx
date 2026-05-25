import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, User, ShieldAlert, LogOut } from 'lucide-react';
import { API_URL } from '../services/config';

// Definição da interface para o TypeScript reconhecer as propriedades do banco
interface Investigado {
  id: number;
  nome: string;
  vulgo: string;
  cpf: string;
  faccao: string;
  area: string;
  endereco: string;
  status: string;
  foto: string | null;
}

export const PainelConsulta = () => {
  const navigate = useNavigate();

  // --- ESTADOS (STATES) ---
  const [todosInvestigados, setTodosInvestigados] = useState<Investigado[]>([]); // Dados brutos da API
  const [investigados, setInvestigados] = useState<Investigado[]>([]); // Dados filtrados na tela
  const [filtro, setFiltro] = useState(''); // Busca por texto (Nome, Vulgo, CPF)
  const [filtroFaccao, setFiltroFaccao] = useState('TODAS');
  const [filtroArea, setFiltroArea] = useState('TODAS');
  const [carregando, setCarregando] = useState(true);

  // --- CONTROLE DE ACESSO (SESSÃO) ---
  const nomeAgente = sessionStorage.getItem('user_nome') || 'AGENTE DESCONHECIDO';
  const role = sessionStorage.getItem('user_role') || 'OPERACIONAL'; // Padrão seguro se falhar

  // --- CARREGAMENTO INICIAL DOS DADOS (SPRING BOOT) ---
  useEffect(() => {
    const carregarDadosDoBanco = async () => {
      try {
        const resposta = await fetch(`${API_URL}/api/investigados`);
        if (!resposta.ok) {
          throw new Error('Falha ao obter dados do servidor central.');
        }
        const dados = await resposta.json();
        setTodosInvestigados(dados);
        setInvestigados(dados); // Inicializa a lista exibida com todos
      } catch (error) {
        console.error("Erro ao carregar painel:", error);
        alert("ERRO DE COMUNICAÇÃO: Não foi possível conectar à API Java.");
      } finally {
        setCarregando(false);
      }
    };

    carregarDadosDoBanco();
  }, []);

  // --- LÓGICA DE FILTRAGEM COMBINADA (TEXTO + FACÇÃO + ÁREA) ---
  useEffect(() => {
    let resultado = todosInvestigados.filter(inv => {
      const nomeMatch = inv?.nome ? inv.nome.toLowerCase().includes(filtro.toLowerCase()) : false;
      const vulgoMatch = inv?.vulgo ? inv.vulgo.toLowerCase().includes(filtro.toLowerCase()) : false;
      const cpfMatch = inv?.cpf ? inv.cpf.includes(filtro) : false;

      return nomeMatch || vulgoMatch || cpfMatch;
    });

    // Filtrar por Facção
    if (filtroFaccao !== 'TODAS') {
      resultado = resultado.filter(inv => {
        const faccaoAlvo = inv?.faccao ? inv.faccao.toUpperCase() : 'NENHUMA';
        return faccaoAlvo === filtroFaccao.toUpperCase();
      });
    }

    // Filtrar por Área Operacional
    if (filtroArea !== 'TODAS') {
      resultado = resultado.filter(inv => {
        const areaAlvo = inv?.area ? inv.area.toUpperCase() : 'NÃO INFORMADA';
        return areaAlvo.includes(filtroArea.toUpperCase());
      });
    }

    setInvestigados(resultado);
  }, [filtro, filtroFaccao, filtroArea, todosInvestigados]);

  // --- FUNÇÃO DE LOGOUT ---
  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/');
  };

  if (carregando) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-400 font-bold tracking-widest animate-pulse uppercase">Carregando Base de Dados...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      
      {/* --- BARRA SUPERIOR (HEADER) --- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-zinc-900 border border-zinc-800 p-4 rounded-xl mb-6 gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-xl font-black uppercase tracking-wider">Painel de Inteligência</h1>
          </div>
          <p className="text-zinc-400 text-xs mt-1">
            Operador: <span className="text-zinc-200 font-bold">{nomeAgente}</span> ({role})
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* O Botão "Novo Alvo" só renderiza se o usuário logado for ADMINISTRADOR */}
          {role === 'ADMINISTRADOR' && (
            <button
              onClick={() => navigate('/cadastro/novo')}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 text-sm transition duration-150 uppercase shadow-md"
            >
              <Plus className="h-4 w-4" />
              Novo Alvo
            </button>
          )}
          
          <button
            onClick={handleLogout}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg font-bold flex items-center gap-2 text-sm transition border border-zinc-700"
            title="Sair do Sistema"
          >
            <LogOut className="h-4 w-4 text-red-500" />
            Sair
          </button>
        </div>
      </div>

      {/* --- SEÇÃO DE CONTROLES E FILTROS TÁTICOS --- */}
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl shadow-md mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          
          {/* Busca por texto livre */}
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar por nome, vulgo ou CPF..."
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              className="w-full bg-zinc-800 text-zinc-100 pl-10 pr-4 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-red-500 transition duration-150 text-sm"
            />
          </div>

          {/* Menus Dropdown */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            
            {/* Filtro de Facções */}
            <div className="w-full sm:w-48">
              <select
                value={filtroFaccao}
                onChange={(e) => setFiltroFaccao(e.target.value)}
                className="w-full bg-zinc-800 text-zinc-100 font-medium px-3 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-red-500 cursor-pointer text-sm uppercase"
              >
                <option value="TODAS">ORGANIZAÇÃO (TODAS)</option>
                <option value="FACÇÃO A">FACÇÃO A</option>
                <option value="FACÇÃO B">FACÇÃO B</option>
                <option value="NENHUMA">SEM FACÇÃO</option>
              </select>
            </div>

            {/* Filtro de Áreas */}
            <div className="w-full sm:w-48">
              <select
                value={filtroArea}
                onChange={(e) => setFiltroArea(e.target.value)}
                className="w-full bg-zinc-800 text-zinc-100 font-medium px-3 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-red-500 cursor-pointer text-sm uppercase"
              >
                <option value="TODAS">ÁREA (TODAS)</option>
                <option value="ARACAJU">ARACAJU</option>
                <option value="SOCORRO">NOSSA SRA. DO SOCORRO</option>
                <option value="ITABAIANA">ITABAIANA</option>
                <option value="ESTÂNCIA">ESTÂNCIA</option>
                <option value="LAGARTO">LAGARTO</option>
              </select>
            </div>

          </div>
        </div>
      </div>

      {/* --- EXIBIÇÃO EM GRID DOS CARDS DOS INVESTIGADOS --- */}
      {investigados.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-zinc-500">
          <ShieldAlert className="h-12 w-12 mx-auto mb-3 text-zinc-600" />
          <p className="font-bold uppercase tracking-wider text-sm">Nenhum alvo localizado nos critérios selecionados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {investigados.map((inv) => (
            <div
              key={inv.id}
              onClick={() => {
                if (role === 'ADMINISTRADOR') {
                  navigate(`/cadastro/${inv.id}`);
                } else {
                  alert("PERMISSÃO NEGADA: Seu perfil (OPERACIONAL) permite apenas a consulta de dados. Alterações são restritas à Inteligência.");
                }
              }}
              className={`bg-zinc-900 border border-zinc-800 p-5 rounded-xl shadow-lg transition duration-150 flex flex-col justify-between ${
                role === 'ADMINISTRADOR' ? 'cursor-pointer hover:border-zinc-700' : 'cursor-default'
              }`}
            >
              {/* Cabeçalho do Card (Foto + Nomes) */}
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-lg bg-zinc-800 border border-zinc-700 flex-shrink-0 overflow-hidden flex items-center justify-center shadow-inner">
                  {inv.foto ? (
                    <img src={inv.foto} alt={inv.nome} className="w-full h-full object-cover" />
                  ) : (
                    <User className="h-8 w-8 text-zinc-600" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="text-zinc-100 font-black text-lg truncate uppercase tracking-wide">
                    {inv.vulgo || "SEM VULGO"}
                  </h4>
                  <p className="text-zinc-400 text-xs font-medium truncate uppercase">
                    {inv.nome}
                  </p>
                  <span className="text-[10px] bg-red-950/40 text-red-400 border border-red-900/40 px-2 py-0.5 rounded font-mono font-bold mt-1.5 inline-block uppercase">
                    {inv.faccao || "NENHUMA"}
                  </span>
                </div>
              </div>

              {/* Corpo do Card (CPF + Endereço) */}
              <div className="mt-4 pt-3 border-t border-zinc-800 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-zinc-400">
                  <span className="font-bold text-zinc-500 uppercase tracking-wider w-10">CPF:</span>
                  <span className="font-mono text-zinc-300">
                    {inv.cpf ? inv.cpf : "NÃO INFORMADO"}
                  </span>
                </div>

                <div className="flex items-start gap-2 text-zinc-400">
                  <span className="font-bold text-zinc-500 uppercase tracking-wider w-10 mt-0.5">LOC:</span>
                  <span className="text-zinc-300 line-clamp-2 uppercase leading-relaxed">
                    {inv.endereco ? inv.endereco : "SEM ENDEREÇO CADASTRADO"}
                  </span>
                </div>
              </div>

              {/* Rodapé do Card (Cidade/Área + Status Colorido) */}
              <div className="mt-4 pt-2 border-t border-zinc-800 flex items-center justify-between text-[11px] font-bold uppercase">
                <span className="text-zinc-500">
                  📍 {inv.area || "NÃO INFORMADA"}
                </span>
                <span className={`px-2 py-0.5 rounded-md ${
                  inv.status?.toUpperCase() === 'PROCURADO' ? 'bg-red-950 text-red-400 border border-red-900/50' :
                  inv.status?.toUpperCase() === 'PRESO' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' :
                  'bg-amber-950 text-amber-400 border border-amber-900/50'
                }`}>
                  {inv.status || "MONITORADO"}
                </span>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};