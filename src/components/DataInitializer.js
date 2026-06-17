'use client';

import { useEffect } from 'react';
import { initializeData } from '@/lib/localDataService';

export default function DataInitializer() {
  useEffect(() => {
    initializeData();
  }, []);

  return null;
}