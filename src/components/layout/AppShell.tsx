
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

export function AppShell() {
    return (
        <div className="min-h-screen bg-background text-foreground font-sans flex text-slate-100 selection:bg-primary/30">
            <Sidebar />
            <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen scroll-smooth">
                <Outlet />
            </main>
        </div>
    );
}
