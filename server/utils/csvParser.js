import Papa from 'papaparse';
export function parseCsv(text){const parsed=Papa.parse(text,{header:true,skipEmptyLines:'greedy',transformHeader:h=>h.trim()});if(parsed.errors.length)throw new Error(parsed.errors[0].message);return parsed.data;}
export const normalizeEmail=value=>String(value||'').trim().toLowerCase();
