import React, { useState } from 'react';
import { 
  Users, Award, Briefcase, ShieldCheck, 
  UserCheck, Mail, Phone, Scale, Trash2, 
  X, Camera, Lock, User, Save, ChevronRight
} from 'lucide-react';

const HIERARCHY = {
  id: 'pres',
  name: "Dr. Elcio Beraldo",
  role: "Presidente",
  type: "president",
  photo: "https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0420780722.firebasestorage.app/o/1.1-Uniodonto%2F1.1-Imagens%2FDr.Elcio.png?alt=media&token=1ade4c11-ba33-4ff9-865e-7e19fe095943",
  children: [
    {
      id: 'dir_fin',
      name: "Dr. Luiz Fernando",
      role: "Diretor Financeiro",
      type: "director",
      photo: "https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0420780722.firebasestorage.app/o/1.1-Uniodonto%2F1.1-Imagens%2FDr.LuizFernando.png?alt=media&token=942f6b36-9a6a-4add-8470-13160ce7b4af",
      children: []
    },
    {
      id: 'dir_supt',
      name: "Dr. Mateus José",
      role: "Diretor Superintendente",
      type: "director",
      photo: "https://firebasestorage.googleapis.com/v0/b/gen-lang-client-0420780722.firebasestorage.app/o/1.1-Uniodonto%2F1.1-Imagens%2FDr.Matheus.png?alt=media&token=924d0fcb-129a-4c06-8ffc-19f244545f07",
      children: [
        {
          id: 'ger',
          name: "Janaína Pádua",
          role: "Gerente Uniodonto",
          type: "manager",
          photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
          children: [
            {
              id: 'team_atend',
              name: "Atendimento",
              role: "Secretaria",
              type: "team",
              members: [
                { id: 'at_1', name: "Maria", role: "Atendente", photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200" },
                { id: 'at_2', name: "Gabriela", role: "Atendente", photo: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200" },
                { id: 'at_3', name: "Rafaela", role: "Atendente", photo: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200" },
                { id: 'at_4', name: "Analu", role: "Atendente", photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200" }
              ]
            },
            {
              id: 'team_jur',
              name: "Jurídico",
              role: "Assessoria",
              type: "team",
              members: [
                { id: 'jur_1', name: "Dra. Advogada", role: "Jurídico", photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200" }
              ]
            },
            {
              id: 'team_sgt',
              name: "Serviços Gerais",
              role: "SGT",
              type: "team",
              members: [
                { id: 'sgt_1', name: "Colaboradora 1", role: "SGT", photo: "https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&q=80&w=200" },
                { id: 'sgt_2', name: "Colaboradora 2", role: "SGT", photo: "https://images.unsplash.com/photo-1554151228-14d9def656ec?auto=format&fit=crop&q=80&w=200" }
              ]
            }
          ]
        }
      ]
    }
  ]
};

export default function Hierarquia() {
  const [selectedPerson, setSelectedPerson] = useState<any>(null);

  return (
    <div className="h-full flex flex-col items-center justify-start py-4 overflow-hidden no-scrollbar select-none animate-in fade-in duration-700 relative">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-black text-gray-800 tracking-tight">Estrutura Uniodonto Passos</h1>
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Clique em um colaborador para gerenciar</p>
      </div>

      <div className="flex-1 flex flex-col items-center w-full max-w-6xl pb-20 overflow-y-auto no-scrollbar">
        {/* Nível 1: Presidente */}
        <OrgCard person={HIERARCHY} color="bg-uniodonto-vinho" isMain onSelect={setSelectedPerson} />

        {/* Linha Conectora V1 */}
        <div className="w-px h-8 bg-gray-200" />
        <div className="w-[40%] h-px bg-gray-200" />
        <div className="flex justify-between w-[40%] h-8">
          <div className="w-px h-full bg-gray-200" />
          <div className="w-px h-full bg-gray-200" />
        </div>

        {/* Nível 2: Diretores */}
        <div className="flex justify-center w-full px-4 gap-20">
          <OrgCard person={HIERARCHY.children[0]} color="bg-uniodonto-roxo" onSelect={setSelectedPerson} />
          <OrgCard person={HIERARCHY.children[1]} color="bg-uniodonto-roxo" onSelect={setSelectedPerson} />
        </div>

        {/* Linha Conectora V2 - Da diretoria para a Gerência */}
        <div className="flex flex-col items-center">
            <div className="w-[400px] h-8 flex justify-center items-end relative">
                {/* Linha horizontal unindo os dois diretores */}
                <div className="absolute top-0 w-full h-px bg-gray-200 hidden" /> 
                {/* Linha vertical central descendo */}
                <div className="w-px h-full bg-gray-200" />
            </div>
        </div>

        {/* Nível 3: Gerente */}
        <OrgCard person={HIERARCHY.children[1].children[0]} color="bg-uniodonto-ciano" onSelect={setSelectedPerson} />

        {/* Linha Conectora V3 - Da gerência para as equipes */}
        <div className="w-px h-8 bg-gray-200" />
        <div className="w-[80%] h-px bg-gray-200" />
        <div className="flex justify-between w-[80%] h-8">
            <div className="w-px h-full bg-gray-200" />
            <div className="w-px h-full bg-gray-200" />
            <div className="w-px h-full bg-gray-200" />
        </div>

        {/* Nível 4: Equipes */}
        <div className="flex justify-center gap-8 w-full px-4">
          {HIERARCHY.children[1].children[0].children.map((team: any, idx: number) => (
            <TeamGroup key={idx} team={team} onSelect={setSelectedPerson} />
          ))}
        </div>
      </div>

      {/* Central Management Card (Modal) */}
      {selectedPerson && (
        <div className="absolute inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <ManagementCard person={selectedPerson} onClose={() => setSelectedPerson(null)} />
        </div>
      )}
    </div>
  );
}

function OrgCard({ person, isMain, onSelect }: any) {
  const isPresident = person.type === 'president';
  const isManager = person.type === 'manager';

  return (
    <div 
      onClick={() => onSelect(person)}
      className={`
        relative z-10 w-52 p-4 rounded-3xl border-2 shadow-lg transition-all duration-500 cursor-pointer
        ${isMain ? 'scale-105' : ''}
        ${isPresident ? 'bg-uniodonto-vinho border-uniodonto-vinho text-white' : 
          isManager ? 'bg-white border-uniodonto-ciano text-gray-800 hover:border-uniodonto-vinho' : 
          'bg-white border-uniodonto-roxo text-gray-800 hover:border-uniodonto-vinho'}
        group
      `}
    >
      <div className="flex flex-col items-center text-center gap-2">
        <div className="relative">
          <img 
            src={person.photo} 
            alt={person.name}
            className={`w-24 h-24 rounded-[32px] object-cover shadow-xl border-4 ${isPresident ? 'border-white/30' : 'border-gray-50'}`}
          />
          <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-xl flex items-center justify-center shadow-xl ${isPresident ? 'bg-white text-uniodonto-vinho' : 'bg-white text-gray-400 border border-gray-100'}`}>
            {isPresident && <ShieldCheck size={18} />}
            {person.type === 'director' && <Award size={18} />}
            {isManager && <Briefcase size={18} />}
          </div>
        </div>
        <div>
          <h3 className="text-[12px] font-black leading-tight truncate px-2">{person.name}</h3>
          <p className={`text-[9px] font-bold uppercase tracking-widest mt-1 ${isPresident ? 'text-white/60' : 'text-uniodonto-vinho'}`}>
            {person.role}
          </p>
        </div>
      </div>
    </div>
  );
}

function TeamGroup({ team, onSelect }: any) {
  return (
    <div className="flex flex-col items-center flex-1 max-w-[280px]">
      <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl px-4 py-2 mb-4 w-full text-center">
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">{team.name}</span>
      </div>
      <div className="grid grid-cols-1 gap-2 w-full">
        {team.members.map((member: any, i: number) => (
          <div 
            key={i} 
            onClick={() => onSelect(member)}
            className="bg-white border border-gray-100 p-3 rounded-2xl shadow-sm hover:border-uniodonto-vinho hover:scale-[1.03] transition-all flex items-center gap-3 cursor-pointer group"
          >
            <img 
              src={member.photo} 
              alt={member.name}
              className="w-14 h-14 rounded-2xl object-cover shadow-md flex-shrink-0 border-2 border-gray-50"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-black text-gray-800 truncate leading-none">{member.name}</p>
              <p className="text-[8px] text-gray-400 font-bold uppercase mt-1">{member.role}</p>
            </div>
            <ChevronRight size={14} className="ml-auto opacity-0 group-hover:opacity-40 transition-opacity" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ManagementCard({ person, onClose }: any) {
  return (
    <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-white/20">
      {/* Header */}
      <div className="bg-gradient-to-br from-uniodonto-vinho to-uniodonto-vinho-escuro p-8 flex items-center justify-between">
        <div className="flex items-center gap-5">
          <div className="relative">
            <img 
              src={person.photo} 
              alt={person.name}
              className="w-28 h-28 rounded-[40px] object-cover border-4 border-white/30 shadow-2xl"
            />
            <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-white text-uniodonto-vinho rounded-xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
              <Camera size={16} />
            </button>
          </div>
          <div className="text-white">
            <h2 className="text-xl font-black tracking-tight">{person.name}</h2>
            <p className="text-xs font-bold text-white/60 uppercase tracking-widest">{person.role}</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="w-10 h-10 bg-white/10 text-white rounded-xl flex items-center justify-center hover:bg-white/20 transition-all"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="p-10 space-y-8">
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 ml-1">Configurações de Acesso</label>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-uniodonto-vinho transition-colors" size={18} />
                <input 
                  type="text" 
                  placeholder="Usuário"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/5 focus:border-uniodonto-vinho outline-none transition-all"
                />
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-uniodonto-vinho transition-colors" size={18} />
                <input 
                  type="password" 
                  placeholder="Senha"
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-bold focus:bg-white focus:ring-4 focus:ring-uniodonto-vinho/5 focus:border-uniodonto-vinho outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
               <div className="flex items-center gap-2 mb-2">
                 <Mail size={14} className="text-blue-500" />
                 <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">E-mail Corporativo</span>
               </div>
               <p className="text-xs font-bold text-blue-600">{person.name.toLowerCase().replace(' ', '.')}@uniodonto.com.br</p>
            </div>
            <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100">
               <div className="flex items-center gap-2 mb-2">
                 <Phone size={14} className="text-purple-500" />
                 <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Ramal / Celular</span>
               </div>
               <p className="text-xs font-bold text-purple-600">(35) 99988-7766</p>
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button className="flex-1 bg-uniodonto-vinho text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-uniodonto-vinho/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2">
            <Save size={18} />
            Salvar Alterações
          </button>
          <button className="px-6 bg-gray-50 text-gray-400 py-4 rounded-2xl font-black text-sm hover:bg-gray-100 transition-all">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
