import React from 'react';
import { Info, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CRMNotice() {
    return (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 my-4">
            <div className="flex items-start gap-3">
                <Info className="text-blue-500 shrink-0 mt-0.5" size={20} />
                <div>
                    <h4 className="font-bold text-blue-900 mb-1">📋 Sistema de CRM Integrado</h4>
                    <p className="text-sm text-blue-800 leading-relaxed mb-3">
                        Seus dados serão registrados em nosso sistema de gestão de relacionamento (CRM)
                        para que um consultor especializado possa entrar em contato com você em breve.
                    </p>

                    <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-2 text-sm text-blue-800">
                            <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                            <span>Seus dados estão seguros e protegidos por LGPD</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-blue-800">
                            <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                            <span>Um consultor entrará em contato em até 24h</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-blue-800">
                            <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                            <span>Você pode desistir a qualquer momento</span>
                        </div>
                    </div>

                    <Link
                        to="/politica-privacidade"
                        className="text-sm font-semibold text-purple-600 hover:text-purple-800 transition-colors inline-block mt-1"
                    >
                        Leia nossa política de privacidade
                    </Link>
                </div>
            </div>
        </div>
    );
}
