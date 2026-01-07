import { useState, useEffect, useRef } from 'react';
import { Terminal, Play } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { executePlaybook } from '../services/api';
import { cn } from '../lib/utils';
import { DeviceOperationalSummary, type SummaryData } from '../components/playbooks/DeviceOperationalSummary';
import { AiOperationalAnalysis, type AiAnalysisData } from '../components/playbooks/AiOperationalAnalysis';
import { Clock, StopCircle, RefreshCw, Activity, Zap } from 'lucide-react';

interface MonitoredTarget {
    id: string;
    targetInput: string;
    resolvedIp: string; // For now assuming 1:1 or resolved
    playbookId: string;
    intervalMinutes: number;
    lastExecution: number | null;
    status: 'ACTIVE' | 'STOPPED';
    metrics: {
        reachability: 'UP' | 'DOWN' | 'UNKNOWN';
        packetLoss: number;
        latency: string;
        interfaceStatus?: string;
    };
    logs: string[]; // Keep last execution logs
}

const PLAYBOOKS = [
    { id: 'PING_BASIC', name: 'Ping Connectivity Check', description: 'Realiza 5 pings ICMP al nodo objetivo.' },
    { id: 'TRACE_ROUTE', name: 'Traceroute Path Analysis', description: 'Traza la ruta completa L3 hacia el destino.' },
    { id: 'SHOW_INT', name: 'Show Interface Status', description: 'Muestra estado y contadores de interfaces.' },
    { id: 'CHECK_BGP', name: 'Check BGP Neighbors', description: 'Verifica estado de vecindad BGP.' },
];

