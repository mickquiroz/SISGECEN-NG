import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { CheckCircle2, AlertTriangle, XCircle, Activity, Signal, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export interface SummaryData {
    reachability: 'UP' | 'DOWN' | 'UNSTABLE';
    packetLoss: number;
    latency: string;
    interfaceStatus?: string;
    bgpState?: string;
    timestamp: string;
}

interface DeviceOperationalSummaryProps {
    data: SummaryData;
}

export const DeviceOperationalSummary: React.FC<DeviceOperationalSummaryProps> = ({ data }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <Card className="bg-slate-900 border-slate-800 shadow-lg mt-6">
                <CardHeader className="border-b border-slate-800 pb-3">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Activity className="w-5 h-5 text-blue-400" />
                        Device Operational Summary
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Status Card */}
                    <div className="flex flex-col p-3 rounded-lg bg-slate-950/50 border border-slate-800/50">
                        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Reachability</span>
                        <div className="flex items-center gap-2">
                            {data.reachability === 'UP' ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : data.reachability === 'DOWN' ? (
                                <XCircle className="w-5 h-5 text-red-500" />
                            ) : (
                                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                            )}
                            <span className={`font-bold ${data.reachability === 'UP' ? 'text-green-400' :
                                data.reachability === 'DOWN' ? 'text-red-400' : 'text-yellow-400'
                                }`}>
                                {data.reachability}
                            </span>
                        </div>
                    </div>

                    {/* Packet Loss */}
                    <div className="flex flex-col p-3 rounded-lg bg-slate-950/50 border border-slate-800/50">
                        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Packet Loss</span>
                        <div className="flex items-center gap-2">
                            <Signal className="w-5 h-5 text-slate-400" />
                            <span className="font-bold text-slate-200">
                                {data.packetLoss}%
                            </span>
                        </div>
                    </div>

                    {/* Latency */}
                    <div className="flex flex-col p-3 rounded-lg bg-slate-950/50 border border-slate-800/50">
                        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Avg Latency</span>
                        <div className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-yellow-500/80" />
                            <span className="font-bold text-slate-200">
                                {data.latency}
                            </span>
                        </div>
                    </div>

                    {/* Protocol / Interface Status */}
                    <div className="flex flex-col p-3 rounded-lg bg-slate-950/50 border border-slate-800/50">
                        <span className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-1">Protocol/Intf</span>
                        <div className="flex items-center gap-2">
                            <Activity className="w-5 h-5 text-purple-400" />
                            <span className="font-bold text-slate-200 text-sm truncate" title={data.interfaceStatus || data.bgpState || 'N/A'}>
                                {data.interfaceStatus || data.bgpState || 'N/A'}
                            </span>
                        </div>
                    </div>

                </CardContent>
            </Card>
        </motion.div>
    );
};
