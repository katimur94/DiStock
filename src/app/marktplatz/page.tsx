'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
    Listing,
    MainCategory,
    ItemCondition,
    MAIN_CATEGORY_LABELS,
    CONDITION_LABELS,
    MANUFACTURER_OPTIONS,
} from '@/lib/types';
import ResinCard from '@/components/ResinCard';

export default function MarktplatzPage() {
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    // Filters
    const [filterCategory, setFilterCategory] = useState<MainCategory | ''>('');
    const [filterCondition, setFilterCondition] = useState<ItemCondition | ''>('');
    const [filterManufacturer, setFilterManufacturer] = useState('');
    const [filterEmergency, setFilterEmergency] = useState(false);

    const fetchListings = useCallback(async () => {
        setLoading(true);
        const supabase = createClient();

        let query = supabase
            .from('listings')
            .select('*, profiles(company_name, location_city, verification_status)')
            .eq('is_active', true)
            .order('is_emergency', { ascending: false })
            .order('created_at', { ascending: false });

        if (filterCategory) query = query.eq('main_category', filterCategory);
        if (filterCondition) query = query.eq('condition', filterCondition);
        if (filterManufacturer) query = query.eq('manufacturer', filterManufacturer);
        if (filterEmergency) query = query.eq('is_emergency', true);
        if (search) query = query.ilike('title', `%${search}%`);

        const { data } = await query;
        if (data) setListings(data);
        setLoading(false);
    }, [filterCategory, filterCondition, filterManufacturer, filterEmergency, search]);

    useEffect(() => {
        fetchListings();
    }, [fetchListings]);

    const clearFilters = () => {
        setFilterCategory('');
        setFilterCondition('');
        setFilterManufacturer('');
        setFilterEmergency(false);
        setSearch('');
    };

    const hasFilters = filterCategory || filterCondition || filterManufacturer || filterEmergency || search;

    return (
        <div style={{ minHeight: '100vh' }}>
            {/* Header */}
            <div style={{
                padding: '32px 48px',
                background: 'linear-gradient(180deg, var(--color-surface), var(--color-background))',
                borderBottom: '1px solid var(--color-border)',
            }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                        <div>
                            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '6px' }}>
                                🏪 Marktplatz
                            </h1>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                Finde Material, Maschinen und Ersatzteile für dein nächstes Projekt.
                            </p>
                        </div>
                        <Link href="/dashboard" className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                            ← Zurück zum Dashboard
                        </Link>
                    </div>

                    {/* Search */}
                    <div style={{ position: 'relative', maxWidth: '600px' }}>
                        <input
                            type="text"
                            className="input"
                            style={{ paddingLeft: '44px', fontSize: '0.9rem' }}
                            placeholder="Suche nach Material, Maschinen, Ersatzteilen..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <svg
                            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
                            width="18"
                            height="18"
                            viewBox="0 0 16 16"
                            fill="none"
                            stroke="var(--color-text-dim)"
                            strokeWidth="2"
                        >
                            <circle cx="7" cy="7" r="4.5" />
                            <path d="M10.5 10.5L14 14" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 48px' }}>
                <div style={{ display: 'flex', gap: '32px' }}>
                    {/* Filter Sidebar */}
                    <div style={{ width: '280px', flexShrink: 0 }}>
                        <div className="card" style={{ padding: '24px', position: 'sticky', top: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                                <h2 style={{ fontWeight: 700, fontSize: '0.95rem' }}>🔎 Filter</h2>
                                {hasFilters && (
                                    <button
                                        onClick={clearFilters}
                                        style={{
                                            fontSize: '0.75rem',
                                            fontWeight: 500,
                                            color: 'var(--color-primary)',
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Zurücksetzen
                                    </button>
                                )}
                            </div>

                            {/* Category Filter */}
                            <div style={{ marginBottom: '20px' }}>
                                <label className="label" style={{ marginBottom: '8px' }}>Kategorie</label>
                                <select
                                    className="select"
                                    value={filterCategory}
                                    onChange={(e) => setFilterCategory(e.target.value as MainCategory | '')}
                                >
                                    <option value="">Alle Kategorien</option>
                                    {(Object.keys(MAIN_CATEGORY_LABELS) as MainCategory[]).map((cat) => (
                                        <option key={cat} value={cat}>
                                            {MAIN_CATEGORY_LABELS[cat]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Condition Filter */}
                            <div style={{ marginBottom: '20px' }}>
                                <label className="label" style={{ marginBottom: '8px' }}>Zustand</label>
                                <select
                                    className="select"
                                    value={filterCondition}
                                    onChange={(e) => setFilterCondition(e.target.value as ItemCondition | '')}
                                >
                                    <option value="">Alle</option>
                                    {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((c) => (
                                        <option key={c} value={c}>
                                            {CONDITION_LABELS[c]}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Manufacturer Filter */}
                            <div style={{ marginBottom: '24px' }}>
                                <label className="label" style={{ marginBottom: '8px' }}>Hersteller</label>
                                <select
                                    className="select"
                                    value={filterManufacturer}
                                    onChange={(e) => setFilterManufacturer(e.target.value)}
                                >
                                    <option value="">Alle Hersteller</option>
                                    {MANUFACTURER_OPTIONS.map((m) => (
                                        <option key={m} value={m}>{m}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Divider */}
                            <div style={{ height: '1px', background: 'var(--color-border)', margin: '0 0 20px' }} />

                            {/* Emergency Toggle */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-text-muted)' }}>
                                    🚨 Nur Notfälle
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setFilterEmergency(!filterEmergency)}
                                    style={{
                                        width: '44px',
                                        height: '24px',
                                        borderRadius: '12px',
                                        transition: 'all 0.2s ease',
                                        position: 'relative',
                                        background: filterEmergency ? 'var(--color-danger)' : 'var(--color-border)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '18px',
                                            height: '18px',
                                            borderRadius: '50%',
                                            position: 'absolute',
                                            top: '3px',
                                            transition: 'all 0.2s ease',
                                            background: 'white',
                                            left: filterEmergency ? '23px' : '3px',
                                        }}
                                    />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Listings Grid */}
                    <div style={{ flex: 1 }}>
                        {loading ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                                    <p style={{ color: 'var(--color-text-muted)' }}>Lade Inserate...</p>
                                </div>
                            </div>
                        ) : listings.length === 0 ? (
                            <div className="card" style={{ padding: '60px 40px', textAlign: 'center' }}>
                                <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>🔍</div>
                                <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '10px' }}>
                                    Keine Inserate gefunden
                                </h3>
                                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '24px' }}>
                                    Versuche andere Filter oder eine andere Suche.
                                </p>
                                {hasFilters && (
                                    <button onClick={clearFilters} className="btn btn-outline">
                                        Filter zurücksetzen
                                    </button>
                                )}
                            </div>
                        ) : (
                            <>
                                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
                                    {listings.length} Inserat{listings.length !== 1 ? 'e' : ''} gefunden
                                </p>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                                    gap: '24px',
                                }}>
                                    {listings.map((listing) => (
                                        <ResinCard key={listing.id} listing={listing} />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
