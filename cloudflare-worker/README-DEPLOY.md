# Investigator MG — Cloudflare Worker OSINT API

Worker stateless (zero armazenamento de dados ou logs de consultas) que desbloqueia consultas OSINT com CORS e integrações governamentais públicas no **Investigator MG 2.0**:

- **`GET /api/datajud?numero=NNNNNNN-DD.AAAA.J.TR.OOOO`** — Decodifica automaticamente qualquer processo CNJ (TJMG, TRF6, TRT3, TJMMG, TJSP, STJ e todos os 90+ tribunais brasileiros) e consulta a **API Pública do DataJud (CNJ)** retornando classe, assuntos, órgão julgador e últimas 15 movimentações.
- **`GET /api/username?u=apelido`** — Varredura paralela em **12 plataformas públicas** (GitHub, GitLab, Reddit, Telegram, Linktree, Dev.to, Keybase, HackerNews, Chess.com, Medium, Pinterest, Twitch) sem bloqueio de CORS.
- **`GET /api/subdomains?domain=exemplo.com.br`** — Enumeração de subdomínios via certificados SSL (**crt.sh**).
- **`GET /api/gazettes?q=termo`** — Proxy TLS/CORS para **Querido Diário (OKBR)**.
- **`GET /api/stealers?email=...` / `?username=...` / `?domain=...`** — Proxy para **Hudson Rock Cavalier (Infostealers)**.
- **`GET /api/cnpj?cnpj=00000000000191`** — Consulta resiliente com fallback automático (BrasilAPI → MinhaReceita).
- **`GET /api/geo?q=termo`** — Geocodificação OpenStreetMap Nominatim com foco Brasil.

## Deploy em 1 comando

```bash
cd cloudflare-worker
npx wrangler deploy
```

Após o deploy, configure a URL do Worker no app (via variável `VITE_OSINT_WORKER_URL` no build ou diretamente na aba **Sobre → Configurar Worker OSINT**).
