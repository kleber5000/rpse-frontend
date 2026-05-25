import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { Lock, Shield, User } from 'lucide-react';
import { API_URL } from "../services/config";

export const Login = () => {
    const [matricula, setMatricula] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);

        try {
            const resposta = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({matricula, senha})
            });

            if(!resposta.ok) {
                const mensagemErro = await resposta.text();
                throw new Error(mensagemErro || 'Falha na autenticação.');
            }

            const dadosUsuario = await resposta.json();

            //Grava os dados na sessão segura
            sessionStorage.setItem('user_nome', dadosUsuario.nome);
            sessionStorage.setItem('user_role', dadosUsuario.perfil);
            sessionStorage.setItem('user_matricula', dadosUsuario.matricula);

            navigate('/consulta');
        } catch (err: any) {
            setErro(err.message || 'Erro ao conectar com o servidor central.');
        } finally {
            setCarregando(false);
        }
    };

    return (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 relative bg-cover bg-center bg-no-repeat" style={{backgroundImage:`url(/background.png)`}}>
            <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl">
                <div className="mb-6 flex flex-col items-center">
                    <img src="/logo.png" alt="Logo" className="h-24 w-24 object-contain drop-shadow-[0_4px_12px_rgba(239,68,68,0.3)] border border-zinc-800/50 p-2 rounded-full bg-zinc-900/60" />
                </div>

                {/*Cabeçalho*/}
                <div className="flex flex-col intem-center mb-8">
                    <div className="bg-yellow-950/40 p-4 rounded-full border border-red-900/50 text-yellow-500 mb-3">
                        <Shield className="h-8 w-8" />
                    </div>
                    <h2 className="text-xl font-black tracking-wider text-zinc-100 uppercase">Acesso ao Sistema</h2>
                    <p className="text-zinc-500 text-xs font-medium uppercase mt-1">Controle de Inteligência Operacional</p>
                </div>

                {/*Erro de Autenticação*/}
                {erro && (
                    <div className="bg-red-950/50 border border-red-900/50 text-red-400 text-sm p-3 rounded-lg mb-4 text-center font-semibold">
                        {erro}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    {/*Matricula*/}
                    <div>
                        <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">Matrícula</label>
                        <div className="relative">
                            <User className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                            <input type="text" required value={matricula} onChange={(e) => setMatricula(e.target.value)} placeholder="Digite sua matrícula" className="w-full bg-zinc-800 text-zinc-100 pl-10 pr-4 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-red-500 transition" />
                        </div>
                    </div>

                    {/*Senha*/}
                    <div>
                        <label className="block text-zinc-400 text-xs font-bold uppercase mb-1.5">Senha de Acesso</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-zinc-500" />
                            <input type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="********" className="w-full bg-zinc-800 text-zinc-100 pl-10 pr-4 py-2 rounded-lg border border-zinc-700 focus:outline-none focus:border-red-500 transition" />
                        </div>
                    </div>

                    {/*Botão de Entrar*/}
                    <button type="submit" disabled={carregando} className="w-full bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 text-white font-bold py-2.5 px-4 rounded-lg shadow-md transition duration-200 mt-2uppercase tracking-wider text-sm">
                        {carregando ? 'Autenticando...' : 'Entrar no Sistema'}
                    </button>
                </form>

            </div>
        </div>
    );
};