import { Clock, MapPin, SmilePlus, ShieldCheck, Users, Banknote } from 'lucide-react';

export default function Beneficios() {
  const beneficios = [
    {
      icon: <Users size={32} className="text-uniodonto-primary" />,
      title: 'Mais de 60 Cirurgiões-Dentistas',
      desc: 'Ampla rede de profissionais cooperados à sua disposição.',
    },
    {
      icon: <MapPin size={32} className="text-uniodonto-primary" />,
      title: 'Atendimento Regional',
      desc: 'Abrangência em Passos, Itaú de Minas e São Sebastião do Paraíso.',
    },
    {
      icon: <Clock size={32} className="text-uniodonto-primary" />,
      title: 'Urgência 24 Horas',
      desc: 'Atendimento garantido em casos de emergência a qualquer hora.',
    },
    {
      icon: <ShieldCheck size={32} className="text-uniodonto-primary" />,
      title: 'Cobertura Completa',
      desc: 'Planos com cobertura completa segundo o ROL exigido pela ANS.',
    },
    {
      icon: <SmilePlus size={32} className="text-uniodonto-primary" />,
      title: 'Diferenciais do Cooperativismo',
      desc: 'O dentista é o dono do negócio, garantindo um atendimento mais humano e focado na qualidade.',
    },
    {
      icon: <Banknote size={32} className="text-uniodonto-primary" />,
      title: 'Melhor Custo-Benefício',
      desc: 'Planos acessíveis com alto padrão de qualidade para você e sua empresa.',
    },
  ];

  return (
    <div className="min-h-full bg-white pb-24">
      <div className="bg-uniodonto-primary text-white py-8 px-6 rounded-b-3xl shadow-md mb-6">
        <h1 className="text-2xl font-bold mb-2">Por que Uniodonto?</h1>
        <p className="text-purple-200 text-sm">Conheça os benefícios de ser um cliente da maior rede odontológica.</p>
      </div>

      <div className="px-4 grid gap-4">
        {beneficios.map((item, index) => (
          <div key={index} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4">
            <div className="bg-uniodonto-bg p-3 rounded-xl flex-shrink-0">
              {item.icon}
            </div>
            <div>
              <h3 className="font-bold text-gray-800 mb-1">{item.title}</h3>
              <p className="text-sm text-uniodonto-neutral leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
