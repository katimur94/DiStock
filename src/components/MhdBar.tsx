'use client';

interface MhdBarProps {
    expiryDate: string; // ISO date string
    showLabel?: boolean;
}

export default function MhdBar({ expiryDate, showLabel = true }: MhdBarProps) {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffMs = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    // Calculate percentage (0-100), assume 180 days shelf life max
    const maxDays = 180;
    const percentage = Math.max(0, Math.min(100, (diffDays / maxDays) * 100));

    // Determine color based on days remaining
    let color: string;
    let label: string;

    if (diffDays <= 0) {
        color = 'var(--color-danger)';
        label = 'Abgelaufen!';
    } else if (diffDays <= 14) {
        color = 'var(--color-danger)';
        label = `${diffDays} Tage`;
    } else if (diffDays <= 30) {
        color = 'var(--color-warning)';
        label = `${diffDays} Tage`;
    } else if (diffDays <= 90) {
        color = 'var(--color-primary)';
        label = `${diffDays} Tage`;
    } else {
        color = 'var(--color-success)';
        label = `${diffDays} Tage`;
    }

    return (
        <div className="w-full">
            {showLabel && (
                <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                        MHD
                    </span>
                    <span className="text-xs font-bold" style={{ color }}>
                        {label}
                    </span>
                </div>
            )}
            <div
                className="w-full h-2 rounded-full overflow-hidden"
                style={{ background: 'var(--color-surface-light)' }}
            >
                <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                        width: `${percentage}%`,
                        background: color,
                        boxShadow: diffDays <= 14 ? `0 0 8px ${color}` : 'none',
                    }}
                />
            </div>
        </div>
    );
}
