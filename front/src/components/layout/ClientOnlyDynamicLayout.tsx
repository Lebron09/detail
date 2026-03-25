'use client';

import { useEffect, useState } from 'react';
import { DynamicLayout } from './DynamicLayout';

/**
 * Renders DynamicLayout only on the client. Prevents ssr:false bailout
 * from blocking server-rendered catalog content (products in initial HTML).
 */
export function ClientOnlyDynamicLayout() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;
  return <DynamicLayout />;
}
