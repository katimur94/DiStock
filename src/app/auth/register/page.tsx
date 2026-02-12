'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/translate-errors';

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Step 1 fields
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');

    // Step 2 fields
    const [companyName, setCompanyName] = useState('');
    const [phone, setPhone] = useState('');
    const [city, setCity] = useState('');

    const handleStep1 = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Passwort muss mindestens 8 Zeichen lang sein.');
            return;
        }
        if (password !== passwordConfirm) {
            setError('Passwörter stimmen nicht überein.');
            return;
        }
        setStep(2);
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!companyName.trim()) {
            setError('Firmenname ist erforderlich.');
            return;
        }

        setLoading(true);

        try {
            const supabase = createClient();

            // 1. Create auth user
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
            });

            if (authError) {
                setError(translateAuthError(authError.message));
                return;
            }

            if (!authData.user) {
                setError('Registrierung fehlgeschlagen.');
                return;
            }

            // 2. Create profile (unverified by default)
            const { error: profileError } = await supabase.from('profiles').insert({
                id: authData.user.id,
                company_name: companyName,
                contact_email: email,
                phone: phone || null,
                location_city: city || null,
                verification_status: 'unverified',
                verification_doc_url: null,
            });

            if (profileError) {
                setError('Profil konnte nicht erstellt werden: ' + translateAuthError(profileError.message));
                return;
            }

            router.push('/dashboard');
        } catch {
            setError('Ein unerwarteter Fehler ist aufgetreten.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            {/* Background */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse 60% 40% at 50% 30%, rgba(255,157,0,0.06), transparent)',
                }}
            />

            <div className="w-full max-w-lg relative z-10">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center gap-3">
                        <div
                            className="w-12 h-12 rounded-lg flex items-center justify-center font-black text-xl"
                            style={{
                                background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                                color: 'var(--color-background)',
                            }}
                        >
                            Di
                        </div>
                        <span className="text-2xl font-bold tracking-tight">
                            Di<span style={{ color: 'var(--color-primary)' }}>Stock</span>
                        </span>
                    </Link>
                </div>

                {/* Progress Steps – nur noch 2 */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {[1, 2].map((s) => (
                        <div key={s} className="flex items-center gap-2">
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                                style={{
                                    background: step >= s ? 'var(--color-primary)' : 'var(--color-surface-light)',
                                    color: step >= s ? 'var(--color-background)' : 'var(--color-text-muted)',
                                }}
                            >
                                {step > s ? '✓' : s}
                            </div>
                            {s < 2 && (
                                <div
                                    className="w-16 h-0.5 rounded"
                                    style={{
                                        background: step > s ? 'var(--color-primary)' : 'var(--color-border)',
                                    }}
                                />
                            )}
                        </div>
                    ))}
                </div>

                {/* Card */}
                <div className="card p-8">
                    {error && (
                        <div
                            className="mb-4 p-3 rounded-lg text-sm"
                            style={{
                                background: 'rgba(239,68,68,0.1)',
                                border: '1px solid rgba(239,68,68,0.3)',
                                color: 'var(--color-danger)',
                            }}
                        >
                            {error}
                        </div>
                    )}

                    {/* Step 1: Account */}
                    {step === 1 && (
                        <form onSubmit={handleStep1} className="flex flex-col gap-4">
                            <div>
                                <h2 className="text-xl font-bold mb-1">Konto erstellen</h2>
                                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                    Schritt 1 von 2 — Zugangsdaten
                                </p>
                            </div>

                            {/* Google OAuth */}
                            <button
                                type="button"
                                className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-semibold text-sm transition-all"
                                style={{
                                    background: 'var(--color-surface-light)',
                                    border: '1px solid var(--color-border)',
                                    color: 'var(--color-text)',
                                }}
                                onClick={async () => {
                                    const supabase = createClient();
                                    await supabase.auth.signInWithOAuth({
                                        provider: 'google',
                                        options: {
                                            redirectTo: `${window.location.origin}/auth/callback`,
                                        },
                                    });
                                }}
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                Mit Google registrieren
                            </button>

                            {/* Divider */}
                            <div className="flex items-center gap-3">
                                <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
                                <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>oder mit E-Mail</span>
                                <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
                            </div>
                            <div>
                                <label htmlFor="email" className="label">E-Mail *</label>
                                <input
                                    id="email"
                                    type="email"
                                    className="input"
                                    placeholder="firma@beispiel.de"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="password" className="label">Passwort *</label>
                                <input
                                    id="password"
                                    type="password"
                                    className="input"
                                    placeholder="Mindestens 8 Zeichen"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="passwordConfirm" className="label">Passwort bestätigen *</label>
                                <input
                                    id="passwordConfirm"
                                    type="password"
                                    className="input"
                                    placeholder="Passwort wiederholen"
                                    value={passwordConfirm}
                                    onChange={(e) => setPasswordConfirm(e.target.value)}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn btn-primary btn-lg w-full mt-2">
                                Weiter →
                            </button>
                        </form>
                    )}

                    {/* Step 2: Company Info + Finish */}
                    {step === 2 && (
                        <form onSubmit={handleRegister} className="flex flex-col gap-4">
                            <div>
                                <h2 className="text-xl font-bold mb-1">Firmendaten</h2>
                                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                                    Schritt 2 von 2 — Unternehmensinformationen
                                </p>
                            </div>
                            <div>
                                <label htmlFor="companyName" className="label">Firmenname *</label>
                                <input
                                    id="companyName"
                                    type="text"
                                    className="input"
                                    placeholder="z.B. Ditom Kanaltechnik GmbH"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="phone" className="label">Telefon</label>
                                <input
                                    id="phone"
                                    type="tel"
                                    className="input"
                                    placeholder="+49 ..."
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </div>
                            <div>
                                <label htmlFor="city" className="label">Standort / Stadt</label>
                                <input
                                    id="city"
                                    type="text"
                                    className="input"
                                    placeholder="z.B. Düsseldorf"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                />
                            </div>

                            {/* Verification Hint */}
                            <div
                                className="p-3 rounded-lg text-sm"
                                style={{
                                    background: 'var(--color-secondary-glow)',
                                    border: '1px solid rgba(14,165,233,0.2)',
                                    color: 'var(--color-secondary)',
                                }}
                            >
                                💡 Du kannst dich nach der Registrierung in deinem Profil verifizieren lassen (Gewerbeschein / HRB hochladen), um ein Vertrauens-Badge zu erhalten.
                            </div>

                            <div className="flex gap-3 mt-2">
                                <button
                                    type="button"
                                    className="btn btn-outline flex-1"
                                    onClick={() => setStep(1)}
                                >
                                    ← Zurück
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary flex-1"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <span className="flex items-center gap-2">
                                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                            </svg>
                                            Wird erstellt...
                                        </span>
                                    ) : (
                                        'Registrierung abschließen ✓'
                                    )}
                                </button>
                            </div>
                        </form>
                    )}

                    <p className="text-center text-sm mt-6" style={{ color: 'var(--color-text-muted)' }}>
                        Bereits registriert?{' '}
                        <Link
                            href="/auth/login"
                            className="font-semibold"
                            style={{ color: 'var(--color-primary)' }}
                        >
                            Jetzt anmelden
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
