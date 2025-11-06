import React, { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { db } from '../lib/supabase';
import { useCurrency } from '../hooks/useCurrency';

const Currency: React.FC = () => {
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { refresh } = useCurrency();

  useEffect(() => {
    loadCurrencies();
  }, []);

  const loadCurrencies = async () => {
    try {
      const data = await db.getCurrencies();
      setCurrencies(data);
    } catch (error) {
      console.error('Error loading currencies:', error);
      setError('Ошибка загрузки валют');
    } finally {
      setLoading(false);
    }
  };

  const updateExchangeRates = async () => {
    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/RUB');
      const data = await response.json();

      const updates = [
        { code: 'USD', rate: 1 / data.rates.USD },
        { code: 'EUR', rate: 1 / data.rates.EUR },
        { code: 'UAH', rate: 1 / data.rates.UAH }
      ];

      for (const update of updates) {
        const currency = currencies.find(c => c.code === update.code);
        if (currency) {
          await db.updateCurrency(currency.id, { exchange_rate: update.rate });
        }
      }

      await loadCurrencies();
      await refresh();
      window.dispatchEvent(new Event('currencyChanged'));
      setSuccess('Курсы валют успешно обновлены');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error updating exchange rates:', error);
      setError('Ошибка обновления курсов валют');
    } finally {
      setUpdating(false);
    }
  };

  const setDefaultCurrency = async (currencyId: string) => {
    try {
      await db.setDefaultCurrency(currencyId);
      await loadCurrencies();
      await refresh();
      window.dispatchEvent(new Event('currencyChanged'));
      setSuccess('Валюта по умолчанию изменена');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error setting default currency:', error);
      setError('Ошибка установки валюты по умолчанию');
    }
  };

  const formatCurrency = (amount: number, currencyCode: string) => {
    const currency = currencies.find(c => c.code === currencyCode);
    if (!currency) return amount.toFixed(2);

    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  const convertAmount = (amount: number, fromCode: string, toCode: string) => {
    const fromCurrency = currencies.find(c => c.code === fromCode);
    const toCurrency = currencies.find(c => c.code === toCode);

    if (!fromCurrency || !toCurrency) return amount;

    const amountInRub = amount * fromCurrency.exchange_rate;
    return amountInRub / toCurrency.exchange_rate;
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Валюты</h1>
          <p className="text-gray-600 mt-1">Управление валютами и курсами</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm animate-pulse">
          <div className="h-4 bg-gray-200 rounded mb-2"></div>
          <div className="h-8 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Валюты</h1>
          <p className="text-gray-600 mt-1">Управление валютами и курсами</p>
        </div>
        <button
          onClick={updateExchangeRates}
          disabled={updating}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all duration-200 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${updating ? 'animate-spin' : ''}`} />
          {updating ? 'Обновление...' : 'Обновить курсы'}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-green-600">{success}</p>
        </div>
      )}

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Доступные валюты</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {currencies.map((currency) => (
            <div
              key={currency.id}
              className={`p-4 border-2 rounded-lg transition-all duration-200 ${
                currency.is_default
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">{currency.symbol}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{currency.code}</h3>
                    <p className="text-sm text-gray-600">{currency.name}</p>
                  </div>
                </div>
                {currency.is_default && (
                  <div className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                    По умолчанию
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Курс к RUB:</span>
                  <span className="font-semibold text-gray-900">
                    {currency.exchange_rate.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">1000 RUB =</span>
                  <span className="font-semibold text-gray-900">
                    {(1000 / currency.exchange_rate).toFixed(2)} {currency.symbol}
                  </span>
                </div>
              </div>

              {!currency.is_default && (
                <button
                  onClick={() => setDefaultCurrency(currency.id)}
                  className="w-full mt-3 px-4 py-2 border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors duration-200"
                >
                  Установить по умолчанию
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Конвертер валют</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Сумма
            </label>
            <input
              type="number"
              id="convert-amount"
              defaultValue="1000"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Введите сумму"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Из валюты
            </label>
            <select
              id="from-currency"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} ({currency.symbol})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              В валюту
            </label>
            <select
              id="to-currency"
              defaultValue="USD"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} ({currency.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Результат конвертации:</p>
          <ConverterResult currencies={currencies} convertAmount={convertAmount} />
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Информация</h3>
        <ul className="space-y-1 text-sm text-blue-800">
          <li>• Курсы валют обновляются автоматически при нажатии кнопки "Обновить курсы"</li>
          <li>• Все суммы в CRM конвертируются согласно выбранной валюте по умолчанию</li>
          <li>• Вы можете выбрать любую валюту для каждого платежа или вывода средств</li>
        </ul>
      </div>
    </div>
  );
};

export default Currency;

// Reactive converter result component
const ConverterResult: React.FC<{ currencies: any[]; convertAmount: (amount: number, from: string, to: string) => number }>
  = ({ currencies, convertAmount }) => {
  const [amount, setAmount] = useState<number>(() => {
    const el = document.getElementById('convert-amount') as HTMLInputElement | null;
    return el ? parseFloat(el.value || '0') : 1000;
  });
  const [fromCode, setFromCode] = useState<string>(() => {
    const el = document.getElementById('from-currency') as HTMLSelectElement | null;
    return el?.value || 'RUB';
  });
  const [toCode, setToCode] = useState<string>(() => {
    const el = document.getElementById('to-currency') as HTMLSelectElement | null;
    return el?.value || 'USD';
  });

  useEffect(() => {
    const onInput = () => setAmount(parseFloat((document.getElementById('convert-amount') as HTMLInputElement)?.value || '0'));
    const onFrom = () => setFromCode((document.getElementById('from-currency') as HTMLSelectElement)?.value || 'RUB');
    const onTo = () => setToCode((document.getElementById('to-currency') as HTMLSelectElement)?.value || 'USD');
    const amountEl = document.getElementById('convert-amount');
    const fromEl = document.getElementById('from-currency');
    const toEl = document.getElementById('to-currency');
    amountEl?.addEventListener('input', onInput);
    fromEl?.addEventListener('change', onFrom);
    toEl?.addEventListener('change', onTo);
    return () => {
      amountEl?.removeEventListener('input', onInput);
      fromEl?.removeEventListener('change', onFrom);
      toEl?.removeEventListener('change', onTo);
    };
  }, []);

  const converted = convertAmount(amount || 0, fromCode, toCode);
  const target = currencies.find(c => c.code === toCode);
  return (
    <p className="text-2xl font-bold text-gray-900">
      {Number.isFinite(converted) ? converted.toFixed(2) : '0.00'} {target?.symbol || ''}
    </p>
  );
};
