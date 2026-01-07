import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Server, Monitor, Activity, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../components/ui/Input';

import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { searchServices } from '../services/api';

export default function SearchPage() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const data = await searchServices(query);
                setResults(data);
            } catch (error) {
                console.error("Search failed", error);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [query]);

    return (
        <div className="p-8 max-w-7xl mx-auto w-full">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8 text-center space-y-4"
            >
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
                    Service Explorer NG
                </h1>
                <p className="text-muted-foreground text-lg">
                    Busque servicios por código, IP, cliente o dirección.
                </p>

                <div className="relative max-w-2xl mx-auto mt-6">
                    <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                    <Input
                        className="pl-10 h-12 text-lg bg-card/50 backdrop-blur border-primary/20 focus:border-primary transition-all shadow-lg"
                        placeholder="Ingrese código de servicio, IP o nombre..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                    {results.map((service, index) => (
                        <motion.div
                            key={service.serviceCode || index}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2, delay: index * 0.05 }}
                            onClick={() => navigate(`/services/${service.serviceCode}`)}
                            className="cursor-pointer group"
                        >
                            <Card className="h-full hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-lg text-primary font-mono cursor-pointer group-hover:underline">
                                            {service.serviceCode}
                                        </CardTitle>
                                        <Badge variant={service.criticality === 'CRITICO' || service.criticality === 'Alta' ? 'destructive' : 'default'}>
                                            {service.criticality}
                                        </Badge>
                                    </div>
                                    <p className="text-sm font-medium text-foreground truncate">{service.clientName}</p>
                                </CardHeader>
                                <CardContent className="space-y-3 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Monitor className="w-4 h-4 text-indigo-400" />
                                        <span>{service.ipNode || "Sin IP Nodo"}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Server className="w-4 h-4 text-purple-400" />
                                        <span className="truncate">{service.address}</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-border/50">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${service.status === 'Activo' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
                                            <span>{service.status}</span>
                                        </div>
                                        <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {!loading && results.length === 0 && query !== '' && (
                <div className="text-center mt-20 text-muted-foreground">
                    <Activity className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>No se encontraron resultados para "{query}"</p>
                </div>
            )}
        </div>
    );
}
