'use client';

import { X, ChevronLeft, ChevronRight, Droplets, Wind, Shield, Wrench } from 'lucide-react';
import Image from 'next/image';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { type Product } from '@/types';

import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Navigation, Thumbs, Pagination, Zoom, Keyboard } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import 'swiper/css/pagination';
import 'swiper/css/zoom';

interface ProductGalleryProps {
    product: Product;
    images?: string[];
}

const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov)$/i.test(url);
const isIframeUrl = (url: string) => url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com') || url.includes('/embed/');
const SERVICE_ICON_PLACEHOLDER = '__SERVICE_ICON__';

const getServiceIcon = (product: Product) => {
    const slug = (product.category?.slug || '').toLowerCase();
    const name = (product.category?.name || '').toLowerCase();
    const key = `${slug} ${name}`;

    if (key.includes('moyka')) return Droplets;
    if (key.includes('dop-uslugi')) return Wind;
    if (key.includes('obrabotka')) return Shield;
    if (key.includes('shinomontazh')) return Wrench;
    return Droplets;
};

const MediaItem = ({ url, title, product, inLightbox = false, isActive = false }: { url: string, title?: string, product: Product, inLightbox?: boolean, isActive?: boolean }) => {
    if (url === SERVICE_ICON_PLACEHOLDER) {
        const ServiceIcon = getServiceIcon(product);
        return (
            <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-[2rem] bg-[#111111] border border-zinc-700 shadow-lg shadow-black/30 flex items-center justify-center ring-1 ring-primary/15">
                    <ServiceIcon className="w-14 h-14 sm:w-20 sm:h-20 text-primary" strokeWidth={1.8} />
                </div>
            </div>
        );
    }

    if (isVideoUrl(url)) {
        return (
            <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
                <video
                    src={url}
                    controls
                    muted={!inLightbox}
                    autoPlay={inLightbox && isActive}
                    loop
                    playsInline
                    className="w-full max-h-full object-contain rounded-[1.5rem]"
                />
            </div>
        );
    }
    if (isIframeUrl(url)) {
        return (
            <div className="w-full h-full flex items-center justify-center p-2 sm:p-4">
                <iframe
                    src={url}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full max-h-[70vh] rounded-[1.5rem] border-none shadow-lg"
                />
            </div>
        );
    }
    return (
        <div className="w-full h-full p-4 sm:p-8 flex items-center justify-center">
            <div className="relative w-full h-full overflow-hidden rounded-[1.5rem]">
                <Image
                    src={url}
                    alt={title || ''}
                    fill
                    className="object-contain"
                    priority
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
            </div>
        </div>
    );
};

export const ProductGallery: React.FC<ProductGalleryProps> = ({ product, images }) => {
    let galleryImages = images && images.length > 0 ? images : [];
    if (galleryImages.length === 0 && product.images && product.images.length > 0) {
        galleryImages = product.images;
    }
    if (galleryImages.length === 0 && product.image) {
        galleryImages = [product.image];
    }
    if (galleryImages.length === 0) {
        galleryImages = [SERVICE_ICON_PLACEHOLDER];
    }

    const [thumbsSwiper, setThumbsSwiper] = useState<any>(null);
    const [lightboxSwiper, setLightboxSwiper] = useState<any>(null);
    const [showLightbox, setShowLightbox] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        if (showLightbox) {
            document.body.style.overflow = 'hidden';
            if (lightboxSwiper && !lightboxSwiper.destroyed) {
                lightboxSwiper.slideTo(activeIndex, 0);
            }
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [showLightbox, lightboxSwiper, activeIndex]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') setShowLightbox(false);
    };

    const renderLightbox = () => {
        if (!showLightbox) return null;

        return createPortal(
            <div
                className="fixed inset-0 z-[10000] bg-black/95 flex items-center justify-center backdrop-blur-sm"
                onKeyDown={handleKeyDown}
                tabIndex={0}
                role="dialog"
                aria-modal="true"
            >
                <div className="absolute top-4 sm:top-6 right-4 sm:right-6 z-[10001]">
                    <button
                        className="w-10 sm:w-12 h-10 sm:h-12 rounded-full bg-[#0a0a0a]/10 text-white flex items-center justify-center transition-colors hover:bg-[#0a0a0a]/20"
                        onClick={() => setShowLightbox(false)}
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="w-full h-full max-h-screen py-16 sm:py-20 px-0 sm:px-12 flex flex-col justify-center">
                    {/* Custom Image Counter */}
                    {galleryImages.length > 1 && (
                        <div className="absolute bottom-8 sm:bottom-12 left-1/2 -translate-x-1/2 z-[10001] flex items-center justify-center bg-[#0a0a0a]/10 backdrop-blur-md px-5 py-2 sm:py-2.5 rounded-full border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                            <div className="text-white text-sm sm:text-[15px] font-semibold tracking-[0.15em] font-mono leading-none flex items-center">
                                {activeIndex + 1} <span className="text-white/40 mx-2">/</span> {galleryImages.length}
                            </div>
                        </div>
                    )}

                    <Swiper
                        onSwiper={setLightboxSwiper}
                        style={{
                            '--swiper-navigation-color': '#fff',
                        } as React.CSSProperties}
                        zoom={true}
                        navigation={galleryImages.length > 1}
                        keyboard={{ enabled: true }}
                        modules={[Navigation, Pagination, Zoom, Keyboard]}
                        className="w-full h-full max-h-[85vh]"
                        initialSlide={activeIndex}
                        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
                    >
                        {galleryImages.map((img, index) => (
                            <SwiperSlide key={`lb-${index}`} className="flex items-center justify-center pb-8">
                                <div className="swiper-zoom-container w-full h-full">
                                    <MediaItem url={img} title={product.title} product={product} inLightbox={true} isActive={activeIndex === index} />
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                </div>
            </div>,
            document.body
        );
    };

    return (
        <>
            <div className="flex flex-col">
                {/* Main Slider */}
                <div className="relative aspect-square sm:aspect-[4/3] md:aspect-square bg-[#0a0a0a] rounded-[2rem] overflow-hidden group border border-zinc-800/80">
                    {/* Badges */}
                    <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-10 flex flex-col gap-2 items-start pointer-events-none">
                        {product.discount && product.discount > 0 ? (
                            <span className="bg-error/90 backdrop-blur-md text-white text-[11px] sm:text-[13px] font-bold py-1 sm:py-1.5 px-3 sm:px-4 rounded-full shadow-[0_4px_12px_-2px_rgba(239,68,68,0.3)]">
                                -{product.discount}%
                            </span>
                        ) : null}
                        {product.isHit ? (
                            <span className="bg-gradient-to-br from-[#FF8C42] to-[#FF6B6B] text-white text-[10px] sm:text-[11px] font-bold py-1 sm:py-1.5 px-3 sm:px-4 rounded-full uppercase tracking-wider shadow-[0_4px_12px_-2px_rgba(255,140,66,0.3)]">
                                Хит
                            </span>
                        ) : null}
                        {product.isNew ? (
                            <span className="bg-gradient-to-br from-[#10B981] to-[#34D399] text-white text-[10px] sm:text-[11px] font-bold py-1 sm:py-1.5 px-3 sm:px-4 rounded-full uppercase tracking-wider shadow-[0_4px_12px_-2px_rgba(16,185,129,0.3)]">
                                НОВИНКА
                            </span>
                        ) : null}
                    </div>

                    <Swiper
                        style={{
                            '--swiper-navigation-color': 'transparent', // Hide default arrows completely
                        } as React.CSSProperties}
                        spaceBetween={10}
                        navigation={{
                            nextEl: '.gallery-next',
                            prevEl: '.gallery-prev',
                        }}
                        thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                        modules={[FreeMode, Navigation, Thumbs]}
                        className="w-full h-full cursor-zoom-in group/slider relative"
                        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
                        onClick={() => setShowLightbox(true)}
                    >
                        {galleryImages.map((img, index) => (
                            <SwiperSlide key={`main-${index}`} className="flex items-center justify-center bg-transparent">
                                <MediaItem url={img} title={product.title} product={product} />
                            </SwiperSlide>
                        ))}

                        {/* Custom Premium Navigation Arrows (Inside Swiper context) */}
                        {galleryImages.length > 1 && (
                            <>
                                <button
                                    className="gallery-prev absolute left-6 top-1/2 -translate-y-1/2 z-[20] w-[3.5rem] h-[3.5rem] bg-[#111111] border border-zinc-600 rounded-full flex items-center justify-center text-white shadow-[0_4px_20px_rgba(0,0,0,0.45)] focus:outline-none transition-all duration-300 opacity-0 group-hover/slider:opacity-100 hover:scale-[1.05] hover:bg-primary hover:text-white hover:border-primary disabled:!opacity-0 cursor-pointer"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <ChevronLeft className="w-8 h-8 -ml-0.5" strokeWidth={2} />
                                </button>
                                <button
                                    className="gallery-next absolute right-6 top-1/2 -translate-y-1/2 z-[20] w-[3.5rem] h-[3.5rem] bg-[#111111] border border-zinc-600 rounded-full flex items-center justify-center text-white shadow-[0_4px_20px_rgba(0,0,0,0.45)] focus:outline-none transition-all duration-300 opacity-0 group-hover/slider:opacity-100 hover:scale-[1.05] hover:bg-primary hover:text-white hover:border-primary disabled:!opacity-0 cursor-pointer"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <ChevronRight className="w-8 h-8 -mr-0.5" strokeWidth={2} />
                                </button>
                            </>
                        )}
                    </Swiper>
                </div>

                {/* Thumbnails */}
                {galleryImages.length > 1 && (
                    <div className="w-full mt-4 sm:mt-6 px-2 sm:px-4 pb-4">
                        <Swiper
                            onSwiper={setThumbsSwiper}
                            spaceBetween={12}
                            slidesPerView="auto"
                            freeMode={true}
                            watchSlidesProgress={true}
                            modules={[FreeMode, Navigation, Thumbs]}
                            className="thumbs-slider"
                        >
                            {galleryImages.map((img, index) => (
                                <SwiperSlide
                                    key={`thumb-${index}`}
                                    className="!w-[4.5rem] !h-[4.5rem] sm:!w-[5.5rem] sm:!h-[5.5rem] rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer bg-[#111111] border-2 border-zinc-700 [&.swiper-slide-thumb-active]:border-primary transition-all shadow-md"
                                >
                                    <div className="w-full h-full relative p-1 sm:p-2 flex items-center justify-center">
                                        {isVideoUrl(img) ? (
                                            <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a]">
                                                <div className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                                                </div>
                                            </div>
                                        ) : isIframeUrl(img) ? (
                                            <div className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a]">
                                                <div className="w-8 h-8 rounded-full bg-[#FF0000] text-white flex items-center justify-center">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                                                </div>
                                            </div>
                                        ) : (
                                            <Image
                                                src={img}
                                                alt={`${product.title} — фото ${index + 1}`}
                                                fill
                                                className="object-contain p-1"
                                                sizes="88px"
                                            />
                                        )}
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    </div>
                )}
            </div>

            {typeof document !== 'undefined' && renderLightbox()}
        </>
    );
};
