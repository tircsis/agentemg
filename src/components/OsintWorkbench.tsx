import React, { useState, useEffect } from 'react';
import {
  Building2,
  Globe,
  MapPin,
  Network,
  Phone,
  Search,
  Landmark,
  Copy,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  UserSearch,
  ClipboardPaste,
  ShieldAlert,
  FileText,
  Users,
  Scale,
  Mail,
} from 'lucide-react';
import {
  onlyDigits,
  formatCPF,
  formatCNPJ,
  formatPhoneBR,
  validateCPF,
  validateCNPJ,
  validateIMEI,
} from '../utils/validators';
import {
  decodeCnjNumber,
  fetchDataJud,
  fetchUsernameScan,
  fetchSubdomains,
  fetchGazettes,
  fetchStealers,
  fetchGeoSearch,
  fetchCnpjResilient,
  type DecodedCnjNumber,
  type DataJudResponse,
  type UsernameScanResponse,
} from '../services/osintApi';

export type OsintSubTab = 'dossie' | 'cnpj' | 'ip' | 'domain' | 'cep' | 'phone' | 'banks';

interface OsintWorkbenchProps {
  onCopy: (text: string, label?: string) => void;
  externalQuery?: { tab: OsintSubTab; value: string; seq: number } | null;
}

interface CnpjResponse {
  cnpj: string;
  razao_social: string;
  nome_fantasia?: string;
  descricao_situacao_cadastral?: string;
  data_situacao_cadastral?: string;
  data_inicio_atividade?: string;
  cnae_fiscal_descricao?: string;
  natureza_juridica?: string;
  capital_social?: number;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  municipio?: string;
  uf?: string;
  cep?: string;
  ddd_telefone_1?: string;
  ddd_telefone_2?: string;
  email?: string;
  qsa?: Array<{
    nome_socio?: string;
    qualificacao_socio?: string;
    data_entrada_sociedade?: string;
    cnpj_cpf_do_socio?: string;
  }>;
}

interface IpResponse {
  success: boolean;
  message?: string;
  ip: string;
  type?: string;
  continent?: string;
  country?: string;
  country_code?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  postal?: string;
  connection?: {
    asn?: number;
    org?: string;
    isp?: string;
    domain?: string;
  };
  timezone?: {
    id?: string;
    utc?: string;
  };
}

interface CepResponse {
  cep: string;
  state: string;
  city: string;
  neighborhood: string;
  street: string;
  location?: {
    coordinates?: {
      longitude?: string;
      latitude?: string;
    };
  };
}

interface DnsAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

interface RdapEntity {
  roles?: string[];
  handle?: string;
  publicIds?: Array<{ type: string; identifier: string }>;
  vcardArray?: [string, Array<[string, Record<string, unknown>, string, unknown]>];
}

interface DomainResult {
  domain: string;
  rdap?: {
    handle?: string;
    status?: string[];
    events?: Array<{ eventAction: string; eventDate: string }>;
    nameservers?: Array<{ ldhName: string }>;
    entities?: RdapEntity[];
  };
  dns: Record<string, DnsAnswer[]>;
  subdomains?: string[];
  subdomainsViaWorker?: boolean;
}

interface BankItem {
  ispb: string;
  name: string;
  code: number | null;
  fullName: string;
}

interface GazetteItem {
  territory_name?: string;
  state_code?: string;
  date?: string;
  edition?: string;
  url?: string;
  txt_url?: string;
  excerpts?: string[];
}

interface GeoMatch {
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

interface DossieLiveResult {
  query: string;
  city: string;
  detectedType: 'processo-cnj' | 'cpf' | 'cnpj' | 'email' | 'username' | 'empresa-ou-nome';
  cnjDecoded?: DecodedCnjNumber | null;
  dataJud?: DataJudResponse | null;
  cpfInfo?: { valid: boolean; formatted: string; fiscalRegion: string };
  cnpjInfo?: CnpjResponse | null;
  gazettesTotal: number;
  gazettes: GazetteItem[];
  stealersCount: number | null;
  stealerDetails: Array<{ date_compromised?: string; computer_name?: string; malware_path?: string }>;
  emailMxRecords: string[];
  geoMatches: GeoMatch[];
  usernameScan?: UsernameScanResponse | null;
}

const DNS_TYPES = ['A', 'AAAA', 'MX', 'TXT', 'NS'] as const;

function classifyTarget(raw: string): DossieLiveResult['detectedType'] {
  const s = raw.trim();
  const d = onlyDigits(s);
  if (d.length === 20 && /^[\d.-]+$/.test(s)) return 'processo-cnj';
  if (s.includes('@') && s.includes('.') && !s.includes(' ')) return 'email';
  if (d.length === 11 && /^[\d.-]+$/.test(s)) return 'cpf';
  if (d.length === 14 && /^[\d./-]+$/.test(s)) return 'cnpj';
  if (s.startsWith('@') || (!s.includes(' ') && /^[a-zA-Z0-9._-]{3,32}$/.test(s))) return 'username';
  return 'empresa-ou-nome';
}

export const OsintWorkbench: React.FC<OsintWorkbenchProps> = ({ onCopy, externalQuery }) => {
  const [subTab, setSubTab] = useState<OsintSubTab>('dossie');
  const [smartHint, setSmartHint] = useState('');

  // Dossiê 360° state
  const [targetInput, setTargetInput] = useState('');
  const [targetCity, setTargetCity] = useState('');
  const [dossieLoading, setDossieLoading] = useState(false);
  const [dossieData, setDossieData] = useState<DossieLiveResult | null>(null);

  // CNPJ state
  const [cnpjInput, setCnpjInput] = useState('');
  const [cnpjLoading, setCnpjLoading] = useState(false);
  const [cnpjError, setCnpjError] = useState('');
  const [cnpjData, setCnpjData] = useState<CnpjResponse | null>(null);

  // IP state
  const [ipInput, setIpInput] = useState('');
  const [ipLoading, setIpLoading] = useState(false);
  const [ipError, setIpError] = useState('');
  const [ipData, setIpData] = useState<IpResponse | null>(null);

  // Domain state
  const [domainInput, setDomainInput] = useState('');
  const [domainLoading, setDomainLoading] = useState(false);
  const [domainError, setDomainError] = useState('');
  const [domainData, setDomainData] = useState<DomainResult | null>(null);

  // CEP state
  const [cepInput, setCepInput] = useState('');
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState('');
  const [cepData, setCepData] = useState<CepResponse | null>(null);

  // Phone state
  const [phoneInput, setPhoneInput] = useState('');

  // Banks & Validators state
  const [banks, setBanks] = useState<BankItem[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [bankQuery, setBankQuery] = useState('');
  const [docInput, setDocInput] = useState('');

  useEffect(() => {
    if (!externalQuery) return;
    setSubTab(externalQuery.tab);
    if (externalQuery.tab === 'dossie') {
      setTargetInput(externalQuery.value);
      void runDossie360(externalQuery.value, targetCity);
    } else if (externalQuery.tab === 'cnpj') {
      setCnpjInput(externalQuery.value);
      void runCnpjLookup(externalQuery.value);
    } else if (externalQuery.tab === 'ip') {
      setIpInput(externalQuery.value);
      void runIpLookup(externalQuery.value);
    } else if (externalQuery.tab === 'domain') {
      setDomainInput(externalQuery.value);
      void runDomainLookup(externalQuery.value);
    } else if (externalQuery.tab === 'cep') {
      setCepInput(externalQuery.value);
      void runCepLookup(externalQuery.value);
    } else if (externalQuery.tab === 'phone') {
      setPhoneInput(externalQuery.value);
    }
  }, [externalQuery]);

  useEffect(() => {
    if (subTab === 'banks' && banks.length === 0 && !banksLoading) {
      setBanksLoading(true);
      fetch('https://brasilapi.com.br/api/banks/v1')
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((list: BankItem[]) => setBanks(list))
        .catch(() => {})
        .finally(() => setBanksLoading(false));
    }
  }, [subTab, banks.length, banksLoading]);

  async function pasteInto(setter: (val: string) => void) {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) setter(text);
    } catch {
      setSmartHint('Toque no campo e use Colar do teclado (permissão de área de transferência restrita).');
      window.setTimeout(() => setSmartHint(''), 3500);
    }
  }

