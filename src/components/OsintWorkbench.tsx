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
} from 'lucide-react';
import {
  onlyDigits,
  formatCNPJ,
  formatPhoneBR,
  validateCPF,
  validateCNPJ,
  validateIMEI,
} from '../utils/validators';

export type OsintSubTab = 'cnpj' | 'ip' | 'domain' | 'cep' | 'phone' | 'dorks' | 'banks';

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
}

interface BankItem {
  ispb: string;
  name: string;
  code: number | null;
  fullName: string;
}

const DNS_TYPES = ['A', 'AAAA', 'MX', 'TXT', 'NS'] as const;

export const OsintWorkbench: React.FC<OsintWorkbenchProps> = ({ onCopy, externalQuery }) => {
  const [subTab, setSubTab] = useState<OsintSubTab>('cnpj');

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

  // Dorks state
  const [dorkName, setDorkName] = useState('');
  const [dorkExtra, setDorkExtra] = useState('');
  const [dorkCity, setDorkCity] = useState('');
  const [dorkDomain, setDorkDomain] = useState('');

  // Banks & Validators state
  const [banks, setBanks] = useState<BankItem[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [bankQuery, setBankQuery] = useState('');
  const [docInput, setDocInput] = useState('');

  useEffect(() => {
    if (!externalQuery) return;
    setSubTab(externalQuery.tab);
    if (externalQuery.tab === 'cnpj') {
      setCnpjInput(externalQuery.value);
      void runCnpjLookup(externalQuery.value);
    } else if (externalQuery.tab === 'ip') {
      setIpInput(externalQuery.value);
      void runIpLookup(externalQuery.value);
    } else if (externalQuery.tab === 'domain') {
      setDomainInput(externalQuery.value);
      void runDomainLookup(externalQuery.value);
    } else if (externalQuery.tab === 'phone') {
      setPhoneInput(externalQuery.value);
    } else if (externalQuery.tab === 'dorks') {
      setDorkName(externalQuery.value);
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
      let res = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digits}`);
      if (!res.ok) {
        res = await fetch(`https://minhareceita.org/${digits}`);
      }
      if (!res.ok) {
        throw new Error('CNPJ não localizado nas bases públicas (BrasilAPI / MinhaReceita).');
      }
      const data = (await res.json()) as CnpjResponse;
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

      const [rdapResult, ...dnsResults] = await Promise.all([
        fetch(rdapUrl)
          .then((r) => (r.ok ? r.json() : undefined))
          .catch(() => undefined),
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

  // Dork builder
  const buildDorks = () => {
    const target = dorkName.trim();
    const extra = dorkExtra.trim();
    const city = dorkCity.trim();
    const dom = dorkDomain.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    const parts: string[] = [];
    if (target) parts.push(`"${target}"`);
    if (extra) parts.push(`"${extra}"`);
    if (city) parts.push(`"${city}"`);
    const base = parts.join(' ');

    const items: Array<{ label: string; query: string; url: string }> = [];
    if (base) {
      items.push({
        label: 'Busca Exata Geral (Google)',
        query: base,
        url: `https://www.google.com/search?q=${encodeURIComponent(base)}`,
      });
      items.push({
        label: 'Redes Sociais (IG, FB, TikTok, X, LinkedIn)',
        query: `${base} (site:instagram.com OR site:facebook.com OR site:tiktok.com OR site:linkedin.com OR site:x.com)`,
        url: `https://www.google.com/search?q=${encodeURIComponent(
          `${base} (site:instagram.com OR site:facebook.com OR site:tiktok.com OR site:linkedin.com OR site:x.com)`
        )}`,
      });
      items.push({
        label: 'Processos, Diários Oficiais & Gov.br',
        query: `${base} (site:jus.br OR site:gov.br OR site:escavador.com OR site:jusbrasil.com.br)`,
        url: `https://www.google.com/search?q=${encodeURIComponent(
          `${base} (site:jus.br OR site:gov.br OR site:escavador.com OR site:jusbrasil.com.br)`
        )}`,
      });
      items.push({
        label: 'Documentos Públicos (PDF / DOC / XLS)',
        query: `${base} (filetype:pdf OR filetype:xlsx OR filetype:docx OR filetype:csv)`,
        url: `https://www.google.com/search?q=${encodeURIComponent(
          `${base} (filetype:pdf OR filetype:xlsx OR filetype:docx OR filetype:csv)`
        )}`,
      });
      items.push({
        label: 'Pastebins & Vazamentos Indexados',
        query: `${base} (site:pastebin.com OR site:github.com OR site:trello.com OR site:docs.google.com)`,
        url: `https://www.google.com/search?q=${encodeURIComponent(
          `${base} (site:pastebin.com OR site:github.com OR site:trello.com OR site:docs.google.com)`
        )}`,
      });
    }
    if (dom) {
      items.push({
        label: `Subdomínios e Páginas em ${dom}`,
        query: `site:${dom}`,
        url: `https://www.google.com/search?q=${encodeURIComponent(`site:${dom}`)}`,
      });
      items.push({
        label: `Arquivos Expostos em ${dom}`,
        query: `site:${dom} (filetype:pdf OR filetype:xls OR filetype:sql OR filetype:env OR intitle:"index of")`,
        url: `https://www.google.com/search?q=${encodeURIComponent(
          `site:${dom} (filetype:pdf OR filetype:xls OR filetype:sql OR filetype:env OR intitle:"index of")`
        )}`,
      });
    }
    return items;
  };

  const dorksList = buildDorks();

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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Consultas OSINT ao Vivo</h1>
          <p className="page-desc">
            Consulte fontes abertas diretamente pelo navegador (Receita Federal, RDAP/WHOIS, DNS, GeoIP, CEP, Telefone, Dorks e Bancos) sem armazenar histórico em servidor.
          </p>
        </div>
      </div>

      <div className="osint-tabs" role="tablist" aria-label="Ferramentas OSINT">
        <button
          id="osint-tab-cnpj"
          className={`osint-tab ${subTab === 'cnpj' ? 'active' : ''}`}
          onClick={() => setSubTab('cnpj')}
        >
          <Building2 size={16} /> CNPJ / QSA
        </button>
        <button
          id="osint-tab-ip"
          className={`osint-tab ${subTab === 'ip' ? 'active' : ''}`}
          onClick={() => setSubTab('ip')}
        >
          <Network size={16} /> IP & GeoIP
        </button>
        <button
          id="osint-tab-domain"
          className={`osint-tab ${subTab === 'domain' ? 'active' : ''}`}
          onClick={() => setSubTab('domain')}
        >
          <Globe size={16} /> Domínio / WHOIS / DNS
        </button>
        <button
          id="osint-tab-cep"
          className={`osint-tab ${subTab === 'cep' ? 'active' : ''}`}
          onClick={() => setSubTab('cep')}
        >
          <MapPin size={16} /> CEP & Mapa
        </button>
        <button
          id="osint-tab-phone"
          className={`osint-tab ${subTab === 'phone' ? 'active' : ''}`}
          onClick={() => setSubTab('phone')}
        >
          <Phone size={16} /> Telefone / WhatsApp
        </button>
        <button
          id="osint-tab-dorks"
          className={`osint-tab ${subTab === 'dorks' ? 'active' : ''}`}
          onClick={() => setSubTab('dorks')}
        >
          <Search size={16} /> Google Dorks
        </button>
        <button
          id="osint-tab-banks"
          className={`osint-tab ${subTab === 'banks' ? 'active' : ''}`}
          onClick={() => setSubTab('banks')}
        >
          <Landmark size={16} /> Bancos & Validador
        </button>
      </div>

      {/* ==================== CNPJ ==================== */}
      {subTab === 'cnpj' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Consulta CNPJ & Quadro Societário (QSA)</h2>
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
            <button id="cnpj-submit" type="submit" className="btn btn-primary" disabled={cnpjLoading}>
              {cnpjLoading ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
              Consultar CNPJ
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
                          <th>Documento</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cnpjData.qsa.map((s, idx) => (
                          <tr key={idx}>
                            <td><strong>{s.nome_socio || '—'}</strong></td>
                            <td>{s.qualificacao_socio || '—'}</td>
                            <td className="mono">{s.data_entrada_sociedade || '—'}</td>
                            <td className="mono">{s.cnpj_cpf_do_socio || '—'}</td>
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
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Rastreamento IP, Provedor (ISP) & ASN</h2>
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
              placeholder="Ex: 8.8.8.8 ou 200.160.2.3 (deixe vazio para ver seu IP)"
              value={ipInput}
              onChange={(e) => setIpInput(e.target.value)}
            />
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
                    <MapPin size={14} /> Abrir no Google Maps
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
                  <ExternalLink size={14} /> BGP.he.net / Bloco ASN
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
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">WHOIS / RDAP & Registros DNS ao Vivo</h2>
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
            <button id="domain-submit" type="submit" className="btn btn-primary" disabled={domainLoading}>
              {domainLoading ? <Loader2 size={16} className="spin" /> : <Globe size={16} />}
              Investigar Domínio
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
                        <div className="result-k">
                          Entidade ({(ent.roles || ['contato']).join(', ')})
                        </div>
                        <div className="result-v">
                          {extractVcardName(ent)}
                          {ent.publicIds?.[0] ? ` • ${ent.publicIds[0].identifier}` : ''}
                        </div>
                      </div>
                    ))}
                    {domainData.rdap.events?.map((ev, i) => (
                      <div className="result-kv" key={`ev-${i}`}>
                        <div className="result-k">{ev.eventAction}</div>
                        <div className="result-v mono">
                          {new Date(ev.eventDate).toLocaleString('pt-BR')}
                        </div>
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
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href="https://registro.br/tecnologia/ferramentas/whois/"
                >
                  <ExternalLink size={14} /> WHOIS Registro.br
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== CEP ==================== */}
      {subTab === 'cep' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Consulta CEP & Localização</h2>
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
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Análise de Telefone, DDD & WhatsApp Direto</h2>
              <p className="tool-panel-subtitle">
                Identifica DDD/região, abre conversa no WhatsApp sem precisar salvar o número na agenda e monta buscas OSINT.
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
                  <ExternalLink size={14} /> Consultar Operadora (ABR)
                </a>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.google.com/search?q=${encodeURIComponent(
                    `"${phoneParsed.digits}" OR "${phoneParsed.formatted}" OR "${phoneParsed.e164}"`
                  )}`}
                >
                  <Search size={14} /> Google Dork do Número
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

      {/* ==================== GOOGLE DORKS ==================== */}
      {subTab === 'dorks' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Construtor de Google Dorks (OSINT)</h2>
              <p className="tool-panel-subtitle">
                Combine nome, apelido, CPF, e-mail, cidade ou domínio para gerar consultas táticas avançadas instantaneamente.
              </p>
            </div>
          </div>

          <div className="input-row">
            <input
              id="dork-name"
              className="field-input"
              placeholder="Nome completo, apelido ou e-mail do alvo"
              value={dorkName}
              onChange={(e) => setDorkName(e.target.value)}
            />
            <input
              id="dork-extra"
              className="field-input"
              placeholder="Termo auxiliar (CPF, telefone, empresa...)"
              value={dorkExtra}
              onChange={(e) => setDorkExtra(e.target.value)}
            />
          </div>
          <div className="input-row">
            <input
              id="dork-city"
              className="field-input"
              placeholder="Cidade ou Estado (ex: Belo Horizonte)"
              value={dorkCity}
              onChange={(e) => setDorkCity(e.target.value)}
            />
            <input
              id="dork-domain"
              className="field-input mono"
              placeholder="Domínio específico (opcional, ex: site.com.br)"
              value={dorkDomain}
              onChange={(e) => setDorkDomain(e.target.value)}
            />
          </div>

          {dorksList.length > 0 ? (
            <div className="notes-list">
              {dorksList.map((d, i) => (
                <div className="note-item" key={i}>
                  <div className="note-item-head">
                    <span className="note-title">{d.label}</span>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onCopy(d.query, 'Dork copiado!')}
                      >
                        <Copy size={13} /> Copiar
                      </button>
                      <a
                        className="btn btn-primary btn-sm"
                        href={d.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={13} /> Executar
                      </a>
                    </div>
                  </div>
                  <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                    {d.query}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="alert-box info">
              <Search size={17} />
              <span>Preencha ao menos um campo acima para montar as consultas avançadas de busca aberta.</span>
            </div>
          )}
        </div>
      )}

      {/* ==================== BANKS & VALIDATORS ==================== */}
      {subTab === 'banks' && (
        <div className="about-grid">
          <div className="tool-panel">
            <div className="tool-panel-header">
              <div>
                <h2 className="tool-panel-title">Validador CPF, CNPJ & IMEI</h2>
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
