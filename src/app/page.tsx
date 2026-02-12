import Link from "next/link";

export default function HomePage() {
    return (
        <div className="min-h-screen relative overflow-hidden">
            {/* Background Effects */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(255,157,0,0.1), transparent), radial-gradient(ellipse 60% 40% at 80% 50%, rgba(14,165,233,0.06), transparent)",
                }}
            />

            {/* Navigation */}
            <nav className="relative z-10 flex items-center justify-between px-6 md:px-12 py-5">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-lg flex items-center justify-center font-black text-lg"
                        style={{
                            background:
                                "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))",
                            color: "var(--color-background)",
                        }}
                    >
                        Di
                    </div>
                    <span className="text-xl font-bold tracking-tight">
                        Di<span style={{ color: "var(--color-primary)" }}>Stock</span>
                    </span>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/auth/login" className="btn btn-ghost">
                        Anmelden
                    </Link>
                    <Link href="/auth/register" className="btn btn-primary">
                        Kostenlos registrieren
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 flex flex-col items-center justify-center px-6 pb-20"
                style={{ paddingTop: "80px" }}>
                {/* Badge */}
                <div
                    className="badge badge-primary animate-fade-in"
                    style={{ animationDelay: "0.1s", opacity: 0, marginBottom: "32px" }}
                >
                    🏗️ B2B-Marktplatz für Kanalsanierung
                </div>

                {/* Headline */}
                <h1
                    className="text-4xl md:text-6xl lg:text-7xl font-black text-center max-w-4xl leading-tight animate-fade-in"
                    style={{ animationDelay: "0.2s", opacity: 0 }}
                >
                    Material & Maschinen.{" "}
                    <span
                        style={{
                            background:
                                "linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                        }}
                    >
                        Sofort verfügbar.
                    </span>
                </h1>

                {/* Sub-headline */}
                <p
                    className="text-lg md:text-xl max-w-2xl text-center animate-fade-in"
                    style={{
                        color: "var(--color-text-muted)",
                        animationDelay: "0.35s",
                        opacity: 0,
                        marginTop: "28px",
                        lineHeight: "1.7",
                    }}
                >
                    Harze, Liner, Fräsroboter, Kameras und Ersatzteile — alles an einem
                    Ort. Mit Notfall-Radar und MHD-Überwachung für deine
                    Kanalsanierungsprojekte.
                </p>

                {/* CTA Buttons */}
                <div
                    className="flex flex-col sm:flex-row gap-4 animate-fade-in"
                    style={{ animationDelay: "0.5s", opacity: 0, marginTop: "48px" }}
                >
                    <Link href="/auth/register" className="btn btn-primary btn-lg">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M10 4v12M4 10h12" />
                        </svg>
                        Jetzt starten
                    </Link>
                    <Link href="/marktplatz" className="btn btn-outline btn-lg">
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="9" cy="9" r="5" />
                            <path d="M13 13l4 4" />
                        </svg>
                        Marktplatz ansehen
                    </Link>
                </div>

                {/* Divider */}
                <div style={{
                    width: "80px",
                    height: "2px",
                    background: "linear-gradient(90deg, transparent, var(--color-primary), transparent)",
                    marginTop: "100px",
                    marginBottom: "100px",
                    opacity: 0.4,
                }} />

                {/* Feature Cards */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "32px",
                    maxWidth: "1100px",
                    width: "100%",
                }}>
                    {/* Card 1: Material */}
                    <div
                        className="card animate-fade-in"
                        style={{
                            animationDelay: "0.6s",
                            opacity: 0,
                            padding: "36px 32px",
                        }}
                    >
                        <div
                            style={{
                                width: "56px",
                                height: "56px",
                                borderRadius: "14px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "20px",
                                fontSize: "1.6rem",
                                background: "var(--color-primary-glow)",
                            }}
                        >
                            🧪
                        </div>
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "12px" }}>
                            Verbrauchsmaterial
                        </h3>
                        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.7" }}>
                            Harze, Liner, Glasfaser — filterbar nach Typ, Dimension,
                            Aushärtung und MHD. Nie wieder abgelaufenes Material.
                        </p>
                    </div>

                    {/* Card 2: Machines */}
                    <div
                        className="card animate-fade-in"
                        style={{
                            animationDelay: "0.7s",
                            opacity: 0,
                            padding: "36px 32px",
                        }}
                    >
                        <div
                            style={{
                                width: "56px",
                                height: "56px",
                                borderRadius: "14px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "20px",
                                fontSize: "1.6rem",
                                background: "var(--color-secondary-glow)",
                            }}
                        >
                            🤖
                        </div>
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "12px" }}>
                            Maschinen & Geräte
                        </h3>
                        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.7" }}>
                            Fräsroboter, Kameras, Spülwägen — mit Betriebsstunden,
                            Herstellerfilter und Kompatibilitätscheck.
                        </p>
                    </div>

                    {/* Card 3: Spare Parts */}
                    <div
                        className="card animate-fade-in"
                        style={{
                            animationDelay: "0.8s",
                            opacity: 0,
                            padding: "36px 32px",
                        }}
                    >
                        <div
                            style={{
                                width: "56px",
                                height: "56px",
                                borderRadius: "14px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                marginBottom: "20px",
                                fontSize: "1.6rem",
                                background: "rgba(34,197,94,0.15)",
                            }}
                        >
                            🔧
                        </div>
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "12px" }}>
                            Ersatzteile
                        </h3>
                        <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem", lineHeight: "1.7" }}>
                            Platinen, Motoren, Schleifringe — finde das passende Teil für
                            deine Anlage. Neu, gebraucht oder generalüberholt.
                        </p>
                    </div>
                </div>

                {/* Divider */}
                <div style={{
                    width: "80px",
                    height: "2px",
                    background: "linear-gradient(90deg, transparent, var(--color-secondary), transparent)",
                    marginTop: "100px",
                    marginBottom: "100px",
                    opacity: 0.3,
                }} />

                {/* USP Section */}
                <div
                    className="animate-fade-in"
                    style={{
                        animationDelay: "0.9s",
                        opacity: 0,
                        maxWidth: "1000px",
                        width: "100%",
                    }}
                >
                    <div className="glass" style={{ borderRadius: "20px", padding: "48px 40px" }}>
                        <h2 style={{
                            textAlign: "center",
                            fontSize: "1.5rem",
                            fontWeight: 800,
                            marginBottom: "48px",
                        }}>
                            Was DiStock <span style={{ color: "var(--color-primary)" }}>besonders</span> macht
                        </h2>
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                            gap: "40px",
                            textAlign: "center",
                        }}>
                            <div>
                                <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>
                                    🚨
                                </div>
                                <h4 style={{ fontWeight: 700, marginBottom: "8px", fontSize: "1.05rem" }}>
                                    Notfall-Radar
                                </h4>
                                <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", lineHeight: "1.6" }}>
                                    Finde sofort verfügbares Material in deiner Nähe.
                                </p>
                            </div>
                            <div>
                                <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>
                                    📅
                                </div>
                                <h4 style={{ fontWeight: 700, marginBottom: "8px", fontSize: "1.05rem" }}>
                                    MHD-Überwachung
                                </h4>
                                <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", lineHeight: "1.6" }}>
                                    Automatische Alarme bevor dein Harz abläuft.
                                </p>
                            </div>
                            <div>
                                <div style={{ fontSize: "2.5rem", marginBottom: "16px" }}>
                                    🎯
                                </div>
                                <h4 style={{ fontWeight: 700, marginBottom: "8px", fontSize: "1.05rem" }}>
                                    Fachspezifisch
                                </h4>
                                <p style={{ color: "var(--color-text-muted)", fontSize: "0.875rem", lineHeight: "1.6" }}>
                                    Filter gebaut für die Kanalsanierung — DN, Betriebsstunden,
                                    Hersteller.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer
                    className="animate-fade-in"
                    style={{
                        color: "var(--color-text-dim)",
                        fontSize: "0.8rem",
                        animationDelay: "1s",
                        opacity: 0,
                        marginTop: "120px",
                        textAlign: "center",
                        paddingBottom: "40px",
                    }}
                >
                    <p>
                        © 2026 DiStock — Ein Projekt von{" "}
                        <span style={{ color: "var(--color-primary)" }}>Timur Kalayci</span>
                    </p>
                </footer>
            </main>
        </div>
    );
}
