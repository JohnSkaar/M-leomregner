// Enheter og omregning. Hver vanlig enhet har en faktor mot kategoriens SI-enhet
// (meter, liter, kilogram, m², m/s). Temperatur har egne formler.

export type CategoryId = 'len' | 'vol' | 'wt' | 'tmp' | 'area' | 'spd';

export type Unit = {
  id: string;
  name: string;
  symbol: string;
  /** Hvor mange SI-enheter én av denne enheten er. Mangler for temperatur. */
  factor?: number;
};

export type Category = {
  id: CategoryId;
  label: string;
  defaultUnit: string;
  units: Unit[];
};

export const CATEGORIES: Category[] = [
  {
    id: 'len',
    label: 'Lengde',
    defaultUnit: 'm',
    units: [
      { id: 'm', name: 'Meter', symbol: 'm', factor: 1 },
      { id: 'km', name: 'Kilometer', symbol: 'km', factor: 1000 },
      { id: 'cm', name: 'Centimeter', symbol: 'cm', factor: 0.01 },
      { id: 'mm', name: 'Millimeter', symbol: 'mm', factor: 0.001 },
      { id: 'mil', name: 'Mil (norsk)', symbol: 'mil', factor: 10000 },
      { id: 'ft', name: 'Fot', symbol: 'ft', factor: 0.3048 },
      { id: 'in', name: 'Tomme', symbol: 'in', factor: 0.0254 },
      { id: 'yd', name: 'Yard', symbol: 'yd', factor: 0.9144 },
      { id: 'mi', name: 'Engelsk mil', symbol: 'mi', factor: 1609.344 },
      { id: 'nmi', name: 'Nautisk mil', symbol: 'nmi', factor: 1852 },
    ],
  },
  {
    id: 'vol',
    label: 'Volum',
    defaultUnit: 'l',
    units: [
      { id: 'l', name: 'Liter', symbol: 'l', factor: 1 },
      { id: 'dl', name: 'Desiliter', symbol: 'dl', factor: 0.1 },
      { id: 'cl', name: 'Centiliter', symbol: 'cl', factor: 0.01 },
      { id: 'ml', name: 'Milliliter', symbol: 'ml', factor: 0.001 },
      { id: 'm3', name: 'Kubikkmeter', symbol: 'm³', factor: 1000 },
      { id: 'ts', name: 'Teskje', symbol: 'ts', factor: 0.005 },
      { id: 'ss', name: 'Spiseskje', symbol: 'ss', factor: 0.015 },
      { id: 'cup', name: 'Cup (US)', symbol: 'cup', factor: 0.2365882365 },
      { id: 'floz', name: 'Fluid ounce (US)', symbol: 'fl oz', factor: 0.0295735295625 },
      { id: 'pt', name: 'Pint (US)', symbol: 'pt', factor: 0.473176473 },
      { id: 'galus', name: 'Gallon (US)', symbol: 'gal', factor: 3.785411784 },
      { id: 'galuk', name: 'Gallon (UK)', symbol: 'gal', factor: 4.54609 },
    ],
  },
  {
    id: 'wt',
    label: 'Vekt',
    defaultUnit: 'kg',
    units: [
      { id: 'kg', name: 'Kilogram', symbol: 'kg', factor: 1 },
      { id: 'g', name: 'Gram', symbol: 'g', factor: 0.001 },
      { id: 'hg', name: 'Hektogram', symbol: 'hg', factor: 0.1 },
      { id: 'mg', name: 'Milligram', symbol: 'mg', factor: 0.000001 },
      { id: 't', name: 'Tonn', symbol: 't', factor: 1000 },
      { id: 'lb', name: 'Pund', symbol: 'lb', factor: 0.45359237 },
      { id: 'oz', name: 'Unse', symbol: 'oz', factor: 0.028349523125 },
      { id: 'st', name: 'Stone', symbol: 'st', factor: 6.35029318 },
    ],
  },
  {
    id: 'tmp',
    label: 'Temperatur',
    defaultUnit: 'c',
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C' },
      { id: 'f', name: 'Fahrenheit', symbol: '°F' },
      { id: 'k', name: 'Kelvin', symbol: 'K' },
    ],
  },
  {
    id: 'area',
    label: 'Areal',
    defaultUnit: 'm2',
    units: [
      { id: 'm2', name: 'Kvadratmeter', symbol: 'm²', factor: 1 },
      { id: 'km2', name: 'Kvadratkilometer', symbol: 'km²', factor: 1e6 },
      { id: 'daa', name: 'Mål (dekar)', symbol: 'daa', factor: 1000 },
      { id: 'ha', name: 'Hektar', symbol: 'ha', factor: 10000 },
      { id: 'cm2', name: 'Kvadratcentimeter', symbol: 'cm²', factor: 0.0001 },
      { id: 'ft2', name: 'Kvadratfot', symbol: 'ft²', factor: 0.09290304 },
      { id: 'ac', name: 'Acre', symbol: 'ac', factor: 4046.8564224 },
    ],
  },
  {
    id: 'spd',
    label: 'Fart',
    defaultUnit: 'kmh',
    units: [
      { id: 'kmh', name: 'Kilometer i timen', symbol: 'km/t', factor: 1 / 3.6 },
      { id: 'ms', name: 'Meter per sekund', symbol: 'm/s', factor: 1 },
      { id: 'mph', name: 'Miles i timen', symbol: 'mph', factor: 0.44704 },
      { id: 'kn', name: 'Knop', symbol: 'kn', factor: 1852 / 3600 },
      { id: 'fts', name: 'Fot per sekund', symbol: 'ft/s', factor: 0.3048 },
    ],
  },
];

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

