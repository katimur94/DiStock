'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const isFullWidth = pathname === '/dashboard/nachrichten';

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar />
            <main style={{ flex: 1, overflowY: 'auto' }}>
                {isFullWidth ? (
                    children
                ) : (
                    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 48px' }}>
                        {children}
                    </div>
                )}
            </main>
        </div>
    );
}
