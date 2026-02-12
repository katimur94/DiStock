/**
 * Übersetzt Supabase-Fehlermeldungen ins Deutsche.
 */
export function translateAuthError(message: string): string {
    const translations: Record<string, string> = {
        // Auth errors
        'Invalid login credentials': 'Ungültige Anmeldedaten. Bitte überprüfe E-Mail und Passwort.',
        'Email rate limit exceeded': 'Zu viele Versuche. Bitte warte einen Moment und versuche es erneut.',
        'User already registered': 'Diese E-Mail-Adresse ist bereits registriert.',
        'Password should be at least 6 characters': 'Das Passwort muss mindestens 6 Zeichen lang sein.',
        'Signup requires a valid password': 'Bitte gib ein gültiges Passwort ein.',
        'To signup, please provide your email': 'Bitte gib eine E-Mail-Adresse ein.',
        'Unable to validate email address: invalid format': 'Ungültiges E-Mail-Format.',
        'Email not confirmed': 'Bitte bestätige zuerst deine E-Mail-Adresse.',
        'Invalid email or password': 'Ungültige E-Mail oder Passwort.',
        'New password should be different from the old password.': 'Das neue Passwort muss sich vom alten unterscheiden.',
        'Auth session missing!': 'Sitzung abgelaufen. Bitte melde dich erneut an.',
        'Request rate limit reached': 'Zu viele Anfragen. Bitte warte einen Moment.',
        'For security purposes, you can only request this once every 60 seconds': 'Aus Sicherheitsgründen kannst du dies nur einmal pro Minute anfordern.',
        // Database / Profile errors
        'duplicate key value violates unique constraint': 'Dieser Eintrag existiert bereits.',
        'new row violates row-level security policy': 'Keine Berechtigung für diese Aktion.',
    };

    // Exact match
    if (translations[message]) {
        return translations[message];
    }

    // Partial match
    for (const [key, value] of Object.entries(translations)) {
        if (message.toLowerCase().includes(key.toLowerCase())) {
            return value;
        }
    }

    // Fallback
    return 'Ein Fehler ist aufgetreten. Bitte versuche es erneut.';
}
