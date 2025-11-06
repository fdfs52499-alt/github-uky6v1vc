import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { db } from '../lib/supabase';

type CurrencyRecord = {
  id: string;
  code: string;
  name: string;
  symbol: string;
  exchange_rate: number; // RUB per 1 unit of currency
  is_default?: boolean;
};

type CurrencyContextValue = {
  currencies: CurrencyRecord[];
  defaultCurrency: CurrencyRecord | null;
  defaultCode: string;
  defaultSymbol: string;
  refresh: () => Promise<void>;
  convert: (amount: number, fromCode?: string, toCode?: string) => number;
  format: (amount: number, fromCode?: string) => string;
  getSymbol: (code: string) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currencies, setCurrencies] = useState<CurrencyRecord[]>([]);
  const [defaultCurrency, setDefaultCurrency] = useState<CurrencyRecord | null>(null);

  const refresh = async () => {
    // Single-currency mode: EUR only
    const eur: CurrencyRecord = { id: 'eur', code: 'EUR', name: 'Евро', symbol: '€', exchange_rate: 1, is_default: true };
    setCurrencies([eur]);
    setDefaultCurrency(eur);
  };

  useEffect(() => {
    refresh();
  }, []);

  // Single-currency mode: no external changes
  useEffect(() => {}, []);

  const getByCode = (code?: string) => currencies.find(c => c.code === code);

  const defaultCode = defaultCurrency?.code || 'EUR';
  const defaultSymbol = defaultCurrency?.symbol || '€';

  const convert = (amount: number, fromCode?: string, toCode?: string) => {
    if (!Number.isFinite(amount)) return 0;
    // Single-currency mode: identity conversion
    return amount;
  };

  const format = (amount: number, fromCode?: string) => {
    const value = convert(amount, fromCode, defaultCode);
    try {
      return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: defaultCode,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(value);
    } catch {
      return `${defaultSymbol}${Math.round(value).toLocaleString('ru-RU')}`;
    }
  };

  const getSymbol = (code: string) => getByCode(code)?.symbol || '';

  const value = useMemo<CurrencyContextValue>(() => ({
    currencies,
    defaultCurrency,
    defaultCode,
    defaultSymbol,
    refresh,
    convert,
    format,
    getSymbol,
  }), [currencies, defaultCurrency]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within a CurrencyProvider');
  return ctx;
};
