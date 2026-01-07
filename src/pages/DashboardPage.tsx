import { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { Activity, AlertTriangle, CheckCircle, Server } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Modal from '../components/ui/Modal';
import axios from 'axios';
import { motion } from 'framer-motion';

// Mock data fallback
const MOCK_DATA = {
    kpi: { totalServices: 1250, criticalServices: 45, totalNodes: 3400, playbooksToday: 153, criticalServicesList: [] },
    charts: {
        byServiceType: [
            { name: 'Fibra', value: 800 },
            { name: 'Radio', value: 300 },
            { name: 'Cobre', value: 150 },
        ],
        byCommune: [
            { name: 'Santiago', value: 600 },
            { name: 'Las Condes', value: 200 },
            { name: 'Maipú', value: 150 },
        ],
        executions: [
            { time: '08:00', count: 20 },
            { time: '12:00', count: 50 },
            { time: '16:00', count: 30 },
        ]
    }
};

const COLORS = ['#3b82f6', '#ef4444', '#eab308', '#22c55e', '#a855f7', '#64748b'];

export default function DashboardPage() {
    const [data, setData] = useState<any>(null);
    const [activeModal, setActiveModal] = useState<string | null>(null);
    const [modalData, setModalData] = useState<any[]>(null);
    const [loadingModal, setLoadingModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        // Fetch stats
        axios.get('http://localhost:3000/api/dashboard/stats')
            .then(res => setData(res.data))
            .catch(() => setData(MOCK_DATA)); // Fallback
    }, []);

    const openServicesModal = async () => {
        setActiveModal('services');
        setLoadingModal(true);
        try {
            const res = await axios.get('http://localhost:3000/api/services?limit=100');
            setModalData(res.data);
        } catch (e) {
            console.error(e);
            setModalData([]);
        } finally {
            setLoadingModal(false);
        }
    };

    const openNodesModal = async () => {
        setActiveModal('nodes');
        setLoadingModal(true);
        try {
            const res = await axios.get('http://localhost:3000/api/nodes');
            // Mocking status/capacity if missing
            const enriched = res.data.map((n: any) => ({
                ...n,
                status: 'Online',
                capacity: Math.floor(Math.random() * 40) + 60 + '%' // Mock capacity
            }));
            setModalData(enriched);
        } catch (e) {
            setModalData([]);
        } finally {
            setLoadingModal(false);
        }
    };

    const openHistoryModal = async () => {
        setActiveModal('history');
        setLoadingModal(true);
        try {
            const res = await axios.get('http://localhost:3000/api/playbooks/history');
            setModalData(res.data);
        } catch (e) {
            setModalData([]);
        } finally {
            setLoadingModal(false);
        }
    };

    const openCriticalModal = () => {
        setActiveModal('critical');
        setModalData(data?.kpi?.criticalServicesList || []);
    };

    const closeModal = () => {
        setActiveModal(null);
        setModalData(null);
        setSearchTerm("");
    };

    if (!data) return <div className="p-8 text-slate-400">Cargando dashboard...</div>;

    // Filter logic for services modal
    const filteredModalData = activeModal === 'services' && searchTerm
        ? modalData?.filter(item =>
            item.serviceCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.clientName?.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : modalData;

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent underline decoration-wavy decoration-slate-600 underline-offset-8">
                    Resumen Operativo
                </h1>
            </motion.div>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div onClick={openServicesModal} className="cursor-pointer group">
                    <KPICard title="Total Servicios" value={data.kpi.totalServices} icon={Activity} color="text-blue-500 group-hover:scale-110 transition-transform" extraClass="group-hover:ring-2 group-hover:ring-blue-500/50 transition-all" />
                </div>

                <div onClick={openCriticalModal} className="cursor-pointer group">
                    <KPICard
                        title="Incidentes / Inactivos"
                        value={data.kpi.criticalServices}
                        icon={AlertTriangle}
                        color="text-red-500 group-hover:scale-110 transition-transform"
                        extraClass="group-hover:ring-2 group-hover:ring-red-500/50 transition-all"
                    />
                </div>

                <div onClick={openNodesModal} className="cursor-pointer group">
                    <KPICard title="Nodos Activos" value={data.kpi.totalNodes} icon={Server} color="text-purple-500 group-hover:scale-110 transition-transform" extraClass="group-hover:ring-2 group-hover:ring-purple-500/50 transition-all" />
                </div>

                <div onClick={openHistoryModal} className="cursor-pointer group">
                    <KPICard title="Playbooks Hoy" value={data.kpi.playbooksToday} icon={CheckCircle} color="text-green-500 group-hover:scale-110 transition-transform" extraClass="group-hover:ring-2 group-hover:ring-green-500/50 transition-all" />
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="col-span-1 shadow-lg shadow-black/20">
                    <CardHeader>
                        <CardTitle>Distribución por Tipo de Servicio</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data.charts.byServiceType}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.charts.byServiceType?.map((_: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="col-span-1 shadow-lg shadow-black/20">
                    <CardHeader>
                        <CardTitle>Ejecuciones de Playbooks (24h)</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.charts.executions}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="time" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="count" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2 shadow-lg shadow-black/20">
                    <CardHeader>
                        <CardTitle>Top 10 Comunas por Servicios</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.charts.byCommune}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    stroke="#94a3b8"
                                    angle={-45}
                                    textAnchor="end"
                                    height={60}
                                    interval={0}
                                    fontSize={12}
                                />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip
                                    cursor={{ fill: '#334155', opacity: 0.2 }}
                                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
            </div>

            {/* Unified Draggable Modal */}
            <Modal
                isOpen={!!activeModal}
                onClose={closeModal}
                title={
                    activeModal === 'services' ? "Listado Completo de Servicios" :
                        activeModal === 'nodes' ? "Nodos Activos en Red" :
                            activeModal === 'history' ? "Historial de Ejecuciones (Playbooks)" :
                                "Incidentes / Inactivos"
                }
            >
                {loadingModal ? (
                    <div className="flex justify-center p-8">
                        <Activity className="w-8 h-8 animate-spin text-blue-500" />
                    </div>
                ) : (
                    <div className="space-y-4">
                        {/* Search Bar for Services */}
                        {activeModal === 'services' && (
                            <input
                                type="text"
                                placeholder="Buscar por código o cliente..."
                                className="w-full p-2 bg-slate-800 border border-slate-700 rounded text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        )}

                        <div className="overflow-x-auto rounded-lg border border-slate-700 max-h-[60vh]">
                            <table className="w-full text-sm text-left text-slate-300">
                                <thead className="text-xs text-slate-400 uppercase bg-slate-800 sticky top-0">
                                    <tr>
                                        {activeModal === 'services' && (
                                            <>
                                                <th className="px-4 py-3">Código</th>
                                                <th className="px-4 py-3">Cliente</th>
                                                <th className="px-4 py-3">Dirección</th>
                                                <th className="px-4 py-3">Tipo</th>
                                                <th className="px-4 py-3">Estado</th>
                                            </>
                                        )}
                                        {activeModal === 'nodes' && (
                                            <>
                                                <th className="px-4 py-3">IP Nodo</th>
                                                <th className="px-4 py-3">Nombre</th>
                                                <th className="px-4 py-3">Modelo</th>
                                                <th className="px-4 py-3">Capacidad</th>
                                                <th className="px-4 py-3">Estado</th>
                                                <th className="px-4 py-3">Acción</th>
                                            </>
                                        )}
                                        {activeModal === 'history' && (
                                            <>
                                                <th className="px-4 py-3">Hora</th>
                                                <th className="px-4 py-3">Playbook</th>
                                                <th className="px-4 py-3">Target</th>
                                                <th className="px-4 py-3">Resultado</th>
                                                <th className="px-4 py-3">Status</th>
                                            </>
                                        )}
                                        {activeModal === 'critical' && (
                                            <>
                                                <th className="px-4 py-3">Código</th>
                                                <th className="px-4 py-3">Cliente</th>
                                                <th className="px-4 py-3">IP Nodo</th>
                                                <th className="px-4 py-3">Tipo</th>
                                                <th className="px-4 py-3">Estado</th>
                                                <th className="px-4 py-3">Acción</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredModalData?.length === 0 && (
                                        <tr>
                                            <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                                                No se encontraron datos.
                                            </td>
                                        </tr>
                                    )}
                                    {filteredModalData?.map((item, idx) => (
                                        <tr key={idx} className="border-b border-slate-700 hover:bg-slate-800/50">
                                            {activeModal === 'services' && (
                                                <>
                                                    <td className="px-4 py-3 font-mono text-blue-400">{item.serviceCode}</td>
                                                    <td className="px-4 py-3 truncate max-w-[200px]">{item.clientName}</td>
                                                    <td className="px-4 py-3 truncate max-w-[200px]">{item.address}</td>
                                                    <td className="px-4 py-3">{item.type}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.status === 'ACTIVO' ? 'bg-green-500/10 text-green-500' : 'bg-slate-700 text-slate-300'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                </>
                                            )}
                                            {activeModal === 'nodes' && (
                                                <>
                                                    <td className="px-4 py-3 font-mono text-indigo-400">{item.ipNode}</td>
                                                    <td className="px-4 py-3">{item.nodeName}</td>
                                                    <td className="px-4 py-3 text-slate-400">{item.model}</td>
                                                    <td className="px-4 py-3">{item.capacity}</td>
                                                    <td className="px-4 py-3 text-green-400">{item.status}</td>
                                                    <td className="px-4 py-3">
                                                        <button className="text-xs bg-slate-700 hover:bg-slate-600 text-white px-2 py-1 rounded">Ping</button>
                                                    </td>
                                                </>
                                            )}
                                            {activeModal === 'history' && (
                                                <>
                                                    <td className="px-4 py-3 text-slate-400">{new Date(item.timestamp).toLocaleTimeString()}</td>
                                                    <td className="px-4 py-3 font-medium text-white">{item.playbook}</td>
                                                    <td className="px-4 py-3 font-mono">{item.target}</td>
                                                    <td className="px-4 py-3 text-slate-300">{item.result}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs ${item.status === 'SUCCESS' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                </>
                                            )}
                                            {activeModal === 'critical' && (
                                                <>
                                                    <td className="px-4 py-3 font-mono text-red-400">{item.serviceCode}</td>
                                                    <td className="px-4 py-3 truncate max-w-[200px]">{item.clientName}</td>
                                                    <td className="px-4 py-3 font-mono">{item.ipNode}</td>
                                                    <td className="px-4 py-3">{item.type}</td>
                                                    <td className="px-4 py-3">
                                                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <button className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded transition-colors">
                                                            Diagnosticar
                                                        </button>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}

function KPICard({ title, value, icon: Icon, color, extraClass }: any) {
    return (
        <Card className={`border-l-4 border-l-slate-700 hover:border-l-primary transition-all ${extraClass}`}>
            <CardContent className="p-6 flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <h3 className="text-2xl font-bold mt-1">{value}</h3>
                </div>
                <div className={`p-3 rounded-full bg-slate-800 ${color}`}>
                    <Icon className="w-6 h-6" />
                </div>
            </CardContent>
        </Card>
    );
}
