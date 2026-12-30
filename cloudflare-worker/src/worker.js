/**
 * Investigator MG — OSINT Edge Proxy & Aggregator (Cloudflare Worker)
 * Zero persistence / zero logging of user queries. Pure stateless edge proxy for public OSINT APIs.
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Cache-Control': 'public, max-age=120',
};

const USER_AGENT = 'InvestigatorMG-OSINT/2.1 (+https://tircsis.github.io/agentemg/)';

// ==================== CNJ DATAJUD TRIBUNAL MAP (Resolução CNJ 65/2008) ====================
const TJ_MAP = {
  '01': 'tjac', '02': 'tjal', '03': 'tjap', '04': 'tjam', '05': 'tjba',
  '06': 'tjce', '07': 'tjdft', '08': 'tjes', '09': 'tjgo', '10': 'tjma',
  '11': 'tjmt', '12': 'tjms', '13': 'tjmg', '14': 'tjpa', '15': 'tjpb',
  '16': 'tjpr', '17': 'tjpe', '18': 'tjpi', '19': 'tjrj', '20': 'tjrn',
  '21': 'tjrs', '22': 'tjro', '23': 'tjrr', '24': 'tjsc', '25': 'tjse',
  '26': 'tjsp', '27': 'tjto',
};

const TRE_MAP = {
  '01': 'tre-ac', '02': 'tre-al', '03': 'tre-ap', '04': 'tre-am', '05': 'tre-ba',
  '06': 'tre-ce', '07': 'tre-df', '08': 'tre-es', '09': 'tre-go', '10': 'tre-ma',
  '11': 'tre-mt', '12': 'tre-ms', '13': 'tre-mg', '14': 'tre-pa', '15': 'tre-pb',
  '16': 'tre-pr', '17': 'tre-pe', '18': 'tre-pi', '19': 'tre-rj', '20': 'tre-rn',
  '21': 'tre-rs', '22': 'tre-ro', '23': 'tre-rr', '24': 'tre-sc', '25': 'tre-se',
  '26': 'tre-sp', '27': 'tre-to',
};

function resolveDataJudAlias(digits) {
  if (!/^\d{20}$/.test(digits)) return null;
  const j = digits[13]; // Segmento de Justiça
  const tr = digits.slice(14, 16); // Tribunal

  if (j === '3') return { alias: 'stj', label: 'Superior Tribunal de Justiça (STJ)' };
  if (j === '4') {
    const n = parseInt(tr, 10);
    if (n >= 1 && n <= 6) return { alias: `trf${n}`, label: `Tribunal Regional Federal da ${n}ª Região (TRF${n})` };
  }
  if (j === '5') {
    const n = parseInt(tr, 10);
    if (n === 0) return { alias: 'tst', label: 'Tribunal Superior do Trabalho (TST)' };
    if (n >= 1 && n <= 24) return { alias: `trt${n}`, label: `Tribunal Regional do Trabalho da ${n}ª Região (TRT${n})` };
  }
  if (j === '6') {
    if (tr === '00') return { alias: 'tse', label: 'Tribunal Superior Eleitoral (TSE)' };
    if (TRE_MAP[tr]) return { alias: TRE_MAP[tr], label: `Tribunal Regional Eleitoral (${TRE_MAP[tr].toUpperCase()})` };
  }
  if (j === '7') return { alias: 'stm', label: 'Superior Tribunal Militar (STM)' };
  if (j === '8' && TJ_MAP[tr]) {
    return { alias: TJ_MAP[tr], label: `Tribunal de Justiça (${TJ_MAP[tr].toUpperCase()})` };
  }
  if (j === '9') {
    if (tr === '13') return { alias: 'tjmmg', label: 'Tribunal de Justiça Militar de MG (TJMMG)' };
    if (tr === '21') return { alias: 'tjmrs', label: 'Tribunal de Justiça Militar do RS (TJMRS)' };
    if (tr === '26') return { alias: 'tjmsp', label: 'Tribunal de Justiça Militar de SP (TJMSP)' };
  }
  return null;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

// ==================== 1. DATAJUD CNJ ====================
async function handleDataJud(url, env) {
  const raw = (url.searchParams.get('numero') || '').replace(/\D/g, '');
  if (raw.length !== 20) {
    return jsonResponse({ error: 'Informe um número de processo CNJ válido com 20 dígitos (ex: NNNNNNN-DD.AAAA.J.TR.OOOO).' }, 400);
  }
  const court = resolveDataJudAlias(raw);
  if (!court) {
    return jsonResponse({ error: 'Tribunal não identificado na numeração CNJ informada.' }, 400);
  }

  const apiKey = env.DATAJUD_API_KEY || 'TXpyMllLSUJIOW84aDU4bldtY2M6ZnQxaTN0WkxRcENaanQzWU9aRGw2dw==';
  const endpoint = `https://api-publica.datajud.cnj.jus.br/api_publica_${court.alias}/_search`;

  try {
    const res = await fetchWithTimeout(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `APIKey ${apiKey}`,
          'User-Agent': USER_AGENT,
        },
        body: JSON.stringify({
          size: 5,
          query: { match: { numeroProcesso: raw } },
        }),
      },
      22000
    );

    if (!res.ok) {
      return jsonResponse(
        { error: `DataJud (${court.alias.toUpperCase()}) retornou HTTP ${res.status}.`, tribunal: court },
        502
      );
    }

    const payload = await res.json();
    const hits = (payload?.hits?.hits || []).map((h) => {
      const s = h._source || {};
      const movimentos = Array.isArray(s.movimentos)
        ? [...s.movimentos]
            .sort((a, b) => String(b.dataHora || '').localeCompare(String(a.dataHora || '')))
            .slice(0, 15)
            .map((m) => ({
              codigo: m.codigo,
              nome: m.nome,
              dataHora: m.dataHora,
              complementos: (m.complementosTabelados || []).map((c) => `${c.descricao || ''}: ${c.nome || ''}`.trim()),
            }))
        : [];
      return {
        numeroProcesso: s.numeroProcesso || raw,
        tribunal: s.tribunal || court.alias.toUpperCase(),
        grau: s.grau || '',
        classe: s.classe?.nome || '',
        assuntos: (s.assuntos || []).map((a) => a.nome).filter(Boolean),
        orgaoJulgador: s.orgaoJulgador?.nome || '',
        sistema: s.sistema?.nome || '',
        formato: s.formato?.nome || '',
        nivelSigilo: s.nivelSigilo ?? 0,
        dataAjuizamento: s.dataAjuizamento || '',
        dataHoraUltimaAtualizacao: s.dataHoraUltimaAtualizacao || '',
        movimentos,
      };
    });

    return jsonResponse({
      numero: raw,
      tribunalInfo: court,
      total: hits.length,
      processos: hits,
    });
  } catch (err) {
    return jsonResponse({ error: `Falha ao consultar DataJud: ${err.message}` }, 502);
  }
}

// ==================== 2. MULTI-PLATFORM USERNAME OSINT SCAN ====================
async function checkPlatform(name, url, checkFn) {
  try {
    const result = await checkFn();
    return { platform: name, url, ...result };
  } catch {
    return { platform: name, url, found: false, status: 'indisponivel' };
  }
}

async function handleUsernameScan(url) {
  const raw = (url.searchParams.get('u') || '').trim().replace(/^@/, '');
  if (!raw || !/^[a-zA-Z0-9._-]{2,40}$/.test(raw)) {
    return jsonResponse({ error: 'Informe um username válido (2 a 40 caracteres sem espaços).' }, 400);
  }
  const u = encodeURIComponent(raw);

  const checks = [
    checkPlatform('GitHub', `https://github.com/${u}`, async () => {
      const r = await fetchWithTimeout(`https://api.github.com/users/${u}`, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/vnd.github+json' },
      }, 4500);
      if (r.status === 200) {
        const d = await r.json();
        return { found: true, displayName: d.name || d.login, bio: d.bio || d.location || '' };
      }
      if (r.status === 403 || r.status === 429) {
        const page = await fetchWithTimeout(`https://github.com/${u}`, {
          method: 'HEAD',
          headers: { 'User-Agent': USER_AGENT },
        }, 4000);
        return { found: page.status === 200 };
      }
      return { found: false };
    }),

    checkPlatform('GitLab', `https://gitlab.com/${u}`, async () => {
      const r = await fetchWithTimeout(`https://gitlab.com/api/v4/users?username=${u}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const arr = await r.json();
      if (!Array.isArray(arr) || arr.length === 0) return { found: false };
      return { found: true, displayName: arr[0].name || arr[0].username };
    }),

    checkPlatform('Reddit', `https://www.reddit.com/user/${u}`, async () => {
      const r = await fetchWithTimeout(`https://www.reddit.com/user/${u}/about.json`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const d = await r.json();
      if (!d?.data?.name) return { found: false };
      return { found: true, displayName: `u/${d.data.name}` };
    }),

    checkPlatform('Telegram', `https://t.me/${u}`, async () => {
      const r = await fetchWithTimeout(`https://t.me/${u}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const html = await r.text();
      const hasProfile = html.includes('tgme_page_title') && !html.includes('If you have <strong>Telegram</strong>, you can contact <a');
      const titleMatch = html.match(/<div class="tgme_page_title"[^>]*>\s*<span[^>]*>([^<]+)<\/span>/);
      return { found: hasProfile || Boolean(titleMatch), displayName: titleMatch ? titleMatch[1].trim() : raw };
    }),

    checkPlatform('Linktree', `https://linktr.ee/${u}`, async () => {
      const r = await fetchWithTimeout(`https://linktr.ee/${u}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const html = await r.text();
      const notFound = html.includes('The page you’re looking for doesn’t exist') || html.includes('page not found');
      return { found: !notFound };
    }),

    checkPlatform('Dev.to', `https://dev.to/${u}`, async () => {
      const r = await fetchWithTimeout(`https://dev.to/api/users/by_username?url=${u}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const d = await r.json();
      return { found: Boolean(d?.username), displayName: d?.name || d?.username };
    }),

    checkPlatform('Keybase', `https://keybase.io/${u}`, async () => {
      const r = await fetchWithTimeout(`https://keybase.io/_/api/1.0/user/lookup.json?usernames=${u}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const d = await r.json();
      const found = Array.isArray(d?.them) && d.them.length > 0 && d.them[0] !== null;
      return { found, displayName: found ? d.them[0]?.profile?.full_name || raw : '' };
    }),

    checkPlatform('HackerNews', `https://news.ycombinator.com/user?id=${u}`, async () => {
      const r = await fetchWithTimeout(`https://hacker-news.firebaseio.com/v0/user/${u}.json`, {}, 4000);
      if (r.status !== 200) return { found: false };
      const d = await r.json();
      return { found: Boolean(d && d.id) };
    }),

    checkPlatform('Chess.com', `https://www.chess.com/member/${u}`, async () => {
      const r = await fetchWithTimeout(`https://api.chess.com/pub/player/${raw.toLowerCase()}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4000);
      if (r.status !== 200) return { found: false };
      const d = await r.json();
      return { found: Boolean(d?.username), displayName: d?.name || d?.username };
    }),

    checkPlatform('Medium', `https://medium.com/@${u}`, async () => {
      const r = await fetchWithTimeout(`https://medium.com/@${u}`, {
        headers: { 'User-Agent': USER_AGENT },
      }, 4500);
      if (r.status !== 200) return { found: false };
      const html = await r.text();
      return { found: !html.includes('PAGE NOT FOUND') && !html.includes('404') };
    }),

    checkPlatform('Pinterest', `https://www.pinterest.com/${u}/`, async () => {
      const r = await fetchWithTimeout(`https://www.pinterest.com/${u}/`, {
        headers: { 'User-Agent': USER_AGENT },
        redirect: 'manual',
      }, 4500);
      return { found: r.status === 200 };
    }),

    checkPlatform('Twitch', `https://www.twitch.tv/${u}`, async () => {
      const r = await fetchWithTimeout(`https://passport.twitch.tv/usernames/${u}`, {
        method: 'HEAD',
        headers: { 'User-Agent': USER_AGENT },
      }, 4000);
      // Twitch returns 200 if username is taken/exists, 204 if available
      return { found: r.status === 200 };
    }),
  ];

  const results = await Promise.all(checks);
  const foundCount = results.filter((r) => r.found).length;
  return jsonResponse({ username: raw, checked: results.length, foundCount, results });
}

// ==================== 3. QUERIDO DIÁRIO PROXY ====================
async function handleGazettes(url) {
  const q = (url.searchParams.get('q') || '').trim();
  const size = Math.min(parseInt(url.searchParams.get('size') || '6', 10) || 6, 15);
  if (!q) return jsonResponse({ error: 'Informe o parâmetro q.' }, 400);

  const target = `https://api.queridodiario.ok.org.br/gazettes?querystring=${encodeURIComponent(
    q
  )}&excerpt_size=240&number_of_excerpts=1&size=${size}`;

  try {
    const res = await fetchWithTimeout(target, { headers: { 'User-Agent': USER_AGENT } }, 8000);
    if (!res.ok) return jsonResponse({ error: `Querido Diário HTTP ${res.status}` }, 502);
    const data = await res.json();
    return jsonResponse(data);
  } catch (err) {
    return jsonResponse({ error: `Erro ao consultar Querido Diário: ${err.message}` }, 502);
  }
}

// ==================== 4. HUDSON ROCK INFOSTEALERS PROXY ====================
async function handleStealers(url) {
  const email = (url.searchParams.get('email') || '').trim();
  const username = (url.searchParams.get('username') || '').trim();
  const domain = (url.searchParams.get('domain') || '').trim();

  let target = '';
  if (email) {
    target = `https://cavalier.hudsonrock.com/api/json/v2/osint-tools/search-by-email?email=${encodeURIComponent(email)}`;
  } else if (username) {
    target = `https://cavalier.hudsonrock.com/api/json/v2/osint-tools/search-by-username?username=${encodeURIComponent(username)}`;
  } else if (domain) {
    target = `https://cavalier.hudsonrock.com/api/json/v2/osint-tools/search-by-domain?domain=${encodeURIComponent(domain)}`;
  } else {
    return jsonResponse({ error: 'Informe email, username ou domain.' }, 400);
  }

  try {
    const res = await fetchWithTimeout(target, { headers: { 'User-Agent': USER_AGENT } }, 7000);
    if (!res.ok) return jsonResponse({ error: `Hudson Rock HTTP ${res.status}` }, 502);
    const data = await res.json();
    return jsonResponse(data);
  } catch (err) {
    return jsonResponse({ error: `Erro ao consultar Hudson Rock: ${err.message}` }, 502);
  }
}

// ==================== 5. CRT.SH SUBDOMAINS (SSL TRANSPARENCY) ====================
async function handleSubdomains(url) {
  const domain = (url.searchParams.get('domain') || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');
  if (!domain || !domain.includes('.')) {
    return jsonResponse({ error: 'Informe um domínio válido.' }, 400);
  }

  const set = new Set();

  // 1. HackerTarget hostsearch (fast, clean CSV host,ip)
  try {
    const res = await fetchWithTimeout(
      `https://api.hackertarget.com/hostsearch/?q=${encodeURIComponent(domain)}`,
      { headers: { 'User-Agent': USER_AGENT } },
      6500
    );
    if (res.ok) {
      const text = await res.text();
      if (!text.startsWith('error') && !text.includes('API count exceeded')) {
        for (const line of text.split('\n')) {
          const host = (line.split(',')[0] || '').trim().toLowerCase();
          if (host && (host === domain || host.endsWith('.' + domain))) {
            set.add(host);
          }
        }
      }
    }
  } catch {
    // fallback below
  }

  // 2. AlienVault OTX passive DNS fallback/enrichment
  if (set.size < 5) {
    try {
      const res = await fetchWithTimeout(
        `https://otx.alienvault.com/api/v1/indicators/domain/${encodeURIComponent(domain)}/passive_dns`,
        { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } },
        7000
      );
      if (res.ok) {
        const data = await res.json();
        for (const rec of data?.passive_dns || []) {
          const host = String(rec.hostname || '').trim().toLowerCase();
          if (host && (host === domain || host.endsWith('.' + domain))) {
            set.add(host);
          }
        }
      }
    } catch {
      // ignore
    }
  }

  const subdomains = Array.from(set).sort().slice(0, 100);
  return jsonResponse({ domain, count: subdomains.length, subdomains });
}

// ==================== 6. MULTI-PROVIDER CNPJ ====================
async function handleCnpj(url) {
  const digits = (url.searchParams.get('cnpj') || '').replace(/\D/g, '');
  if (digits.length !== 14) {
    return jsonResponse({ error: 'CNPJ deve conter 14 dígitos.' }, 400);
  }
  const providers = [
    `https://brasilapi.com.br/api/cnpj/v1/${digits}`,
    `https://minhareceita.org/${digits}`,
  ];
  for (const endpoint of providers) {
    try {
      const res = await fetchWithTimeout(endpoint, { headers: { 'User-Agent': USER_AGENT } }, 6500);
      if (res.ok) {
        const data = await res.json();
        return jsonResponse(data);
      }
    } catch {
      // try next provider
    }
  }
  return jsonResponse({ error: 'CNPJ não localizado nas bases públicas.' }, 404);
}

// ==================== 7. OPENSTREETMAP GEO PROXY ====================
async function handleGeo(url) {
  const q = (url.searchParams.get('q') || '').trim();
  if (!q) return jsonResponse({ error: 'Informe o parâmetro q.' }, 400);

  try {
    const res = await fetchWithTimeout(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5&countrycodes=br`,
      { headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'pt-BR,pt;q=0.9' } },
      6000
    );
    if (!res.ok) return jsonResponse({ error: `Nominatim HTTP ${res.status}` }, 502);
    const data = await res.json();
    return jsonResponse({ results: Array.isArray(data) ? data : [] });
  } catch (err) {
    return jsonResponse({ error: `Erro ao geocodificar: ${err.message}` }, 502);
  }
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (path === '/' || path === '/api/health') {
      return jsonResponse({
        ok: true,
        service: env.APP_NAME || 'Investigator MG OSINT Edge API',
        version: '2.1.0',
        endpoints: [
          '/api/datajud?numero=...',
          '/api/username?u=...',
          '/api/gazettes?q=...',
          '/api/stealers?email=...&username=...&domain=...',
          '/api/subdomains?domain=...',
          '/api/cnpj?cnpj=...',
          '/api/geo?q=...',
        ],
      });
    }

    if (path === '/api/datajud') return handleDataJud(url, env);
    if (path === '/api/username') return handleUsernameScan(url);
    if (path === '/api/gazettes') return handleGazettes(url);
    if (path === '/api/stealers') return handleStealers(url);
    if (path === '/api/subdomains') return handleSubdomains(url);
    if (path === '/api/cnpj') return handleCnpj(url);
    if (path === '/api/geo') return handleGeo(url);

    return jsonResponse({ error: 'Endpoint não encontrado.' }, 404);
  },
};
