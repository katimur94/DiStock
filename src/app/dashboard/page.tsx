'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Profile, Listing } from '@/lib/types';
import MhdBar from '@/components/MhdBar';

export default function DashboardPage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) return;

            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (profileData) setProfile(profileData);

            const { data: listingsData } = await supabase
                .from('listings')
                .select('*')
                .eq('user_id', user.id)
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (listingsData) setListings(listingsData);
            setLoading(false);
        };

        fetchData();
    }, []);

    const expiringListings = listings.filter((l) => {
        if (!l.expiry_date) return false;
        const diffDays = Math.ceil(
            (new Date(l.expiry_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        );
        return diffDays <= 30 && diffDays > 0;
    });

    const expiredListings = listings.filter((l) => {
        if (!l.expiry_date) return false;
        return new Date(l.expiry_date).getTime() < Date.now();
    });

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>⚙️</div>
                    <p style={{ color: 'var(--color-text-muted)' }}>Lade Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '40px',
            }}>
                <div>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '6px' }}>
                        Willkommen zurück{profile?.company_name ? `, ${profile.company_name}` : ''} 👋
                    </h1>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                        Hier ist deine Übersicht für den DiStock Marktplatz.
                    </p>
                </div>
                <Link
                    href="/dashboard/listings/new"
                    className="btn btn-primary"
                    style={{ whiteSpace: 'nowrap' }}
                >
                    ➕ Inserat erstellen
                </Link>
            </div>

            {/* Verification Banner */}
            {profile && profile.verification_status !== 'verified' && (
                <div
                    style={{
                        marginBottom: '32px',
                        padding: '16px 20px',
                        borderRadius: '14px',
                        background: profile.verification_status === 'pending'
                            ? 'rgba(245,158,11,0.08)'
                            : 'rgba(14,165,233,0.08)',
                        border: `1px solid ${profile.verification_status === 'pending'
                            ? 'rgba(245,158,11,0.2)'
                            : 'rgba(14,165,233,0.2)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                    }}
                >
                    <span style={{ fontSize: '1.4rem' }}>
                        {profile.verification_status === 'pending' ? '⏳' : '💡'}
                    </span>
                    <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.9rem', color: profile.verification_status === 'pending' ? 'var(--color-warning)' : 'var(--color-secondary)' }}>
                            {profile.verification_status === 'pending'
                                ? 'Verifizierung wird geprüft'
                                : 'Noch nicht verifiziert'}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                            {profile.verification_status === 'pending'
                                ? 'Dein Dokument wird geprüft. Du wirst nach Freischaltung benachrichtigt.'
                                : 'Lade einen Gewerbeschein hoch, um ein Vertrauens-Badge zu erhalten.'}
                        </p>
                    </div>
                    {profile.verification_status !== 'pending' && profile.verification_status !== 'rejected' && (
                        <Link href="/dashboard/profile" className="btn btn-outline" style={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                            Jetzt verifizieren
                        </Link>
                    )}
                </div>
            )}

            {/* Stats Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '20px',
                marginBottom: '40px',
            }}>
                {[
                    { label: 'Aktive Inserate', value: listings.length, color: 'var(--color-primary)', icon: '📋' },
                    { label: 'Material', value: listings.filter((l) => l.main_category === 'MATERIAL').length, color: 'var(--color-primary)', icon: '🧪' },
                    { label: 'Maschinen', value: listings.filter((l) => l.main_category === 'MACHINE').length, color: 'var(--color-secondary)', icon: '🤖' },
                    { label: 'Ersatzteile', value: listings.filter((l) => l.main_category === 'SPARE_PART').length, color: 'var(--color-success)', icon: '🔧' },
                ].map((stat) => (
                    <div
                        key={stat.label}
                        className="card"
                        style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}
                    >
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.3rem',
                            background: `${stat.color}15`,
                            flexShrink: 0,
                        }}>
                            {stat.icon}
                        </div>
                        <div>
                            <p style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--color-text-dim)', marginBottom: '4px' }}>
                                {stat.label}
                            </p>
                            <p style={{ fontSize: '1.75rem', fontWeight: 800, color: stat.color }}>
                                {stat.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* MHD Alerts */}
            {(expiringListings.length > 0 || expiredListings.length > 0) && (
                <div style={{ marginBottom: '40px' }}>
                    <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        🚨 MHD-Alarm
                    </h2>

                    {expiredListings.length > 0 && (
                        <div
                            style={{
                                marginBottom: '16px',
                                padding: '20px',
                                borderRadius: '14px',
                                background: 'rgba(239,68,68,0.06)',
                                border: '1px solid rgba(239,68,68,0.15)',
                            }}
                        >
                            <p style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '14px', color: 'var(--color-danger)' }}>
                                ⛔ Abgelaufen ({expiredListings.length})
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {expiredListings.map((l) => (
                                    <div key={l.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '0.875rem' }}>{l.title}</span>
                                        <span className="badge badge-danger">Abgelaufen</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {expiringListings.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {expiringListings.map((l) => (
                                <div key={l.id} className="card" style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{l.title}</span>
                                    </div>
                                    <MhdBar expiryDate={l.expiry_date!} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Quick Actions */}
            <div style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px' }}>
                    ⚡ Schnellaktionen
                </h2>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <Link href="/dashboard/listings/new" className="card" style={{ padding: '24px', textDecoration: 'none', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.4rem',
                                background: 'var(--color-primary-glow)',
                                flexShrink: 0,
                            }}>
                                📤
                            </div>
                            <div>
                                <p style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>
                                    Lager räumen
                                </p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                    Material oder Maschinen ins Inserat stellen
                                </p>
                            </div>
                        </div>
                    </Link>
                    <Link href="/marktplatz" className="card" style={{ padding: '24px', textDecoration: 'none', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{
                                width: '52px',
                                height: '52px',
                                borderRadius: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '1.4rem',
                                background: 'var(--color-secondary-glow)',
                                flexShrink: 0,
                            }}>
                                🔍
                            </div>
                            <div>
                                <p style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '4px' }}>
                                    Material / Teil suchen
                                </p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                                    Im Marktplatz stöbern und finden
                                </p>
                            </div>
                        </div>
                    </Link>
                </div>
            </div>

            {/* Recent Listings */}
            {listings.length > 0 && (
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>📦 Deine letzten Inserate</h2>
                        <Link href="/dashboard/listings" style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-primary)', textDecoration: 'none' }}>
                            Alle ansehen →
                        </Link>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {listings.slice(0, 5).map((l) => (
                            <Link
                                key={l.id}
                                href={`/dashboard/listings/${l.id}`}
                                className="card"
                                style={{
                                    padding: '18px 20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    textDecoration: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <span style={{ fontSize: '1.3rem' }}>
                                        {l.main_category === 'MATERIAL' ? '🧪' : l.main_category === 'MACHINE' ? '🤖' : '🔧'}
                                    </span>
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                            {l.title}
                                        </p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>
                                            {new Date(l.created_at).toLocaleDateString('de-DE')}
                                        </p>
                                    </div>
                                </div>
                                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                                    {l.price
                                        ? new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(l.price)
                                        : 'VB'}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {listings.length === 0 && (
                <div className="card" style={{ padding: '60px 40px', textAlign: 'center' }}>
                    <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>📭</div>
                    <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '10px' }}>
                        Noch keine Inserate
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '28px', maxWidth: '400px', margin: '0 auto 28px' }}>
                        Erstelle dein erstes Inserat und biete dein Material oder deine Maschinen an.
                    </p>
                    <Link href="/dashboard/listings/new" className="btn btn-primary btn-lg">
                        ➕ Erstes Inserat erstellen
                    </Link>
                </div>
            )}
        </div>
    );
}
