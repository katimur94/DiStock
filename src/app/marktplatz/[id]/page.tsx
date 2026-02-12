'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
    Listing,
    Profile,
    MAIN_CATEGORY_LABELS,
    CONDITION_LABELS,
    SUB_CATEGORY_LABELS,
    SubCategory,
} from '@/lib/types';
import MhdBar from '@/components/MhdBar';
import StatusBadge from '@/components/StatusBadge';

export default function ListingDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [listing, setListing] = useState<Listing | null>(null);
    const [seller, setSeller] = useState<Profile | null>(null);
    const [currentUser, setCurrentUser] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [viewCount, setViewCount] = useState(0);

    // Contact Modal
    const [showContactModal, setShowContactModal] = useState(false);
    const [contactMessage, setContactMessage] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);
    const [messageSent, setMessageSent] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient();

            const { data: listingData } = await supabase
                .from('listings')
                .select('*, profiles(*)')
                .eq('id', params.id)
                .single();

            if (listingData) {
                setListing(listingData);
                setSeller(listingData.profiles);
                setLikeCount(listingData.like_count || 0);
                setViewCount((listingData.view_count || 0) + 1);

                // Increment view count
                await supabase
                    .from('listings')
                    .update({ view_count: (listingData.view_count || 0) + 1 })
                    .eq('id', params.id);

                // Pre-fill contact message
                setContactMessage(`Hallo,\n\nich interessiere mich für Ihr Inserat "${listingData.title}".\n\nKönnten Sie mir weitere Details mitteilen?\n\nMit freundlichen Grüßen`);
            }

            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: profileData } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                if (profileData) setCurrentUser(profileData);
            }

            // Check liked status
            const likedListings = JSON.parse(localStorage.getItem('distock_likes') || '[]');
            if (likedListings.includes(params.id)) {
                setLiked(true);
            }

            setLoading(false);
        };

        fetchData();
    }, [params.id]);

    const handleLike = async () => {
        if (!listing) return;
        const supabase = createClient();
        const likedListings: string[] = JSON.parse(localStorage.getItem('distock_likes') || '[]');

        if (liked) {
            const newLikes = likedListings.filter((id: string) => id !== listing.id);
            localStorage.setItem('distock_likes', JSON.stringify(newLikes));
            const newCount = Math.max(0, likeCount - 1);
            setLikeCount(newCount);
            setLiked(false);
            await supabase.from('listings').update({ like_count: newCount }).eq('id', listing.id);
        } else {
            likedListings.push(listing.id);
            localStorage.setItem('distock_likes', JSON.stringify(likedListings));
            const newCount = likeCount + 1;
            setLikeCount(newCount);
            setLiked(true);
            await supabase.from('listings').update({ like_count: newCount }).eq('id', listing.id);
        }
    };

    const handleSendMessage = async () => {
        if (!listing || !currentUser || !contactMessage.trim()) return;
        setSendingMessage(true);

        const supabase = createClient();

        // Check if conversation already exists
        const { data: existingConv } = await supabase
            .from('conversations')
            .select('id')
            .eq('listing_id', listing.id)
            .eq('buyer_id', currentUser.id)
            .single();

        let conversationId: string;

        if (existingConv) {
            conversationId = existingConv.id;
        } else {
            // Create new conversation
            const { data: newConv, error: convError } = await supabase
                .from('conversations')
                .insert({
                    listing_id: listing.id,
                    buyer_id: currentUser.id,
                    seller_id: listing.user_id,
                })
                .select()
                .single();

            if (convError || !newConv) {
                setSendingMessage(false);
                return;
            }
            conversationId = newConv.id;
        }

        // Send message
        const { error: msgError } = await supabase
            .from('messages')
            .insert({
                conversation_id: conversationId,
                sender_id: currentUser.id,
                content: contactMessage.trim(),
            });

        if (!msgError) {
            setMessageSent(true);
            setTimeout(() => {
                setShowContactModal(false);
                setMessageSent(false);
                router.push('/dashboard/nachrichten');
            }, 1500);
        }
        setSendingMessage(false);
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: '3rem' }}>📦</div>
            </div>
        );
    }

    if (!listing) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>🔍</div>
                    <h2 style={{ fontWeight: 700, fontSize: '1.3rem', marginBottom: '12px' }}>Inserat nicht gefunden</h2>
                    <Link href="/marktplatz" className="btn btn-primary" style={{ marginTop: '16px' }}>
                        Zum Marktplatz
                    </Link>
                </div>
            </div>
        );
    }

    const formatPrice = (price: number | null) =>
        price
            ? new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(price)
            : 'Auf Anfrage';

    const isOwnListing = currentUser?.id === listing.user_id;

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-background)' }}>
            {/* Breadcrumb */}
            <div style={{
                padding: '16px 48px',
                background: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
            }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
                    <Link href="/marktplatz" style={{ color: 'var(--color-text-muted)', textDecoration: 'none' }}>
                        Marktplatz
                    </Link>
                    <span style={{ color: 'var(--color-text-dim)' }}>/</span>
                    <span style={{ color: 'var(--color-primary)' }}>
                        {MAIN_CATEGORY_LABELS[listing.main_category]}
                    </span>
                    <span style={{ color: 'var(--color-text-dim)' }}>/</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{listing.title}</span>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 48px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '36px' }}>

                    {/* Left Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

                        {/* Image Gallery */}
                        <div className="card" style={{ overflow: 'hidden' }}>
                            <div style={{
                                position: 'relative',
                                height: '440px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'linear-gradient(135deg, var(--color-surface-light), var(--color-surface))',
                            }}>
                                {listing.images && listing.images.length > 0 ? (
                                    <img
                                        src={listing.images[selectedImage]}
                                        alt={listing.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    />
                                ) : (
                                    <span style={{ fontSize: '6rem', opacity: 0.15 }}>
                                        {listing.main_category === 'MATERIAL' ? '🧪' : listing.main_category === 'MACHINE' ? '🤖' : '🔧'}
                                    </span>
                                )}
                            </div>
                            {listing.images && listing.images.length > 1 && (
                                <div style={{ display: 'flex', gap: '10px', padding: '14px 18px', borderTop: '1px solid var(--color-border)' }}>
                                    {listing.images.map((img, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setSelectedImage(i)}
                                            style={{
                                                width: '70px',
                                                height: '70px',
                                                borderRadius: '10px',
                                                overflow: 'hidden',
                                                flexShrink: 0,
                                                border: `2px solid ${i === selectedImage ? 'var(--color-primary)' : 'var(--color-border)'}`,
                                                opacity: i === selectedImage ? 1 : 0.6,
                                                cursor: 'pointer',
                                                padding: 0,
                                                background: 'none',
                                            }}
                                        >
                                            <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Details Card */}
                        <div className="card" style={{ padding: '28px 32px' }}>
                            <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '24px' }}>📋 Details</h2>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Kategorie</p>
                                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{MAIN_CATEGORY_LABELS[listing.main_category]}</p>
                                </div>
                                {listing.sub_category && (
                                    <div>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Unterkategorie</p>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                            {SUB_CATEGORY_LABELS[listing.sub_category as SubCategory] || listing.sub_category}
                                        </p>
                                    </div>
                                )}
                                {listing.condition && (
                                    <div>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Zustand</p>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{CONDITION_LABELS[listing.condition]}</p>
                                    </div>
                                )}
                                {listing.manufacturer && (
                                    <div>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Hersteller</p>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{listing.manufacturer}</p>
                                    </div>
                                )}
                                {listing.operating_hours !== null && listing.operating_hours !== undefined && (
                                    <div>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Betriebsstunden</p>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-secondary)' }}>
                                            {listing.operating_hours.toLocaleString('de-DE')} Bh
                                        </p>
                                    </div>
                                )}
                                {listing.serial_number && (
                                    <div>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Seriennummer</p>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem', fontFamily: 'monospace' }}>{listing.serial_number}</p>
                                    </div>
                                )}
                                {listing.compatibility && (
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Kompatibilität</p>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-secondary)' }}>
                                            🔗 {listing.compatibility}
                                        </p>
                                    </div>
                                )}
                                <div>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Menge</p>
                                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{listing.quantity} Stück</p>
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Eingestellt am</p>
                                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                        {new Date(listing.created_at).toLocaleDateString('de-DE')}
                                    </p>
                                </div>
                            </div>

                            {listing.expiry_date && (
                                <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid var(--color-border)' }}>
                                    <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '14px' }}>📅 Mindesthaltbarkeit</h3>
                                    <MhdBar expiryDate={listing.expiry_date} />
                                    <p style={{ fontSize: '0.75rem', marginTop: '8px', color: 'var(--color-text-dim)' }}>
                                        MHD: {new Date(listing.expiry_date).toLocaleDateString('de-DE')}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Description */}
                        {listing.description && (
                            <div className="card" style={{ padding: '28px 32px' }}>
                                <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '16px' }}>📝 Beschreibung</h2>
                                <p style={{ fontSize: '0.9rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', color: 'var(--color-text-muted)' }}>
                                    {listing.description}
                                </p>
                            </div>
                        )}

                        {/* Stats Bar */}
                        <div className="card" style={{
                            padding: '20px 32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '1.1rem' }}>👁️</span>
                                    <div>
                                        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{viewCount}</span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginLeft: '6px' }}>
                                            {viewCount === 1 ? 'Aufruf' : 'Aufrufe'}
                                        </span>
                                    </div>
                                </div>
                                <div style={{ width: '1px', height: '24px', background: 'var(--color-border)' }} />
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontSize: '1.1rem' }}>{liked ? '❤️' : '🤍'}</span>
                                    <div>
                                        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{likeCount}</span>
                                        <span style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginLeft: '6px' }}>
                                            {likeCount === 1 ? 'Like' : 'Likes'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={handleLike}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    border: liked ? 'none' : '1px solid var(--color-border)',
                                    background: liked ? 'rgba(239,68,68,0.12)' : 'transparent',
                                    color: liked ? '#ef4444' : 'var(--color-text-muted)',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                    fontSize: '0.85rem',
                                    transition: 'all 0.2s ease',
                                }}
                            >
                                {liked ? '❤️ Gefällt mir' : '🤍 Gefällt mir'}
                            </button>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Price Card */}
                        <div
                            className={`card ${listing.is_emergency ? 'card-emergency' : ''}`}
                            style={{ padding: '28px 32px', position: 'sticky', top: '24px' }}
                        >
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                                {listing.is_emergency && <StatusBadge type="emergency" value="emergency" />}
                                {listing.condition && <StatusBadge type="condition" value={listing.condition} />}
                            </div>

                            <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px', lineHeight: 1.3 }}>
                                {listing.title}
                            </h1>

                            <div style={{ marginBottom: '28px' }}>
                                <span style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--color-primary)' }}>
                                    {formatPrice(listing.price)}
                                </span>
                                <span style={{ fontSize: '0.75rem', display: 'block', color: 'var(--color-text-dim)', marginTop: '4px' }}>
                                    zzgl. MwSt.
                                </span>
                            </div>

                            {/* Contact Button */}
                            {isOwnListing ? (
                                <div style={{
                                    padding: '12px 16px',
                                    borderRadius: '12px',
                                    background: 'var(--color-surface-light)',
                                    border: '1px solid var(--color-border)',
                                    textAlign: 'center',
                                    fontSize: '0.85rem',
                                    color: 'var(--color-text-muted)',
                                }}>
                                    📌 Das ist dein eigenes Inserat
                                </div>
                            ) : currentUser ? (
                                <button
                                    className="btn btn-primary btn-lg"
                                    style={{ width: '100%', fontSize: '1rem', padding: '14px' }}
                                    onClick={() => setShowContactModal(true)}
                                >
                                    💬 Verkäufer kontaktieren
                                </button>
                            ) : (
                                <Link
                                    href="/auth/login"
                                    className="btn btn-primary btn-lg"
                                    style={{ width: '100%', fontSize: '1rem', padding: '14px', textDecoration: 'none' }}
                                >
                                    � Anmelden um zu kontaktieren
                                </Link>
                            )}
                        </div>

                        {/* Seller Card */}
                        {seller && (
                            <Link href={`/profil/${seller.id}`} style={{ textDecoration: 'none' }}>
                                <div className="card card-interactive" style={{ padding: '24px 28px', cursor: 'pointer' }}>
                                    <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '18px' }}>🏢 Verkäufer</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        <div style={{
                                            width: '46px',
                                            height: '46px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700,
                                            fontSize: '1rem',
                                            background: 'var(--color-primary-glow)',
                                            color: 'var(--color-primary)',
                                            flexShrink: 0,
                                        }}>
                                            {seller.company_name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                {seller.company_name}
                                                {seller.verification_status === 'verified' && (
                                                    <span title="Verifizierter Verkäufer" style={{
                                                        background: 'rgba(34,197,94,0.12)',
                                                        color: '#22c55e',
                                                        fontSize: '0.65rem',
                                                        fontWeight: 700,
                                                        padding: '2px 8px',
                                                        borderRadius: '6px',
                                                    }}>
                                                        ✅ Verifiziert
                                                    </span>
                                                )}
                                            </p>
                                            {seller.location_city && (
                                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                                                    📍 {seller.location_city}
                                                </p>
                                            )}
                                            <p style={{ fontSize: '0.75rem', color: 'var(--color-primary)', marginTop: '6px' }}>
                                                Profil ansehen →
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        )}

                        {/* Back Link */}
                        <Link
                            href="/marktplatz"
                            className="btn btn-outline"
                            style={{ width: '100%', padding: '12px', fontSize: '0.9rem' }}
                        >
                            ← Zurück zum Marktplatz
                        </Link>
                    </div>
                </div>
            </div>

            {/* Contact Modal */}
            {showContactModal && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.6)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                    }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setShowContactModal(false);
                    }}
                >
                    <div style={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '20px',
                        width: '100%',
                        maxWidth: '520px',
                        padding: '32px',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                    }}>
                        {messageSent ? (
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✅</div>
                                <h3 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '8px' }}>
                                    Nachricht gesendet!
                                </h3>
                                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                                    Du wirst zum Chat weitergeleitet...
                                </p>
                            </div>
                        ) : (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                                    <h2 style={{ fontWeight: 700, fontSize: '1.15rem' }}>
                                        💬 Nachricht an {seller?.company_name}
                                    </h2>
                                    <button
                                        onClick={() => setShowContactModal(false)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--color-text-muted)',
                                            cursor: 'pointer',
                                            fontSize: '1.2rem',
                                            padding: '4px',
                                        }}
                                    >
                                        ✕
                                    </button>
                                </div>

                                {/* Listing Preview */}
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '14px',
                                    padding: '14px',
                                    borderRadius: '12px',
                                    background: 'var(--color-surface-light)',
                                    border: '1px solid var(--color-border)',
                                    marginBottom: '20px',
                                }}>
                                    <div style={{
                                        width: '56px',
                                        height: '56px',
                                        borderRadius: '10px',
                                        overflow: 'hidden',
                                        flexShrink: 0,
                                        background: 'var(--color-surface)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        {listing.images?.[0] ? (
                                            <img src={listing.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <span style={{ fontSize: '1.5rem', opacity: 0.3 }}>📦</span>
                                        )}
                                    </div>
                                    <div style={{ flex: 1, overflow: 'hidden' }}>
                                        <p style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {listing.title}
                                        </p>
                                        <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-primary)', marginTop: '2px' }}>
                                            {formatPrice(listing.price)}
                                        </p>
                                    </div>
                                </div>

                                {/* Message Input */}
                                <textarea
                                    className="textarea"
                                    style={{
                                        minHeight: '140px',
                                        fontSize: '0.9rem',
                                        marginBottom: '20px',
                                        resize: 'vertical',
                                    }}
                                    value={contactMessage}
                                    onChange={(e) => setContactMessage(e.target.value)}
                                    placeholder="Deine Nachricht an den Verkäufer..."
                                />

                                {/* Actions */}
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button
                                        className="btn btn-outline"
                                        style={{ flex: 1 }}
                                        onClick={() => setShowContactModal(false)}
                                    >
                                        Abbrechen
                                    </button>
                                    <button
                                        className="btn btn-primary"
                                        style={{ flex: 1 }}
                                        onClick={handleSendMessage}
                                        disabled={sendingMessage || !contactMessage.trim()}
                                    >
                                        {sendingMessage ? '⏳ Wird gesendet...' : '📩 Nachricht senden'}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
