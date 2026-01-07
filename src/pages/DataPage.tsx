import { useState, useEffect } from 'react';
import { Download, Search, ChevronLeft, ChevronRight, Database } from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import axios from 'axios';
import * as XLSX from 'xlsx';

export default function DataPage() {
    const [activeTab, setActiveTab] = useState<'services' | 'nodes'>('services');
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const ITEMS_PER_PAGE = 10;

    useEffect(() => {
        setLoading(true);
        const endpoint = activeTab === 'services' ? '/api/services' : '/api/nodes';
        // Ideally pass search to backend, but for "all" we might need a different endpoint or parameter
        // Here we just fetch "some" data. Since our mock backend slices services to 20 if no query...
        // We should probably ask the backend for "all" for the table or implement pagination there.
        // For this demo, let's just fetch what we can. 
        // If services, we use empty query to get top 20, but maybe we want more.
        // Let's modify the backend call or just work with what we have.
        // Actually, let's use a specific param to get more if needed, but 'top 20' is fine for demo functionality.

        axios.get(`http://localhost:3000${endpoint}?query=${search}`)
            .then(res => setData(res.data))
            .catch(e => console.error(e))
            .finally(() => setLoading(false));
    }, [activeTab, search]);

    const handleExport = () => {
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, activeTab);
        XLSX.writeFile(wb, `${activeTab}_export_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <div className="p-8 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <Database className="w-8 h-8 text-primary" />
                        Explorador de Datos
                    </h1>
                    <p className="text-muted-foreground">Gestión y visualización de inventario.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant={activeTab === 'services' ? 'default' : 'outline'}
                        onClick={() => setActiveTab('services')}
                    >
                        Servicios
                    </Button>
                    <Button
                        variant={activeTab === 'nodes' ? 'default' : 'outline'}
                        onClick={() => setActiveTab('nodes')}
                    >
                        Nodos
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div className="relative w-full max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Filtrar..."
                            className="pl-8"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Button variant="outline" onClick={handleExport} className="gap-2">
                        <Download className="w-4 h-4" />
                        Exportar CSV
                    </Button>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="text-center py-8">Cargando datos...</div>
                    ) : (
                        <div className="rounded-md border border-slate-800 overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-900 text-slate-400 font-medium">
                                    <tr>
                                        {activeTab === 'services' ? (
                                            <>
                                                <th className="p-3">Código</th>
                                                <th className="p-3">Cliente</th>
                                                <th className="p-3">Dirección</th>
                                                <th className="p-3">Región</th>
                                                <th className="p-3">Estado</th>
                                                <th className="p-3">Criticidad</th>
                                            </>
                                        ) : (
                                            <>
                                                <th className="p-3">Nombre Nodo</th>
                                                <th className="p-3">IP Gestión</th>
                                                <th className="p-3">Tipo</th>
                                                <th className="p-3">Región</th>
                                                <th className="p-3">Servicio Asoc.</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {data.map((row, i) => (
                                        <tr key={i} className="hover:bg-slate-800/50 transition-colors">
                                            {activeTab === 'services' ? (
                                                <>
                                                    <td className="p-3 font-mono text-blue-400">{row.serviceCode}</td>
                                                    <td className="p-3">{row.clientName}</td>
                                                    <td className="p-3 truncate max-w-[200px]">{row.address}</td>
                                                    <td className="p-3">{row.region}</td>
                                                    <td className="p-3">
                                                        <Badge variant={row.status === 'Activo' ? 'success' : 'secondary'}>{row.status}</Badge>
                                                    </td>
                                                    <td className="p-3">
                                                        <Badge variant={row.criticality === 'Alta' || row.criticality === 'CRITICO' ? 'destructive' : 'outline'}>{row.criticality}</Badge>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="p-3 font-medium">{row.nodeName}</td>
                                                    <td className="p-3 font-mono">{row.ipNode}</td>
                                                    <td className="p-3">{row.deviceType}</td>
                                                    <td className="p-3">{row.region}</td>
                                                    <td className="p-3 text-muted-foreground">{row.serviceCode}</td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="flex items-center justify-end space-x-2 py-4">
                        <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                            <ChevronLeft className="h-4 w-4" />
                            Anterior
                        </Button>
                        <div className="text-sm text-muted-foreground">Página {page}</div>
                        <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={data.length < ITEMS_PER_PAGE}>
                            Siguiente
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
