
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Search, Database, Terminal, Radio } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Sidebar() {
    const navItems = [
        { to: "/", icon: Search, label: "Busqueda" },
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { to: "/playbooks", icon: Terminal, label: "Playbooks" },
        { to: "/data", icon: Database, label: "Explorador" },
    ];

    return (
        <aside className="w-64 border-r border-border bg-card/50 backdrop-blur top-0 bottom-0 sticky h-screen flex flex-col z-20">
            <div className="h-16 flex items-center px-6 border-b border-border">
                <Radio className="w-6 h-6 text-primary mr-2 animate-pulse" />
                <span className="text-xl font-bold tracking-tight text-foreground">
                    Sisgecen <span className="text-primary">NG</span>
                </span>
            </div>

            <nav className="flex-1 py-6 px-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                                isActive
                                    ? "bg-primary/15 text-primary shadow-sm ring-1 ring-primary/20"
                                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-border">
                <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground">
                    <p className="font-semibold text-foreground mb-1">Estado de Red</p>
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span>Operativo</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
