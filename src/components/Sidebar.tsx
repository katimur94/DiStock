'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const navItems = [
    { label: 'Übersicht', href: '/dashboard', icon: '📊' },
    { label: 'Meine Inserate', href: '/dashboard/listings', icon: '📦' },
    { label: 'Neues Inserat', href: '/dashboard/listings/new', icon: '➕' },
    { label: 'Nachrichten', href: '/dashboard/nachrichten', icon: '💬' },
    { label: 'Kontakte', href: '/dashboard/kontakte', icon: '🤝' },
    { label: 'Marktplatz', href: '/marktplatz', icon: '🏪' },
    { label: 'Firmenprofil', href: '/dashboard/profile', icon: '🏢' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [userEmail, setUserEmail] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [isVerified, setIsVerified] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchUser = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUserEmail(user.email || '');
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('company_name, verification_status')
                    .eq('id', user.id)
                    .single();
                if (profile) {
                    setCompanyName(profile.company_name || '');
                    setIsVerified(profile.verification_status === 'verified');
                }

                // Fetch unread messages count
                const { data: conversations } = await supabase
                    .from('conversations')
                    .select('id')
                    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`);

                if (conversations && conversations.length > 0) {
                    const convIds = conversations.map(c => c.id);
                    const { count } = await supabase
                        .from('messages')
                        .select('*', { count: 'exact', head: true })
                        .in('conversation_id', convIds)
                        .neq('sender_id', user.id)
                        .is('read_at', null);

                    setUnreadCount(count || 0);
                }
            }
        };
        fetchUser();

        // Poll for new messages every 30 seconds
        const interval = setInterval(fetchUser, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push('/');
        router.refresh();
    };

    return (
        <aside
            style={{
                width: '280px',
                minWidth: '280px',
                display: 'flex',
                flexDirection: 'column',
                height: '100vh',
                position: 'sticky',
                top: 0,
                background: 'var(--color-surface)',
                borderRight: '1px solid var(--color-border)',
            }}
        >
            {/* Logo */}
            <div style={{ padding: '24px 24px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                    style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 900,
                        fontSize: '0.9rem',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                        color: 'var(--color-background)',
                    }}
                >
                    Di
                </div>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                    Di<span style={{ color: 'var(--color-primary)' }}>Stock</span>
                </span>
            </div>

            {/* User Info Card */}
            <div style={{
                margin: '0 16px 20px',
                padding: '14px 16px',
                borderRadius: '12px',
                background: 'var(--color-surface-light)',
                border: '1px solid var(--color-border)',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--color-background)',
                        fontWeight: 800,
                        fontSize: '0.8rem',
                        flexShrink: 0,
                    }}>
                        {companyName ? companyName.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <p style={{
                            fontWeight: 600,
                            fontSize: '0.85rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                        }}>
                            {companyName || 'Lädt...'}
                            {isVerified && <span title="Verifiziert" style={{ fontSize: '0.75rem' }}>✅</span>}
                        </p>
                        <p style={{
                            fontSize: '0.7rem',
                            color: 'var(--color-text-dim)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}>
                            {userEmail}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, padding: '0 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navItems.map((item) => {
                    const isActive =
                        item.href === '/dashboard'
                            ? pathname === '/dashboard'
                            : pathname.startsWith(item.href);

                    const isMessages = item.href === '/dashboard/nachrichten';

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '10px 14px',
                                borderRadius: '10px',
                                fontSize: '0.875rem',
                                fontWeight: 500,
                                textDecoration: 'none',
                                transition: 'all 0.15s ease',
                                background: isActive ? 'var(--color-primary-glow)' : 'transparent',
                                color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                borderLeft: isActive ? '3px solid var(--color-primary)' : '3px solid transparent',
                            }}
                        >
                            <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                            <span style={{ flex: 1 }}>{item.label}</span>
                            {isMessages && unreadCount > 0 && (
                                <span style={{
                                    background: 'var(--color-primary)',
                                    color: 'var(--color-background)',
                                    fontWeight: 800,
                                    fontSize: '0.65rem',
                                    minWidth: '20px',
                                    height: '20px',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '0 6px',
                                }}>
                                    {unreadCount > 9 ? '9+' : unreadCount}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom section */}
            <div style={{ padding: '16px', borderTop: '1px solid var(--color-border)' }}>
                <button
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        color: 'var(--color-text-muted)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        width: '100%',
                        textAlign: 'left',
                    }}
                >
                    <span>🚪</span>
                    Abmelden
                </button>
            </div>
        </aside>
    );
}
