const BASE_URL = "https://restcountries.com/v3.1/";

// Tối đa 10 field mỗi request
const LIST_FIELDS = "name,cca3,cca2,capital,region,flags,population,latlng,languages,area,independent".split(",").slice(0,10);
const DETAIL_FIELDS_A = "name,cca3,cca2,capital,region,subregion,flags,latlng,capitalInfo,maps".split(",");
const DETAIL_FIELDS_B = "population,area,languages,currencies,timezones,tld,car,idd,borders,independent".split(",");

function qsFields(arr: string[]): string { return arr.join(","); }

async function safeFetchJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(()=> "");
    const err = new Error(`Request failed ${res.status}: ${text}`);
    (err as any).status = res.status;
    throw err;
  }
  return res.json();
}

export async function fetchAllCountries() {
  try {
    const url = `${BASE_URL}all?fields=${encodeURIComponent(qsFields(LIST_FIELDS))}`;
    const data = await safeFetchJson(url);
    return data.sort((a: any, b: any) => (a.name?.common || "").localeCompare(b.name?.common || ""));
  } catch (error) {
    console.error('Error fetching countries:', error);
    return [];
  }
}

export async function fetchIndependentCountries(status = true) {
  try {
    const url = `${BASE_URL}independent?status=${String(status)}&fields=${encodeURIComponent(qsFields(LIST_FIELDS))}`;
    const data = await safeFetchJson(url);
    return data.sort((a: any, b: any) => (a.name?.common || "").localeCompare(b.name?.common || ""));
  } catch (error) {
    console.error('Error fetching independent countries:', error);
    return [];
  }
}

export async function fetchCountryByCCA3(cca3: string) {
  if (!cca3) return null;
  try {
    const fA = encodeURIComponent(qsFields(DETAIL_FIELDS_A));
    const fB = encodeURIComponent(qsFields(DETAIL_FIELDS_B));
    const [a, b] = await Promise.all([
      safeFetchJson(`${BASE_URL}alpha/${encodeURIComponent(cca3)}?fields=${fA}`),
      safeFetchJson(`${BASE_URL}alpha/${encodeURIComponent(cca3)}?fields=${fB}`),
    ]);
    const A = Array.isArray(a) ? a[0] : a;
    const B = Array.isArray(b) ? b[0] : b;
    return { ...(A || {}), ...(B || {}) };
  } catch (error) {
    console.error('Error fetching country details:', error);
    return null;
  }
}

export const REGIONS = ["Africa", "Americas", "Asia", "Europe", "Oceania"];

export function filterCountries(list: any[], q: string, region: string, onlyIndependent: boolean | null = null, sortBy = "name") {
  if (!Array.isArray(list)) return [];
  
  const normalize = (s: string) => {
    try {
      return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
    } catch {
      return s.toLowerCase();
    }
  };
  
  const qn = normalize((q || "").trim());

  let out = list.filter((c: any) => {
    if (!c) return false;
    
    const okRegion = region ? c.region === region : true;
    const okInd = onlyIndependent == null ? true : c.independent === onlyIndependent;
    
    if (!qn) return okRegion && okInd;
    
    const name = normalize(c.name?.common || "");
    const capital = c.capital ? normalize(c.capital.join(" ")) : "";
    const okQuery = name.includes(qn) || capital.includes(qn);
    
    return okRegion && okInd && okQuery;
  });

  try {
    if (sortBy === "population") {
      out.sort((a: any, b: any) => (b.population || 0) - (a.population || 0));
    } else if (sortBy === "area") {
      out.sort((a: any, b: any) => (b.area || 0) - (a.area || 0));
    } else {
      out.sort((a: any, b: any) => (a.name?.common || "").localeCompare(b.name?.common || ""));
    }
  } catch (error) {
    console.error('Error sorting countries:', error);
  }
  
  return out;
}

export interface Country {
  name?: { common: string; official: string };
  cca3?: string;
  cca2?: string;
  capital?: string[];
  region?: string;
  subregion?: string;
  flags?: { png: string; svg: string };
  population?: number;
  area?: number;
  languages?: { [key: string]: string };
  independent?: boolean;
  latlng?: number[];
  currencies?: { [key: string]: { name: string; symbol?: string } };
  timezones?: string[];
  car?: { side: 'left' | 'right' };
  maps?: { googleMaps: string; openStreetMaps: string };
  borders?: string[];
  tld?: string[];
}
