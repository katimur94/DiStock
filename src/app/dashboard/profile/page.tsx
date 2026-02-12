'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/lib/types';

export default function ProfilePage() {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(false);

    const [companyName, setCompanyName] = useState('');
    const [contactEmail, setContactEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [city, setCity] = useState('');
    const [showEmail, setShowEmail] = useState(false);
    const [showPhone, setShowPhone] = useState(false);
    const [showLocation, setShowLocation] = useState(true);
    const [docFile, setDocFile] = useState<File | null>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (data) {
                const p = data as Profile;
                setProfile(p);
                setCompanyName(p.company_name);
                setContactEmail(p.contact_email || '');
                setPhone(p.phone || '');
                setCity(p.location_city || '');
                setShowEmail(p.show_email ?? false);
                setShowPhone(p.show_phone ?? false);
                setShowLocation(p.show_location ?? true);
            }
            setLoading(false);
        };

        fetchProfile();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSuccess(false);

        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        await supabase
            .from('profiles')
            .update({
                company_name: companyName,
                contact_email: contactEmail || null,
                phone: phone || null,
                location_city: city || null,
                show_email: showEmail,
                show_phone: showPhone,
                show_location: showLocation,
            })
            .eq('id', user.id);

        setSuccess(true);
        setSaving(false);
        setTimeout(() => setSuccess(false), 3000);
    };

    const handleVerificationUpload = async () => {
        if (!docFile || !profile) return;
        setUploading(true);
        setUploadSuccess(false);

        try {
            const supabase = createClient();
            const fileExt = docFile.name.split('.').pop();
            const fileName = `${profile.id}/verification.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('verification-docs')
                .upload(fileName, docFile, { upsert: true });

            if (uploadError) {
                alert('Upload fehlgeschlagen: ' + uploadError.message);
                return;
            }

            const { data: urlData } = supabase.storage
                .from('verification-docs')
                .getPublicUrl(fileName);

            await supabase
                .from('profiles')
                .update({
                    verification_status: 'pending',
                    verification_doc_url: urlData.publicUrl,
                })
                .eq('id', profile.id);

            setProfile({ ...profile, verification_status: 'pending' as const });
            setUploadSuccess(true);
            setDocFile(null);
            setTimeout(() => setUploadSuccess(false), 5000);
        } catch {
            alert('Ein Fehler ist aufgetreten.');
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-4xl animate-pulse">🏢</div>
            </div>
        );
    }

    const statusConfig = {
        verified: { icon: '✅', label: 'Verifiziert', bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)', desc: 'Dein Unternehmen ist verifiziert. Käufer sehen ein Vertrauens-Badge.' },
        pending: { icon: '⏳', label: 'Wird geprüft', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', desc: 'Dein Dokument wird geprüft. Du wirst benachrichtigt, sobald die Prüfung abgeschlossen ist.' },
        unverified: { icon: '🔓', label: 'Nicht verifiziert', bg: 'rgba(100,116,139,0.08)', border: 'rgba(100,116,139,0.2)', desc: 'Lade einen Gewerbeschein oder HRB-Auszug hoch, um ein Vertrauens-Badge zu erhalten.' },
        rejected: { icon: '❌', label: 'Abgelehnt', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', desc: 'Dein Dokument wurde abgelehnt. Bitte lade ein gültiges Dokument hoch.' },
    };

    const status = statusConfig[profile?.verification_status as keyof typeof statusConfig] || statusConfig.unverified;

    return (
        <div className="max-w-2xl">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <h1 className="text-2xl font-bold">Firmenprofil</h1>
                {profile && (
                    <Link
                        href={`/profil/${profile.id}`}
                        className="btn btn-outline"
                        style={{ fontSize: '0.8rem', textDecoration: 'none' }}
                    >
                        👁️ Öffentliches Profil ansehen
                    </Link>
                )}
            </div>
            <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
                Verwalte deine Unternehmensinformationen und Datenschutz-Einstellungen.
            </p>

            {/* Verification Status */}
            {profile && (
                <div
                    className="mb-6 p-4 rounded-xl flex items-center gap-3"
                    style={{ background: status.bg, border: `1px solid ${status.border}` }}
                >
                    <span className="text-xl">{status.icon}</span>
                    <div>
                        <p className="font-semibold text-sm">
                            Status: {status.label}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            Mitglied seit {new Date(profile.created_at).toLocaleDateString('de-DE')}
                        </p>
                    </div>
                </div>
            )}

            {success && (
                <div
                    className="mb-6 p-3 rounded-lg text-sm"
                    style={{
                        background: 'rgba(34,197,94,0.1)',
                        border: '1px solid rgba(34,197,94,0.3)',
                        color: 'var(--color-success)',
                    }}
                >
                    ✅ Profil erfolgreich gespeichert!
                </div>
            )}

            {/* Profile Form */}
            <form onSubmit={handleSave} className="flex flex-col gap-5">
                <div className="card p-6 flex flex-col gap-4">
                    <div>
                        <label htmlFor="companyName" className="label">Firmenname *</label>
                        <input id="companyName" type="text" className="input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required />
                    </div>
                    <div>
                        <label htmlFor="contactEmail" className="label">Kontakt-E-Mail</label>
                        <input id="contactEmail" type="email" className="input" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="phone" className="label">Telefon</label>
                        <input id="phone" type="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="city" className="label">Standort / Stadt</label>
                        <input id="city" type="text" className="input" value={city} onChange={(e) => setCity(e.target.value)} />
                    </div>
                </div>

                {/* Privacy Settings */}
                <div className="card p-6">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                        <span style={{ fontSize: '1.3rem' }}>🔒</span>
                        <div>
                            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Datenschutz</h2>
                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>
                                Bestimme, welche Daten auf deinem öffentlichen Profil sichtbar sind.
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {/* Show Email Toggle */}
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            background: 'var(--color-surface-light)',
                            border: '1px solid var(--color-border)',
                            cursor: 'pointer',
                        }}>
                            <div>
                                <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>📧 E-Mail-Adresse anzeigen</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>
                                    Deine E-Mail wird auf deinem Profil angezeigt
                                </p>
                            </div>
                            <div
                                onClick={(e) => { e.preventDefault(); setShowEmail(!showEmail); }}
                                style={{
                                    width: '48px',
                                    height: '26px',
                                    borderRadius: '13px',
                                    background: showEmail ? 'var(--color-primary)' : 'var(--color-surface)',
                                    border: `2px solid ${showEmail ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    flexShrink: 0,
                                }}
                            >
                                <div style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: showEmail ? 'var(--color-background)' : 'var(--color-text-dim)',
                                    position: 'absolute',
                                    top: '1px',
                                    left: showEmail ? '24px' : '1px',
                                    transition: 'all 0.2s ease',
                                }} />
                            </div>
                        </label>

                        {/* Show Phone Toggle */}
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            background: 'var(--color-surface-light)',
                            border: '1px solid var(--color-border)',
                            cursor: 'pointer',
                        }}>
                            <div>
                                <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>📞 Telefonnummer anzeigen</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>
                                    Deine Telefonnummer wird auf deinem Profil angezeigt
                                </p>
                            </div>
                            <div
                                onClick={(e) => { e.preventDefault(); setShowPhone(!showPhone); }}
                                style={{
                                    width: '48px',
                                    height: '26px',
                                    borderRadius: '13px',
                                    background: showPhone ? 'var(--color-primary)' : 'var(--color-surface)',
                                    border: `2px solid ${showPhone ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    flexShrink: 0,
                                }}
                            >
                                <div style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: showPhone ? 'var(--color-background)' : 'var(--color-text-dim)',
                                    position: 'absolute',
                                    top: '1px',
                                    left: showPhone ? '24px' : '1px',
                                    transition: 'all 0.2s ease',
                                }} />
                            </div>
                        </label>

                        {/* Show Location Toggle */}
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            background: 'var(--color-surface-light)',
                            border: '1px solid var(--color-border)',
                            cursor: 'pointer',
                        }}>
                            <div>
                                <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>📍 Standort anzeigen</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '2px' }}>
                                    Dein Standort wird auf deinem Profil angezeigt
                                </p>
                            </div>
                            <div
                                onClick={(e) => { e.preventDefault(); setShowLocation(!showLocation); }}
                                style={{
                                    width: '48px',
                                    height: '26px',
                                    borderRadius: '13px',
                                    background: showLocation ? 'var(--color-primary)' : 'var(--color-surface)',
                                    border: `2px solid ${showLocation ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                    position: 'relative',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    flexShrink: 0,
                                }}
                            >
                                <div style={{
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: showLocation ? 'var(--color-background)' : 'var(--color-text-dim)',
                                    position: 'absolute',
                                    top: '1px',
                                    left: showLocation ? '24px' : '1px',
                                    transition: 'all 0.2s ease',
                                }} />
                            </div>
                        </label>
                    </div>

                    <p style={{
                        fontSize: '0.75rem',
                        color: 'var(--color-text-dim)',
                        marginTop: '14px',
                        lineHeight: 1.5,
                    }}>
                        💡 <strong>Tipp:</strong> Dein Firmenname ist immer sichtbar. Kontakte (Freunde) sehen immer alle Daten unabhängig von diesen Einstellungen.
                    </p>
                </div>

                <button type="submit" className="btn btn-primary w-full" disabled={saving}>
                    {saving ? 'Wird gespeichert...' : 'Profil speichern'}
                </button>
            </form>

            {/* Verification Section – Optional */}
            {profile && profile.verification_status !== 'verified' && (
                <div className="mt-8">
                    <div className="card p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div
                                style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '10px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '1.2rem',
                                    background: 'var(--color-primary-glow)',
                                }}
                            >
                                🛡️
                            </div>
                            <div>
                                <h2 className="font-bold text-base">Verifizierung (optional)</h2>
                                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                                    Erhalte ein Vertrauens-Badge auf deinem Profil
                                </p>
                            </div>
                        </div>

                        <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)', lineHeight: '1.6' }}>
                            {status.desc}
                        </p>

                        {uploadSuccess && (
                            <div
                                className="mb-4 p-3 rounded-lg text-sm"
                                style={{
                                    background: 'rgba(34,197,94,0.1)',
                                    border: '1px solid rgba(34,197,94,0.3)',
                                    color: 'var(--color-success)',
                                }}
                            >
                                ✅ Dokument hochgeladen! Wir prüfen es so schnell wie möglich.
                            </div>
                        )}

                        {profile.verification_status !== 'pending' && (
                            <>
                                <div
                                    className="border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer"
                                    style={{
                                        borderColor: docFile ? 'var(--color-success)' : 'var(--color-border)',
                                        background: docFile ? 'rgba(34,197,94,0.05)' : 'transparent',
                                    }}
                                    onClick={() => document.getElementById('verifyDocUpload')?.click()}
                                >
                                    <input
                                        id="verifyDocUpload"
                                        type="file"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        className="hidden"
                                        onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                                    />
                                    {docFile ? (
                                        <>
                                            <div className="text-2xl mb-2">✅</div>
                                            <p className="font-semibold text-sm">{docFile.name}</p>
                                            <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                                                Klicke um eine andere Datei auszuwählen
                                            </p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="text-2xl mb-2">📄</div>
                                            <p className="font-semibold text-sm">Gewerbeschein oder HRB-Auszug hochladen</p>
                                            <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                                                PDF, JPG oder PNG — max. 10 MB
                                            </p>
                                        </>
                                    )}
                                </div>

                                {docFile && (
                                    <button
                                        type="button"
                                        className="btn btn-primary w-full mt-4"
                                        onClick={handleVerificationUpload}
                                        disabled={uploading}
                                    >
                                        {uploading ? 'Wird hochgeladen...' : '🛡️ Dokument einreichen'}
                                    </button>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
