# Investigator MG 2.0 — Central OSINT, Consultas Públicas & Sistemas Policiais

Aplicação **Web-First / PWA** moderna e responsiva para investigação policial e inteligência em fontes abertas (OSINT), compatível com **iPhone (Safari / PWA)**, **Android (Play Store / PWA)** e **PC (Desktop)**.

A arquitetura foi redesenhada para que **todas as atualizações de sistemas, ferramentas OSINT e contatos sejam publicadas diretamente na Web**, sem necessidade de compilar ou subir um novo `.aab` na Google Play Store.

## Principais Recursos

- **Sistemas Policiais MG & Nacionais**: SIP, REDS, PCnet, ISP/SIDS, INFOSEG/SINESP, SEI! MG, SIAD, Webmail PCMG, INFOPEN MG, SIGPRI, Córtex MJSP, BNMP CNJ, SISBAJUD, PortalJud Vivo, InfoGuard TIM, Vigia Claro, TJMG, TCE-MG, TSE, ANATEL — com **Favoritos personalizáveis** fixados no topo.
- **Consultas OSINT ao Vivo (direto no navegador)**:
  - **CNPJ & QSA (Receita Federal)** via BrasilAPI / MinhaReceita (razão social, situação, CNAE, endereço com Maps e quadro completo de sócios).
  - **IP & GeoIP / ASN** via `ipwho.is` + atalhos pré-preenchidos para AbuseIPDB, Shodan, VirusTotal, BGP.he.net e RDAP Registro.br.
  - **Domínio (WHOIS / RDAP & DNS)** via RDAP oficial (`rdap.registro.br` / `rdap.org`) + Cloudflare DoH (`A`, `AAAA`, `MX`, `TXT`, `NS`) + crt.sh, urlscan e Wayback Machine.
  - **CEP & Endereços** com Google Maps e Street View.
  - **Telefone / DDD & WhatsApp Direto** (abre conversa sem precisar salvar contato + ABR Telecom + Google Dork do número).
  - **Construtor de Google Dorks** (alvo, documento, cidade, domínio -> redes sociais, processos, documentos públicos e vazamentos indexados).
  - **Bancos (COMPE/ISPB)** e **Validador Offline** de CPF (com região fiscal do 9º dígito), CNPJ e IMEI (Luhn + TAC).
- **Laboratório Forense Local (100% no dispositivo — zero upload)**:
  - **Extrator EXIF & GPS** de fotografias (câmera, data original, coordenadas com Google Maps e SunCalc).
  - **Gerador de Hash Criptográfico (SHA-256 / SHA-512 / SHA-1)** com termo pronto para cadeia de custódia (PCnet/SEI).
  - **Extrator Automático de Indicadores (IoC)** a partir de textos brutos (IPs, CNPJs, CPFs, telefones, e-mails, URLs e carteiras cripto) com envio em 1 clique para a aba OSINT.
  - **Conversores Táticos**: Unix Timestamp ↔ Horário de Brasília (UTC-3), Coordenadas Decimal ↔ DMS e Base64/URL.
  - **Caderno Local de Diligências** (armazenado apenas no navegador, com exportação `.txt` e limpeza total).
- **Diretório Unificado de Contatos para Ofícios**: **142 instituições** (operadoras, bancos, corretoras cripto, redes sociais, aplicativos de transporte/delivery, provedores, fabricantes de celulares, varejo) + **21 Telefones Úteis MG** clicáveis (`tel:`).
- **Busca Inteligente Global (`Ctrl+K`)**: detecta automaticamente se você colou um IP, CNPJ, CEP, telefone ou domínio e oferece a consulta OSINT em 1 clique.

## Desenvolvimento Local

```bash
npm install
npm run dev
```

Build de produção (gera `./dist` estático pronto para GitHub Pages / Cloudflare Pages):

```bash
npm run build
```

## Publicação Web (GitHub Pages)

O workflow [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) compila e publica automaticamente no GitHub Pages a cada push na branch `main`.

Para atualizar a versão atual do `tircsis/agentemg` (`https://tircsis.github.io/agentemg/`), basta enviar este projeto para o repositório e habilitar **Settings → Pages → Source: GitHub Actions**.

## Wrapper Android (`br.com.investigatormg` — `.aab` único)

A pasta `android/` contém o aplicativo container fino (`compileSdk 36`, `targetSdk 36`, `minSdk 24`):

- Carrega a URL web (`WEB_APP_URL`, padrão `https://tircsis.github.io/agentemg/`).
- Abre links externos (portais policiais, Gov.br, Maps, WhatsApp) em **Chrome Custom Tabs / apps nativos** para compatibilidade total com login, certificados e downloads.
- Suporta seleção de arquivos no WebView para o **Extrator EXIF** e **Gerador de Hash**.
- Permite puxar para atualizar (Swipe-to-Refresh) e exibe tela limpa de reconexão quando offline.

Para gerar o `.aab` assinado (usando sua keystore da Play Store):

```bash
cd android
# Configure android/keystore.properties com KEYSTORE_FILE, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD
./gradlew bundleRelease
```

O arquivo gerado ficará em `android/app/build/outputs/bundle/release/app-release.aab`. Após essa publicação única, todas as melhorias futuras acontecem direto na Web!
