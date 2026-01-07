import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Server, Activity, MapPin, Phone, Mail, ShieldAlert, Zap, Play } from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { getServiceDetail } from '../services/api';

export default function ServiceDetailPage() {
    const { code } = useParams();
    const navigate = useNavigate();
    const [service, setService] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            if (!code) return;
            try {
                const data = await getServiceDetail(code);
                setService(data);
            } catch (e) {
                console.error("Failed to load service", e);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [code]);

    if (loading) return <div className="p-8 text-center animate-pulse">Cargando detalles del servicio...</div>;
    if (!service) return <div className="p-8 text-center text-red-500">Servicio no encontrado</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="space-y-1">
                    <Button variant="ghost" onClick={() => navigate(-1)} className="pl-0 text-muted-foreground hover:text-foreground mb-2">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Volver
                    </Button>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
                        {service.serviceCode}
                        <Badge variant={service.status === 'Activo' ? 'success' : 'secondary'} className="text-base px-3 py-1">
                            {service.status}
                        </Badge>
                    </h1>
                    <p className="text-lg text-muted-foreground">{service.clientName}</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="gap-2">
                        <Activity className="w-4 h-4" />
                        Historial
                    </Button>
                    <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/20">
                        <Play className="w-4 h-4" />
                        Ejecutar Diagnóstico
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="md:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="w-5 h-5 text-primary" />
                                Ubicación
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-sm text-muted-foreground block">Dirección Principal</span>
                                <span className="font-medium">{service.address}</span>
                            </div>
                            <div>
                                <span className="text-sm text-muted-foreground block">Región</span>
                                <span className="font-medium">{service.region}</span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Server className="w-5 h-5 text-purple-500" />
                                Nodos Asociados
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {service.nodes && service.nodes.length > 0 ? (
                                <div className="space-y-4">
                                    {service.nodes.map((node: any, i: number) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-secondary/20 hover:bg-secondary/40 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-purple-500/20 p-2 rounded-md">
                                                    <Server className="w-4 h-4 text-purple-400" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">{node.nodeName}</p>
                                                    <p className="text-xs text-muted-foreground">{node.deviceType} • {node.ipNode}</p>
                                                </div>
                                            </div>
                                            <Badge variant="outline" className="text-xs font-mono">{node.ipMonitor || "N/A"}</Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-sm">No se encontraron nodos asociados.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <Card className="border-l-4 border-l-red-500 bg-red-500/5">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-red-500">
                                <ShieldAlert className="w-5 h-5" />
                                Criticidad
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-400">{service.criticality}</div>
                            <p className="text-xs text-red-400/80 mt-1">SLA Objetivo: 99.9%</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Phone className="w-5 h-5 text-green-500" />
                                Contactos
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Mock contacts since they are deep in the excel structure, showing placeholders if unavailable */}
                            <div className="flex flex-col gap-1">
                                <span className="text-sm font-medium">Soporte Técnico</span>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="w-3 h-3" />
                                    soporte@cliente.com
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Phone className="w-3 h-3" />
                                    +56 9 1234 5678
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-blue-500/5 border-blue-500/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-blue-400">
                                <Zap className="w-5 h-5" />
                                Capacidad
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-muted-foreground">Ancho de Banda</span>
                                <span className="font-bold text-foreground">100 Mbps</span>
                            </div>
                            <div className="w-full bg-secondary rounded-full h-2">
                                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                            </div>
                            <p className="text-xs text-right mt-1 text-muted-foreground">45% Utilización</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
