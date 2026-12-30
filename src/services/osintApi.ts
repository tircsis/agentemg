export const WORKER_URL_STORAGE_KEY = 'investigator_mg_worker_url_v2';
export const DEFAULT_OSINT_WORKER_URL = 'https://investigator-mg-osint.meubusao-bh.workers.dev';

export function getWorkerUrl(): string {
  try {
    const saved = localStorage.getItem(WORKER_URL_STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
  } catch {
    // ignore
  }
  const envUrl = (import.meta.env.VITE_OSINT_WORKER_URL as string | undefined) || DEFAULT_OSINT_WORKER_URL;
  return envUrl.trim().replace(/\/+$/, '');
}

export function setWorkerUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, '');
  try {
    if (clean) localStorage.setItem(WORKER_URL_STORAGE_KEY, clean);
    else localStorage.removeItem(WORKER_URL_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export interface WorkerHealth {
  ok: boolean;
  service?: string;
  version?: string;
  endpoints?: string[];
}

export async function testWorkerHealth(baseUrl: string): Promise<WorkerHealth> {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  if (!clean) return { ok: false };
  try {
    const res = await fetch(`${clean}/api/health`);
    if (!res.ok) return { ok: false };
    return (await res.json()) as WorkerHealth;
  } catch {
    return { ok: false };
  }
}

// ==================== CNJ PROCESS DECODER (OFFLINE + DATAJUD LIVE) ====================

const TJ_MAP: Record<string, string> = {
  '01': 'TJAC', '02': 'TJAL', '03': 'TJAP', '04': 'TJAM', '05': 'TJBA',
  '06': 'TJCE', '07': 'TJDFT', '08': 'TJES', '09': 'TJGO', '10': 'TJMA',
  '11': 'TJMT', '12': 'TJMS', '13': 'TJMG', '14': 'TJPA', '15': 'TJPB',
  '16': 'TJPR', '17': 'TJPE', '18': 'TJPI', '19': 'TJRJ', '20': 'TJRN',
  '21': 'TJRS', '22': 'TJRO', '23': 'TJRR', '24': 'TJSC', '25': 'TJSE',
  '26': 'TJSP', '27': 'TJTO',
};

export interface DecodedCnjNumber {
  digits: string;
  formatted: string;
  year: string;
  segment: string;
  tribunalCode: string;
  tribunalLabel: string;
  originUnit: string;
}

export function decodeCnjNumber(raw: string): DecodedCnjNumber | null {
  const d = raw.replace(/\D/g, '');
  if (d.length !== 20) return null;
  const seq = d.slice(0, 7);
  const dv = d.slice(7, 9);
  const year = d.slice(9, 13);
  const j = d[13];
  const tr = d.slice(14, 16);
  const orig = d.slice(16, 20);

  let segment = 'Desconhecido';
  let tribunalLabel = `J=${j} / TR=${tr}`;

  if (j === '3') {
    segment = 'Superior Tribunal de Justiça';
    tribunalLabel = 'STJ';
  } else if (j === '4') {
    segment = 'Justiça Federal';
    tribunalLabel = `TRF${parseInt(tr, 10)}`;
  } else if (j === '5') {
    segment = 'Justiça do Trabalho';
    tribunalLabel = tr === '00' ? 'TST' : `TRT${parseInt(tr, 10)}`;
  } else if (j === '6') {
    segment = 'Justiça Eleitoral';
    tribunalLabel = tr === '00' ? 'TSE' : `TRE (${tr})`;
  } else if (j === '7') {
    segment = 'Justiça Militar da União';
    tribunalLabel = 'STM';
  } else if (j === '8') {
    segment = 'Justiça Estadual';
    tribunalLabel = TJ_MAP[tr] || `TJ (${tr})`;
  } else if (j === '9') {
    segment = 'Justiça Militar Estadual';
    tribunalLabel = tr === '13' ? 'TJMMG' : tr === '21' ? 'TJMRS' : tr === '26' ? 'TJMSP' : `TJM (${tr})`;
  }

  return {
    digits: d,
    formatted: `${seq}-${dv}.${year}.${j}.${tr}.${orig}`,
    year,
    segment,
    tribunalCode: tr,
    tribunalLabel,
    originUnit: orig,
  };
}

export interface DataJudMovimento {
  codigo?: number;
  nome?: string;
  dataHora?: string;
  complementos?: string[];
}

export interface DataJudProcesso {
  numeroProcesso: string;
  tribunal: string;
  grau: string;
  classe: string;
  assuntos: string[];
  orgaoJulgador: string;
  sistema: string;
  formato: string;
  nivelSigilo: number;
  dataAjuizamento: string;
  dataHoraUltimaAtualizacao: string;
  movimentos: DataJudMovimento[];
}

export interface DataJudResponse {
  numero: string;
  tribunalInfo?: { alias: string; label: string };
  total: number;
  processos: DataJudProcesso[];
  error?: string;
  needsWorker?: boolean;
}

export async function fetchDataJud(numero: string): Promise<DataJudResponse> {
  const digits = numero.replace(/\D/g, '');
  const worker = getWorkerUrl();
  if (!worker) {
    return {
      numero: digits,
      total: 0,
      processos: [],
      needsWorker: true,
      error: 'A API Pública do DataJud (CNJ) exige proxy CORS via Cloudflare Worker. Configure a URL do Worker na aba Sobre para ativar consultas processuais ao vivo.',
    };
  }
  const res = await fetch(`${worker}/api/datajud?numero=${encodeURIComponent(digits)}`);
  return (await res.json()) as DataJudResponse;
}

export interface UsernameScanItem {
  platform: string;
  url: string;
  found: boolean;
  displayName?: string;
  bio?: string;
  status?: string;
}

export interface UsernameScanResponse {
  username: string;
  checked: number;
  foundCount: number;
  results: UsernameScanItem[];
  viaWorker: boolean;
}

export async function fetchUsernameScan(username: string): Promise<UsernameScanResponse> {
  const clean = username.trim().replace(/^@/, '');
  const worker = getWorkerUrl();
  if (worker) {
    try {
      const res = await fetch(`${worker}/api/username?u=${encodeURIComponent(clean)}`);
      if (res.ok) {
        const data = (await res.json()) as Omit<UsernameScanResponse, 'viaWorker'>;
        return { ...data, viaWorker: true };
      }
    } catch {
      // fall back to direct GitHub public check
    }
  }
  // Direct fallback without Worker: GitHub public user check
  try {
    const r = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`);
    if (r.ok) {
      const d = await r.json();
      return {
        username: clean,
        checked: 1,
        foundCount: 1,
        viaWorker: false,
        results: [
          {
            platform: 'GitHub',
            url: d.html_url || `https://github.com/${clean}`,
            found: true,
            displayName: d.name || d.login,
            bio: d.bio || d.location || '',
          },
        ],
      };
    }
  } catch {
    // ignore
  }
  return { username: clean, checked: 1, foundCount: 0, results: [], viaWorker: false };
}

