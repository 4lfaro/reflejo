import React from 'react';

interface MainLayoutProps {
    children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const today = new Intl.DateTimeFormat('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    }).format(new Date());

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col items-center">
            <header className="w-full max-w-md p-4 flex justify-between items-center border-b border-border/50">
                <h1 className="text-xs tracking-[0.2em] font-bold uppercase text-muted-foreground">
                    Reflejo
                </h1>
                <span className="text-xs text-muted-foreground capitalize">{today}</span>
            </header>

            <main className="w-full max-w-md flex-1 p-6 flex flex-col justify-center animate-in fade-in duration-700">
                {children}
            </main>

            <footer className="w-full max-w-md p-4 text-center">
                <p className="text-[10px] text-muted-foreground/50 uppercase tracking-widest">
                    Sin excusas
                </p>
            </footer>
        </div>
    );
};
