/* ===== Supabase Database Types for DiStock ===== */

export type VerificationStatus = 'pending' | 'verified' | 'rejected';

export type MainCategory = 'MATERIAL' | 'MACHINE' | 'SPARE_PART';

export type SubCategory =
    | 'RESIN'
    | 'LINER'
    | 'CUTTER'
    | 'CAMERA'
    | 'TRUCK'
    | 'MIXING_PLANT'
    | 'INVERSION_DRUM'
    | 'CIRCUIT_BOARD'
    | 'WHEEL'
    | 'SLIP_RING'
    | 'MOTOR'
    | 'OTHER';

export type ItemCondition = 'NEW' | 'USED' | 'REFURBISHED' | 'DEFECTIVE';

export interface Profile {
    id: string;
    company_name: string;
    contact_email: string | null;
    phone: string | null;
    verification_status: VerificationStatus;
    verification_doc_url: string | null;
    location_lat: number | null;
    location_lng: number | null;
    location_city: string | null;
    rating_score: number;
    show_email: boolean;
    show_phone: boolean;
    show_location: boolean;
    created_at: string;
}

export type FriendRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface FriendRequest {
    id: string;
    sender_id: string;
    receiver_id: string;
    status: FriendRequestStatus;
    created_at: string;
    // Joined
    sender?: Profile;
    receiver?: Profile;
}

export interface Listing {
    id: string;
    user_id: string;
    title: string;
    description: string | null;
    main_category: MainCategory;
    sub_category: SubCategory | null;
    condition: ItemCondition | null;
    manufacturer: string | null;
    expiry_date: string | null;
    operating_hours: number | null;
    serial_number: string | null;
    compatibility: string | null;
    quantity: number;
    price: number | null;
    is_emergency: boolean;
    images: string[];
    is_active: boolean;
    view_count: number;
    like_count: number;
    created_at: string;
    // Joined fields
    profiles?: Profile;
}

export interface Conversation {
    id: string;
    listing_id: string;
    buyer_id: string;
    seller_id: string;
    created_at: string;
    // Joined fields
    listings?: Listing;
    buyer?: Profile;
    seller?: Profile;
}

export interface Message {
    id: string;
    conversation_id: string;
    sender_id: string;
    content: string;
    read_at: string | null;
    created_at: string;
}

/* ===== UI Helper Types ===== */

export const MAIN_CATEGORY_LABELS: Record<MainCategory, string> = {
    MATERIAL: 'Verbrauchsmaterial',
    MACHINE: 'Maschinen & Geräte',
    SPARE_PART: 'Ersatzteile',
};

export const CONDITION_LABELS: Record<ItemCondition, string> = {
    NEW: 'Neu',
    USED: 'Gebraucht',
    REFURBISHED: 'Generalüberholt',
    DEFECTIVE: 'Defekt (Bastler)',
};

export const SUB_CATEGORY_LABELS: Record<SubCategory, string> = {
    RESIN: 'Harz',
    LINER: 'Liner',
    CUTTER: 'Fräser / Roboter',
    CAMERA: 'Kamera',
    TRUCK: 'Fahrzeug / Spülwagen',
    MIXING_PLANT: 'Mischanlage',
    INVERSION_DRUM: 'Inversionstrommel',
    CIRCUIT_BOARD: 'Platine',
    WHEEL: 'Rad / Fahrwerk',
    SLIP_RING: 'Schleifring',
    MOTOR: 'Motor',
    OTHER: 'Sonstiges',
};

export const MANUFACTURER_OPTIONS = [
    'Schwalm',
    'IMS',
    'ProKASRO',
    'IBG',
    'Bodenbender',
    'Brawoliner',
    'Reline Europe',
    'Trelleborg',
    'CIPP Corp',
    'Sonstiger',
] as const;