export async function fetchSubdomains(domain: string): Promise<{ count: number; subdomains: string[]; viaWorker: boolean }> {
  const worker = getWorkerUrl();
  if (!worker) return { count: 0, subdomains: [], viaWorker: false };
  try {
    const res = await fetch(`${worker}/api/subdomains?domain=${encodeURIComponent(domain)}`);
    if (!res.ok) return { count: 0, subdomains: [], viaWorker: true };
    const data = await res.json();
    return {
      count: data.count || 0,
      subdomains: Array.isArray(data.subdomains) ? data.subdomains : [],
      viaWorker: true,
    };
  } catch {
    return { count: 0, subdomains: [], viaWorker: true };
  }
}

export async function fetchGazettes(querystring: string) {
  const worker = getWorkerUrl();
  const endpoint = worker
    ? `${worker}/api/gazettes?q=${encodeURIComponent(querystring)}&size=5`
    : `https://api.queridodiario.ok.org.br/gazettes?querystring=${encodeURIComponent(
        querystring
      )}&excerpt_size=220&number_of_excerpts=1&size=5`;
  try {
    const res = await fetch(endpoint);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function fetchStealers(params: { email?: string; username?: string; domain?: string }) {
  const worker = getWorkerUrl();
  let endpoint = '';
  if (worker) {
    const qs = new URLSearchParams();
    if (params.email) qs.set('email', params.email);
    if (params.username) qs.set('username', params.username);
    if (params.domain) qs.set('domain', params.domain);
    endpoint = `${worker}/api/stealers?${qs.toString()}`;
  } else if (params.email) {
    endpoint = `https://cavalier.hudsonrock.com/api/json/v2/osint-tools/search-by-email?email=${encodeURIComponent(
      params.email
    )}`;
  } else if (params.username) {
    endpoint = `https://cavalier.hudsonrock.com/api/json/v2/osint-tools/search-by-username?username=${encodeURIComponent(
      params.username
    )}`;
  } else if (params.domain) {
    endpoint = `https://cavalier.hudsonrock.com/api/json/v2/osint-tools/search-by-domain?domain=${encodeURIComponent(
      params.domain
    )}`;
  }
  if (!endpoint) return null;
  try {
    const res = await fetch(endpoint);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export async function fetchGeoSearch(query: string) {
  const worker = getWorkerUrl();
  try {
    if (worker) {
      const res = await fetch(`${worker}/api/geo?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const d = await res.json();
        return Array.isArray(d.results) ? d.results : [];
      }
    }
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=4&countrycodes=br`
    );
    return res.ok ? await res.json() : [];
  } catch {
    return [];
  }
}

export async function fetchCnpjResilient(digits: string) {
  const worker = getWorkerUrl();
  if (worker) {
    try {
      const res = await fetch(`${worker}/api/cnpj?cnpj=${encodeURIComponent(digits)}`);
      if (res.ok) return await res.json();
    } catch {
      // fall through
    }
  }
  let res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digits}`);
  if (!res.ok) {
    res = await fetch(`https://minhareceita.org/${digits}`);
  }
  return res.ok ? await res.json() : null;
}
