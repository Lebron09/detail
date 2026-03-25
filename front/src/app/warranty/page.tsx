'use client';

import React, { useEffect, useState } from 'react';
import { Shield, ChevronDown, CheckCircle2, ShieldCheck, Settings2, FileText, Check } from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getWarranties, WarrantyGroup, WarrantyItem } from '@/lib/api/warranties';
import { motion, AnimatePresence } from 'framer-motion';

// Иконки для групп (по очереди)
const GroupIcons = [ShieldCheck, FileText, Settings2, Shield];

/** 
 * Возвращает пресет стилей по индексу, чтобы группы были разноцветными
 */
const getGroupColors = (index: number) => {
    const colors = [
        {
            bgClass: 'bg-indigo-600',
            textPrimaryCls: 'text-indigo-600',
            bgPrimaryLightCls: 'bg-indigo-50',
            shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(79,70,229,0.25)]',
            borderPrimaryCls: 'border-indigo-500',
            shadowClass: 'shadow-[0_4px_16px_rgba(79,70,229,0.3)]',
        },
        {
            bgClass: 'bg-rose-500',
            textPrimaryCls: 'text-rose-500',
            bgPrimaryLightCls: 'bg-rose-50',
            shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(244,63,94,0.25)]',
            borderPrimaryCls: 'border-rose-400',
            shadowClass: 'shadow-[0_4px_16px_rgba(244,63,94,0.3)]',
        },
        {
            bgClass: 'bg-emerald-500',
            textPrimaryCls: 'text-emerald-500',
            bgPrimaryLightCls: 'bg-emerald-50',
            shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(16,185,129,0.25)]',
            borderPrimaryCls: 'border-emerald-400',
            shadowClass: 'shadow-[0_4px_16px_rgba(16,185,129,0.3)]',
        },
        {
            bgClass: 'bg-gray-800',
            textPrimaryCls: 'text-white',
            bgPrimaryLightCls: 'bg-[#1a1a1a]',
            shadowPrimaryCls: 'shadow-[0_8px_32px_-8px_rgba(31,41,55,0.15)]',
            borderPrimaryCls: 'border-gray-700',
            shadowClass: 'shadow-[0_4px_16px_rgba(31,41,55,0.3)]',
        }
    ];
    return colors[index % colors.length];
};

