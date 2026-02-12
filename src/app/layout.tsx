import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "DiStock – B2B Marktplatz für Kanalsanierung",
    description:
        "Vermittlung von Material, Maschinen und Ersatzteilen zwischen Fachfirmen der Kanalsanierung. Notfall-Radar, MHD-Überwachung, fachspezifische Filter.",
    keywords: [
        "Kanalsanierung",
        "B2B Marktplatz",
        "Harz",
        "Liner",
        "Roboter",
        "Ersatzteile",
        "Fräsroboter",
        "Spülwagen",
    ],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="de">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
                    rel="stylesheet"
                />
            </head>
            <body>{children}</body>
        </html>
    );
}
