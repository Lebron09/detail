'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { BarChart2, Grid, Heart, MapPin, Menu, Phone, ShoppingBag, User, X, Instagram, Calendar } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SearchBar } from '@/components/ui/SearchBar';
import { CONTACT_INFO } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { MegaMenu } from './MegaMenu';
import { SiteSettings } from '@/lib/api/settings';

interface HeaderProps {
    settings?: Partial<SiteSettings>;
    rawCategories?: any[];
}

export const Header = ({ settings, rawCategories = [] }: HeaderProps) => {
    const pathname = usePathname();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const router = useRouter();

    const { user } = useAuth();

    const phone = settings?.contactPhone || CONTACT_INFO.phone;
    const phoneRaw = settings?.contactPhone ? settings.contactPhone.replace(/\D/g, '') : CONTACT_INFO.phoneRaw;
    const address = settings?.contactAddress || CONTACT_INFO.address;

    useEffect(() => {
        setIsMounted(true);
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        const handleResize = () => {
            if (window.innerWidth >= 1024) { // lg breakpoint
                setIsMobileMenuOpen(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

    const handleSearch = (query: string) => {
        const encodedQuery = encodeURIComponent(query);
        router.push(`/catalog?search=${encodedQuery}`);
    };

    return (
        <>
            {/* Top Bar */}
            <motion.div
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="bg-black text-gray-500 text-[11px] font-medium py-2 hidden lg:block border-b border-zinc-800/80 relative z-[102]"
                suppressHydrationWarning
            >
                <div className="container flex justify-between items-center" suppressHydrationWarning>
                    <div className="flex items-center gap-6" suppressHydrationWarning>
                        <span className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer" suppressHydrationWarning>
                            <MapPin size={12} className="text-primary" />
                            {address}
                        </span>
                        <a href={`tel:${phoneRaw}`} className="flex items-center gap-1.5 hover:text-white transition-colors" suppressHydrationWarning>
                            <Phone size={12} className="text-primary" />
                            {phone}
                        </a>
                    </div>
                    <div className="flex items-center gap-6" suppressHydrationWarning>
                        <Link href="/delivery" className={`hover:text-white transition-colors ${pathname === '/delivery' ? 'text-white' : ''}`} suppressHydrationWarning>Доставка и оплата</Link>
                        <Link href="/legal-entities" className={`hover:text-white transition-colors ${pathname === '/legal-entities' ? 'text-white' : ''}`} suppressHydrationWarning>Для юр. лиц</Link>
                        <Link href="/contacts" className={`hover:text-white transition-colors ${pathname === '/contacts' ? 'text-white' : ''}`} suppressHydrationWarning>Контакты</Link>
                        <Link href="/about" className={`hover:text-white transition-colors ${pathname === '/about' ? 'text-white' : ''}`} suppressHydrationWarning>О нас</Link>
                    </div>
                </div>
            </motion.div>

            <motion.header
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
                className={`sticky top-0 left-0 right-0 z-[100] transition-all duration-300 ${isScrolled || isMegaMenuOpen
                    ? 'bg-[#0a0a0a]/92 backdrop-blur-xl shadow-lg shadow-black/40 border-b border-white/10 supports-[backdrop-filter]:bg-[#0a0a0a]/85'
                    : 'bg-[#0a0a0a] border-b border-white/5'
                    }`}
                suppressHydrationWarning
            >
                <div className="container h-[70px] lg:h-[80px] flex items-center justify-between gap-6 relative" suppressHydrationWarning>
                    {/* Logo */}
                    <Link href="/" className="flex-shrink-0 relative z-[101]" suppressHydrationWarning>
                        <Image
                            src="/assets/logo-perfect-look.png"
                            alt="Perfect Look — Service & Wash"
                            width={200}
                            height={56}
                            className="h-9 lg:h-11 w-auto object-contain"
                            priority
                        />
                    </Link>

                    {/* Catalog Button */}
                    <div className="hidden lg:block relative z-[101]"
                        onMouseEnter={() => setIsMegaMenuOpen(true)}
                        suppressHydrationWarning
                    >
                        <button
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold transition-all duration-300 ${isMegaMenuOpen
                                ? 'bg-primary text-white shadow-lg shadow-primary/30'
                                : 'bg-primary/15 text-primary hover:bg-primary hover:text-white'
                                }`}
                            suppressHydrationWarning
                        >
                            {isMegaMenuOpen ? <X size={20} /> : <Grid size={20} />}
                            <span>Услуги</span>
                        </button>
                    </div>

                    {/* Search */}
                    <div className="flex-1 max-w-2xl hidden lg:block relative z-[101]" suppressHydrationWarning>
                        <SearchBar
                            placeholder="Поиск услуг (например, полировка кузова)..."
                            onSearch={handleSearch}
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 sm:gap-4 relative z-[101]" suppressHydrationWarning>
                        {/* Desktop Actions */}

                            <div className="hidden lg:flex items-center gap-4" suppressHydrationWarning>
                                <ActionButton href="/profile/orders" icon={<Calendar size={20} />} label="Мои записи" highlight isActive={pathname === '/profile/orders'} />

                            <Link href="/profile" className="ml-2 flex items-center gap-2 hover:opacity-80 transition-opacity" suppressHydrationWarning>
                                <div className="w-10 h-10 rounded-full bg-[#0a0a0a]/5 flex items-center justify-center border border-white/10 text-gray-300" suppressHydrationWarning>
                                    {user ? <span className="font-bold text-primary">{user.name[0]}</span> : <User size={20} />}
                                </div>
                            </Link>
                        </div>

                        {/* Mobile Header Actions */}
                        <div className="flex lg:hidden items-center gap-2 sm:gap-3">
                            <a href={`tel:${phoneRaw}`} className="bg-primary text-white text-[11px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">
                                {phone}
                            </a>
                            <a href="https://www.instagram.com/detailingstudio" target="_blank" rel="noopener noreferrer" className="w-8 h-8 flex items-center justify-center bg-[#0a0a0a]/5 text-primary rounded-lg border border-primary/50 hover:bg-primary/15 transition-colors">
                                <Instagram size={18} />
                            </a>
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                            onClick={toggleMenu}
                            className="lg:hidden w-10 h-10 flex items-center justify-center bg-[#0a0a0a]/10 rounded-full text-white"
                        >
                            <Menu size={24} />
                        </button>
                    </div>
                </div>

                {/* Mega Menu Overlay */}
                <div onMouseLeave={() => setIsMegaMenuOpen(false)} suppressHydrationWarning>
                    <AnimatePresence>
                        {isMegaMenuOpen ? <>
                            <MegaMenu isOpen={isMegaMenuOpen} onClose={() => setIsMegaMenuOpen(false)} rawCategories={rawCategories} />
                            {/* Overlay */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 bg-black/30 backdrop-blur-sm z-[80] top-[115px]"
                                suppressHydrationWarning
                            />
                        </> : null}
                    </AnimatePresence>
                </div>
            </motion.header>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen ? <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="fixed inset-y-0 right-0 w-[85%] sm:w-[350px] bg-[#0a0a0a] z-[150] shadow-2xl shadow-black/60 border-l border-zinc-800 flex flex-col"
                >
                    <div className="p-5 border-b border-zinc-800 flex justify-between items-center bg-black/40">
                        <h3 className="font-heading font-bold text-lg text-white">Меню</h3>
                        <button onClick={toggleMenu} className="p-2 hover:bg-[#0a0a0a]/10 rounded-full text-gray-200">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="p-5 flex-1 overflow-y-auto">
                        <div className="mb-6">
                            <SearchBar placeholder="Поиск..." onSearch={handleSearch} />
                        </div>

                        <nav className="flex flex-col gap-2 mb-8">
                            <Link href="/catalog" onClick={toggleMenu} className="flex items-center gap-3 p-3 bg-primary/5 rounded-xl text-primary font-bold">
                                <Grid size={20} /> Услуги
                            </Link>
                            {settings?.promotionsMenuIsVisible !== 'false' && (
                                <Link href="/promotions" onClick={toggleMenu} className="flex items-center gap-3 p-3 hover:bg-[#0a0a0a]/5 rounded-xl text-gray-300 font-medium">
                                    <PercentIcon /> Акции и скидки
                                </Link>
                            )}
                        </nav>

                        <div className="border-t border-zinc-800 pt-6 space-y-4">
                            <MobileMenuItem href="/profile" icon={<User size={20} />} label="Профиль" onClick={toggleMenu} />
                            <MobileMenuItem href="/profile/orders" icon={<Calendar size={20} />} label="Мои записи" onClick={toggleMenu} />
                        </div>

                        <div className="mt-8 pt-6 border-t border-zinc-800">
                            <a href={`tel:${phoneRaw}`} className="flex items-center gap-3 font-bold text-white mb-2">
                                <Phone size={18} className="text-primary" />
                                {phone}
                            </a>
                            <p className="text-xs text-gray-500 pl-8">Ежедневно с 9:00 до 21:00</p>
                        </div>
                    </div>
                </motion.div> : null}
            </AnimatePresence>

            {/* Backdrop */}
            {isMobileMenuOpen ? <div className="fixed inset-0 bg-black/50 z-[140] backdrop-blur-sm" onClick={toggleMenu} role="button" tabIndex={0} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggleMenu()} /> : null}
        </>
    );
};


const ActionButton = ({ href, icon, count, label, highlight, isActive }: { href: string; icon: React.ReactNode; count?: number; label: string; highlight?: boolean; isActive?: boolean }) => (
    <Link
        href={href}
        className={`relative flex flex-col items-center justify-center gap-1 w-16 h-full transition-colors group ${highlight || isActive ? 'text-primary' : 'text-gray-400 hover:text-primary'}`}
        title={label}
        suppressHydrationWarning
    >
        <div className="relative" suppressHydrationWarning>
            {icon}
            {count !== undefined && count > 0 && (
                <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold bg-primary text-white ring-2 ring-zinc-950">
                    {count}
                </span>
            )}
        </div>
        <span className="text-[10px] font-medium hidden xl:block">{label}</span>
    </Link>
);

interface MobileMenuItemProps {
    href: string;
    icon: React.ReactNode;
    label: string;
    count?: number;
    onClick?: () => void;
}

const MobileMenuItem = ({ href, icon, label, count, onClick }: MobileMenuItemProps) => (
    <Link href={href} onClick={onClick} className="flex items-center justify-between p-2 text-gray-300 hover:text-primary transition-colors" suppressHydrationWarning>
        <div className="flex items-center gap-3" suppressHydrationWarning>
            {icon}
            <span className="font-medium">{label}</span>
        </div>
        {count !== undefined && count > 0 && <span className="text-xs font-bold text-white bg-primary px-2 py-0.5 rounded-full">{count}</span>}
    </Link>
);

const PercentIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="5" x2="5" y2="19" />
        <circle cx="6.5" cy="6.5" r="2.5" />
        <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
);

export default Header;
