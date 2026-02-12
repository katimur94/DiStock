-- ============================================
-- DiStock – Datenbank-Schema (Supabase SQL)
-- ============================================

-- 1. Erweiterung: UUID support
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABELLE: profiles (Firmenprofil)
-- Erweitert Supabase auth.users
-- ============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  contact_email TEXT,
  phone TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  verification_doc_url TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  location_city TEXT,
  rating_score NUMERIC(2,1) DEFAULT 0,
  show_email BOOLEAN DEFAULT false,
  show_phone BOOLEAN DEFAULT false,
  show_location BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index für Verifizierungsstatus (Admin-Abfrage)
CREATE INDEX idx_profiles_verification ON public.profiles(verification_status);

-- ============================================
-- TABELLE: listings (Inserate)
-- ============================================
CREATE TABLE public.listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  main_category TEXT NOT NULL
    CHECK (main_category IN ('MATERIAL', 'MACHINE', 'SPARE_PART')),
  sub_category TEXT,
  condition TEXT
    CHECK (condition IN ('NEW', 'USED', 'REFURBISHED', 'DEFECTIVE')),
  manufacturer TEXT,
  expiry_date DATE,
  operating_hours INTEGER,
  serial_number TEXT,
  compatibility TEXT,
  quantity INTEGER DEFAULT 1,
  price NUMERIC(10,2),
  is_emergency BOOLEAN DEFAULT false,
  images TEXT[] DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indizes für häufige Abfragen
CREATE INDEX idx_listings_user ON public.listings(user_id);
CREATE INDEX idx_listings_category ON public.listings(main_category);
CREATE INDEX idx_listings_active ON public.listings(is_active);
CREATE INDEX idx_listings_emergency ON public.listings(is_emergency) WHERE is_emergency = true;
CREATE INDEX idx_listings_expiry ON public.listings(expiry_date) WHERE expiry_date IS NOT NULL;

-- ============================================
-- TABELLE: conversations (Konversationen)
-- Platzhalter für Phase 2
-- ============================================
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABELLE: messages (Nachrichten)
-- Platzhalter für Phase 2
-- ============================================
-- ============================================
-- TABELLE: friend_requests (Kontaktanfragen)
-- ============================================
CREATE TABLE public.friend_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(sender_id, receiver_id)
);

CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Aktiviere RLS für alle Tabellen
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- PROFILES: Jeder kann Profile lesen, nur eigenes bearbeiten
CREATE POLICY "Profiles sind öffentlich lesbar"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "User kann eigenes Profil bearbeiten"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "User kann eigenes Profil erstellen"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- LISTINGS: Aktive Inserate sind lesbar, eigene verwalten
CREATE POLICY "Aktive Inserate sind lesbar"
  ON public.listings FOR SELECT
  USING (is_active = true OR user_id = auth.uid());

CREATE POLICY "User kann eigene Inserate erstellen"
  ON public.listings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "User kann eigene Inserate bearbeiten"
  ON public.listings FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "User kann eigene Inserate löschen"
  ON public.listings FOR DELETE
  USING (auth.uid() = user_id);

-- CONVERSATIONS: Nur Teilnehmer
CREATE POLICY "Konversation nur für Teilnehmer"
  ON public.conversations FOR SELECT
  USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Käufer kann Konversation starten"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

-- MESSAGES: Nur Konversations-Teilnehmer
CREATE POLICY "Nachrichten nur für Teilnehmer"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
      AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

CREATE POLICY "Teilnehmer kann Nachricht senden"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
      AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

CREATE POLICY "Teilnehmer kann Nachrichten als gelesen markieren"
  ON public.messages FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id
      AND (c.buyer_id = auth.uid() OR c.seller_id = auth.uid())
    )
  );

-- FRIEND_REQUESTS: Beteiligte können sehen, Sender kann erstellen
ALTER TABLE public.friend_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anfragen nur für Beteiligte"
  ON public.friend_requests FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Anfrage senden"
  ON public.friend_requests FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Anfrage beantworten"
  ON public.friend_requests FOR UPDATE
  USING (auth.uid() = receiver_id);

CREATE POLICY "Anfrage entfernen"
  ON public.friend_requests FOR DELETE
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- ============================================
-- STORAGE BUCKETS
-- ============================================

-- Bucket: listing-images (öffentlich – Produktbilder)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-images',
  'listing-images',
  true,
  5242880,  -- 5 MB
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Bucket: verification-docs (privat – Gewerbescheine/HRB)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-docs',
  'verification-docs',
  false,
  10485760,  -- 10 MB
  ARRAY['application/pdf', 'image/png', 'image/jpeg']
)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- STORAGE RLS POLICIES
-- ============================================

-- listing-images: Jeder kann Bilder sehen (öffentlich)
CREATE POLICY "Listing-Bilder sind öffentlich lesbar"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'listing-images');

-- listing-images: Authentifizierte User können hochladen
CREATE POLICY "Auth-User können Listing-Bilder hochladen"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'listing-images'
    AND auth.role() = 'authenticated'
  );

-- listing-images: User können eigene Bilder löschen
CREATE POLICY "User können eigene Listing-Bilder löschen"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'listing-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- verification-docs: User können eigene Dokumente hochladen
CREATE POLICY "Auth-User können Verifizierungsdokumente hochladen"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'verification-docs'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- verification-docs: User können nur eigene Dokumente sehen
CREATE POLICY "User können eigene Verifizierungsdokumente lesen"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'verification-docs'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
