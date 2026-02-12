import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');
    const next = searchParams.get('next') ?? '/dashboard';

    if (code) {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error && data.user) {
            // Check if profile exists, if not create one
            const { data: existingProfile } = await supabase
                .from('profiles')
                .select('id')
                .eq('id', data.user.id)
                .single();

            if (!existingProfile) {
                // Create profile for OAuth user
                await supabase.from('profiles').insert({
                    id: data.user.id,
                    company_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'Mein Unternehmen',
                    contact_email: data.user.email,
                    verification_status: 'unverified',
                });
            }

            return NextResponse.redirect(`${origin}${next}`);
        }
    }

    // If something went wrong, redirect to login with error
    return NextResponse.redirect(`${origin}/auth/login?error=auth`);
}
