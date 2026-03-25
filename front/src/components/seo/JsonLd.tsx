import React from 'react';

export function JsonLd<T extends Record<string, any>>({ json }: { json: T }) {
    if (!json) return null;

    return (
        <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
        />
    );
}