function toKelvin(v: number, unit: string): number {
  if (unit === 'c') return v + 273.15;
  if (unit === 'f') return ((v - 32) * 5) / 9 + 273.15;
  return v;
}

function fromKelvin(k: number, unit: string): number {
  if (unit === 'c') return k - 273.15;
  if (unit === 'f') return ((k - 273.15) * 9) / 5 + 32;
  return k;
}

/** Regner `value` i enheten `from` om til enheten `to` i samme kategori. */
export function convert(category: CategoryId, value: number, from: string, to: string): number {
  if (from === to) return value;
  if (category === 'tmp') return fromKelvin(toKelvin(value, from), to);
  const units = getCategory(category).units;
  const f = units.find((u) => u.id === from)?.factor;
  const t = units.find((u) => u.id === to)?.factor;
  if (f === undefined || t === undefined) return NaN;
  return (value * f) / t;
}

const NBSP = ' ';

/** Norsk tallformat: komma som desimaltegn, mellomrom mellom tusener, maks 8 gjeldende siffer. */
export function formatNumber(n: number, significant = 8): string {
  if (!Number.isFinite(n)) return '–';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-6) {
    const [mant, exp] = n.toExponential(3).split('e');
    const m = mant.replace(/\.?0+$/, '').replace('.', ',');
    return `${m}×10^${Number(exp)}`;
  }
  // Rund til gjeldende siffer og fjern støy som 0.30000000000000004.
  const rounded = Number(n.toPrecision(significant));
  const digitsBefore = Math.floor(Math.log10(Math.abs(rounded))) + 1;
  const decimals = Math.min(Math.max(significant - digitsBefore, 0), 12);
  let s = Math.abs(rounded).toFixed(decimals);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  const [int, frac] = s.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const sign = rounded < 0 ? '−' : '';
  return sign + grouped + (frac ? ',' + frac : '');
}

/** Viser det brukeren har tastet: komma og ekte minustegn. */
export function formatInput(raw: string): string {
  const neg = raw.startsWith('-');
  const body = neg ? raw.slice(1) : raw;
  const [int, frac] = body.split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return (neg ? '−' : '') + grouped + (frac !== undefined ? ',' + frac : '');
}

export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'C' | 'neg' | 'back';

const MAX_DIGITS = 12;

/** Hva som skjer med inntastingen når en tast trykkes. */
export function applyKey(input: string, key: Key): string {
  switch (key) {
    case 'C':
      return '0';
    case 'back': {
      const next = input.slice(0, -1);
      return next === '' || next === '-' ? '0' : next;
    }
    case 'neg':
      if (input.startsWith('-')) return input.slice(1);
      return input === '0' ? input : '-' + input;
    case '.':
      return input.includes('.') ? input : input + '.';
    default: {
      if (input.replace(/[-.]/g, '').length >= MAX_DIGITS) return input;
      if (input === '0') return key;
      if (input === '-0') return '-' + key;
      return input + key;
    }
  }
}
