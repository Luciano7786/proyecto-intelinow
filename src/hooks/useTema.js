import { useState, useEffect } from 'react';
import { STORAGE_KEYS } from '../utils/constantes';

export const useTema = () => {
  const [tema, setTema] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem(STORAGE_KEYS.THEME, tema);
  }, [tema]);

  return [tema, setTema];
};
