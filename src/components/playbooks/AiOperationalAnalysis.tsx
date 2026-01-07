import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Bot, AlertOctagon, CheckCircle, Info, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { Badge } from '../ui/Badge';

export interface AiAnalysisData {
    status: 'Operational' | 'Partially Operational' | 'Non-Operational';
    severity: 'N1' | 'N2' | 'NOC' | 'N3';
    findings: string[];
    recommendations: string[];
}

interface AiOperationalAnalysisProps {
    data: AiAnalysisData;
}

export const AiOperationalAnalysis: React.FC<AiOperationalAnalysisProps> = ({ data }) => {

    const getSeverityColor = (sev: string) => {
        switch (sev) {
            case 'N1': return 'bg-blue-500/20 text-blue-400 border-blue-500/50';
            case 'N2': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50';
            case 'NOC': return 'bg-orange-500/20 text-orange-400 border-orange-500/50';
            case 'N3': return 'bg-red-500/20 text-red-400 border-red-500/50';
            default: return 'bg-slate-500/20 text-slate-400 border-slate-500/50';
        }
    };

    const getStatusIcon = (status: string) => {
        if (status === 'Operational') return <CheckCircle className="w-5 h-5 text-green-400" />;
        if (status === 'Non-Operational') return <AlertOctagon className="w-5 h-5 text-red-400" />;
        return <Info className="w-5 h-5 text-yellow-400" />;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
        >
            <Card className="bg-slate-900/80 border-purple-500/30 shadow-lg shadow-purple-900/10 mt-6 relative overflow-hidden">
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <CardHeader className="border-b border-purple-500/20 pb-3 flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg text-purple-100">
                        <Bot className="w-6 h-6 text-purple-400" />
                        AI Operational Analysis
                    </CardTitle>
                    <div className="flex gap-2">
                        <Badge variant="outline" className={`${getSeverityColor(data.severity)} border`}>
                            {data.severity === 'N1' ? 'N1 - Monitoring' :
                                data.severity === 'N2' ? 'N2 - Tech Action' :
                                    data.severity === 'NOC' ? 'NOC - Incident' : 'N3 - Vendor Esc.'}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-6 relative z-10">

                    {/* Status Section */}
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-950/40 border border-slate-800/60">
                        {getStatusIcon(data.status)}
                        <div>
                            <span className="text-xs text-slate-400 font-bold uppercase block">Predicted Status</span>
                            <span className={`font-semibold ${data.status === 'Operational' ? 'text-green-400' :
                                data.status === 'Non-Operational' ? 'text-red-400' : 'text-yellow-400'
                                }`}>
                                {data.status}
                            </span>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        {/* Findings */}
                        <div>
                            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                                <Info className="w-4 h-4 text-blue-400" /> Key Findings
                            </h4>
                            <ul className="space-y-2">
                                {data.findings.map((f, i) => (
                                    <li key={i} className="text-sm text-slate-400 flex gap-2 items-start">
                                        <span className="text-blue-500/50 mt-1">•</span>
                                        {f}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Recommendations */}
                        <div>
                            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4 text-green-400" /> Recommendations
                            </h4>
                            <ul className="space-y-2">
                                {data.recommendations.map((r, i) => (
                                    <li key={i} className="text-sm text-slate-400 flex gap-2 items-start">
                                        <span className="text-green-500/50 mt-1">→</span>
                                        {r}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                </CardContent>
            </Card>
        </motion.div>
    );
};
