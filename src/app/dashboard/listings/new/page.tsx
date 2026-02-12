'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
    MainCategory,
    SubCategory,
    ItemCondition,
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

export default function NewListingPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [imageFiles, setImageFiles] = useState<File[]>([]);

    // Form state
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

    const handleCategoryChange = (cat: MainCategory) => {
        setMainCategory(cat);
        setSubCategory(subCategoriesByMain[cat][0]);
    };

    const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setImageFiles((prev) => [...prev, ...Array.from(e.target.files!)].slice(0, 5));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setError('Nicht angemeldet.');
                return;
            }

            // Upload images
            const imageUrls: string[] = [];
            for (const file of imageFiles) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
                const { error: uploadError } = await supabase.storage
                    .from('listing-images')
                    .upload(fileName, file);

                if (!uploadError) {
                    const { data: urlData } = supabase.storage
                        .from('listing-images')
                        .getPublicUrl(fileName);
                    imageUrls.push(urlData.publicUrl);
                }
            }

            // Insert listing
            const { error: insertError } = await supabase.from('listings').insert({
                user_id: user.id,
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
                images: imageUrls,
            });

            if (insertError) {
                setError('Fehler beim Erstellen: ' + insertError.message);
                return;
            }

            router.push('/dashboard/listings');
        } catch {
            setError('Ein unerwarteter Fehler ist aufgetreten.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl">
            <h1 className="text-2xl font-bold mb-1">Neues Inserat erstellen</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
                Biete Material, Maschinen oder Ersatzteile auf dem Marktplatz an.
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

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {/* Category Selection */}
                <div>
                    <label className="label">Hauptkategorie *</label>
                    <div className="grid grid-cols-3 gap-3">
                        {(Object.keys(MAIN_CATEGORY_LABELS) as MainCategory[]).map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCategoryChange(cat)}
                                className="p-4 rounded-lg text-center transition-all text-sm font-medium"
                                style={{
                                    background: mainCategory === cat ? 'var(--color-primary-glow)' : 'var(--color-surface)',
                                    border: `1px solid ${mainCategory === cat ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                    color: mainCategory === cat ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                }}
                            >
                                <span className="text-2xl block mb-1">
                                    {cat === 'MATERIAL' ? '🧪' : cat === 'MACHINE' ? '🤖' : '🔧'}
                                </span>
                                {MAIN_CATEGORY_LABELS[cat]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sub Category */}
                <div>
                    <label htmlFor="subCategory" className="label">Unterkategorie</label>
                    <select
                        id="subCategory"
                        className="select"
                        value={subCategory}
                        onChange={(e) => setSubCategory(e.target.value as SubCategory)}
                    >
                        {subCategoriesByMain[mainCategory].map((sc) => (
                            <option key={sc} value={sc}>
                                {SUB_CATEGORY_LABELS[sc]}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Title */}
                <div>
                    <label htmlFor="title" className="label">Titel *</label>
                    <input
                        id="title"
                        type="text"
                        className="input"
                        placeholder="z.B. ProKASRO Fräsmotor oder Bodenbender Epoxi Winter"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="label">Beschreibung</label>
                    <textarea
                        id="description"
                        className="textarea"
                        placeholder="Detaillierte Beschreibung des Artikels..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                {/* Condition & Manufacturer Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="condition" className="label">Zustand</label>
                        <select
                            id="condition"
                            className="select"
                            value={condition}
                            onChange={(e) => setCondition(e.target.value as ItemCondition)}
                        >
                            {(Object.keys(CONDITION_LABELS) as ItemCondition[]).map((c) => (
                                <option key={c} value={c}>{CONDITION_LABELS[c]}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="manufacturer" className="label">Hersteller</label>
                        <select
                            id="manufacturer"
                            className="select"
                            value={manufacturer}
                            onChange={(e) => setManufacturer(e.target.value)}
                        >
                            <option value="">— Auswählen —</option>
                            {MANUFACTURER_OPTIONS.map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Material-specific: Expiry */}
                {mainCategory === 'MATERIAL' && (
                    <div>
                        <label htmlFor="expiryDate" className="label">
                            Mindesthaltbarkeitsdatum (MHD)
                        </label>
                        <input
                            id="expiryDate"
                            type="date"
                            className="input"
                            value={expiryDate}
                            onChange={(e) => setExpiryDate(e.target.value)}
                        />
                    </div>
                )}

                {/* Machine-specific: Operating Hours & Serial */}
                {mainCategory === 'MACHINE' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="operatingHours" className="label">Betriebsstunden</label>
                            <input
                                id="operatingHours"
                                type="number"
                                className="input"
                                placeholder="z.B. 1200"
                                value={operatingHours}
                                onChange={(e) => setOperatingHours(e.target.value)}
                            />
                        </div>
                        <div>
                            <label htmlFor="serialNumber" className="label">Seriennummer</label>
                            <input
                                id="serialNumber"
                                type="text"
                                className="input"
                                placeholder="Zur Diebstahl-Prüfung"
                                value={serialNumber}
                                onChange={(e) => setSerialNumber(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {/* Compatibility */}
                <div>
                    <label htmlFor="compatibility" className="label">Kompatibilität</label>
                    <input
                        id="compatibility"
                        type="text"
                        className="input"
                        placeholder="z.B. Passend für DN 100-200"
                        value={compatibility}
                        onChange={(e) => setCompatibility(e.target.value)}
                    />
                </div>

                {/* Price & Quantity */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="price" className="label">Preis (Netto in €)</label>
                        <input
                            id="price"
                            type="number"
                            step="0.01"
                            className="input"
                            placeholder="z.B. 1250.00"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>
                    <div>
                        <label htmlFor="quantity" className="label">Menge</label>
                        <input
                            id="quantity"
                            type="number"
                            min="1"
                            className="input"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                        />
                    </div>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="label">Fotos (max. 5)</label>
                    <div
                        className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors"
                        style={{
                            borderColor: imageFiles.length > 0 ? 'var(--color-success)' : 'var(--color-border)',
                            background: imageFiles.length > 0 ? 'rgba(34,197,94,0.05)' : 'transparent',
                        }}
                        onClick={() => document.getElementById('imageUpload')?.click()}
                    >
                        <input
                            id="imageUpload"
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={handleImageAdd}
                        />
                        {imageFiles.length > 0 ? (
                            <div className="flex flex-wrap gap-2 justify-center">
                                {imageFiles.map((f, i) => (
                                    <div
                                        key={i}
                                        className="px-3 py-1.5 rounded-md text-xs font-medium"
                                        style={{ background: 'var(--color-surface-light)' }}
                                    >
                                        📷 {f.name}
                                    </div>
                                ))}
                                <p className="w-full text-xs mt-2" style={{ color: 'var(--color-text-muted)' }}>
                                    Klicke um weitere Bilder hinzuzufügen
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="text-3xl mb-2">📷</div>
                                <p className="text-sm font-medium">Bilder hochladen</p>
                                <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                                    Klicke oder ziehe Bilder hierher
                                </p>
                            </>
                        )}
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
                        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            Erscheint prominent im Notfall-Radar
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsEmergency(!isEmergency)}
                        className="w-12 h-6 rounded-full transition-all relative"
                        style={{
                            background: isEmergency ? 'var(--color-danger)' : 'var(--color-border)',
                        }}
                    >
                        <div
                            className="w-5 h-5 rounded-full absolute top-0.5 transition-all"
                            style={{
                                background: 'white',
                                left: isEmergency ? '26px' : '2px',
                            }}
                        />
                    </button>
                </div>

                {/* Submit */}
                <div className="flex gap-3 pt-2">
                    <button
                        type="button"
                        className="btn btn-outline flex-1"
                        onClick={() => router.back()}
                    >
                        Abbrechen
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary flex-1"
                        disabled={loading}
                    >
                        {loading ? 'Wird erstellt...' : 'Inserat veröffentlichen'}
                    </button>
                </div>
            </form>
        </div>
    );
}