function WarrantyAccordionOption({ item, meta }: { item: WarrantyItem, meta: any }) {
    const [open, setOpen] = useState(true); // по умолчанию открыты
    const hasBody = !!(item.description || item.priceText);

    return (
        <div className={`rounded-2xl border-[2px] overflow-hidden transition-all duration-300 border-zinc-800 bg-[#0a0a0a] hover:border-zinc-700`}>
            <button type="button" onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between gap-3 p-3.5 sm:p-5 text-left">
                <div className="flex items-center gap-2">
                    {item.isPopular && (
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${meta.bgClass} text-white`}>
                            Популярно
                        </span>
                    )}
                    <span className={`text-[15px] sm:text-[17px] font-bold leading-tight text-gray-200`}>
                        {item.title}
                    </span>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                    {item.priceText && (
                        <span className={`hidden sm:inline-flex px-3.5 py-1.5 rounded-full text-[13px] font-bold bg-[#1a1a1a] text-gray-300`}>
                            {item.priceText}
                        </span>
                    )}
                    {hasBody && (
                        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.22 }} className="text-gray-400 inline-flex">
                            <ChevronDown size={17} strokeWidth={2} />
                        </motion.span>
                    )}
                </div>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }} style={{ overflow: 'hidden' }}>
                        <div className="px-3.5 sm:px-5 pb-4 sm:pb-5 flex flex-col gap-3">
                            <div className="h-px w-full bg-[#1a1a1a] mb-2"></div>
                            {item.description && (
                                <div
                                    className="text-[14px] leading-[1.6] text-gray-600 [&>ul]:list-none [&>ul]:pl-0 [&>ul>li]:relative [&>ul>li]:pl-6 [&>ul>li]:before:content-[''] [&>ul>li]:before:absolute [&>ul>li]:before:left-0 [&>ul>li]:before:top-[6px] [&>ul>li]:before:w-4 [&>ul>li]:before:h-4 [&>ul>li]:before:bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMTA4NTZDIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBvbHlsaW5lIHBvaW50cz0iMjAgNiA5IDE3IDQgMTIiPjwvcG9seWxpbmU+PC9zdmc+')] [&>ul>li]:before:bg-no-repeat [&>ul>li]:before:bg-center [&>ul]:space-y-2 [&>p]:mb-1"
                                    dangerouslySetInnerHTML={{ __html: item.description }}
                                />
                            )}
                            {item.priceText && (
                                <span className={`self-start inline-flex sm:hidden px-3.5 py-1.5 rounded-full text-[13px] font-bold bg-[#1a1a1a] text-gray-300 mt-2`}>
                                    {item.priceText}
                                </span>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function WarrantyGroupAccordion({ group, index }: { group: WarrantyGroup, index: number }) {
    const [open, setOpen] = useState(true);
    const meta = getGroupColors(index);
    const Icon = GroupIcons[index % GroupIcons.length];

    if (!group.isActive) return null;

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }} className="bg-[#0a0a0a] rounded-2xl sm:rounded-[32px] border border-zinc-800 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)] overflow-hidden">
            <button type="button" onClick={() => setOpen(v => !v)} className="w-full flex items-center gap-3 sm:gap-4 p-4 sm:p-6 text-left">
                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-[16px] ${meta.bgClass} text-white flex items-center justify-center flex-shrink-0 ${meta.shadowClass}`}>
                    <Icon size={20} strokeWidth={2} />
                </div>
                <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                    <h2 className="font-bold text-white text-[20px] tracking-tight">{group.title}</h2>
                </div>
                <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }} className="text-gray-400 inline-flex flex-shrink-0">
                    <ChevronDown size={20} strokeWidth={2} />
                </motion.span>
            </button>
            <AnimatePresence initial={false}>
                {open && (
                    <motion.div key="body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: [0.4, 0, 0.2, 1] }} style={{ overflow: 'hidden' }}>
                        <div className="px-4 sm:px-6 pb-4 sm:pb-6 flex flex-col gap-2 sm:gap-3">
                            {group.items.filter(i => i.isActive).map(item => (
                                <WarrantyAccordionOption key={item.id} item={item} meta={meta} />
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}


export default function WarrantyPage() {
    const breadcrumbs = [
        { label: 'Гарантия' }
    ];

    const [groups, setGroups] = useState<WarrantyGroup[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getWarranties().then(data => {
            setGroups(data || []);
            setLoading(false);
        });
    }, []);

    return (
        <main className="min-h-screen pt-4 md:pt-8 pb-20 bg-[#111111]/50">
            <div className="container px-4 text-white">
                <div className="mb-8"><Breadcrumbs items={breadcrumbs} /></div>

                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 text-indigo-600 flex items-center justify-center flex-shrink-0">
                            <Shield size={32} />
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold font-heading">Гарантия и Сервис</h1>
                    </div>

                    <div className="prose prose-lg max-w-none text-gray-600 mb-12">
                        <p className="lead text-xl text-gray-200 font-medium mb-8">
                            На весь ассортимент, представленный в интернет-магазине ТехноХаос, предоставляется официальная гарантия сервисных центров.
                        </p>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">Гарантийный срок</h3>
                        <p className="mb-4 text-base">
                            Гарантийный срок устанавливается производителем и зависит от категории товара. Точную информацию о сроке гарантии на конкретный товар вы можете найти в карточке товара в разделе "Характеристики" или уточнить у наших менеджеров.
                        </p>

                        <h3 className="text-xl font-bold text-white mb-4 mt-8">Условия гарантийного обслуживания</h3>
                        <ul className="list-disc pl-5 mb-6 space-y-2 text-base">
                            <li>Гарантийное обслуживание осуществляется в авторизованных сервисных центрах производителя.</li>
                            <li>Для получения гарантийного обслуживания необходимо предъявить правильно заполненный гарантийный талон и документ, подтверждающий покупку (чек).</li>
                            <li>В гарантийном талоне должны быть указаны: модель, серийный номер изделия, дата продажи, печать продавца.</li>
                        </ul>

                        <div className="bg-[#111111]/80 p-6 rounded-2xl border border-zinc-800 mt-8">
                            <h4 className="font-bold text-white mb-2">Обратите внимание!</h4>
                            <p className="text-sm">
                                Сохраняйте гарантийный талон и чек на протяжении всего срока гарантии. Без этих документов сервисное обслуживание не осуществляется.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 mb-8 mt-16 pt-8 border-t border-zinc-800">
                        <div className="w-12 h-12 rounded-xl bg-red-500/10 text-primary flex items-center justify-center flex-shrink-0">
                            <Settings2 size={24} />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold font-heading">Дополнительные пакеты обслуживания</h2>
                    </div>

                    <p className="text-gray-600 mb-8">Ниже вы можете ознакомиться с доступными пакетами гарантии и сервисного обслуживания, которые можно приобрести вместе с товаром.</p>

                    {loading ? (
                        <div className="flex flex-col gap-4 animate-pulse">
                            {[1, 2].map(i => (
                                <div key={i} className="h-[200px] bg-[#0a0a0a] rounded-3xl border border-zinc-800"></div>
                            ))}
                        </div>
                    ) : groups.length > 0 ? (
                        <div className="flex flex-col gap-5">
                            {groups.map((group, idx) => (
                                <WarrantyGroupAccordion key={group.id} group={group} index={idx} />
                            ))}
                        </div>
                    ) : (
                        <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-zinc-800 text-center text-gray-500">
                            К сожалению, информация о гарантиях пока не добавлена.
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
