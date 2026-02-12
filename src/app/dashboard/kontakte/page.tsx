'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Profile, FriendRequest } from '@/lib/types';

interface FriendRequestWithProfile extends FriendRequest {
    sender?: Profile;
    receiver?: Profile;
}

export default function KontaktePage() {
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [incoming, setIncoming] = useState<FriendRequestWithProfile[]>([]);
    const [outgoing, setOutgoing] = useState<FriendRequestWithProfile[]>([]);
    const [friends, setFriends] = useState<FriendRequestWithProfile[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setCurrentUserId(user.id);

        // Fetch incoming requests
        const { data: incomingData } = await supabase
            .from('friend_requests')
            .select(`
                *,
                sender:profiles!friend_requests_sender_id_fkey(id, company_name, verification_status, location_city)
            `)
            .eq('receiver_id', user.id)
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (incomingData) setIncoming(incomingData as FriendRequestWithProfile[]);

        // Fetch outgoing requests
        const { data: outgoingData } = await supabase
            .from('friend_requests')
            .select(`
                *,
                receiver:profiles!friend_requests_receiver_id_fkey(id, company_name, verification_status, location_city)
            `)
            .eq('sender_id', user.id)
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (outgoingData) setOutgoing(outgoingData as FriendRequestWithProfile[]);

        // Fetch accepted friends
        const { data: friendsAsSender } = await supabase
            .from('friend_requests')
            .select(`
                *,
                receiver:profiles!friend_requests_receiver_id_fkey(id, company_name, verification_status, location_city, contact_email)
            `)
            .eq('sender_id', user.id)
            .eq('status', 'accepted');

        const { data: friendsAsReceiver } = await supabase
            .from('friend_requests')
            .select(`
                *,
                sender:profiles!friend_requests_sender_id_fkey(id, company_name, verification_status, location_city, contact_email)
            `)
            .eq('receiver_id', user.id)
            .eq('status', 'accepted');

        const allFriends = [
            ...(friendsAsSender || []),
            ...(friendsAsReceiver || []),
        ] as FriendRequestWithProfile[];

        setFriends(allFriends);
        setLoading(false);
    };

    const respondToRequest = async (requestId: string, accept: boolean) => {
        const supabase = createClient();
        await supabase
            .from('friend_requests')
            .update({ status: accept ? 'accepted' : 'rejected' })
            .eq('id', requestId);
        fetchData();
    };

    const removeFriend = async (requestId: string) => {
        const supabase = createClient();
        await supabase
            .from('friend_requests')
            .delete()
            .eq('id', requestId);
        fetchData();
    };

    const getFriendProfile = (fr: FriendRequestWithProfile): Profile | undefined => {
        if (fr.sender_id === currentUserId) return fr.receiver as Profile;
        return fr.sender as Profile;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="text-4xl animate-pulse">🤝</div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-1">🤝 Kontakte</h1>
            <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
                Verwalte deine Kontaktanfragen und Geschäftspartner.
            </p>

            {/* Incoming Requests */}
            {incoming.length > 0 && (
                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        📥 Eingehende Anfragen
                        <span style={{
                            background: 'var(--color-primary)',
                            color: 'var(--color-background)',
                            fontWeight: 800,
                            fontSize: '0.7rem',
                            padding: '2px 8px',
                            borderRadius: '8px',
                        }}>
                            {incoming.length}
                        </span>
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {incoming.map(req => (
                            <div key={req.id} className="card" style={{
                                padding: '18px 22px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                <Link href={`/profil/${req.sender?.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <div style={{
                                        width: '44px',
                                        height: '44px',
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'var(--color-background)',
                                        fontWeight: 800,
                                        fontSize: '0.9rem',
                                    }}>
                                        {req.sender?.company_name?.charAt(0).toUpperCase() || '?'}
                                    </div>
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            {req.sender?.company_name || 'Unbekannt'}
                                            {req.sender?.verification_status === 'verified' && (
                                                <span style={{ fontSize: '0.7rem' }}>✅</span>
                                            )}
                                        </p>
                                        {req.sender?.location_city && (
                                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>
                                                📍 {req.sender.location_city}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        className="btn btn-primary"
                                        style={{ fontSize: '0.8rem', padding: '8px 16px' }}
                                        onClick={() => respondToRequest(req.id, true)}
                                    >
                                        ✅ Annehmen
                                    </button>
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.8rem', padding: '8px 12px' }}
                                        onClick={() => respondToRequest(req.id, false)}
                                    >
                                        ❌
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Outgoing Requests */}
            {outgoing.length > 0 && (
                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '16px' }}>
                        📤 Gesendete Anfragen
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {outgoing.map(req => (
                            <div key={req.id} className="card" style={{
                                padding: '18px 22px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            }}>
                                <Link href={`/profil/${req.receiver?.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
                                    <div style={{
                                        width: '44px',
                                        height: '44px',
                                        borderRadius: '50%',
                                        background: 'var(--color-surface-light)',
                                        border: '1px solid var(--color-border)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontWeight: 800,
                                        fontSize: '0.9rem',
                                        color: 'var(--color-text-muted)',
                                    }}>
                                        {req.receiver?.company_name?.charAt(0).toUpperCase() || '?'}
                                    </div>
                                    <div>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                                            {req.receiver?.company_name || 'Unbekannt'}
                                        </p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>
                                            ⏳ Wartet auf Antwort
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Friends List */}
            <div>
                <h2 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '16px' }}>
                    🤝 Meine Kontakte ({friends.length})
                </h2>

                {friends.length === 0 ? (
                    <div className="card" style={{ padding: '48px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '12px', opacity: 0.3 }}>🤝</div>
                        <p style={{ color: 'var(--color-text-muted)', marginBottom: '4px' }}>
                            Noch keine Kontakte
                        </p>
                        <p style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>
                            Besuche Profile auf dem Marktplatz und sende Kontaktanfragen.
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {friends.map(fr => {
                            const friendProfile = getFriendProfile(fr);
                            if (!friendProfile) return null;
                            return (
                                <div key={fr.id} className="card" style={{
                                    padding: '18px 22px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}>
                                    <Link href={`/profil/${friendProfile.id}`} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '14px' }}>
                                        <div style={{
                                            width: '44px',
                                            height: '44px',
                                            borderRadius: '50%',
                                            background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'var(--color-background)',
                                            fontWeight: 800,
                                            fontSize: '0.9rem',
                                        }}>
                                            {friendProfile.company_name?.charAt(0).toUpperCase() || '?'}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                {friendProfile.company_name}
                                                {friendProfile.verification_status === 'verified' && (
                                                    <span style={{ fontSize: '0.7rem' }}>✅</span>
                                                )}
                                            </p>
                                            {friendProfile.location_city && (
                                                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>
                                                    📍 {friendProfile.location_city}
                                                </p>
                                            )}
                                        </div>
                                    </Link>
                                    <button
                                        className="btn btn-outline"
                                        style={{ fontSize: '0.8rem', padding: '8px 12px' }}
                                        onClick={() => removeFriend(fr.id)}
                                    >
                                        Entfernen
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