  async function handleSmartPasteDetect() {
    try {
      const raw = (await navigator.clipboard.readText()).trim();
      if (!raw) {
        setSmartHint('Área de transferência vazia. Copie um IP, CNPJ, CEP, telefone, domínio ou nome.');
        window.setTimeout(() => setSmartHint(''), 3500);
        return;
      }
      const d = onlyDigits(raw);
      if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(raw)) {
        setSubTab('ip');
        setIpInput(raw);
        void runIpLookup(raw);
        return;
      }
      if (d.length === 14 && /^[\d./-]+$/.test(raw)) {
        setSubTab('cnpj');
        setCnpjInput(raw);
        void runCnpjLookup(raw);
        return;
      }
      if (d.length === 8 && /^[\d-]+$/.test(raw)) {
        setSubTab('cep');
        setCepInput(raw);
        void runCepLookup(raw);
        return;
      }
      if ((d.length === 10 || d.length === 11) && /^[\d()\s+-]+$/.test(raw) && !raw.includes('.')) {
        setSubTab('phone');
        setPhoneInput(raw);
        return;
      }
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(raw) && !raw.includes('@') && !raw.includes(' ')) {
        setSubTab('domain');
        setDomainInput(raw);
        void runDomainLookup(raw);
        return;
      }
      // Fallback: Dossiê 360° (Nome, CPF, Empresa, E-mail ou Username)
      setSubTab('dossie');
      setTargetInput(raw);
      void runDossie360(raw, targetCity);
    } catch {
      setSmartHint('Não foi possível ler automaticamente — cole o termo diretamente no campo abaixo.');
      window.setTimeout(() => setSmartHint(''), 3500);
    }
  }

  async function runDossie360(rawQuery?: string, rawCity?: string) {
    const q = (rawQuery ?? targetInput).trim();
    const city = (rawCity ?? targetCity).trim();
    if (!q) return;

    const detectedType = classifyTarget(q);
    const cleanHandle = q.replace(/^@/, '');
    const digits = onlyDigits(q);

    setDossieLoading(true);
    setDossieData(null);

    const cpfInfo = detectedType === 'cpf' ? validateCPF(digits) : undefined;
    const cnjDecoded = detectedType === 'processo-cnj' ? decodeCnjNumber(digits) : null;
    const gazetteTerm =
      detectedType === 'cpf' && cpfInfo
        ? `"${cpfInfo.formatted}" OR "${digits}"`
        : detectedType === 'processo-cnj' && cnjDecoded
        ? `"${cnjDecoded.formatted}" OR "${digits}"`
        : `"${q}"`;

    const scanHandle =
      detectedType === 'username'
        ? cleanHandle
        : detectedType === 'email'
        ? q.split('@')[0]
        : '';

    const [dataJudRes, cnpjRes, gazettesRes, stealerRes, mxRes, geoRes, usernameScanRes] =
      await Promise.all([
        detectedType === 'processo-cnj' ? fetchDataJud(digits) : Promise.resolve(null),
        detectedType === 'cnpj' ? (fetchCnpjResilient(digits) as Promise<CnpjResponse | null>) : Promise.resolve(null),
        fetchGazettes(gazetteTerm),
        detectedType === 'email'
          ? fetchStealers({ email: q })
          : detectedType === 'username'
          ? fetchStealers({ username: cleanHandle })
          : Promise.resolve(null),
        detectedType === 'email'
          ? fetch(
              `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(q.split('@')[1])}&type=MX`,
              { headers: { Accept: 'application/dns-json' } }
            )
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null)
          : Promise.resolve(null),
        detectedType === 'empresa-ou-nome'
          ? (fetchGeoSearch(city ? `${q}, ${city}, Brasil` : `${q}, Brasil`) as Promise<GeoMatch[]>)
          : Promise.resolve([] as GeoMatch[]),
        scanHandle ? fetchUsernameScan(scanHandle) : Promise.resolve(null),
      ]);

    const stealersArr = Array.isArray(stealerRes?.stealers) ? stealerRes.stealers : [];
    const emailMxRecords = Array.isArray(mxRes?.Answer)
      ? (mxRes.Answer as DnsAnswer[]).map((a) => a.data)
      : [];

    setDossieData({
      query: q,
      city,
      detectedType,
      cnjDecoded,
      dataJud: dataJudRes,
      cpfInfo,
      cnpjInfo: cnpjRes,
      gazettesTotal: typeof gazettesRes?.total_gazettes === 'number' ? gazettesRes.total_gazettes : 0,
      gazettes: Array.isArray(gazettesRes?.gazettes) ? (gazettesRes.gazettes as GazetteItem[]) : [],
      stealersCount: stealerRes ? stealersArr.length : null,
      stealerDetails: stealersArr.slice(0, 4),
      emailMxRecords,
      geoMatches: Array.isArray(geoRes) ? geoRes : [],
      usernameScan: usernameScanRes,
    });
    setDossieLoading(false);
  }

  async function runCnpjLookup(rawVal?: string) {
    const digits = onlyDigits(rawVal ?? cnpjInput);
    if (digits.length !== 14) {
      setCnpjError('Informe um CNPJ válido com 14 dígitos.');
      return;
    }
    setCnpjError('');
    setCnpjLoading(true);
    setCnpjData(null);
    try {
      const data = (await fetchCnpjResilient(digits)) as CnpjResponse | null;
      if (!data) {
        throw new Error('CNPJ não localizado nas bases públicas (BrasilAPI / MinhaReceita).');
      }
      setCnpjData(data);
    } catch (err) {
      setCnpjError(err instanceof Error ? err.message : 'Erro ao consultar CNPJ.');
    } finally {
      setCnpjLoading(false);
    }
  }

  async function runIpLookup(rawVal?: string) {
    const target = (rawVal ?? ipInput).trim();
    setIpError('');
    setIpLoading(true);
    setIpData(null);
    try {
      const endpoint = target
        ? `https://ipwho.is/${encodeURIComponent(target)}`
        : 'https://ipwho.is/';
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Falha na consulta GeoIP.');
      const data = (await res.json()) as IpResponse;
      if (!data.success) {
        throw new Error(data.message || 'Endereço IP inválido ou reservado.');
      }
      setIpData(data);
      if (!target && data.ip) setIpInput(data.ip);
    } catch (err) {
      setIpError(err instanceof Error ? err.message : 'Erro ao consultar IP.');
    } finally {
      setIpLoading(false);
    }
  }

  async function runDomainLookup(rawVal?: string) {
    const cleaned = (rawVal ?? domainInput)
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/^www\./, '');
    if (!cleaned || !cleaned.includes('.')) {
      setDomainError('Informe um domínio válido (ex: exemplo.com.br).');
      return;
    }
    setDomainInput(cleaned);
    setDomainError('');
    setDomainLoading(true);
    setDomainData(null);

    try {
      const rdapUrl = cleaned.endsWith('.br')
        ? `https://rdap.registro.br/domain/${encodeURIComponent(cleaned)}`
        : `https://rdap.org/domain/${encodeURIComponent(cleaned)}`;

      const [rdapResult, subResult, ...dnsResults] = await Promise.all([
        fetch(rdapUrl)
          .then((r) => (r.ok ? r.json() : undefined))
          .catch(() => undefined),
        fetchSubdomains(cleaned),
        ...DNS_TYPES.map((type) =>
          fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(cleaned)}&type=${type}`, {
            headers: { Accept: 'application/dns-json' },
          })
            .then((r) => (r.ok ? r.json() : { Answer: [] }))
            .then((d) => ({ type, answers: (d.Answer || []) as DnsAnswer[] }))
            .catch(() => ({ type, answers: [] as DnsAnswer[] }))
        ),
      ]);

      const dnsMap: Record<string, DnsAnswer[]> = {};
      dnsResults.forEach((entry) => {
        dnsMap[entry.type] = entry.answers;
      });

      if (!rdapResult && Object.values(dnsMap).every((a) => a.length === 0)) {
        throw new Error('Domínio sem registros RDAP ou DNS públicos encontrados.');
      }

      setDomainData({
        domain: cleaned,
        rdap: rdapResult,
        dns: dnsMap,
        subdomains: subResult.subdomains,
        subdomainsViaWorker: subResult.viaWorker,
      });
    } catch (err) {
      setDomainError(err instanceof Error ? err.message : 'Erro ao consultar domínio.');
    } finally {
      setDomainLoading(false);
    }
  }

  async function runCepLookup(rawVal?: string) {
    const digits = onlyDigits(rawVal ?? cepInput);
    if (digits.length !== 8) {
      setCepError('Informe um CEP válido com 8 dígitos.');
      return;
    }
    setCepError('');
    setCepLoading(true);
    setCepData(null);
    try {
      const res = await fetch(`https://brasilapi.com.br/api/cep/v2/${digits}`);
      if (res.ok) {
        setCepData((await res.json()) as CepResponse);
      } else {
        const fallback = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
        const v = await fallback.json();
        if (v.erro) throw new Error('CEP não encontrado.');
        setCepData({
          cep: v.cep,
          state: v.uf,
          city: v.localidade,
          neighborhood: v.bairro,
          street: v.logradouro,
        });
      }
    } catch (err) {
      setCepError(err instanceof Error ? err.message : 'Erro ao consultar CEP.');
    } finally {
      setCepLoading(false);
    }
  }

  const phoneParsed = formatPhoneBR(phoneInput);

  // Document auto-validator
  const docDigits = onlyDigits(docInput);
  const cpfCheck = docDigits.length === 11 ? validateCPF(docDigits) : null;
  const cnpjCheck = docDigits.length === 14 ? validateCNPJ(docDigits) : null;
  const imeiCheck = docDigits.length === 15 ? validateIMEI(docDigits) : null;

  const filteredBanks = banks
    .filter((b) => {
      if (!bankQuery.trim()) return true;
      const q = bankQuery.trim().toLowerCase();
      return (
        (b.name || '').toLowerCase().includes(q) ||
        (b.fullName || '').toLowerCase().includes(q) ||
        String(b.code ?? '').includes(q) ||
        (b.ispb || '').includes(q)
      );
    })
    .slice(0, 40);

  const extractVcardName = (entity: RdapEntity) => {
    const vcard = entity?.vcardArray?.[1];
    if (!Array.isArray(vcard)) return entity?.handle || '—';
    const fn = vcard.find((row) => row[0] === 'fn');
    return fn && typeof fn[3] === 'string' ? fn[3] : entity?.handle || '—';
  };

  // Build 360° pivot matrix for current target
  const activeTarget = (dossieData?.query || targetInput).trim();
  const activeCity = (dossieData?.city || targetCity).trim();
  const activeHandle = activeTarget.replace(/^@/, '');
  const activeQuoted = activeTarget
    ? activeCity
      ? `"${activeTarget}" "${activeCity}"`
      : `"${activeTarget}"`
    : '';
  const activeCpfDigits = onlyDigits(activeTarget);
  const activeQueryWithCpf =
    activeCpfDigits.length === 11 && /^[\d.-]+$/.test(activeTarget)
      ? `"${formatCPF(activeCpfDigits)}" OR "${activeCpfDigits}"`
      : activeQuoted;

  const hubItems: Array<{
    id: OsintSubTab;
    title: string;
    sub: string;
    icon: React.ReactNode;
  }> = [
    { id: 'dossie', title: 'Dossiê 360°', sub: 'Nome, CPF, Empresa, Email', icon: <UserSearch size={18} /> },
    { id: 'cnpj', title: 'CNPJ / QSA', sub: 'Receita & Sócios', icon: <Building2 size={18} /> },
    { id: 'ip', title: 'IP & GeoIP', sub: 'Provedor & ASN', icon: <Network size={18} /> },
    { id: 'domain', title: 'Domínio', sub: 'RDAP / WHOIS & DNS', icon: <Globe size={18} /> },
    { id: 'cep', title: 'CEP & Mapa', sub: 'Endereço & StreetView', icon: <MapPin size={18} /> },
    { id: 'phone', title: 'Telefone', sub: 'DDD & WhatsApp', icon: <Phone size={18} /> },
    { id: 'banks', title: 'Bancos', sub: 'COMPE, CPF & IMEI', icon: <Landmark size={18} /> },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Central OSINT ao Vivo</h1>
          <p className="page-desc">
            Selecione um módulo abaixo ou use <strong>Colar &amp; Detectar</strong> para cruzar fontes abertas instantaneamente.
          </p>
        </div>
      </div>

      {/* Dynamic Animated 8-Tile OSINT Hub */}
      <div className="osint-hub-grid" role="tablist" aria-label="Ferramentas OSINT">
        {hubItems.map((item, idx) => (
          <button
            key={item.id}
            id={`osint-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={subTab === item.id}
            className={`hub-tile ${subTab === item.id ? 'active' : ''}`}
            style={{ '--tile-idx': idx } as React.CSSProperties}
            onClick={() => setSubTab(item.id)}
          >
            <div className="hub-tile-icon">{item.icon}</div>
            <div className="hub-tile-text">
              <span className="hub-tile-title">{item.title}</span>
              <span className="hub-tile-sub">{item.sub}</span>
            </div>
          </button>
        ))}

        <button
          id="osint-smart-paste"
          type="button"
          className="hub-tile smart-action"
          style={{ '--tile-idx': 7 } as React.CSSProperties}
          onClick={() => void handleSmartPasteDetect()}
          title="Lê a área de transferência, detecta IP/CNPJ/CEP/Telefone/Domínio/Alvo e já executa a consulta"
        >
          <div className="hub-tile-icon">
            <ClipboardPaste size={18} />
          </div>
          <div className="hub-tile-text">
            <span className="hub-tile-title">Colar</span>
            <span className="hub-tile-sub">Auto-detectar alvo</span>
          </div>
        </button>
      </div>

      {smartHint && (
        <div className="alert-box info" style={{ marginBottom: 14 }}>
          <AlertCircle size={16} /> <span>{smartHint}</span>
        </div>
      )}

      {/* ==================== DOSSIÊ 360° (ALVO) ==================== */}
      {subTab === 'dossie' && (
        <div key="dossie" className="tool-panel tool-panel-animated">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Dossiê 360° — Investigação Unificada de Alvo</h2>
              <p className="tool-panel-subtitle">
                Pesquise por <strong>Nome, CPF, Processo CNJ (DataJud), Nome Fantasia, E-mail ou @Username</strong>: cruza APIs abertas ao vivo (DataJud, 12 redes por @username, Diários Oficiais, Infostealers, Mapas e MX) e gera a matriz completa.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runDossie360();
            }}
          >
            <div className="input-row">
              <input
                id="dossie-target-input"
                className="field-input"
                placeholder="Ex: Nome, CPF, Nº Processo CNJ, Nome Fantasia, email ou @usuario"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
              />
              <input
                id="dossie-city-input"
                className="field-input"
                style={{ maxWidth: 230 }}
                placeholder="Cidade/UF (opcional, ex: BH)"
                value={targetCity}
                onChange={(e) => setTargetCity(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => void pasteInto(setTargetInput)}
                title="Colar da área de transferência"
              >
                <ClipboardPaste size={15} />
              </button>
              <button id="dossie-submit" type="submit" className="btn btn-primary" disabled={dossieLoading}>
                {dossieLoading ? <Loader2 size={16} className="spin" /> : <UserSearch size={16} />}
                Investigar Alvo
              </button>
            </div>
          </form>

          {/* Live Open-Data Results */}
          {dossieData && (
            <div style={{ marginTop: 14, marginBottom: 18 }}>
              <div className="section-header">
                <h3 className="section-title">
                  Achados em Bases Abertas (Ao Vivo)
                  <span className="tag-chip open">
                    Tipo detectado: {dossieData.detectedType.toUpperCase()}
                  </span>
                </h3>
              </div>

              {dossieData.cnjDecoded && (
                <div style={{ marginBottom: 14 }}>
                  <div className="alert-box info">
                    <Scale size={17} />
                    <div>
                      <strong>Processo CNJ {dossieData.cnjDecoded.formatted}</strong> —{' '}
                      <strong>{dossieData.cnjDecoded.tribunalLabel}</strong> ({dossieData.cnjDecoded.segment}) • Ano{' '}
                      <span className="mono">{dossieData.cnjDecoded.year}</span> • Unidade de origem{' '}
                      <span className="mono">{dossieData.cnjDecoded.originUnit}</span>
                    </div>
                  </div>

                  {dossieData.dataJud?.error && (
                    <div className="alert-box warn">
                      <AlertCircle size={17} /> <span>{dossieData.dataJud.error}</span>
                    </div>
                  )}

                  {dossieData.dataJud?.processos && dossieData.dataJud.processos.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      {dossieData.dataJud.processos.map((proc, pIdx) => (
                        <div key={pIdx} className="result-kv" style={{ marginBottom: 10 }}>
                          <div className="section-header" style={{ marginBottom: 8 }}>
                            <span className="section-title" style={{ fontSize: 14 }}>
                              {proc.classe || 'Processo'} — {proc.tribunal} ({proc.grau})
                            </span>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() =>
                                onCopy(
                                  [
                                    `Processo CNJ: ${dossieData.cnjDecoded?.formatted || proc.numeroProcesso}`,
                                    `Tribunal: ${proc.tribunal} (${proc.grau})`,
                                    `Classe: ${proc.classe}`,
                                    `Assuntos: ${proc.assuntos.join(', ')}`,
                                    `Órgão Julgador: ${proc.orgaoJulgador}`,
                                    `Sistema: ${proc.sistema} / ${proc.formato}`,
                                    `Ajuizamento: ${proc.dataAjuizamento}`,
                                    'Últimas movimentações:',
                                    ...proc.movimentos.slice(0, 8).map((m) => `  - [${m.dataHora?.slice(0, 10) || ''}] ${m.nome}`),
                                  ].join('\n'),
                                  'Resumo DataJud copiado!'
                                )
                              }
                            >
                              <Copy size={13} /> Copiar Capa
                            </button>
                          </div>

                          <div className="result-grid" style={{ marginTop: 0 }}>
                            <div className="result-kv">
                              <div className="result-k">Órgão Julgador</div>
                              <div className="result-v">{proc.orgaoJulgador || '—'}</div>
                            </div>
                            <div className="result-kv">
                              <div className="result-k">Assuntos</div>
                              <div className="result-v">{proc.assuntos.join(' • ') || '—'}</div>
                            </div>
                            <div className="result-kv">
                              <div className="result-k">Sistema / Formato</div>
                              <div className="result-v">{[proc.sistema, proc.formato].filter(Boolean).join(' • ') || '—'}</div>
                            </div>
                            <div className="result-kv">
                              <div className="result-k">Ajuizamento</div>
                              <div className="result-v mono">
                                {(() => {
                                  const raw = proc.dataAjuizamento || '';
                                  if (/^\d{8}/.test(raw)) {
                                    return `${raw.slice(6, 8)}/${raw.slice(4, 6)}/${raw.slice(0, 4)}`;
                                  }
                                  return raw ? new Date(raw).toLocaleDateString('pt-BR') : '—';
                                })()}
                              </div>
                            </div>
                          </div>

                          {proc.movimentos.length > 0 && (
                            <div className="result-table-wrap" style={{ marginTop: 10 }}>
                              <table className="result-table">
                                <thead>
                                  <tr>
                                    <th>Data</th>
                                    <th>Movimentação (DataJud CNJ)</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {proc.movimentos.slice(0, 10).map((m, mIdx) => (
                                    <tr key={mIdx}>
                                      <td className="mono" style={{ whiteSpace: 'nowrap' }}>
                                        {m.dataHora ? new Date(m.dataHora).toLocaleDateString('pt-BR') : '—'}
                                      </td>
                                      <td>
                                        {m.nome}
                                        {m.complementos && m.complementos.length > 0 && (
                                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                                            {m.complementos.join(' • ')}
                                          </div>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {dossieData.cpfInfo && (
                <div className={`alert-box ${dossieData.cpfInfo.valid ? 'success' : 'error'}`}>
                  {dossieData.cpfInfo.valid ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
                  <div>
                    <strong>
                      CPF {dossieData.cpfInfo.formatted}: {dossieData.cpfInfo.valid ? 'VÁLIDO' : 'INVÁLIDO'}
                    </strong>
                    {dossieData.cpfInfo.valid && (
                      <span> — Região Fiscal de emissão (9º dígito): <strong>{dossieData.cpfInfo.fiscalRegion}</strong></span>
                    )}
                  </div>
                </div>
              )}

              {dossieData.cnpjInfo && (
                <div className="alert-box success">
                  <Building2 size={17} />
                  <div>
                    <strong>{dossieData.cnpjInfo.razao_social}</strong> ({dossieData.cnpjInfo.descricao_situacao_cadastral}) —{' '}
                    {dossieData.cnpjInfo.municipio}/{dossieData.cnpjInfo.uf} •{' '}
                    {dossieData.cnpjInfo.qsa?.length || 0} sócio(s)
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ marginLeft: 10 }}
                      onClick={() => {
                        setCnpjInput(dossieData.cnpjInfo!.cnpj);
                        setCnpjData(dossieData.cnpjInfo!);
                        setSubTab('cnpj');
                      }}
                    >
                      Ver QSA Completo
                    </button>
                  </div>
                </div>
              )}

              {dossieData.stealersCount !== null && (
                <div className={`alert-box ${dossieData.stealersCount > 0 ? 'error' : 'success'}`}>
                  {dossieData.stealersCount > 0 ? <ShieldAlert size={17} /> : <ShieldCheck size={17} />}
                  <div>
                    <strong>Hudson Rock (Infostealers):</strong>{' '}
                    {dossieData.stealersCount > 0
                      ? `${dossieData.stealersCount} ocorrência(s) de comprometimento por malware infostealer localizada(s)!`
                      : 'Nenhum registro público de infostealer localizado na base Cavalier.'}
                    {dossieData.stealerDetails.length > 0 && (
                      <div className="mono" style={{ fontSize: 12, marginTop: 4 }}>
                        {dossieData.stealerDetails
                          .map((s) => `${s.date_compromised || '?'} (${s.computer_name || 'host'})`)
                          .join(' • ')}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {dossieData.emailMxRecords.length > 0 && (
                <div className="alert-box info">
                  <Mail size={17} />
                  <div>
                    <strong>Servidor de E-mail (MX Ativo):</strong>{' '}
                    <span className="mono">{dossieData.emailMxRecords.slice(0, 3).join(' • ')}</span>
                  </div>
                </div>
              )}

              <div className="contacts-grid" style={{ marginTop: 10 }}>
                {/* Multi-Platform Username Scan */}
                {dossieData.usernameScan && (
                  <div className="result-kv">
                    <div className="result-k" style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>
                        Varredura de Username (@{dossieData.usernameScan.username})
                      </span>
                      <span className="mono">
                        {dossieData.usernameScan.foundCount}/{dossieData.usernameScan.checked}{' '}
                        {dossieData.usernameScan.viaWorker ? 'Edge' : 'Direto'}
                      </span>
                    </div>
                    {dossieData.usernameScan.foundCount > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                        {dossieData.usernameScan.results
                          .filter((r) => r.found)
                          .map((r) => (
                            <a
                              key={r.platform}
                              href={r.url}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-primary btn-sm"
                              title={r.bio || r.displayName || r.platform}
                            >
                              {r.platform}
                              {r.displayName ? ` (${r.displayName.slice(0, 14)})` : ''} <ExternalLink size={11} />
                            </a>
                          ))}
                      </div>
                    ) : (
                      <div className="result-v" style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                        Nenhum perfil público confirmado nas {dossieData.usernameScan.checked} plataforma(s) checadas.
                      </div>
                    )}
                  </div>
                )}

                {/* Querido Diário Live Gazettes */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Diários Oficiais (Querido Diário)</span>
                    <span className="mono">{dossieData.gazettesTotal} menções</span>
                  </div>
                  {dossieData.gazettes.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
                      {dossieData.gazettes.slice(0, 3).map((g, i) => (
                        <div key={i} style={{ fontSize: 12.5, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 6 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6 }}>
                            <strong>
                              {g.territory_name}/{g.state_code}
                            </strong>
                            <span className="mono" style={{ color: 'var(--text-muted)' }}>
                              {g.date}
                            </span>
                          </div>
                          {g.excerpts?.[0] && (
                            <div style={{ color: 'var(--text-secondary)', fontSize: 11.5, marginTop: 3 }}>
                              {g.excerpts[0].replace(/<[^>]+>/g, '').slice(0, 150)}...
                            </div>
                          )}
                          {g.url && (
                            <a
                              href={g.url}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: 'var(--accent-ink)', fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 3 }}
                            >
                              Abrir Diário Oficial <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="result-v" style={{ color: 'var(--text-muted)', fontSize: 12.5 }}>
                      Nenhuma menção exata encontrada nos diários municipais indexados.
                    </div>
                  )}
                </div>

                {/* OpenStreetMap Geo Matches */}
                {dossieData.geoMatches.length > 0 && (
                  <div className="result-kv">
                    <div className="result-k">Localizações Encontradas no Mapa (OSM)</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 6 }}>
                      {dossieData.geoMatches.map((m, i) => (
                        <div key={i} style={{ fontSize: 12.5 }}>
                          <div>{m.display_name}</div>
                          <div style={{ display: 'flex', gap: 8, marginTop: 3 }}>
                            <a
                              href={`https://www.google.com/maps?q=${m.lat},${m.lon}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: 'var(--accent-ink)', fontSize: 11.5 }}
                            >
                              Google Maps ↗
                            </a>
                            <a
                              href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${m.lat},${m.lon}`}
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: 'var(--info)', fontSize: 11.5 }}
                            >
                              Street View ↗
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 360° Pivot Matrix (Always active as soon as target is typed) */}
          {activeTarget ? (
            <div>
              <div className="section-header" style={{ marginTop: 10 }}>
                <h3 className="section-title">
                  Matriz de Cruzamento 360° — <span className="mono">{activeTarget}</span>
                </h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onCopy(activeQueryWithCpf, 'Query de busca copiada!')}
                >
                  <Copy size={13} /> Copiar Query
                </button>
              </div>

              <div className="contacts-grid">
                {/* 1. Redes Sociais */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Users size={13} /> Redes Sociais &amp; Perfis
                  </div>
                  <div className="quick-links-bar" style={{ marginTop: 8, paddingTop: 0, borderTop: 'none' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${activeQueryWithCpf} (site:instagram.com OR site:facebook.com OR site:tiktok.com OR site:linkedin.com OR site:x.com OR site:threads.net)`
                      )}`}
                    >
                      Dork Redes <ExternalLink size={12} />
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.instagram.com/${encodeURIComponent(activeHandle)}/`}
                    >
                      Instagram
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.facebook.com/search/top/?q=${encodeURIComponent(activeTarget)}`}
                    >
                      Facebook
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.tiktok.com/search?q=${encodeURIComponent(activeTarget)}`}
                    >
                      TikTok
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(activeTarget)}`}
                    >
                      LinkedIn
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://whatsmyname.app/`}
                    >
                      WhatsMyName (600+ sites)
                    </a>
                  </div>
                </div>

                {/* 2. E-mail & Vazamentos */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ShieldAlert size={13} /> E-mail &amp; Vazamentos (Leaks)
                  </div>
                  <div className="quick-links-bar" style={{ marginTop: 8, paddingTop: 0, borderTop: 'none' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://haveibeenpwned.com/`}
                    >
                      Have I Been Pwned
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://epieos.com/`}
                    >
                      Epieos (Google/Maps)
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://intelx.io/?s=${encodeURIComponent(activeTarget)}`}
                    >
                      IntelX <ExternalLink size={12} />
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://dehashed.com/search?query=${encodeURIComponent(activeTarget)}`}
                    >
                      DeHashed
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${activeQueryWithCpf} (site:pastebin.com OR site:github.com OR site:trello.com OR site:docs.google.com)`
                      )}`}
                    >
                      Dork Pastebins
                    </a>
                  </div>
                </div>

                {/* 3. Empresas & Nome Fantasia */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Building2 size={13} /> Empresas, Sócios &amp; Fantasia
                  </div>
                  <div className="quick-links-bar" style={{ marginTop: 8, paddingTop: 0, borderTop: 'none' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${activeQueryWithCpf} (site:casadosdados.com.br OR site:cnpj.biz OR site:econodata.com.br OR site:consultasocio.com)`
                      )}`}
                    >
                      Buscar CNPJ / Sócio <ExternalLink size={12} />
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://casadosdados.com.br/solucao/cnpj/pesquisa-avancada`}
                    >
                      Casa dos Dados
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://portaldatransparencia.gov.br/busca?termo=${encodeURIComponent(activeTarget)}`}
                    >
                      Transparência CGU
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://jucemg.mg.gov.br/`}
                    >
                      JUCEMG
                    </a>
                  </div>
                </div>

                {/* 4. Processos & Diários Oficiais */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Scale size={13} /> Processos, Mandados &amp; Diários
                  </div>
                  <div className="quick-links-bar" style={{ marginTop: 8, paddingTop: 0, borderTop: 'none' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.escavador.com/busca?qo=t&q=${encodeURIComponent(activeTarget)}`}
                    >
                      Escavador <ExternalLink size={12} />
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.jusbrasil.com.br/busca?q=${encodeURIComponent(activeTarget)}`}
                    >
                      Jusbrasil
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://portalbnmp.cnj.jus.br/`}
                    >
                      BNMP CNJ
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.tjmg.jus.br/portal-tjmg/processos/consulta-processual/`}
                    >
                      TJMG
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://portal.trf6.jus.br/consulta-processual/`}
                    >
                      TRF6 MG
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${activeQueryWithCpf} (site:jus.br OR site:gov.br OR site:in.gov.br)`
                      )}`}
                    >
                      Dork Jus / Gov
                    </a>
                  </div>
                </div>

                {/* 5. Mapas & Localização */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} /> Localização, Mapas &amp; Fotos
                  </div>
                  <div className="quick-links-bar" style={{ marginTop: 8, paddingTop: 0, borderTop: 'none' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        activeCity ? `${activeTarget}, ${activeCity}` : activeTarget
                      )}`}
                    >
                      Google Maps <ExternalLink size={12} />
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(activeQuoted)}`}
                    >
                      Google Imagens
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://yandex.com/images/search?text=${encodeURIComponent(activeTarget)}`}
                    >
                      Yandex Imagens
                    </a>
                  </div>
                </div>

                {/* 6. Documentos Públicos */}
                <div className="result-kv">
                  <div className="result-k" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={13} /> Documentos Indexados &amp; Arquivo
                  </div>
                  <div className="quick-links-bar" style={{ marginTop: 8, paddingTop: 0, borderTop: 'none' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/search?q=${encodeURIComponent(
                        `${activeQueryWithCpf} (filetype:pdf OR filetype:xlsx OR filetype:docx OR filetype:csv)`
                      )}`}
                    >
                      PDF / Planilhas <ExternalLink size={12} />
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://queridodiario.ok.org.br/busca?q=${encodeURIComponent(activeTarget)}`}
                    >
                      Querido Diário
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://divulgacandcontas.tse.jus.br/`}
                    >
                      Bens/Contas TSE
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="alert-box info">
              <Search size={17} />
              <span>
                Digite um <strong>Nome</strong>, <strong>CPF</strong>, <strong>Nome Fantasia</strong>,{' '}
                <strong>E-mail</strong> ou <strong>@apelido</strong> para disparar a pesquisa aberta ao vivo e montar a matriz 360°.
              </span>
            </div>
          )}
        </div>
      )}

      {/* ==================== CNPJ ==================== */}
      {subTab === 'cnpj' && (
        <div key="cnpj" className="tool-panel tool-panel-animated">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Consulta CNPJ &amp; Quadro Societário (QSA)</h2>
              <p className="tool-panel-subtitle">
                Dados públicos oficiais da Receita Federal via BrasilAPI / MinhaReceita.
              </p>
            </div>
          </div>

          <form
            className="input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void runCnpjLookup();
            }}
          >
            <input
              id="cnpj-input"
              className="field-input mono"
              placeholder="Digite o CNPJ (ex: 00.000.000/0001-91)"
              value={cnpjInput}
              onChange={(e) => setCnpjInput(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void pasteInto(setCnpjInput)}
              title="Colar CNPJ"
            >
              <ClipboardPaste size={15} />
            </button>
            <button id="cnpj-submit" type="submit" className="btn btn-primary" disabled={cnpjLoading}>
              {cnpjLoading ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
              Consultar
            </button>
          </form>

          {cnpjError && (
            <div className="alert-box error">
              <AlertCircle size={17} /> <span>{cnpjError}</span>
            </div>
          )}

          {cnpjData && (
            <div>
              <div className="section-header" style={{ marginTop: 18 }}>
                <h3 className="section-title">
                  {cnpjData.razao_social}
                  <span className={`tag-chip ${cnpjData.descricao_situacao_cadastral === 'ATIVA' ? 'open' : 'restricted'}`}>
                    {cnpjData.descricao_situacao_cadastral || 'SITUACAO'}
                  </span>
                </h3>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    const summary = [
                      `CNPJ: ${formatCNPJ(cnpjData.cnpj)}`,
                      `Razão Social: ${cnpjData.razao_social}`,
                      cnpjData.nome_fantasia ? `Nome Fantasia: ${cnpjData.nome_fantasia}` : '',
                      `Situação: ${cnpjData.descricao_situacao_cadastral || '-'} (${cnpjData.data_situacao_cadastral || '-'})`,
                      `Abertura: ${cnpjData.data_inicio_atividade || '-'}`,
                      `CNAE: ${cnpjData.cnae_fiscal_descricao || '-'}`,
                      `Capital Social: R$ ${(cnpjData.capital_social ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                      `Endereço: ${cnpjData.logradouro || ''}, ${cnpjData.numero || ''} ${cnpjData.complemento || ''} - ${cnpjData.bairro || ''}, ${cnpjData.municipio || ''}/${cnpjData.uf || ''} - CEP ${cnpjData.cep || ''}`,
                      `Telefone: ${cnpjData.ddd_telefone_1 || '-'}`,
                      `E-mail: ${cnpjData.email || '-'}`,
                      cnpjData.qsa?.length
                        ? `Sócios:\n${cnpjData.qsa.map((s) => `  - ${s.nome_socio} (${s.qualificacao_socio})`).join('\n')}`
                        : '',
                    ]
                      .filter(Boolean)
                      .join('\n');
                    onCopy(summary, 'Dossiê CNPJ copiado!');
                  }}
                >
                  <Copy size={14} /> Copiar Dossiê
                </button>
              </div>

              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">CNPJ</div>
                  <div className="result-v mono">{formatCNPJ(cnpjData.cnpj)}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Nome Fantasia</div>
                  <div className="result-v">{cnpjData.nome_fantasia || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Data de Abertura</div>
                  <div className="result-v mono">{cnpjData.data_inicio_atividade || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Capital Social</div>
                  <div className="result-v mono">
                    R$ {(cnpjData.capital_social ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Atividade Principal (CNAE)</div>
                  <div className="result-v">{cnpjData.cnae_fiscal_descricao || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Natureza Jurídica</div>
                  <div className="result-v">{cnpjData.natureza_juridica || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Endereço</div>
                  <div className="result-v">
                    {[cnpjData.logradouro, cnpjData.numero, cnpjData.complemento].filter(Boolean).join(', ')} —{' '}
                    {cnpjData.bairro}, {cnpjData.municipio}/{cnpjData.uf} (CEP {cnpjData.cep})
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Contato Cadastrado</div>
                  <div className="result-v mono">
                    {[cnpjData.ddd_telefone_1, cnpjData.ddd_telefone_2, cnpjData.email].filter(Boolean).join(' • ') || '—'}
                  </div>
                </div>
              </div>

              {cnpjData.qsa && cnpjData.qsa.length > 0 && (
                <div style={{ marginTop: 18 }}>
                  <h4 className="section-title" style={{ marginBottom: 8 }}>
                    Quadro de Sócios e Administradores (QSA)
                    <span className="section-count">{cnpjData.qsa.length}</span>
                  </h4>
                  <div className="result-table-wrap">
                    <table className="result-table">
                      <thead>
                        <tr>
                          <th>Nome do Sócio</th>
                          <th>Qualificação</th>
                          <th>Entrada</th>
                          <th>Ação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cnpjData.qsa.map((s, idx) => (
                          <tr key={idx}>
                            <td><strong>{s.nome_socio || '—'}</strong></td>
                            <td>{s.qualificacao_socio || '—'}</td>
                            <td className="mono">{s.data_entrada_sociedade || '—'}</td>
                            <td>
                              {s.nome_socio && (
                                <button
                                  type="button"
                                  className="btn btn-secondary btn-sm"
                                  onClick={() => {
                                    setTargetInput(s.nome_socio!);
                                    setSubTab('dossie');
                                    void runDossie360(s.nome_socio!, cnpjData.municipio || '');
                                  }}
                                >
                                  Dossiê 360°
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="quick-links-bar">
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${cnpjData.logradouro || ''} ${cnpjData.numero || ''}, ${cnpjData.municipio || ''} - ${cnpjData.uf || ''}`
                  )}`}
                >
                  <MapPin size={14} /> Ver Endereço no Maps
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/search?q=${encodeURIComponent(`"${formatCNPJ(cnpjData.cnpj)}" OR "${cnpjData.razao_social}"`)}`}
                >
                  <ExternalLink size={14} /> Pesquisar no Google
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://portaldatransparencia.gov.br/busca?termo=${encodeURIComponent(onlyDigits(cnpjData.cnpj))}`}
                >
                  <ExternalLink size={14} /> Portal da Transparência
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.escavador.com/busca?qo=t&q=${encodeURIComponent(cnpjData.razao_social)}`}
                >
                  <ExternalLink size={14} /> Escavador
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== IP & GEOIP ==================== */}
      {subTab === 'ip' && (
        <div key="ip" className="tool-panel tool-panel-animated">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Rastreamento IP, Provedor (ISP) &amp; ASN</h2>
              <p className="tool-panel-subtitle">
                Identifique geolocalização aproximada, operadora/provedor e ASN de um endereço IPv4 ou IPv6.
              </p>
            </div>
          </div>

          <form
            className="input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void runIpLookup();
            }}
          >
            <input
              id="ip-input"
              className="field-input mono"
              placeholder="Ex: 8.8.8.8 ou 200.160.2.3 (vazio = Meu IP)"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void pasteInto(setIpInput)}
              title="Colar IP"
            >
              <ClipboardPaste size={15} />
            </button>
            <button id="ip-submit" type="submit" className="btn btn-primary" disabled={ipLoading}>
              {ipLoading ? <Loader2 size={16} className="spin" /> : <Network size={16} />}
              Consultar IP
            </button>
          </form>

          {ipError && (
            <div className="alert-box error">
              <AlertCircle size={17} /> <span>{ipError}</span>
            </div>
          )}

          {ipData && (
            <div>
              <div className="section-header" style={{ marginTop: 14 }}>
                <h3 className="section-title mono">
                  {ipData.ip}
                  {ipData.type && <span className="tag-chip">{ipData.type}</span>}
                </h3>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onCopy(
                      `IP: ${ipData.ip}\nLocal: ${ipData.city || '-'}, ${ipData.region || '-'} - ${ipData.country || '-'}\nISP: ${ipData.connection?.isp || '-'}\nOrg: ${ipData.connection?.org || '-'}\nASN: AS${ipData.connection?.asn || '-'}\nCoords: ${ipData.latitude}, ${ipData.longitude}`,
                      'Resumo do IP copiado!'
                    )
                  }
                >
                  <Copy size={14} /> Copiar Relatório
                </button>
              </div>

              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">País / Região</div>
                  <div className="result-v">
                    {ipData.country} ({ipData.country_code}) — {ipData.region || '—'}
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Cidade / CEP Aprox.</div>
                  <div className="result-v">
                    {ipData.city || '—'} {ipData.postal ? `(${ipData.postal})` : ''}
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Provedor (ISP)</div>
                  <div className="result-v">{ipData.connection?.isp || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Organização / ASN</div>
                  <div className="result-v mono">
                    {ipData.connection?.asn ? `AS${ipData.connection.asn}` : '—'} • {ipData.connection?.org || '—'}
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Domínio do Provedor</div>
                  <div className="result-v mono">{ipData.connection?.domain || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Fuso Horário</div>
                  <div className="result-v mono">
                    {ipData.timezone?.id || '—'} (UTC {ipData.timezone?.utc || '—'})
                  </div>
                </div>
              </div>

              <div className="quick-links-bar">
                {ipData.latitude !== undefined && ipData.longitude !== undefined && (
                  <a
                    className="btn btn-secondary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps?q=${ipData.latitude},${ipData.longitude}`}
                  >
                    <MapPin size={14} /> Google Maps
                  </a>
                )}
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.abuseipdb.com/check/${encodeURIComponent(ipData.ip)}`}
                >
                  <ExternalLink size={14} /> AbuseIPDB
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.shodan.io/host/${encodeURIComponent(ipData.ip)}`}
                >
                  <ExternalLink size={14} /> Shodan
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.virustotal.com/gui/ip-address/${encodeURIComponent(ipData.ip)}`}
                >
                  <ExternalLink size={14} /> VirusTotal
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://bgp.he.net/ip/${encodeURIComponent(ipData.ip)}`}
                >
                  <ExternalLink size={14} /> BGP.he.net
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://rdap.registro.br/ip/${encodeURIComponent(ipData.ip)}`}
                >
                  <ExternalLink size={14} /> RDAP Registro.br
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== DOMAIN / WHOIS / DNS ==================== */}
      {subTab === 'domain' && (
        <div key="domain" className="tool-panel tool-panel-animated">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">WHOIS / RDAP &amp; Registros DNS ao Vivo</h2>
              <p className="tool-panel-subtitle">
                Consulta titularidade oficial (Registro.br RDAP para .br e RDAP global) + registros DNS via Cloudflare DoH.
              </p>
            </div>
          </div>

          <form
            className="input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void runDomainLookup();
            }}
          >
            <input
              id="domain-input"
              className="field-input mono"
              placeholder="Ex: policiacivil.mg.gov.br ou exemplo.com"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void pasteInto(setDomainInput)}
              title="Colar domínio"
            >
              <ClipboardPaste size={15} />
            </button>
            <button id="domain-submit" type="submit" className="btn btn-primary" disabled={domainLoading}>
              {domainLoading ? <Loader2 size={16} className="spin" /> : <Globe size={16} />}
              Investigar
            </button>
          </form>

          {domainError && (
            <div className="alert-box error">
              <AlertCircle size={17} /> <span>{domainError}</span>
            </div>
          )}

          {domainData && (
            <div>
              {domainData.rdap && (
                <div style={{ marginBottom: 18 }}>
                  <h3 className="section-title" style={{ marginBottom: 10 }}>
                    Dados RDAP / WHOIS — <span className="mono">{domainData.domain}</span>
                  </h3>
                  <div className="result-grid">
                    {domainData.rdap.entities?.slice(0, 3).map((ent, i) => (
                      <div className="result-kv" key={i}>
                        <div className="result-k">Entidade ({(ent.roles || ['contato']).join(', ')})</div>
                        <div className="result-v">
                          {extractVcardName(ent)}
                          {ent.publicIds?.[0] ? ` • ${ent.publicIds[0].identifier}` : ''}
                        </div>
                      </div>
                    ))}
                    {domainData.rdap.events?.map((ev, i) => (
                      <div className="result-kv" key={`ev-${i}`}>
                        <div className="result-k">{ev.eventAction}</div>
                        <div className="result-v mono">{new Date(ev.eventDate).toLocaleString('pt-BR')}</div>
                      </div>
                    ))}
                    {domainData.rdap.status && (
                      <div className="result-kv">
                        <div className="result-k">Status</div>
                        <div className="result-v mono">{domainData.rdap.status.join(', ')}</div>
                      </div>
                    )}
                    {domainData.rdap.nameservers && (
                      <div className="result-kv">
                        <div className="result-k">Nameservers</div>
                        <div className="result-v mono">
                          {domainData.rdap.nameservers.map((n) => n.ldhName).join(', ')}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <h3 className="section-title" style={{ marginBottom: 10 }}>
                Registros DNS (Cloudflare DoH)
              </h3>
              <div className="result-table-wrap">
                <table className="result-table">
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Valor / Apontamento</th>
                      <th>TTL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DNS_TYPES.flatMap((t) =>
                      (domainData.dns[t] || []).map((ans, idx) => (
                        <tr key={`${t}-${idx}`}>
                          <td><span className="tag-chip mono">{t}</span></td>
                          <td className="mono">{ans.data}</td>
                          <td className="mono">{ans.TTL}s</td>
                        </tr>
                      ))
                    )}
                    {DNS_TYPES.every((t) => (domainData.dns[t] || []).length === 0) && (
                      <tr>
                        <td colSpan={3} style={{ color: 'var(--text-muted)' }}>
                          Nenhum registro DNS retornado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {domainData.subdomains && domainData.subdomains.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <div className="section-header" style={{ marginBottom: 8 }}>
                    <h3 className="section-title">
                      Subdomínios Descobertos (crt.sh SSL)
                      <span className="section-count">{domainData.subdomains.length}</span>
                    </h3>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onCopy(domainData.subdomains!.join('\n'), 'Lista de subdomínios copiada!')}
                    >
                      <Copy size={13} /> Copiar Lista
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {domainData.subdomains.slice(0, 40).map((sub) => (
                      <a
                        key={sub}
                        href={`https://${sub}`}
                        target="_blank"
                        rel="noreferrer"
                        className="tag-chip mono"
                      >
                        {sub}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="quick-links-bar">
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://crt.sh/?q=%25.${encodeURIComponent(domainData.domain)}`}
                >
                  <ExternalLink size={14} /> Subdomínios (crt.sh)
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://urlscan.io/search/#domain:${encodeURIComponent(domainData.domain)}`}
                >
                  <ExternalLink size={14} /> urlscan.io
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://web.archive.org/web/*/${encodeURIComponent(domainData.domain)}`}
                >
                  <ExternalLink size={14} /> Wayback Machine
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.virustotal.com/gui/domain/${encodeURIComponent(domainData.domain)}`}
                >
                  <ExternalLink size={14} /> VirusTotal
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== CEP ==================== */}
      {subTab === 'cep' && (
        <div key="cep" className="tool-panel tool-panel-animated">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Consulta CEP &amp; Localização</h2>
              <p className="tool-panel-subtitle">
                Consulta logradouro, bairro, município e coordenadas com atalhos diretos para Maps e Street View.
              </p>
            </div>
          </div>

          <form
            className="input-row"
            onSubmit={(e) => {
              e.preventDefault();
              void runCepLookup();
            }}
          >
            <input
              id="cep-input"
              className="field-input mono"
              placeholder="Ex: 30130-110"
              value={cepInput}
              onChange={(e) => setCepInput(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void pasteInto(setCepInput)}
              title="Colar CEP"
            >
              <ClipboardPaste size={15} />
            </button>
            <button id="cep-submit" type="submit" className="btn btn-primary" disabled={cepLoading}>
              {cepLoading ? <Loader2 size={16} className="spin" /> : <MapPin size={16} />}
              Consultar CEP
            </button>
          </form>

          {cepError && (
            <div className="alert-box error">
              <AlertCircle size={17} /> <span>{cepError}</span>
            </div>
          )}

          {cepData && (
            <div>
              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">CEP</div>
                  <div className="result-v mono">{cepData.cep}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Logradouro</div>
                  <div className="result-v">{cepData.street || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Bairro</div>
                  <div className="result-v">{cepData.neighborhood || '—'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Município / UF</div>
                  <div className="result-v">
                    {cepData.city} / {cepData.state}
                  </div>
                </div>
                {cepData.location?.coordinates?.latitude && (
                  <div className="result-kv">
                    <div className="result-k">Coordenadas</div>
                    <div className="result-v mono">
                      {cepData.location.coordinates.latitude}, {cepData.location.coordinates.longitude}
                    </div>
                  </div>
                )}
              </div>

              <div className="quick-links-bar">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    onCopy(
                      `${cepData.street}, ${cepData.neighborhood}, ${cepData.city}/${cepData.state} - CEP ${cepData.cep}`,
                      'Endereço copiado!'
                    )
                  }
                >
                  <Copy size={14} /> Copiar Endereço
                </button>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    `${cepData.street}, ${cepData.neighborhood}, ${cepData.city} - ${cepData.state}, ${cepData.cep}`
                  )}`}
                >
                  <MapPin size={14} /> Google Maps
                </a>
                {cepData.location?.coordinates?.latitude && cepData.location?.coordinates?.longitude && (
                  <a
                    className="btn btn-secondary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${cepData.location.coordinates.latitude},${cepData.location.coordinates.longitude}`}
                  >
                    <ExternalLink size={14} /> Street View
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== PHONE ==================== */}
      {subTab === 'phone' && (
        <div key="phone" className="tool-panel tool-panel-animated">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Análise de Telefone, DDD &amp; WhatsApp Direto</h2>
              <p className="tool-panel-subtitle">
                Identifica DDD/região, abre conversa no WhatsApp sem precisar salvar na agenda e monta buscas OSINT.
              </p>
            </div>
          </div>

          <div className="input-row">
            <input
              id="phone-input"
              className="field-input mono"
              placeholder="Ex: (31) 99999-8888 ou 31999998888"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void pasteInto(setPhoneInput)}
              title="Colar telefone"
            >
              <ClipboardPaste size={15} /> Colar
            </button>
          </div>

          {phoneParsed ? (
            <div>
              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">Formato Nacional</div>
                  <div className="result-v mono">{phoneParsed.formatted}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Formato E.164</div>
                  <div className="result-v mono">{phoneParsed.e164}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Tipo Provável</div>
                  <div className="result-v">{phoneParsed.isMobile ? 'Celular (Móvel)' : 'Fixo / Especial'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Estado / Região (DDD {phoneParsed.ddd})</div>
                  <div className="result-v">
                    <strong>{phoneParsed.uf}</strong> — {phoneParsed.region}
                  </div>
                </div>
              </div>

              <div className="quick-links-bar">
                <a
                  className="btn btn-primary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://wa.me/55${phoneParsed.digits}`}
                >
                  <MessageCircle size={14} /> Abrir no WhatsApp
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href="https://consultanumero.abrtelecom.com.br/consultanumero/consulta/consultaSituacaoAtualCtg"
                >
                  <ExternalLink size={14} /> Operadora (ABR)
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    `"${phoneParsed.digits}" OR "${phoneParsed.formatted}" OR "${phoneParsed.e164}"`
                  )}`}
                >
                  <Search size={14} /> Google Dork
                </a>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => onCopy(phoneParsed.e164, 'Número E.164 copiado!')}
                >
                  <Copy size={14} /> Copiar {phoneParsed.e164}
                </button>
              </div>
            </div>
          ) : (
            <div className="alert-box info">
              <Phone size={17} />
              <span>Digite um número com DDD (10 ou 11 dígitos) para gerar a análise e os atalhos de investigação.</span>
            </div>
          )}
        </div>
      )}

      {/* ==================== BANKS & VALIDATORS ==================== */}
      {subTab === 'banks' && (
        <div key="banks" className="about-grid tool-panel-animated">
          <div className="tool-panel">
            <div className="tool-panel-header">
              <div>
                <h2 className="tool-panel-title">Validador CPF, CNPJ &amp; IMEI</h2>
                <p className="tool-panel-subtitle">
                  Verifica dígito verificador, região fiscal de emissão do CPF e código TAC do IMEI (100% offline).
                </p>
              </div>
            </div>

            <div className="input-row">
              <input
                id="doc-validator-input"
                className="field-input mono"
                placeholder="Cole CPF (11), CNPJ (14) ou IMEI (15 dígitos)"
                value={docInput}
                onChange={(e) => setDocInput(e.target.value)}
              />
            </div>

            {cpfCheck && (
              <div className={`alert-box ${cpfCheck.valid ? 'success' : 'error'}`}>
                {cpfCheck.valid ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <div>
                  <strong>CPF {cpfCheck.formatted}: {cpfCheck.valid ? 'VÁLIDO' : 'INVÁLIDO'}</strong>
                  {cpfCheck.valid && (
                    <div style={{ marginTop: 4 }}>
                      9º dígito — Região Fiscal de emissão: <strong>{cpfCheck.fiscalRegion}</strong>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ marginLeft: 8 }}
                        onClick={() => {
                          setTargetInput(cpfCheck.formatted);
                          setSubTab('dossie');
                          void runDossie360(cpfCheck.formatted, '');
                        }}
                      >
                        Abrir no Dossiê 360°
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {cnpjCheck && (
              <div className={`alert-box ${cnpjCheck.valid ? 'success' : 'error'}`}>
                {cnpjCheck.valid ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <div>
                  <strong>CNPJ {cnpjCheck.formatted}: {cnpjCheck.valid ? 'VÁLIDO' : 'INVÁLIDO'}</strong>
                  {cnpjCheck.valid && (
                    <div style={{ marginTop: 4 }}>
                      Tipo: <strong>{cnpjCheck.branch}</strong> —{' '}
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ marginLeft: 6 }}
                        onClick={() => {
                          setSubTab('cnpj');
                          setCnpjInput(docDigits);
                          void runCnpjLookup(docDigits);
                        }}
                      >
                        Consultar na Receita
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {imeiCheck && (
              <div className={`alert-box ${imeiCheck.valid ? 'success' : 'error'}`}>
                {imeiCheck.valid ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
                <div>
                  <strong>IMEI (Algoritmo Luhn): {imeiCheck.valid ? 'VÁLIDO' : 'INVÁLIDO'}</strong>
                  <div className="mono" style={{ marginTop: 4 }}>
                    TAC: {imeiCheck.tac} • Serial: {imeiCheck.serial} • DV: {imeiCheck.checkDigit}
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href="https://www.consultaaparelhoimpedido.com.br/public-web/welcome"
                    >
                      Anatel Celular Legal
                    </a>
                    <a
                      className="btn btn-secondary btn-sm"
                      target="_blank"
                      rel="noreferrer"
                      href="https://www.imei.info/pt"
                    >
                      IMEI.info
                    </a>
                  </div>
                </div>
              </div>
            )}

            {!cpfCheck && !cnpjCheck && !imeiCheck && (
              <div className="alert-box info">
                <ShieldCheck size={17} />
                <span>Insira 11 dígitos (CPF), 14 dígitos (CNPJ) ou 15 dígitos (IMEI) para validação instantânea.</span>
              </div>
            )}
          </div>

          <div className="tool-panel">
            <div className="tool-panel-header">
              <div>
                <h2 className="tool-panel-title">Consulta Bancos (COMPE / ISPB)</h2>
                <p className="tool-panel-subtitle">
                  Identifique a instituição de comprovantes PIX/TED pelo código bancário ou ISPB (BrasilAPI).
                </p>
              </div>
            </div>

            <div className="input-row">
              <input
                id="bank-search-input"
                className="field-input"
                placeholder="Ex: 260, 077, 18236120, Nubank, Mercado Pago..."
                value={bankQuery}
                onChange={(e) => setBankQuery(e.target.value)}
              />
            </div>

            {banksLoading ? (
              <div className="alert-box info">
                <Loader2 size={16} className="spin" /> Carregando lista oficial de bancos...
              </div>
            ) : (
              <div className="result-table-wrap" style={{ maxHeight: 330, overflowY: 'auto' }}>
                <table className="result-table">
                  <thead>
                    <tr>
                      <th>COMPE</th>
                      <th>ISPB</th>
                      <th>Instituição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBanks.map((b, i) => (
                      <tr key={`${b.ispb}-${i}`}>
                        <td className="mono">{b.code ?? '—'}</td>
                        <td className="mono">{b.ispb}</td>
                        <td>{b.fullName || b.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
