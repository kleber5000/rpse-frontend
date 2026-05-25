import React, { useState, useRef, useEffect } from 'react';
import { Upload, MapPin, Save, ArrowLeft, X, Key } from 'lucide-react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { API_URL } from '../services/config';

interface AtualizarCentroMapaProps {
  coords: [number, number];
}
 
{/*Ajustos para o mapa*/}
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25,41],
  iconAnchor: [12,41]
});
L.Marker.prototype.options.icon = DefaultIcon;

//Componente auxiliar para o mapa
const AtualizarCentroMapa = ({coords}: {coords: [number, number]}) => {
  const map = useMap();

  useEffect(() => {
    if(coords && coords[0] !== 0) {
      map.setView(coords, 15) // move o mapa para as coordenadas com zoom 15
    }
  }, [coords, map]);

  return null;
};


{/*States*/}
const INVESTIGADOS_INICIAIS = [
  { id: 1, nome: "JOÃO DOS SANTOS", vulgo: "NENÉM", cpf: "123", faccao: "CV", area: "Aracaju", foto: null, observacoes: "" },
  { id: 2, nome: "MARCOS OLIVEIRA", vulgo: "MAGRÃO", cpf: "456", faccao: "BDM", area: "Socorro", foto: null, observacoes: "" },
  { id: 3, nome: "ADRIANO SOUZA", vulgo: "DIDI", cpf: "789", faccao: "NENHUMA", area: "Itabaiana", foto: null, observacoes: "" },
];

