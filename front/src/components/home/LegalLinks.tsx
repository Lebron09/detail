'use client';

import Link from 'next/link';
import React from 'react';

export const LegalLinks = () => {
    return (
        <section className="py-10 max-w-[1320px] mx-auto px-10 max-lg:px-6 max-md:px-4">
            <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500">
                <Link href="/privacy" className="hover:text-primary transition-colors">
                    Политика конфиденциальности
                </Link>
                <Link href="/terms" className="hover:text-primary transition-colors">
                    Условия использования
                </Link>
                <Link href="/refund" className="hover:text-primary transition-colors">
                    Политика возврата
                </Link>
            </div>
        </section>
    );
};