export default function PlaybooksPage() {
    const [target, setTarget] = useState('');
    const [selectedPlaybook, setSelectedPlaybook] = useState(PLAYBOOKS[0].id);
    const [logs, setLogs] = useState<string[]>([]);
    const [status, setStatus] = useState<'IDLE' | 'RUNNING' | 'COMPLETED' | 'ERROR'>('IDLE');

    // Execution Mode State
    const [executionMode, setExecutionMode] = useState<'ONE_TIME' | 'PROACTIVE'>('ONE_TIME');
    const [monitoringInterval, setMonitoringInterval] = useState<number>(1);
    const [monitoringDuration, setMonitoringDuration] = useState<'CONTINUOUS' | 'LIMITED'>('CONTINUOUS'); // Placeholder for now
    const [monitoredTargets, setMonitoredTargets] = useState<MonitoredTarget[]>([]);


    // New State for Operational Sections
    const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
    const [aiAnalysis, setAiAnalysis] = useState<AiAnalysisData | null>(null);
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll logs
    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    const generateSummary = (finalLogs: string[]): SummaryData => {
        // Mock parsing logic based on logs
        const isUp = !finalLogs.some(l => l.includes('100% packet loss') || l.includes('unreachable'));
        const packetLossMatch = finalLogs.find(l => l.includes('packet loss'))?.match(/(\d+)% packet loss/);

        return {
            reachability: isUp ? 'UP' : 'DOWN',
            packetLoss: packetLossMatch ? parseInt(packetLossMatch[1]) : (isUp ? 0 : 100),
            latency: isUp ? '12ms' : 'N/A',
            interfaceStatus: selectedPlaybook === 'SHOW_INT' ? 'GigabitEthernet0/1 (UP)' : undefined,
            bgpState: selectedPlaybook === 'CHECK_BGP' ? 'Established (10.20.30.1)' : undefined,
            timestamp: new Date().toLocaleTimeString()
        };
    };

    const generateAiAnalysis = async (summary: SummaryData): Promise<AiAnalysisData> => {
        // Simulate AI Latency
        await new Promise(r => setTimeout(r, 1500));

        if (summary.reachability === 'DOWN') {
            return {
                status: 'Non-Operational',
                severity: 'NOC',
                findings: [
                    'Device is completely unreachable via ICMP.',
                    'Potential Layer 1/2 outage or upstream routing failure.',
                    'Last known state was stable 15 mins ago.'
                ],
                recommendations: [
                    'Check uplink interface status on neighboring switch.',
                    'Verify power status via out-of-band management.',
                    'Escalate to Field Ops if remote remediation fails.'
                ]
            };
        }

        return {
            status: 'Operational',
            severity: 'N1',
            findings: [
                'Device is reachable with nominal latency.',
                'No significant packet loss detected.',
                'Interface logic state matches configuration.'
            ],
            recommendations: [
                'No immediate action required.',
                'Continue monitoring for intermittent jitter.',
                'Verify traffic throughput graphs for anomalies.'
            ]
        };
    };

    const handleRun = async () => {
        if (!target) return;

        if (executionMode === 'PROACTIVE') {
            // Add to monitoring list
            const newTarget: MonitoredTarget = {
                id: Date.now().toString(),
                targetInput: target,
                resolvedIp: target, // TODO: Implement resolution if needed
                playbookId: selectedPlaybook,
                intervalMinutes: monitoringInterval,
                lastExecution: null,
                status: 'ACTIVE',
                metrics: {
                    reachability: 'UNKNOWN',
                    packetLoss: 0,
                    latency: '-',
                },
                logs: []
            };
            setMonitoredTargets(prev => [...prev, newTarget]);
            return;
        }

        // ONE_TIME STANDARD EXECUTION
        setStatus('RUNNING');
        setLogs([`> Initializing playbook ${selectedPlaybook}...`, `> Target: ${target}`, '> Connecting to proxy...']);
        setSummaryData(null);
        setAiAnalysis(null);

        try {
            await executeOneTime(selectedPlaybook, target, setLogs, setStatus, setSummaryData, setAiAnalysis);
        } catch (e: any) {
            console.error("Execution failed", e);
            setLogs(prev => [...prev, `> ERROR: Communication failure with backend.`, `> Details: ${e.message}`]);
            setStatus('ERROR');
        }
    };

    // Refactored execution logic for reuse
    const executeOneTime = async (
        playbookId: string,
        targetIp: string,
        setLogFn: (logs: any) => void,
        setStatusFn: (s: any) => void,
        setSummaryFn?: (d: any) => void,
        setAiFn?: (d: any) => void
    ) => {
        // Call Backend API
        const response = await executePlaybook({
            playbookId: playbookId,
            target: targetIp
        });

        // Handle Response
        let finalLogs: string[] = [];
        if (response.logs) {
            finalLogs = typeof response.logs === 'string'
                ? response.logs.split('\n')
                : response.logs;
            setLogFn(finalLogs);
        }

        if (response.status === 'ERROR') {
            setStatusFn('ERROR');
            throw new Error(response.error || 'Unknown error');
        } else {
            setStatusFn('COMPLETED');

            const syntheticLogs = [
                `> Target: ${targetIp}`,
                ...finalLogs
            ];

            const summary = generateSummary(syntheticLogs);
            if (setSummaryFn) setSummaryFn(summary);
            // Only run AI analysis for main console execution to avoid noise in monitoring
            if (setAiFn) {
                generateAiAnalysis(summary).then(analysis => setAiFn(analysis));
            }
            return summary;
        }
    };

    // Monitoring Loop
    useEffect(() => {
        const intervalId = setInterval(async () => {
            const now = Date.now();

            // Iterate over targets that are ACTIVE and due for execution
            for (const t of monitoredTargets) {
                if (t.status === 'STOPPED') continue;

                const lastRun = t.lastExecution || 0;
                const nextRun = lastRun + (t.intervalMinutes * 60 * 1000);

                if (now >= nextRun) {
                    console.log(`[Monitoring] Running detection for ${t.targetInput}`);

                    try {
                        // We do NOT update the main console logs here to avoid clutter
                        // We run it "silently" and update the target's metrics

                        const response = await executePlaybook({
                            playbookId: t.playbookId,
                            target: t.resolvedIp
                        });

                        let runLogs: string[] = [];
                        if (response.logs) {
                            runLogs = typeof response.logs === 'string' ? response.logs.split('\n') : response.logs;
                        }

                        // Parse metrics
                        const summary = generateSummary(runLogs);

                        setMonitoredTargets(prev => prev.map(pt => {
                            if (pt.id !== t.id) return pt;
                            return {
                                ...pt,
                                lastExecution: now,
                                logs: runLogs,
                                metrics: {
                                    reachability: summary.reachability === 'UP' ? 'UP' : 'DOWN',
                                    packetLoss: summary.packetLoss,
                                    latency: summary.latency,
                                    interfaceStatus: summary.interfaceStatus
                                }
                            };
                        }));

                    } catch (e) {
                        console.error("Monitoring run failed", e);
                        // Optionally mark as degraded or update logs
                    }
                }
            }
        }, 5000); // Check every 5s

        return () => clearInterval(intervalId);
    }, [monitoredTargets]);

    const stopMonitoring = (id: string) => {
        setMonitoredTargets(prev => prev.map(t => t.id === id ? { ...t, status: 'STOPPED' } : t));
    };

    const runImmediate = async (t: MonitoredTarget) => {
        // Force run logic could go here, or just reset lastExecution to 0 to trigger loop
        // For better UX, let's run immediately and update
        console.log("Force running", t.targetInput);
        // setLastExecution to 0 ensures it gets picked up by the loop immediately or we can call function directly
        // Let's just reset the timer for the loop to pick it up on next tick
        setMonitoredTargets(prev => prev.map(pt => pt.id === t.id ? { ...pt, lastExecution: 0 } : pt));
    };

    return (
        <div className="p-6 max-w-7xl mx-auto h-[calc(100vh-2rem)] flex flex-col">
            <div className="mb-6">
                <h1 className="text-3xl font-bold flex items-center gap-3">
                    <Terminal className="w-8 h-8 text-primary" />
                    Playbook Runner
                </h1>
                <p className="text-muted-foreground">Ejecute diagnósticos automatizados sobre elementos de red.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Controls */}
                <Card className="lg:col-span-1 flex flex-col h-fit">
                    <CardHeader>
                        <CardTitle>Configuración</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            {/* Execution Mode Selector */}
                            <div className="bg-slate-900/50 p-1 rounded-lg flex">
                                <button
                                    className={cn(
                                        "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
                                        executionMode === 'ONE_TIME' ? "bg-primary text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                                    )}
                                    onClick={() => setExecutionMode('ONE_TIME')}
                                >
                                    Diagnóstico Único
                                </button>
                                <button
                                    className={cn(
                                        "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
                                        executionMode === 'PROACTIVE' ? "bg-primary text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                                    )}
                                    onClick={() => setExecutionMode('PROACTIVE')}
                                >
                                    Monitoreo Proactivo
                                </button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Objetivo (IP / Código)</label>
                                <Input
                                    placeholder={executionMode === 'PROACTIVE' ? "Ex: 10.20.30.40" : "Ex: 10.20.30.40"}
                                    value={target}
                                    onChange={(e) => setTarget(e.target.value)}
                                />
                            </div>

                            {/* Proactive Options */}
                            {executionMode === 'PROACTIVE' && (
                                <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Intervalo (Min)</label>
                                        <select
                                            className="w-full h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                            value={monitoringInterval}
                                            onChange={(e) => setMonitoringInterval(Number(e.target.value))}
                                        >
                                            {[1, 5, 10, 15, 30, 60].map(m => (
                                                <option key={m} value={m} className="bg-slate-900">{m} min</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Duración</label>
                                        <select
                                            className="w-full h-10 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                            value={monitoringDuration}
                                            onChange={(e) => setMonitoringDuration(e.target.value as any)}
                                        >
                                            <option value="CONTINUOUS" className="bg-slate-900">Continuo</option>
                                            <option value="LIMITED" className="bg-slate-900">1 Hora (Testing)</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Seleccionar Playbook</label>
                            <div className="space-y-2">
                                {PLAYBOOKS.map((pb) => (
                                    <div
                                        key={pb.id}
                                        onClick={() => setSelectedPlaybook(pb.id)}
                                        className={cn(
                                            "p-3 rounded-lg border cursor-pointer transition-all hover:bg-accent",
                                            selectedPlaybook === pb.id ? "border-primary bg-primary/10 ring-1 ring-primary/20" : "border-border"
                                        )}
                                    >
                                        <div className="font-medium">{pb.name}</div>
                                        <div className="text-xs text-muted-foreground">{pb.description}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Button
                            onClick={handleRun}
                            disabled={status === 'RUNNING' || !target}
                            className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20"
                        >
                            {executionMode === 'PROACTIVE' ? 'Agregar a Monitoreo' : (status === 'RUNNING' ? 'Ejecutando...' : 'Ejecutar Diagnóstico')}
                            {!status.includes('RUNNING') && <Play className="w-5 h-5 ml-2 fill-current" />}
                        </Button>
                    </CardContent>
                </Card>

                {/* Active Monitoring Targets Panel (Only Visible if items exist) */}
                {monitoredTargets.length > 0 && (
                    <Card className="lg:col-span-1 flex flex-col h-fit lg:mt-6 animate-in hover:shadow-primary/5 transition-all">
                        <CardHeader className="py-3">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Activity className="w-4 h-4 text-green-400" />
                                Active Monitoring Targets
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-800">
                                {monitoredTargets.map(t => (
                                    <div key={t.id} className="p-3 hover:bg-slate-900/50 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <div className="font-mono font-bold text-sm text-blue-400">{t.targetInput}</div>
                                                <div className="text-xs text-slate-500">{t.playbookId} • {t.intervalMinutes}m</div>
                                            </div>
                                            <Badge variant={t.status === 'ACTIVE' ? 'success' : 'secondary'} className="text-[10px] px-1.5 h-5">
                                                {t.status}
                                            </Badge>
                                        </div>

                                        <div className="grid grid-cols-3 gap-2 text-xs mb-3 bg-slate-950/50 p-2 rounded border border-slate-800/50">
                                            <div className="text-center">
                                                <div className="text-slate-500 mb-0.5">Reach</div>
                                                <div className={cn("font-bold", t.metrics.reachability === 'UP' ? 'text-green-400' : t.metrics.reachability === 'DOWN' ? 'text-red-400' : 'text-slate-400')}>
                                                    {t.metrics.reachability}
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-slate-500 mb-0.5">Loss</div>
                                                <div className={cn("font-bold", t.metrics.packetLoss > 0 ? 'text-red-400' : 'text-slate-300')}>
                                                    {t.metrics.packetLoss}%
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-slate-500 mb-0.5">Latency</div>
                                                <div className="text-slate-300 font-mono">{t.metrics.latency}</div>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-center text-xs">
                                            <span className="text-slate-600">
                                                Last: {t.lastExecution ? new Date(t.lastExecution).toLocaleTimeString() : 'Pending...'}
                                            </span>
                                            <div className="flex gap-1">
                                                <Button size="sm" variant="ghost" className="h-6 w-6 p-0 hover:bg-slate-800" onClick={() => runImmediate(t)} title="Run Immediate">
                                                    <Zap className="w-3.5 h-3.5 text-yellow-500" />
                                                </Button>
                                                <Button size="sm" variant="ghost" className="h-6 w-6 p-0 hover:bg-slate-800" onClick={() => stopMonitoring(t.id)} title="Stop">
                                                    <StopCircle className="w-3.5 h-3.5 text-red-500" />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Right Panel Container */}
                <div className="lg:col-span-2 flex flex-col gap-0 overflow-y-auto pr-2 pb-10">

                    {/* Console / Output */}
                    <Card className="flex flex-col bg-slate-950 border-slate-800 shadow-inner min-h-[400px]">
                        <CardHeader className="border-b border-slate-800 bg-slate-900/50 flex flex-row items-center justify-between py-3">
                            <div className="flex items-center gap-2">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
                                    <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50" />
                                    <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50" />
                                </div>
                                <span className="text-sm font-mono text-slate-400 ml-2">Console Output</span>
                            </div>
                            {status !== 'IDLE' && (
                                <Badge variant={status === 'COMPLETED' ? 'success' : status === 'ERROR' ? 'destructive' : 'secondary'} className="animate-in fade-in zoom-in">
                                    {status}
                                </Badge>
                            )}
                        </CardHeader>
                        <CardContent className="flex-1 p-4 font-mono text-sm overflow-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                            {logs.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
                                    <Terminal className="w-16 h-16 opacity-20" />
                                    <p>Esperando ejecución...</p>
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    {logs.map((log, i) => (
                                        <div key={i} className="text-slate-300 border-l-2 border-transparent pl-2 hover:border-slate-700 hover:bg-slate-900/50 transition-colors">
                                            <span className="text-slate-600 mr-2">[{new Date().toLocaleTimeString()}]</span>
                                            {log}
                                        </div>
                                    ))}
                                    {status === 'RUNNING' && <div className="animate-pulse text-primary">_</div>}
                                    <div ref={logsEndRef} />
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Dynamic Sections */}
                    {summaryData && <DeviceOperationalSummary data={summaryData} />}
                    {aiAnalysis && <AiOperationalAnalysis data={aiAnalysis} />}

                </div>
            </div>
        </div>
    );
}
