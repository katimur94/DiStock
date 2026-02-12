'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Profile, Listing, FriendRequest, MAIN_CATEGORY_LABELS } from '@/lib/types';

export default function PublicProfilePage() {
    const params = useParams();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [listings, setListings] = useState<Listing[]>([]);
    const [currentUser, setCurrentUser] = useState<Profile | null>(null);
    const [friendStatus, setFriendStatus] = useState<'none' | 'pending_sent' | 'pending_received' | 'accepted' | 'rejected'>('none');
    const [friendRequestId, setFriendRequestId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const supabase = createClient();

            // Fetch profile
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', params.id)
                .single();

            if (profileData) {
                setProfile(profileData as Profile);

                // Fetch active listings
                const { data: listingData } = await supabase
                    .from('listings')
                    .select('*')
                    .eq('user_id', params.id)
                    .eq('is_active', true)
                    .order('created_at', { ascending: false });

                if (listingData) setListings(listingData as Listing[]);
            }

            // Fetch current user
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: myProfile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();
                if (myProfile) setCurrentUser(myProfile as Profile);

                // Check friend request status
                const { data: sentReq } = await supabase
                    .from('friend_requests')
                    .select('id, status')
                    .eq('sender_id', user.id)
                    .eq('receiver_id', params.id)
                    .single();

                if (sentReq) {
                    setFriendRequestId(sentReq.id);
                    setFriendStatus(sentReq.status === 'accepted' ? 'accepted' : sentReq.status === 'rejected' ? 'rejected' : 'pending_sent');
                } else {
                    const { data: receivedReq } = await supabase
                        .from('friend_requests')
                        .select('id, status')
                        .eq('sender_id', params.id as string)
                        .eq('receiver_id', user.id)
                        .single();

                    if (receivedReq) {
                        setFriendRequestId(receivedReq.id);
                        setFriendStatus(receivedReq.status === 'accepted' ? 'accepted' : 'pending_received');
                    }
                }
            }

            setLoading(false);
        };

        fetchData();
    }, [params.id]);

    const sendFriendRequest = async () => {
        if (!currentUser || !profile) return;
        setSending(true);

        const supabase = createClient();
        const { data, error } = await supabase
            .from('friend_requests')
            .insert({
                sender_id: currentUser.id,
                receiver_id: profile.id,
            })
            .select()
            .single();

        if (data && !error) {
            setFriendStatus('pending_sent');
            setFriendRequestId(data.id);
        }
        setSending(false);
    };

    const respondToRequest = async (accept: boolean) => {
        if (!friendRequestId) return;
        setSending(true);

        const supabase = createClient();
        await supabase
            .from('friend_requests')
            .update({ status: accept ? 'accepted' : 'rejected' })
            .eq('id', friendRequestId);

        setFriendStatus(accept ? 'accepted' : 'rejected');
        setSending(false);
    };

    const removeFriend = async () => {
        if (!friendRequestId) return;
        setSending(true);

        const supabase = createClient();
        await supabase
            .from('friend_requests')
            .delete()
            .eq('id', friendRequestId);

        setFriendStatus('none');
        setFriendRequestId(null);
        setSending(false);
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: '3rem' }}>🏢</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '3.5rem', marginBottom: '20px' }}>🔍</div>
                    <h2 style={{ fontWeight: 700, fontSize: '1.3rem', marginBottom: '12px' }}>Profil nicht gefunden</h2>
                    <Link href="/marktplatz" className="btn btn-primary" style={{ marginTop: '16px' }}>
                        Zum Marktplatz
                    </Link>
                </div>
            </div>
        );
    }

    const isOwnProfile = currentUser?.id === profile.id;
    const isFriend = friendStatus === 'accepted';

    const formatPrice = (price: number | null) =>
        price
            ? new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(price)
            : 'Auf Anfrage';

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-background)' }}>
            {/* Header Banner */}
            <div style={{
                background: 'linear-gradient(135deg, var(--color-surface), var(--color-surface-light))',
                borderBottom: '1px solid var(--color-border)',
                padding: '48px',
            }}>
                <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '28px' }}>
                    {/* Avatar */}
                    <div style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--color-background)',
                        fontWeight: 900,
                        fontSize: '2rem',
                        flexShrink: 0,
                    }}>
                        {profile.company_name.charAt(0).toUpperCase()}
                    </div>

                    <div style={{ flex: 1 }}>
                        <h1 style={{ fontWeight: 800, fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            {profile.company_name}
                            {profile.verification_status === 'verified' && (
                                <span style={{
                                    background: 'rgba(34,197,94,0.12)',
                                    color: '#22c55e',
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    padding: '4px 10px',
                                    borderRadius: '8px',
                                }}>
                                    ✅ Verifiziert
                                </span>
                            )}
                            {isFriend && (
                                <span style={{
                                    background: 'rgba(59,130,246,0.12)',
                                    color: '#3b82f6',
                                    fontSize: '0.7rem',
                                    fontWeight: 700,
                                    padding: '4px 10px',
                                    borderRadius: '8px',
                                }}>
                                    🤝 Kontakt
                                </span>
                            )}
                        </h1>

                        <div style={{ display: 'flex', gap: '20px', marginTop: '8px', flexWrap: 'wrap' }}>
                            {/* Email — visible if show_email is true OR if friend */}
                            {profile.contact_email && (profile.show_email || isFriend || isOwnProfile) && (
                                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    📧 {profile.contact_email}
                                </span>
                            )}

                            {/* Phone — visible if show_phone is true OR if friend */}
                            {profile.phone && (profile.show_phone || isFriend || isOwnProfile) && (
                                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    📞 {profile.phone}
                                </span>
                            )}

                            {/* Location — visible if show_location is true OR if friend */}
                            {profile.location_city && (profile.show_location || isFriend || isOwnProfile) && (
                                <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    📍 {profile.location_city}
                                </span>
                            )}
                        </div>

                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginTop: '6px' }}>
                            Mitglied seit {new Date(profile.created_at).toLocaleDateString('de-DE')}
                            &nbsp;·&nbsp;
                            {listings.length} aktive{listings.length !== 1 ? ' Inserate' : 's Inserat'}
                        </p>
                    </div>

                    {/* Actions */}
                    {!isOwnProfile && currentUser && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0 }}>
                            {/* Friend Request Button */}
                            {friendStatus === 'none' && (
                                <button
                                    className="btn btn-primary"
                                    style={{ fontSize: '0.85rem' }}
                                    onClick={sendFriendRequest}
                                    disabled={sending}
                                >
                                    {sending ? '⏳...' : '🤝 Kontaktanfrage senden'}
                                </button>
                            )}
                            {friendStatus === 'pending_sent' && (
                                <button
                                    className="btn btn-outline"
                                    style={{ fontSize: '0.85rem', cursor: 'default', opacity: 0.7 }}
                                    disabled
                                >
                                    ⏳ Anfrage gesendet
                                </button>
                            )}
                            {friendStatus === 'pending_received' && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        className="btn btn-primary"
                                        style={{ fontSize: '0.85rem' }}
                                        onClick={() => respondToRequest(true)}
                                        disabled={sending}
                                    >
                                        ✅ Annehmen
                                    </button>
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.85rem' }}
                                        onClick={() => respondToRequest(false)}
                                        disabled={sending}
                                    >
                                        ❌
                                    </button>
                                </div>
                            )}
                            {friendStatus === 'accepted' && (
                                <button
                                    className="btn btn-outline"
                                    style={{ fontSize: '0.85rem' }}
                                    onClick={removeFriend}
                                    disabled={sending}
                                >
                                    🤝 Kontakt entfernen
                                </button>
                            )}

                            {/* Message Button */}
                            <Link
                                href={`/marktplatz`}
                                className="btn btn-outline"
                                style={{ fontSize: '0.85rem', textDecoration: 'none' }}
                            >
                                💬 Nachricht senden
                            </Link>
                        </div>
                    )}

                    {isOwnProfile && (
                        <Link
                            href="/dashboard/profile"
                            className="btn btn-outline"
                            style={{ fontSize: '0.85rem', textDecoration: 'none' }}
                        >
                            ✏️ Profil bearbeiten
                        </Link>
                    )}
                </div>
            </div>

            {/* Listings */}
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 48px' }}>
                <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '24px' }}>
                    📦 Inserate von {profile.company_name}
                </h2>

                {listings.length === 0 ? (
                    <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.3 }}>📦</div>
                        <p style={{ color: 'var(--color-text-muted)' }}>Keine aktiven Inserate vorhanden.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                        {listings.map(listing => (
                            <Link
                                key={listing.id}
                                href={`/marktplatz/${listing.id}`}
                                style={{ textDecoration: 'none' }}
                            >
                                <div className="card card-interactive" style={{ overflow: 'hidden', cursor: 'pointer' }}>
                                    {/* Image */}
                                    <div style={{
                                        height: '160px',
                                        background: 'linear-gradient(135deg, var(--color-surface-light), var(--color-surface))',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}>
                                        {listing.images?.[0] ? (
                                            <img
                                                src={listing.images[0]}
                                                alt={listing.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            <span style={{ fontSize: '2.5rem', opacity: 0.15 }}>
                                                {listing.main_category === 'MATERIAL' ? '🧪' : listing.main_category === 'MACHINE' ? '🤖' : '🔧'}
                                            </span>
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div style={{ padding: '16px 18px' }}>
                                        <p style={{
                                            fontSize: '0.65rem',
                                            color: 'var(--color-primary)',
                                            fontWeight: 600,
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.05em',
                                            marginBottom: '6px',
                                        }}>
                                            {MAIN_CATEGORY_LABELS[listing.main_category]}
                                        </p>
                                        <h3 style={{
                                            fontWeight: 700,
                                            fontSize: '0.95rem',
                                            marginBottom: '8px',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}>
                                            {listing.title}
                                        </h3>
                                        <p style={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '1.05rem' }}>
                                            {formatPrice(listing.price)}
                                        </p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
