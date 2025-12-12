import { useState, useEffect } from 'react';

export const useConectividad = () => {
  const [enLinea, setEnLinea] = useState(navigator.onLine);

  useEffect(() => {
    const alEstarOnline = () => setEnLinea(true);
    const alEstarOffline = () => setEnLinea(false);

    window.addEventListener('online', alEstarOnline);
    window.addEventListener('offline', alEstarOffline);

    return () => {
      window.removeEventListener('online', alEstarOnline);
      window.removeEventListener('offline', alEstarOffline);
    };
  }, []);

  return enLinea;
};
