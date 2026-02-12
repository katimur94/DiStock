import Link from 'next/link';
import { Listing, MAIN_CATEGORY_LABELS, CONDITION_LABELS } from '@/lib/types';
import MhdBar from './MhdBar';
import StatusBadge from './StatusBadge';

interface ResinCardProps {
    listing: Listing;
}

export default function ResinCard({ listing }: ResinCardProps) {
    const formatPrice = (price: number | null) => {
        if (!price) return 'Auf Anfrage';
        return new Intl.NumberFormat('de-DE', {
            style: 'currency',
            currency: 'EUR',
        }).format(price);
    };

    const categoryEmoji: Record<string, string> = {
        MATERIAL: '🧪',
        MACHINE: '🤖',
        SPARE_PART: '🔧',
    };

    return (
        <Link href={`/marktplatz/${listing.id}`} className="block">
            <div className={`card group ${listing.is_emergency ? 'card-emergency' : ''}`}>
                {/* Image Header */}
                <div
                    className="relative h-48 flex items-center justify-center"
                    style={{
                        background:
                            'linear-gradient(135deg, var(--color-surface-light), var(--color-surface))',
                    }}
                >
                    {listing.images && listing.images.length > 0 ? (
                        <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="text-5xl opacity-30">
                            {categoryEmoji[listing.main_category] || '📦'}
                        </span>
                    )}

                    {/* Top-left badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                        {listing.is_emergency && (
                            <StatusBadge type="emergency" value="emergency" />
                        )}
                        {listing.condition && (
                            <StatusBadge type="condition" value={listing.condition} />
                        )}
                    </div>

                    {/* Operating hours (top-right for machines) */}
                    {listing.operating_hours !== null && listing.operating_hours !== undefined && (
                        <div
                            className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-bold"
                            style={{
                                background: 'rgba(0,0,0,0.7)',
                                backdropFilter: 'blur(4px)',
                                color: 'var(--color-secondary)',
                            }}
                        >
                            ⏱ {listing.operating_hours.toLocaleString('de-DE')} Bh
                        </div>
                    )}
                </div>

                {/* Body */}
                <div className="p-4">
                    {/* Category */}
                    <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium" style={{ color: 'var(--color-text-dim)' }}>
                            {categoryEmoji[listing.main_category]}{' '}
                            {MAIN_CATEGORY_LABELS[listing.main_category]}
                        </span>
                        {listing.manufacturer && (
                            <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                • {listing.manufacturer}
                            </span>
                        )}
                    </div>

                    {/* Title */}
                    <h3 className="font-bold text-base mb-1 group-hover:text-[var(--color-primary)] transition-colors line-clamp-2">
                        {listing.title}
                    </h3>

                    {/* Description snippet */}
                    {listing.description && (
                        <p
                            className="text-xs mb-3 line-clamp-2"
                            style={{ color: 'var(--color-text-muted)' }}
                        >
                            {listing.description}
                        </p>
                    )}

                    {/* MHD Bar (only for materials with expiry) */}
                    {listing.expiry_date && (
                        <div className="mb-3">
                            <MhdBar expiryDate={listing.expiry_date} />
                        </div>
                    )}

                    {/* Compatibility */}
                    {listing.compatibility && (
                        <p
                            className="text-xs mb-3"
                            style={{ color: 'var(--color-secondary)' }}
                        >
                            🔗 {listing.compatibility}
                        </p>
                    )}

                    {/* Footer: Price + Quantity */}
                    <div
                        className="flex items-center justify-between pt-3"
                        style={{ borderTop: '1px solid var(--color-border)' }}
                    >
                        <span className="text-lg font-black" style={{ color: 'var(--color-primary)' }}>
                            {formatPrice(listing.price)}
                        </span>
                        {listing.quantity > 1 && (
                            <span className="text-xs" style={{ color: 'var(--color-text-dim)' }}>
                                × {listing.quantity} verfügbar
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}
