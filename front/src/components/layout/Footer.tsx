'use client';

import { Instagram, Mail, MapPin, Phone, ArrowRight, Youtube, Check } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';
import { CONTACT_INFO, SOCIAL_LINKS } from '@/constants';
import { SiteSettings } from '@/lib/api/settings';
import { requestCallback } from '@/lib/api/callback';
import { useBooking } from '@/context/BookingContext';

interface FooterProps {
    settings?: Partial<SiteSettings>;
}

function formatPhoneDigits(d: string): string {
    if (!d) return '';
    let r = '+375';
    r += ' (' + d.slice(0, 2);
    if (d.length < 2) return r;
    r += ') ' + d.slice(2, 5);
    if (d.length < 5) return r;
    r += '-' + d.slice(5, 7);
    if (d.length < 7) return r;
    r += '-' + d.slice(7, 9);
    return r;
}

export const Footer = ({ settings }: FooterProps) => {
    const [localDigits, setLocalDigits] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const phoneDisplay = formatPhoneDigits(localDigits);
    const phoneForApi = localDigits ? `+375${localDigits}` : '';

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newRaw = e.target.value;
        const newAllDigits = newRaw.replace(/\D/g, '');
        const newLocal = (newAllDigits.startsWith('375') ? newAllDigits.slice(3) : newAllDigits).slice(0, 9);

        // Mobile fix: digit count didn't change but displayed string got shorter → user deleted a separator
        if (newLocal.length === localDigits.length && newRaw.length < phoneDisplay.length) {
            setLocalDigits(prev => prev.slice(0, -1));
            return;
        }

        setLocalDigits(newLocal);
    };

    // Dynamic values with fallback
    const phone = settings?.contactPhone || CONTACT_INFO.phone;
    const phoneRaw = settings?.contactPhone ? settings.contactPhone.replace(/\D/g, '') : CONTACT_INFO.phoneRaw;
    const address = settings?.contactAddress || CONTACT_INFO.address;
    const contactEmail = settings?.contactEmail || CONTACT_INFO.email;

    // Socials
    const instagram = settings?.instagramUrl || SOCIAL_LINKS.instagram;
    const youtube = settings?.youtubeUrl || SOCIAL_LINKS.youtube;
    const tiktok = settings?.tiktokUrl || SOCIAL_LINKS.tiktok;

    const { addBooking } = useBooking();

    const handleConsultation = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phoneForApi) return;
        setIsSubmitting(true);
        try {
            await requestCallback({ name: '', phone: phoneForApi });
            addBooking({
                name: 'Клиент',
                phone: phoneForApi,
                serviceName: 'Консультация'
            });
            setIsSuccess(true);
            setLocalDigits('');
            setTimeout(() => setIsSuccess(false), 4000);
        } catch {
            // silent
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <footer className="relative bg-[#0a0a0a] text-white pt-24 pb-12 overflow-hidden font-sans" suppressHydrationWarning>
            {/* Background Effects */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-zinc-900/50 via-[#0a0a0a] to-[#0a0a0a]" suppressHydrationWarning />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" suppressHydrationWarning />

            <div className="container relative z-10" suppressHydrationWarning>
                {/* Top Section */}
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10 mb-24" suppressHydrationWarning>
                    <div className="max-w-md" suppressHydrationWarning>
                        <Link href="/" className="block mb-6 group">
                            {/* Logo */}
                            <div className="relative inline-block" suppressHydrationWarning>
                                <Image
                                    src="/assets/logo-perfect-look.png"
                                    alt="Perfect Look — Service & Wash"
                                    width={200}
                                    height={56}
                                    style={{ width: 'auto', height: '44px' }}
                                    className="opacity-95 transition-opacity group-hover:opacity-100 object-contain object-left"
                                />
                                <div className="absolute -inset-4 bg-[#0a0a0a]/5 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" suppressHydrationWarning />
                            </div>
                        </Link>
                        <p className="text-gray-400 leading-relaxed font-light text-base mb-6">
                            Профессиональный детейлинг-центр.
                            <br />
                            Чистота, защита и идеальный внешний вид вашего авто.
                        </p>

                        <div className="text-sm text-gray-500 flex flex-col gap-1 font-light" suppressHydrationWarning>
                            <p>{CONTACT_INFO.companyName}</p>
                            <p>{CONTACT_INFO.address}</p>
                            <p>Реквизиты для юр. лиц — по запросу</p>
                        </div>
                    </div>

                    <div className="w-full lg:w-auto" suppressHydrationWarning>
                        <div className="mb-1 flex items-center gap-2">
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_10px_rgba(225,29,72,0.7)]" />
                            <span className="text-xs text-white/40 font-medium uppercase tracking-widest">Бесплатно · ответим за 5 минут</span>
                        </div>
                        <h4 className="font-heading font-bold text-xl mb-4 text-white/90">Получить консультацию</h4>
                        <form className="flex w-full md:w-[400px] relative" onSubmit={handleConsultation}>
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                                <Phone size={16} />
                            </div>
                            <input
                                type="text"
                                inputMode="tel"
                                value={phoneDisplay}
                                onBeforeInput={(e: React.FormEvent<HTMLInputElement>) => {
                                    const ie = e.nativeEvent as InputEvent;
                                    if (ie.inputType === 'deleteContentBackward' || ie.inputType === 'deleteContentForward') {
                                        const val = (e.target as HTMLInputElement).value;
                                        if (val.length > 0 && /\D$/.test(val)) {
                                            e.preventDefault();
                                            setLocalDigits(prev => prev.slice(0, -1));
                                        }
                                    }
                                }}
                                onChange={handlePhoneChange}
                                placeholder="+375 (29) 123-45-67"
                                required
                                autoComplete="tel"
                                className="w-full h-14 bg-[#0a0a0a]/5 border border-white/10 rounded-2xl pl-11 pr-36 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50 focus:bg-[#0a0a0a]/10 transition-all duration-300"
                            />
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="absolute right-2 top-2 h-10 px-4 bg-primary hover:bg-orange-600 text-white rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 font-bold text-sm shadow-lg shadow-primary/30 hover:-translate-y-0.5 disabled:opacity-60"
                            >
                                {isSubmitting ? (
                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : isSuccess ? (
                                    <><Check size={15} strokeWidth={3} /> Спасибо!</>
                                ) : (
                                    <>Перезвоните <ArrowRight size={14} /></>
                                )}
                            </button>
                        </form>
                        {isSuccess && <p className="text-green-400 text-sm mt-2 ml-1">Мы свяжемся с вами в ближайшее время!</p>}
                    </div>
                </div>

                {/* Main Links Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-20" suppressHydrationWarning>
                    {/* Column 1 - Contacts */}
                    <div suppressHydrationWarning>
                        <h4 className="font-heading font-bold text-lg mb-8 text-white">Контакты</h4>
                        <div className="flex flex-col gap-5 text-gray-400" suppressHydrationWarning>
                            <a href={`tel:${phoneRaw}`} className="flex items-center gap-4 group transition-colors" suppressHydrationWarning>
                                <div className="w-10 h-10 rounded-full bg-[#0a0a0a]/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300" suppressHydrationWarning>
                                    <Phone size={18} />
                                </div>
                                <span className="text-white group-hover:text-primary transition-colors">{phone}</span>
                            </a>
                            <a href={`mailto:${contactEmail}`} className="flex items-center gap-4 group transition-colors" suppressHydrationWarning>
                                <div className="w-10 h-10 rounded-full bg-[#0a0a0a]/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300" suppressHydrationWarning>
                                    <Mail size={18} />
                                </div>
                                <span className="group-hover:text-white transition-colors">{contactEmail}</span>
                            </a>
                            <div className="flex items-center gap-4 group" suppressHydrationWarning>
                                <div className="w-10 h-10 rounded-full bg-[#0a0a0a]/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300 shrink-0" suppressHydrationWarning>
                                    <MapPin size={18} />
                                </div>
                                <span>{address}</span>
                            </div>
                        </div>
                    </div>

                    {/* Column 2 - Company */}
                    <div suppressHydrationWarning>
                        <h4 className="font-heading font-bold text-lg mb-8 text-white">Компания</h4>
                        <ul className="flex flex-col gap-4 text-gray-400">
                            <li><FooterLink href="/">О нас</FooterLink></li>
                            <li><FooterLink href="/legal-entities">Для юр. лиц</FooterLink></li>
                            <li><FooterLink href="/contacts">Контакты</FooterLink></li>
                        </ul>
                    </div>

                    {/* Column 3 - Catalog */}
                    <div suppressHydrationWarning>
                        <h4 className="font-heading font-bold text-lg mb-8 text-white">Услуги</h4>
                        <ul className="flex flex-col gap-4 text-gray-400">
                            <li><FooterLink href="/catalog">Все услуги</FooterLink></li>
                            <li><FooterLink href="/catalog/polishing">Полировка кузова</FooterLink></li>
                            <li><FooterLink href="/catalog/interior">Химчистка салона</FooterLink></li>
                            <li><FooterLink href="/catalog/protection">Защитные покрытия</FooterLink></li>
                            {settings?.promotionsMenuIsVisible !== 'false' && (
                                <li><Link href="/promotions" className="text-primary hover:text-white transition-colors font-medium">Акции и скидки</Link></li>
                            )}
                        </ul>
                    </div>

                    {/* Column 4 - Customers */}
                    <div suppressHydrationWarning>
                        <h4 className="font-heading font-bold text-lg mb-8 text-white">Покупателям</h4>
                        <ul className="flex flex-col gap-4 text-gray-400">
                            <li><FooterLink href="/delivery">Доставка и оплата</FooterLink></li>
                            <li><FooterLink href="/warranty">Гарантия</FooterLink></li>
                            <li><FooterLink href="/refund">Правила отмены услуги</FooterLink></li>
                            <li><FooterLink href="/privacy">Политика конфиденциальности</FooterLink></li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6" suppressHydrationWarning>
                    <div className="text-sm text-gray-600 flex flex-col gap-1" suppressHydrationWarning>
                        <p>© {new Date().getFullYear()} Detailing Studio. Все права защищены.</p>
                    </div>

                    <div className="flex items-center gap-4" suppressHydrationWarning>
                        <SocialLink href={instagram} icon={<Instagram size={20} />} />
                        <SocialLink href={youtube} icon={<Youtube size={20} />} />
                        {tiktok && <SocialLink href={tiktok} icon={<span className="font-bold text-xs">TT</span>} />}
                    </div>

                    <div className="flex gap-4 opacity-40 hover:opacity-100 transition-opacity duration-500" suppressHydrationWarning>
                        {/* Payment Icons (Placeholder) */}
                        <div className="h-8 w-12 bg-[#0a0a0a]/10 rounded-md animate-pulse" suppressHydrationWarning />
                        <div className="h-8 w-12 bg-[#0a0a0a]/10 rounded-md animate-pulse delay-75" suppressHydrationWarning />
                        <div className="h-8 w-12 bg-[#0a0a0a]/10 rounded-md animate-pulse delay-150" suppressHydrationWarning />
                    </div>
                </div>
            </div>
        </footer>
    );
};

const FooterLink = ({ href, children }: { href: string, children: React.ReactNode }) => (
    <Link href={href} className="hover:text-white hover:translate-x-1 transition-all duration-300 inline-block" suppressHydrationWarning>
        {children}
    </Link>
);

const SocialLink = ({ href, icon }: { href: string; icon: React.ReactNode }) => (
    <a href={href} className="w-10 h-10 rounded-full bg-[#0a0a0a]/5 flex items-center justify-center text-white hover:bg-primary transition-all duration-300" suppressHydrationWarning>
        {icon}
    </a>
)
