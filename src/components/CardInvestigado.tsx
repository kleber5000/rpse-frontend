import React from "react";
import { User, MapPin} from 'lucide-react';

interface InvestigadoProps {
    nome: string;
    vulgo: string;
    faccao: string;
}

export const CardInvestigado = ({ nome, vulgo, faccao }: InvestigadoProps) => {
    return (
        <div className="bg-pm-gray border-t-4 border-pm-yellow p-4 flex flex-col items-center hover:scale-105 transition-transform cursor-pointer shadow-lg">
            <div className="w-24 h-32 bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-3 overflow-hidden">
                {/*Placeholder para a foto do investigado*/}
                <User size={48} className="text-zinc-600" />
            </div>
            <div className="text-center w-full">
                <h3 className="font-bold text-sm uppercase truncate">{nome}</h3>
                <p className="text-pm-yellow font-black text-xs uppercase tracking-tighter">{vulgo}</p>
                <div className="mt-2 pt-2 border-t border-zinc-800 w-full flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                    <span>{faccao}</span>
                    <MapPin size={12} />
                </div>
            </div>
        </div>
    );
};