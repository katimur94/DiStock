'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
    MainCategory,
    SubCategory,
    ItemCondition,
    Listing,
    MAIN_CATEGORY_LABELS,
    SUB_CATEGORY_LABELS,
    CONDITION_LABELS,
    MANUFACTURER_OPTIONS,
} from '@/lib/types';

const subCategoriesByMain: Record<MainCategory, SubCategory[]> = {
    MATERIAL: ['RESIN', 'LINER', 'OTHER'],
    MACHINE: ['CUTTER', 'CAMERA', 'TRUCK', 'MIXING_PLANT', 'INVERSION_DRUM', 'OTHER'],
    SPARE_PART: ['CIRCUIT_BOARD', 'WHEEL', 'SLIP_RING', 'MOTOR', 'OTHER'],
};

export default function EditListingPage() {
    const params = useParams();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [mainCategory, setMainCategory] = useState<MainCategory>('MATERIAL');
    const [subCategory, setSubCategory] = useState<SubCategory>('RESIN');
    const [condition, setCondition] = useState<ItemCondition>('NEW');
    const [manufacturer, setManufacturer] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [operatingHours, setOperatingHours] = useState('');
    const [serialNumber, setSerialNumber] = useState('');
    const [compatibility, setCompatibility] = useState('');
    const [quantity, setQuantity] = useState('1');
    const [price, setPrice] = useState('');
    const [isEmergency, setIsEmergency] = useState(false);

    useEffect(() => {
        const fetchListing = async () => {
            const supabase = createClient();
            const { data } = await supabase
                .from('listings')
                .select('*')
                .eq('id', params.id)
                .single();

            if (data) {
                const l = data as Listing;
                setTitle(l.title);
                setDescription(l.description || '');
                setMainCategory(l.main_category);
                setSubCategory(l.sub_category || 'OTHER');
                setCondition(l.condition || 'NEW');
                setManufacturer(l.manufacturer || '');
                setExpiryDate(l.expiry_date || '');
                setOperatingHours(l.operating_hours?.toString() || '');
                setSerialNumber(l.serial_number || '');
                setCompatibility(l.compatibility || '');
                setQuantity(l.quantity.toString());
                setPrice(l.price?.toString() || '');
                setIsEmergency(l.is_emergency);
            }
            setLoading(false);
        };

        fetchListing();
    }, [params.id]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSaving(true);

        try {
            const supabase = createClient();
            const { error: updateError } = await supabase
                .from('listings')
                .update({
                    title,
                    description: description || null,
                    main_category: mainCategory,
                    sub_category: subCategory,
                    condition,
                    manufacturer: manufacturer || null,
                    expiry_date: expiryDate || null,
                    operating_hours: operatingHours ? parseInt(operatingHours) : null,
                    serial_number: serialNumber || null,
                    compatibility: compatibility || null,
                    quantity: parseInt(quantity) || 1,
                    price: price ? parseFloat(price) : null,
                    is_emergency: isEmergency,
                })
                .eq('id', params.id);

            if (updateError) {
                setError('Fehler beim Speichern: ' + updateError.message);
                return;
            }

            router.push('/dashboard/listings');
        } catch {
            setError('Ein unerwarteter Fehler ist aufgetreten.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-4xl animate-pulse">✏️</div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl">
            <h1 className="text-2xl font-bold mb-1">Inserat bearbeiten</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
                Aktualisiere die Details deines Inserats.
            </p>

            {error && (
                <div
                    className="mb-6 p-3 rounded-lg text-sm"
                    style={{
                        background: 'rgba(239,68,68,0.1)',
                        border: '1px solid rgba(239,68,68,0.3)',
                        color: 'var(--color-danger)',
                    }}
                >
                    {error}
                </div>
            )}

            <form onSubmit={handleSave} className="flex flex-col gap-6">
                {/* Category */}
                <div>
                    <label className="label">Hauptkategorie</label>
                    <div className="grid grid-cols-3 gap-3">
                        {(Object.keys(MAIN_CATEGORY_LABELS) as MainCategory[]).map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                    setMainCategory(cat);
                                    setSubCategory(subCategoriesByMain[cat][0]);
                                }}
                                className="p-4 rounded-lg text-center transition-all text-sm font-medium"
                                style={{
                                    background: mainCategory === cat ? 'var(--color-primary-glow)' : 'var(--color-surface)',
                                    border: `1px solid ${mainCategory === cat ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                    color: mainCategory === cat ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                }}
                            >
                                {cat === 'MATERIAL' ? '🧪' : cat === 'MACHINE' ? '🤖' : '🔧'}
                                <br />
                                {MAIN_CATEGORY_LABELS[cat]}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label htmlFor="subCategory" className="label">Unterkategorie</label>
                    <select id="subCategory" className="select" value={subCategory} onChange={(e) => setSubCategory(e.target.value as SubCategory)}>
                        {subCategoriesByMain[mainCategory].map((sc) => (
                            <option key={sc} value={sc}>{SUB_CATEGORY_LABELS[sc]}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label htmlFor="title" className="label">Titel *</label>
                    <input id="title" type="text" className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
                </div>

                <div>
                    <label htmlFor="description" className="label">Beschreibung</label>
                    <textarea id="description" className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="condition" className="label">Zustand</label>
                        <select id="condition" className="select" value={condition} onChange={(e) => setCondition(e.target.value as ItemCondition)}>
                            {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((c) => (
                                <option key={c} value={c}>{CONDITION_LABELS[c]}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="manufacturer" className="label">Hersteller</label>
                        <select id="manufacturer" className="select" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)}>
                            <option value="">— Auswählen —</option>
                            {MANUFACTURER_OPTIONS.map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {mainCategory === 'MATERIAL' && (
                    <div>
                        <label htmlFor="expiryDate" className="label">MHD</label>
                        <input id="expiryDate" type="date" className="input" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
                    </div>
                )}

                {mainCategory === 'MACHINE' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="operatingHours" className="label">Betriebsstunden</label>
                            <input id="operatingHours" type="number" className="input" value={operatingHours} onChange={(e) => setOperatingHours(e.target.value)} />
                        </div>
                        <div>
                            <label htmlFor="serialNumber" className="label">Seriennummer</label>
                            <input id="serialNumber" type="text" className="input" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} />
                        </div>
                    </div>
                )}

                <div>
                    <label htmlFor="compatibility" className="label">Kompatibilität</label>
                    <input id="compatibility" type="text" className="input" value={compatibility} onChange={(e) => setCompatibility(e.target.value)} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="price" className="label">Preis (Netto €)</label>
                        <input id="price" type="number" step="0.01" className="input" value={price} onChange={(e) => setPrice(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="quantity" className="label">Menge</label>
                        <input id="quantity" type="number" min="1" className="input" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
                    </div>
                </div>

                {/* Emergency Toggle */}
                <div
                    className="flex items-center justify-between p-4 rounded-xl"
                    style={{
                        background: isEmergency ? 'rgba(239,68,68,0.08)' : 'var(--color-surface)',
                        border: `1px solid ${isEmergency ? 'rgba(239,68,68,0.3)' : 'var(--color-border)'}`,
                    }}
                >
                    <div>
                        <p className="font-semibold text-sm">🚨 Notfall-Inserat</p>
                        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Erscheint prominent im Notfall-Radar</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsEmergency(!isEmergency)}
                        className="w-12 h-6 rounded-full transition-all relative"
                        style={{ background: isEmergency ? 'var(--color-danger)' : 'var(--color-border)' }}
                    >
                        <div className="w-5 h-5 rounded-full absolute top-0.5 transition-all" style={{ background: 'white', left: isEmergency ? '26px' : '2px' }} />
                    </button>
                </div>

                <div className="flex gap-3 pt-2">
                    <button type="button" className="btn btn-outline flex-1" onClick={() => router.back()}>Abbrechen</button>
                    <button type="submit" className="btn btn-primary flex-1" disabled={saving}>
                        {saving ? 'Wird gespeichert...' : 'Änderungen speichern'}
                    </button>
                </div>
            </form>
        </div>
    );
}
