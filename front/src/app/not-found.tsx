'use client';

import { motion } from 'framer-motion';
import { Home, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden bg-[#111111]">
      <div className="absolute inset-0 bg-[url('/assets/grid-pattern.svg')] opacity-[0.03] pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="mb-8 relative"
      >
        <div className="absolute inset-0 bg-red-500/20 blur-[60px] rounded-full transform -translate-y-4" />
        <h1 className="relative text-[150px] md:text-[200px] font-black font-heading leading-none text-[#0F172A] select-none">
          404
        </h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-md mx-auto relative z-10"
      >
        <h2 className="text-2xl md:text-3xl font-bold font-heading text-white mb-4">
          Страница не найдена
        </h2>
        <p className="text-gray-500 mb-8 text-lg">
          Похоже, вы забрели туда, где еще не ступала нога техно-энтузиаста. Возможно, страница была перемещена или удалена.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-full font-bold shadow-lg shadow-primary/30 hover:bg-primary-dark hover:scale-105 transition-all duration-300"
        >
          <Home size={20} />
          Вернуться на главную
        </Link>
      </motion.div>
    </div>
  );
}
