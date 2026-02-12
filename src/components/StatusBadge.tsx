import { ItemCondition, CONDITION_LABELS } from '@/lib/types';

interface StatusBadgeProps {
    type: 'condition' | 'verification' | 'emergency' | 'category';
    value: string;
}

export default function StatusBadge({ type, value }: StatusBadgeProps) {
    const getStyle = (): { className: string; label: string } => {
        switch (type) {
            case 'condition':
                switch (value as ItemCondition) {
                    case 'NEW':
                        return { className: 'badge-success', label: CONDITION_LABELS.NEW };
                    case 'USED':
                        return { className: 'badge-warning', label: CONDITION_LABELS.USED };
                    case 'REFURBISHED':
                        return { className: 'badge-secondary', label: CONDITION_LABELS.REFURBISHED };
                    case 'DEFECTIVE':
                        return { className: 'badge-danger', label: CONDITION_LABELS.DEFECTIVE };
                    default:
                        return { className: 'badge-neutral', label: value };
                }

            case 'verification':
                switch (value) {
                    case 'verified':
                        return { className: 'badge-success', label: '✓ Verifiziert' };
                    case 'pending':
                        return { className: 'badge-warning', label: '⏳ Ausstehend' };
                    case 'rejected':
                        return { className: 'badge-danger', label: '✗ Abgelehnt' };
                    default:
                        return { className: 'badge-neutral', label: value };
                }

            case 'emergency':
                return { className: 'badge-danger', label: '🚨 Notfall' };

            case 'category':
                return { className: 'badge-primary', label: value };

            default:
                return { className: 'badge-neutral', label: value };
        }
    };

    const { className, label } = getStyle();

    return <span className={`badge ${className}`}>{label}</span>;
}