export const CadastroInvestigado = () => {
  const navigate = useNavigate();

  const role = sessionStorage.getItem('user_role') || 'OPERACIONAL';

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { id } = useParams<{ id: string }>();

  const [imagem, setImagem] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [vulgo, setVulgo] = useState('');
  const [cpf, setCpf] = useState('');
  const [endereco, setEndereco] = useState('');
  const [faccao, setFaccao] = useState('NENHUMA');
  const [area, setArea] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [posicaoMapa, setPosicaoMapa] = useState<[number, number]>([-10.9472, -37.0731]);

  useEffect(() => {
    if(!id || id === 'novo') {
      setNome('');
      setVulgo('');
      setCpf('');
      setFaccao('NENHUMA');
      setArea('');
      setEndereco('');
      setObservacoes('');
      setImagem(null);
      return;
    }

    const buscarInvestigadoNoBanco = async () => {
      try {
        const resposta = await fetch(`${API_URL}/api/investigados/${id}`);

        if(!resposta.ok) {
          throw new Error('Alvo não encontrado no servidor central.');
        }

        const alvo = await resposta.json();

        setNome(alvo.nome || '');
        setVulgo(alvo.vulgo || '');
        setCpf(alvo.cpf || '');
        setFaccao(alvo.faccao || 'NENHUMA');
        setArea(alvo.area || '');
        setEndereco(alvo.endereco || '');
        setObservacoes(alvo.observacoes || '');
        setImagem(alvo.foto || null);
      } catch (error) {
        console.error("Erro ao buscar dados para edição:", error);
        alert("ERRO OPERACIONAL: Não foi possível carregar os dados do alvo para edição.");
        navigate('/consulta');
      }
    };

    buscarInvestigadoNoBanco();
  }, [id, navigate]);

  const handleBoxClick = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagem(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removerImagem = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImagem(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDelete = async () => {
    const confirmar = window.confirm(`ALERTA OPERACIONAL: Deseja realmente excluir permanentemente a ficha de ${vulgo.toUpperCase()} do sistema central?`);

    if(!confirmar) return;

    try {
      const resposta = await fetch(`${API_URL}/api/investigados/${id}`, {
        method: 'DELETE',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });

      if(resposta.status === 204 || resposta.ok) {
        alert("SUCESSO OPERACIONAL: Registro excluído permanentemente do banco de dados.");
        navigate('/consulta');
      } else {
        throw new Error('Falha no servidor ao tentar excluir.');
      }
      
    } catch (error) {
      console.error("Erro ao excluir alvo:", error);
      alert("ERRO DE OPERAÇÂO: Não foi possível excluir o registro.")
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if(!nome.trim() || !vulgo.trim()) {
      alert("ERRO OPERACIONAL: Nome e Vulgo são campos obrigatórios");
      return;
    }

    const dadosInvestigados = {
      nome: nome.toUpperCase(),
      vulgo: vulgo.toUpperCase(),
      cpf,
      faccao,
      area,
      endereco,
      observacoes,
      foto: imagem
    };

    try {
      let URL = `${API_URL}/api/investigados`;
      let metodo = 'POST';

      //Editar alvo
      if(id && id !== 'novo') {
        URL = `${API_URL}/api/investigados/${id}`;
        metodo = 'PUT'
      }

      //Disparar requisição para a API
      const resposta = await fetch(URL, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosInvestigados)
      });

      if(!resposta.ok) {
        throw new Error('Falha ao salvar os dados  no servidor central.');
      }

      alert(`SUCESSO OPERACIONAL: Ficha de ${vulgo.toUpperCase()} atualizada no banco de dados.`);

      navigate('/consulta');
    } catch (error) {
      console.error("Erro ao  conectar com a API:", error);
      alert("ERRO DE CONEXÃO: Não foi possível salvar.")
    }

  };

  //Busca coordenadas do endereço digitado
  const buscarCoordenadasPorEndereco = async (enderecoCompleto: string) => {
    if(!enderecoCompleto.trim()) return;

    try {
      const urlBusca = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(enderecoCompleto + ', Sergipe, Brasil')}&limit=1`;

      const resposta = await fetch(urlBusca);
      const resultado = await resposta.json();

      if(resultado && resultado.length > 0) {
        const lat = parseFloat(resultado[0].lat);
        const lon = parseFloat(resultado[0].lon);

        console.log(`Nova coordenada tática encontrada: Lat ${lat}, Lon ${lon}`);

       setPosicaoMapa([lat, lon]);
      } else {
        console.warn("Endereço não localizado nas bases categóricas locais.");
      }
    } catch (error) {
      console.error("Erro na busca de geolocalização:", error);
    }
  };


  return (
    <div className="min-h-screen bg-black text-white p-6">
      <header className="mb-6 border-b-2 border-red-700 pb-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Link to="/consulta" className="hover:text-yellow-500 transition-colors">
            <ArrowLeft size={24} />
          </Link>
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">
            {id ? `Modificar Ficha: ${vulgo || 'Alvo'}` : 'Cadastrar Novo Investigado'}
          </h2>
        </div>
        <div className="bg-red-700 px-4 py-1 text-xs font-bold uppercase animate-pulse">
          {id ? 'Alteração de Dados' : 'Modo de Edição Crítica'}
        </div>
      </header>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* COLUNA 1: DADOS PESSOAIS */}
        <div className="space-y-6 bg-zinc-900 p-6 border border-zinc-800 shadow-xl">
          <div className="flex gap-6">
            <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
            
            <div 
              onClick={handleBoxClick} 
              className={`w-40 h-52 border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden cursor-pointer flex-shrink-0 ${
                imagem ? 'border-yellow-500' : 'border-zinc-700 text-zinc-500 hover:border-yellow-500'
              }`}
            >
              {imagem ? (
                <>
                  <img src={imagem} alt="Preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={removerImagem} className="absolute top-2 right-2 bg-red-600 p-1 rounded-full text-white z-20 hover:bg-red-500">
                    <X size={14} />
                  </button>
                </>
              ) : (
                <>
                  <Upload size={32} className="mb-2" />
                  <span className="text-[10px] font-bold uppercase text-center px-2 select-none">Upload Foto</span>
                </>
              )}
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-yellow-500 mb-1 uppercase">Nome Completo</label>
                <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white outline-none focus:border-yellow-500" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-yellow-500 mb-1 uppercase">CPF / RG</label>
                <input type="text" value={cpf} onChange={(e) => setCpf(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white outline-none focus:border-yellow-500 font-mono" />
              </div>
                <label className='block text-[10px] font-bold text-yellow-500 mb-1 uppercase'>Endereço / Residencia</label>
                <input type='text' value={endereco} onChange={(e) => setEndereco(e.target.value)} onBlur={() => buscarCoordenadasPorEndereco(endereco)} placeholder='Ex: Av. Beira Mar, 102' className='w-full bg-black border border-zinc-700 p-2 text-sm text-white outline-none focus:border-yellow-500' />
              <div>

              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-yellow-500 mb-1 uppercase">Área</label>
                  <input type="text" value={area} onChange={(e) => setArea(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white outline-none focus:border-yellow-500" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-yellow-500 mb-1 uppercase">Vulgo (Nickname)</label>
                  <input type="text" value={vulgo} onChange={(e) => setVulgo(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-yellow-500 font-bold outline-none focus:border-yellow-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
             <div>
                <label className="block text-[10px] font-bold text-yellow-500 mb-1 uppercase">Facção / Organização Criminosa</label>
                <select value={faccao} onChange={(e) => setFaccao(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white outline-none focus:border-yellow-500">
                  <option value="NENHUMA">SEM FACÇÃO DEFINIDA</option>
                  <option value="CV">CV</option>
                  <option value="PCC">PCC</option>
                  <option value="BDM">BDM</option>
                  <option value="OUTRA">OUTRA</option>
                </select>
             </div>
             <div>
                <label className="block text-[10px] font-bold text-yellow-500 mb-1 uppercase">Observações de Inteligência</label>
                <textarea rows={3} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} className="w-full bg-black border border-zinc-700 p-2 text-sm text-white outline-none focus:border-yellow-500" placeholder="Histórico criminal..." />
             </div>
          </div>
        </div>

        {/* COLUNA 2: MAPA */}
        <div className='space-y-6 bg-zinc-900 p-6 border border-zinc-800 flex flex-col shadow-xl'>
              <h3 className='text-sm font-bold text-yellow-500 uppercase flex items-center gap-2'>
                <MapPin size={16} /> Georreferenciamento de Monitoramento
              </h3>

              {/*Mapa interativo*/}
              <div className='flex-1 min-h-[300px] bg-zinc-800 border border-zinc-700 relative z-10 rounded overflow-hidden'>
                <MapContainer center={posicaoMapa} zoom={13} style={{ height: '100%', width: '100%' }}>
                  <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
                  <AtualizarCentroMapa coords={posicaoMapa} />

                  <Marker position={posicaoMapa}>
                    <Popup>
                      <span className='font-bold text-zinc-900'>Localização do Alvo</span>
                    </Popup>
                  </Marker>
                </MapContainer>
              </div>

              <div className='mt-2 text-[9px] font-mono text-zinc-500 bg-black p-2 border border-zinc-800 uppercase'>
                Status do SIG: Conectado à Base Cartográfica DarkMatter
              </div>
        </div>


        {/*Botão*/}
        <div className='space-y-3 mt-4'>
              <button type='submit' className='w-full bg-yellow-500 hover:bg-yellow-400 text-black font-black py-4 uppercase tracking-widest transition-all active:scale-95'>
                <Save size={20} className='inline mr-2' />
                Salvar Alterações
              </button>

              {id && id !== 'novo' && (
                <button type='button' onClick={handleDelete} className='w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded shadow-lg transition duration-200'>
                  Excluir Ficha
                </button>
              )}
        </div>

      </form>
    </div>
  );
};