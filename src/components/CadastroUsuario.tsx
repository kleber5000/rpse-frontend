import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus } from 'lucide-react';

export const CadastroUsuario = () => {

    const navigate = useNavigate();

    const handleCadastro = (e:React.FormEvent) => {
        e.preventDefault();
        alert("Solicitação de acesso enviada para aprovação.");
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 relative bg-cover bg-center bg-no-repeat" style={{backgroundImage: `url('/background.png')`}}>
            {/*Detalhe estético - Grid de fundo*/}
            <div className="absolute inset-0 bg-[radial-gradient(#272727a_1px, transparent_1px)] [background-size:20px_20px] opacity-20"></div>
            <div className="relative z-10 w-full max-w-md bg-white shadow-2x1">
                {/*Cabeçalho amarelo*/}
                <div className="bg-yellow-500 p-4 text-center border-b-4 border-black">
                    <h2 className="text-black font-black text-lg uppercase tracking-widest">Cadastro de Novo Usuário</h2>
                </div>

                {/*Formulario*/}
                <form onSubmit={handleCadastro} className="p-8 space-y-4">
                    <div>
                        <label className="block text-[10px] font-black text-zinc-500 uppercase mb-1">Nome Completo</label>
                        <input required type="text" className="w-full border-2 border-zinc-200 p-2 focus:border-yellow-500 outline-none transition-colors text-black font-semibold" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-black text-zinc-500 uppercase mb-1">Matrícula</label>
                            <input required type="text" className="w-full border-2 border-zinc-200 p-2 focus:border-yellow-500 outline-none transition-colors text-black font-semibold" />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-zinc-500 uppercase mb-1">Unidade</label>
                            <select className="w-full border-2 border-zinc-200 p-2 focus:border-yellow-500 outline-none transition-colors text-black font-semibold">
                                <option>BPRP</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-zinc-500 uppercase mb-1">Nova Senha</label>
                        <input required type="password" className="w-full border-2 border-zinc-200 p-2 focus:border-yellow-500 outline-none transition-colors text-black" />
                    </div>

                    <div>
                        <label className="block text-[10px] font-black text-sinc-500 uppercase mb-1">Confirmar Senha</label>
                        <input required type="password" className="w-full border-2 border-zinc-200 p-2 focus:border-yellow-500 outline-none transition-colors text-black" />
                    </div>
                    <div className="pt-4 space-y-3">
                        <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3 uppercase tracking-widest shadow-lg transition-all active:scale-95">
                            Cadastrar
                        </button>
                        <button type="button" onClick={() => navigate('/')} className="w-full flex items-center justify-center gap-2 text-zinc-400 hover:text-black transition-colors text-[10px] font-bold uppercase">
                            <ArrowLeft size={14} />
                        </button>
                    </div>
                </form>
            </div>

            {/*Marca dagua do canto*/}
            <div className="mt-8 opacity-10 grayscale">
                <img src="/logo.png" alt="" className="w-12 h-12" />
            </div>
        </div>
    );

};