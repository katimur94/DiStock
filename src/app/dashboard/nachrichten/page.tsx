'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Conversation, Message, Profile, Listing } from '@/lib/types';

interface ConversationWithDetails extends Conversation {
    listings?: Listing;
    buyer?: Profile;
    seller?: Profile;
    last_message?: string;
    last_message_at?: string;
    unread_count?: number;
}

export default function NachrichtenPage() {
    const [conversations, setConversations] = useState<ConversationWithDetails[]>([]);
    const [selectedConv, setSelectedConv] = useState<ConversationWithDetails | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchConversations = async () => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        setCurrentUserId(user.id);

        const { data } = await supabase
            .from('conversations')
            .select(`
                *,
                listings(id, title, images, main_category),
                buyer:profiles!conversations_buyer_id_fkey(id, company_name, verification_status),
                seller:profiles!conversations_seller_id_fkey(id, company_name, verification_status)
            `)
            .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
            .order('created_at', { ascending: false });

        if (data) {
            // Fetch last message for each conversation
            const convsWithMessages = await Promise.all(
                data.map(async (conv) => {
                    const { data: msgs } = await supabase
                        .from('messages')
                        .select('content, created_at, read_at, sender_id')
                        .eq('conversation_id', conv.id)
                        .order('created_at', { ascending: false })
                        .limit(1);

                    const { count } = await supabase
                        .from('messages')
                        .select('*', { count: 'exact', head: true })
                        .eq('conversation_id', conv.id)
                        .neq('sender_id', user.id)
                        .is('read_at', null);

                    return {
                        ...conv,
                        last_message: msgs?.[0]?.content || '',
                        last_message_at: msgs?.[0]?.created_at || conv.created_at,
                        unread_count: count || 0,
                    } as ConversationWithDetails;
                })
            );

            // Sort by last message time
            convsWithMessages.sort((a, b) =>
                new Date(b.last_message_at || b.created_at).getTime() -
                new Date(a.last_message_at || a.created_at).getTime()
            );

            setConversations(convsWithMessages);
        }
        setLoading(false);
    };

    const selectConversation = async (conv: ConversationWithDetails) => {
        setSelectedConv(conv);
        const supabase = createClient();

        const { data: msgs } = await supabase
            .from('messages')
            .select('*')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: true });

        if (msgs) setMessages(msgs);

        // Mark messages as read
        if (currentUserId) {
            await supabase
                .from('messages')
                .update({ read_at: new Date().toISOString() })
                .eq('conversation_id', conv.id)
                .neq('sender_id', currentUserId)
                .is('read_at', null);

            // Update unread count locally
            setConversations(prev =>
                prev.map(c => c.id === conv.id ? { ...c, unread_count: 0 } : c)
            );
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !selectedConv || !currentUserId) return;
        setSending(true);

        const supabase = createClient();
        const { data, error } = await supabase
            .from('messages')
            .insert({
                conversation_id: selectedConv.id,
                sender_id: currentUserId,
                content: newMessage.trim(),
            })
            .select()
            .single();

        if (data && !error) {
            setMessages(prev => [...prev, data]);
            setNewMessage('');

            // Update last message in conversation list
            setConversations(prev =>
                prev.map(c =>
                    c.id === selectedConv.id
                        ? { ...c, last_message: data.content, last_message_at: data.created_at }
                        : c
                )
            );
        }
        setSending(false);
    };

    const getOtherParty = (conv: ConversationWithDetails): Profile | undefined => {
        if (currentUserId === conv.buyer_id) return conv.seller as Profile;
        return conv.buyer as Profile;
    };

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
        if (diffDays === 1) return 'Gestern';
        if (diffDays < 7) return date.toLocaleDateString('de-DE', { weekday: 'short' });
        return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    };

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 80px)', gap: '0' }}>
            {/* Conversation List */}
            <div style={{
                width: '360px',
                flexShrink: 0,
                borderRight: '1px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--color-surface)',
            }}>
                <div style={{
                    padding: '24px 20px 16px',
                    borderBottom: '1px solid var(--color-border)',
                }}>
                    <h1 style={{ fontWeight: 800, fontSize: '1.3rem' }}>💬 Nachrichten</h1>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                        {conversations.length} Konversation{conversations.length !== 1 ? 'en' : ''}
                    </p>
                </div>

                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {loading ? (
                        <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                            Lade Nachrichten...
                        </div>
                    ) : conversations.length === 0 ? (
                        <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                            <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📭</div>
                            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                                Noch keine Nachrichten
                            </p>
                            <p style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', marginTop: '6px' }}>
                                Kontaktiere einen Verkäufer über den Marktplatz.
                            </p>
                        </div>
                    ) : (
                        conversations.map(conv => {
                            const other = getOtherParty(conv);
                            const isSelected = selectedConv?.id === conv.id;
                            return (
                                <button
                                    key={conv.id}
                                    onClick={() => selectConversation(conv)}
                                    style={{
                                        width: '100%',
                                        padding: '16px 20px',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '12px',
                                        border: 'none',
                                        borderBottom: '1px solid var(--color-border)',
                                        background: isSelected ? 'var(--color-surface-light)' : 'transparent',
                                        cursor: 'pointer',
                                        textAlign: 'left',
                                        transition: 'background 0.15s ease',
                                    }}
                                >
                                    {/* Avatar */}
                                    <div style={{
                                        width: '42px',
                                        height: '42px',
                                        borderRadius: '50%',
                                        background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'var(--color-background)',
                                        fontWeight: 800,
                                        fontSize: '0.85rem',
                                        flexShrink: 0,
                                    }}>
                                        {other?.company_name?.charAt(0).toUpperCase() || '?'}
                                    </div>

                                    <div style={{ flex: 1, overflow: 'hidden' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--color-text)' }}>
                                                {other?.company_name || 'Unbekannt'}
                                            </span>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', flexShrink: 0 }}>
                                                {formatTime(conv.last_message_at || conv.created_at)}
                                            </span>
                                        </div>
                                        <p style={{
                                            fontSize: '0.75rem',
                                            color: 'var(--color-primary)',
                                            marginBottom: '4px',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                        }}>
                                            📦 {conv.listings?.title || 'Inserat'}
                                        </p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <p style={{
                                                fontSize: '0.8rem',
                                                color: 'var(--color-text-muted)',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                flex: 1,
                                            }}>
                                                {conv.last_message || 'Neue Konversation'}
                                            </p>
                                            {(conv.unread_count ?? 0) > 0 && (
                                                <span style={{
                                                    background: 'var(--color-primary)',
                                                    color: 'var(--color-background)',
                                                    fontWeight: 800,
                                                    fontSize: '0.65rem',
                                                    minWidth: '20px',
                                                    height: '20px',
                                                    borderRadius: '10px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    padding: '0 6px',
                                                    flexShrink: 0,
                                                }}>
                                                    {conv.unread_count}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {selectedConv ? (
                    <>
                        {/* Chat Header */}
                        <div style={{
                            padding: '16px 28px',
                            borderBottom: '1px solid var(--color-border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'var(--color-surface)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{
                                    width: '38px',
                                    height: '38px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--color-background)',
                                    fontWeight: 800,
                                    fontSize: '0.8rem',
                                }}>
                                    {getOtherParty(selectedConv)?.company_name?.charAt(0).toUpperCase() || '?'}
                                </div>
                                <div>
                                    <p style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        {getOtherParty(selectedConv)?.company_name || 'Unbekannt'}
                                        {getOtherParty(selectedConv)?.verification_status === 'verified' && (
                                            <span style={{
                                                background: 'rgba(34,197,94,0.12)',
                                                color: '#22c55e',
                                                fontSize: '0.6rem',
                                                fontWeight: 700,
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                            }}>✅</span>
                                        )}
                                    </p>
                                    <p style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)' }}>
                                        📦 {selectedConv.listings?.title}
                                    </p>
                                </div>
                            </div>
                            {selectedConv.listings?.id && (
                                <Link
                                    href={`/marktplatz/${selectedConv.listings.id}`}
                                    className="btn btn-outline"
                                    style={{ fontSize: '0.8rem' }}
                                >
                                    Inserat ansehen →
                                </Link>
                            )}
                        </div>

                        {/* Messages */}
                        <div style={{
                            flex: 1,
                            overflowY: 'auto',
                            padding: '24px 28px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '12px',
                        }}>
                            {messages.length === 0 && (
                                <div style={{ textAlign: 'center', margin: 'auto', color: 'var(--color-text-dim)' }}>
                                    <p style={{ fontSize: '1.5rem', marginBottom: '8px' }}>👋</p>
                                    <p style={{ fontSize: '0.85rem' }}>Beginn der Konversation</p>
                                </div>
                            )}
                            {messages.map(msg => {
                                const isMine = msg.sender_id === currentUserId;
                                return (
                                    <div
                                        key={msg.id}
                                        style={{
                                            display: 'flex',
                                            justifyContent: isMine ? 'flex-end' : 'flex-start',
                                        }}
                                    >
                                        <div style={{
                                            maxWidth: '70%',
                                            padding: '12px 16px',
                                            borderRadius: isMine ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                            background: isMine
                                                ? 'linear-gradient(135deg, var(--color-primary), var(--color-primary-hover))'
                                                : 'var(--color-surface-light)',
                                            color: isMine ? 'var(--color-background)' : 'var(--color-text)',
                                            border: isMine ? 'none' : '1px solid var(--color-border)',
                                        }}>
                                            <p style={{ fontSize: '0.9rem', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                                                {msg.content}
                                            </p>
                                            <p style={{
                                                fontSize: '0.65rem',
                                                marginTop: '6px',
                                                opacity: 0.7,
                                                textAlign: 'right',
                                            }}>
                                                {new Date(msg.created_at).toLocaleTimeString('de-DE', {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                                {isMine && msg.read_at && ' ✓✓'}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        <div style={{
                            padding: '16px 28px',
                            borderTop: '1px solid var(--color-border)',
                            background: 'var(--color-surface)',
                            display: 'flex',
                            gap: '12px',
                        }}>
                            <input
                                className="input"
                                style={{ flex: 1, fontSize: '0.9rem' }}
                                placeholder="Nachricht schreiben..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        sendMessage();
                                    }
                                }}
                            />
                            <button
                                className="btn btn-primary"
                                style={{ padding: '10px 24px', fontSize: '0.9rem' }}
                                onClick={sendMessage}
                                disabled={sending || !newMessage.trim()}
                            >
                                {sending ? '...' : 'Senden →'}
                            </button>
                        </div>
                    </>
                ) : (
                    <div style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '16px' }}>💬</div>
                            <h2 style={{ fontWeight: 700, fontSize: '1.2rem', marginBottom: '8px' }}>
                                Wähle eine Konversation
                            </h2>
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
                                Oder kontaktiere einen Verkäufer über den Marktplatz.
                            </p>
                            <Link
                                href="/marktplatz"
                                className="btn btn-primary"
                                style={{ marginTop: '20px' }}
                            >
                                🏪 Zum Marktplatz
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
