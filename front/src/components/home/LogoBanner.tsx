'use client';

import Image from 'next/image';
import React from 'react';
import { motion } from 'framer-motion';

export const LogoBanner = () => {
    return (
        <section className="py-8 lg:py-12 bg-black relative overflow-hidden">
            <div className="container px-4 sm:px-6 lg:px-8">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="relative w-full rounded-[32px] md:rounded-[40px] overflow-hidden bg-[#0a0a0a] shadow-2xl border border-white/5 ring-1 ring-white/10 aspect-[21/9] md:aspect-[3/1] flex items-center justify-center"
                >
                    <Image
                        src="/assets/999.png"
                        alt="Perfect Look Detailing Logo"
                        fill
                        className="object-cover opacity-90 hover:opacity-100 transition-opacity duration-700"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                </motion.div>
            </div>
        </section>
    );
};