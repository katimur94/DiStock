import Link from 'next/link';

export default function PendingPage() {
    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse 60% 40% at 50% 30%, rgba(255,157,0,0.06), transparent)',
                }}
            />

            <div className="w-full max-w-md relative z-10 text-center">
                {/* Logo */}
                <Link href="/" className="inline-flex items-center gap-3 mb-10">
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

                <div className="card p-10">
                    {/* Animated Status Icon */}
                    <div className="mb-6">
                        <div
                            className="w-20 h-20 rounded-full mx-auto flex items-center justify-center animate-pulse-glow"
                            style={{
                                background: 'var(--color-primary-glow)',
                                border: '2px solid var(--color-primary)',
                            }}
                        >
                            <span className="text-3xl">⏳</span>
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold mb-3">Verifizierung läuft</h1>
                    <p
                        className="text-sm leading-relaxed mb-6"
                        style={{ color: 'var(--color-text-muted)' }}
                    >
                        Vielen Dank für deine Registrierung! Wir prüfen jetzt deinen
                        Gewerbeschein. Du erhältst eine E-Mail, sobald dein Konto
                        freigeschaltet wurde.
                    </p>

                    <div
                        className="p-4 rounded-lg text-sm text-left mb-6"
                        style={{
                            background: 'var(--color-surface-light)',
                            border: '1px solid var(--color-border)',
                        }}
                    >
                        <p className="font-semibold mb-2" style={{ color: 'var(--color-primary)' }}>
                            Was passiert als Nächstes?
                        </p>
                        <ul className="flex flex-col gap-2" style={{ color: 'var(--color-text-muted)' }}>
                            <li className="flex items-start gap-2">
                                <span style={{ color: 'var(--color-primary)' }}>1.</span>
                                Wir prüfen dein hochgeladenes Dokument (max. 24h)
                            </li>
                            <li className="flex items-start gap-2">
                                <span style={{ color: 'var(--color-primary)' }}>2.</span>
                                Du bekommst eine Bestätigungs-E-Mail
                            </li>
                            <li className="flex items-start gap-2">
                                <span style={{ color: 'var(--color-primary)' }}>3.</span>
                                Danach hast du vollen Zugang zum Marktplatz
                            </li>
                        </ul>
                    </div>

                    <Link href="/" className="btn btn-outline w-full">
                        Zurück zur Startseite
                    </Link>
                </div>
            </div>
        </div>
    );
}
