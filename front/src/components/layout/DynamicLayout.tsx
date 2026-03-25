'use client';

import dynamic from 'next/dynamic';

const CallWidget = dynamic(() => import('@/components/ui/CallWidget').then(mod => mod.CallWidget), {
    ssr: false
});

const CookieConsent = dynamic(() => import('@/components/ui/CookieConsent').then(mod => mod.CookieConsent), {
    ssr: false
});

export function DynamicLayout() {
    return (
        <>
            <CallWidget />
            <CookieConsent />
        </>
    );
}
