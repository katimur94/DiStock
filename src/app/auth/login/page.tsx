'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { translateAuthError } from '@/lib/translate-errors';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const supabase = createClient();
            const { error: authError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (authError) {
                setError(translateAuthError(authError.message));
                return;
            }

            router.push('/dashboard');
            router.refresh();
        } catch {
            setError('Ein unerwarteter Fehler ist aufgetreten.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            {/* Background */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse 60% 40% at 50% 30%, rgba(255,157,0,0.06), transparent)',
                }}
            />

            <div className="w-full max-w-md relative z-10">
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

                {/* Card */}
                <div className="card p-8">
                    <h1 className="text-2xl font-bold mb-1">Willkommen zurück</h1>
                    <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>
                        Melde dich an, um auf den Marktplatz zuzugreifen.
                    </p>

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
                        Mit Google anmelden
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-2">
                        <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
                        <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>oder</span>
                        <div className="flex-1 h-px" style={{ background: 'var(--color-border)' }} />
                    </div>

                    <form onSubmit={handleLogin} className="flex flex-col gap-4">
                        <div>
                            <label htmlFor="email" className="label">E-Mail</label>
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
                            <label htmlFor="password" className="label">Passwort</label>
                            <input
                                id="password"
                                type="password"
                                className="input"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-full mt-2"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Anmelden...
                                </span>
                            ) : (
                                'Anmelden'
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm mt-6" style={{ color: 'var(--color-text-muted)' }}>
                        Noch kein Konto?{' '}
                        <Link
                            href="/auth/register"
                            className="font-semibold"
                            style={{ color: 'var(--color-primary)' }}
                        >
                            Jetzt registrieren
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
