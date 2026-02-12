'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Listing, MAIN_CATEGORY_LABELS, CONDITION_LABELS } from '@/lib/types';

export default function MyListingsPage() {
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchListings = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from('listings')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: false });

            if (data) setListings(data);
            setLoading(false);
        };

        fetchListings();
    }, []);

    const handleToggleActive = async (id: string, currentActive: boolean) => {
        const supabase = createClient();
        await supabase.from('listings').update({ is_active: !currentActive }).eq('id', id);
        setListings((prev) =>
            prev.map((l) => (l.id === id ? { ...l, is_active: !currentActive } : l))
        );
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Inserat wirklich löschen?')) return;
        const supabase = createClient();
        await supabase.from('listings').delete().eq('id', id);
        setListings((prev) => prev.filter((l) => l.id !== id));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-4xl animate-pulse">📦</div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Meine Inserate</h1>
                <Link href="/dashboard/listings/new" className="btn btn-primary">
                    ➕ Neues Inserat
                </Link>
            </div>

            {listings.length === 0 ? (
                <div className="card p-10 text-center">
                    <div className="text-5xl mb-4">📭</div>
                    <h3 className="font-bold text-lg mb-2">Keine Inserate vorhanden</h3>
                    <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>
                        Erstelle jetzt dein erstes Inserat.
                    </p>
                    <Link href="/dashboard/listings/new" className="btn btn-primary">
                        Inserat erstellen
                    </Link>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {listings.map((listing) => (
                        <div key={listing.id} className="card p-4">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4 flex-1 min-w-0">
                                    {/* Icon */}
                                    <div
                                        className="w-12 h-12 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                                        style={{ background: 'var(--color-surface-light)' }}
                                    >
                                        {listing.main_category === 'MATERIAL'
                                            ? '🧪'
                                            : listing.main_category === 'MACHINE'
                                                ? '🤖'
                                                : '🔧'}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <h3
                                                className="font-semibold text-sm truncate"
                                            >
                                                {listing.title}
                                            </h3>
                                            {!listing.is_active && (
                                                <span className="badge badge-neutral">Inaktiv</span>
                                            )}
                                            {listing.is_emergency && (
                                                <span className="badge badge-danger">🚨 Notfall</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                                {MAIN_CATEGORY_LABELS[listing.main_category]}
                                            </span>
                                            {listing.condition && (
                                                <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                                    • {CONDITION_LABELS[listing.condition]}
                                                </span>
                                            )}
                                            <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                                • {new Date(listing.created_at).toLocaleDateString('de-DE')}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Price */}
                                <div className="flex items-center gap-4 ml-4">
                                    <span className="font-bold" style={{ color: 'var(--color-primary)' }}>
                                        {listing.price
                                            ? new Intl.NumberFormat('de-DE', {
                                                style: 'currency',
                                                currency: 'EUR',
                                            }).format(listing.price)
                                            : 'VB'}
                                    </span>

                                    {/* Actions */}
                                    <div className="flex items-center gap-1">
                                        <Link
                                            href={`/dashboard/listings/${listing.id}`}
                                            className="btn btn-ghost btn-sm"
                                        >
                                            ✏️
                                        </Link>
                                        <button
                                            onClick={() => handleToggleActive(listing.id, listing.is_active)}
                                            className="btn btn-ghost btn-sm"
                                            title={listing.is_active ? 'Deaktivieren' : 'Aktivieren'}
                                        >
                                            {listing.is_active ? '👁️' : '👁️‍🗨️'}
                                        </button>
                                        <button
                                            onClick={() => handleDelete(listing.id)}
                                            className="btn btn-ghost btn-sm"
                                            style={{ color: 'var(--color-danger)' }}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
