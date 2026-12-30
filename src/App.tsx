import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Radar,
  Globe,
  BookUser,
  FlaskConical,
  Info,
  Search,
  Sun,
  Moon,
  Download,
  Check,
  X,
  ArrowRight,
} from 'lucide-react';
import { SystemsCatalog } from './components/SystemsCatalog';
import { OsintWorkbench, type OsintSubTab } from './components/OsintWorkbench';
import { ContactsDirectory } from './components/ContactsDirectory';
import { ForensicTools } from './components/ForensicTools';
import { AboutSection } from './components/AboutSection';
import { SYSTEM_LINKS } from './data/systems';
import { OFFICIAL_CONTACTS } from './data/contacts';
import { onlyDigits } from './utils/validators';

type MainSection = 'sistemas' | 'osint' | 'fontes' | 'contatos' | 'forense' | 'sobre';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DEFAULT_FAVS = ['sip', 'reds', 'pcnet', 'infoseg', 'cortex-mj', 'bnmp-cnj'];
const FAVS_KEY = 'investigator_mg_favorites_v2';
const THEME_KEY = 'investigator_mg_theme_v2';

function detectSmartAction(raw: string): { tab: OsintSubTab; label: string; value: string } | null {
  const s = raw.trim();
  if (!s) return null;
  const digits = onlyDigits(s);
  if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(s)) {
    return { tab: 'ip', label: `Consultar GeoIP para ${s}`, value: s };
  }
  if (digits.length === 20 && /^[\d.-]+$/.test(s)) {
    return { tab: 'dossie', label: `Consultar Processo CNJ (DataJud)`, value: s };
  }
  if (s.includes('@') && s.includes('.') && !s.includes(' ')) {
    return { tab: 'dossie', label: `Investigar E-mail no Dossiê 360°`, value: s };
  }
  if (digits.length === 14 && /^[\d./-]+$/.test(s)) {
    return { tab: 'cnpj', label: `Consultar CNPJ ${s} na Receita`, value: digits };
  }
  if (digits.length === 11 && /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(s)) {
    return { tab: 'dossie', label: `Investigar CPF no Dossiê 360°`, value: s };
  }
  if (digits.length === 8 && /^[\d-]+$/.test(s)) {
    return { tab: 'cep', label: `Consultar CEP ${s}`, value: digits };
  }
  if ((digits.length === 10 || digits.length === 11) && /^[\d()\s+-]+$/.test(s)) {
    return { tab: 'phone', label: `Analisar Telefone / WhatsApp ${s}`, value: s };
  }
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(s) && !s.includes(' ')) {
    return { tab: 'domain', label: `Consultar WHOIS / DNS de ${s}`, value: s };
  }
  return null;
}

export function App() {
  const [section, setSection] = useState<MainSection>(() => {
    const h = window.location.hash.replace('#', '') as MainSection;
    if (['sistemas', 'osint', 'fontes', 'contatos', 'forense', 'sobre'].includes(h)) return h;
    return 'sistemas';
  });

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVS_KEY);
      return saved ? (JSON.parse(saved) as string[]) : DEFAULT_FAVS;
    } catch {
      return DEFAULT_FAVS;
    }
  });

  const [globalQuery, setGlobalQuery] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [externalOsint, setExternalOsint] = useState<{
    tab: OsintSubTab;
    value: string;
    seq: number;
  } | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    window.location.hash = section;
  }, [section]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(''), 2600);
  };

  const handleCopy = (text: string, label = 'Copiado para a área de transferência!') => {
    navigator.clipboard?.writeText(text).then(
      () => showToast(label),
      () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(label);
      }
    );
  };

  const toggleFavorite = (id: string) => {
    const next = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(FAVS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const sendToOsint = (tab: OsintSubTab, value: string) => {
    setSection('osint');
    setExternalOsint({ tab, value, seq: Date.now() });
    setGlobalQuery('');
  };

  const triggerInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
      showToast('Investigator MG instalado com sucesso!');
    }
  };

  const smartAction = detectSmartAction(globalQuery);
  const systemsCount = SYSTEM_LINKS.filter((l) => l.category === 'policial-mg' || l.category === 'nacional-judicial').length;
  const osintLinksCount = SYSTEM_LINKS.length - systemsCount;

  const navItems: Array<{
    id: MainSection;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    badge?: string | number;
  }> = [
    { id: 'sistemas', label: 'Sistemas & MG', mobileLabel: 'Sistemas', icon: <Shield size={18} />, badge: systemsCount },
    { id: 'osint', label: 'Consultas OSINT', mobileLabel: 'OSINT', icon: <Radar size={18} />, badge: 'Ao vivo' },
    { id: 'fontes', label: 'Fontes Abertas', mobileLabel: 'Fontes', icon: <Globe size={18} />, badge: osintLinksCount },
    { id: 'contatos', label: 'Contatos Oficiais', mobileLabel: 'Contatos', icon: <BookUser size={18} />, badge: OFFICIAL_CONTACTS.length },
    { id: 'forense', label: 'Forense Local', mobileLabel: 'Forense', icon: <FlaskConical size={18} /> },
  ];

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Navegação principal">
        <div className="brand-header">
          <img src="./icon-192.png" alt="Investigator MG" className="brand-logo" />
          <div className="brand-text">
            <span className="brand-title">Investigator MG</span>
            <span className="brand-subtitle">OSINT &amp; Consultas v2.0</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Operacional</div>
          {navItems.map((item) => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              className={`nav-item ${section === item.id ? 'active' : ''}`}
              onClick={() => setSection(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}

          <div className="nav-section-label">Aplicativo</div>
          <button
            id="nav-sobre"
            className={`nav-item ${section === 'sobre' ? 'active' : ''}`}
            onClick={() => setSection('sobre')}
          >
            <Info size={18} />
            <span>Instalar, Pix &amp; Privacidade</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          {installPrompt && (
            <button className="btn btn-primary btn-sm" onClick={() => void triggerInstall()}>
              <Download size={14} /> Instalar App (PWA)
            </button>
          )}
          <div className="sidebar-meta">
            Web App multiplataforma (iOS, Android e Desktop). Zero coleta de dados.
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-mobile-brand" onClick={() => setSection('sistemas')}>
            <img src="./icon-192.png" alt="Investigator MG" className="brand-logo" />
            <span className="brand-title">Investigator</span>
          </div>

          <div className="global-search-box">
            <Search size={16} className="global-search-icon" />
            <input
              ref={searchInputRef}
              id="global-search-input"
              type="text"
              className="global-search-input"
              placeholder="Buscar sistema, contato ou colar CNPJ, IP, CEP, domínio..."
              value={globalQuery}
              onChange={(e) => setGlobalQuery(e.target.value)}
            />
            {globalQuery ? (
              <button
                type="button"
                aria-label="Limpar busca"
                onClick={() => setGlobalQuery('')}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  display: 'flex',
                }}
              >
                <X size={15} />
              </button>
            ) : (
              <span className="search-kbd">Ctrl K</span>
            )}
          </div>

          <div className="topbar-actions">
            {installPrompt && (
              <button
                className="icon-btn accent hide-mobile"
                onClick={() => void triggerInstall()}
                title="Instalar no dispositivo"
              >
                <Download size={15} /> Instalar
              </button>
            )}
            <button
              id="theme-toggle-btn"
              className="icon-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
              aria-label="Alternar tema"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hide-mobile">{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
            </button>
            <button
              className="icon-btn"
              onClick={() => setSection('sobre')}
              title="Sobre, instalação iPhone e privacidade"
              aria-label="Sobre e instalação"
            >
              <Info size={16} />
            </button>
          </div>
        </header>

        <main className="content-wrap">
          {smartAction && (
            <div className="alert-box success" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <span>
                Indicador detectado na busca: <strong className="mono">{smartAction.value}</strong>
              </span>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => sendToOsint(smartAction.tab, smartAction.value)}
              >
                {smartAction.label} <ArrowRight size={14} />
              </button>
            </div>
          )}

          {section === 'sistemas' && (
            <SystemsCatalog
              mode="sistemas"
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              globalQuery={globalQuery}
            />
          )}

          {section === 'osint' && (
            <OsintWorkbench onCopy={handleCopy} externalQuery={externalOsint} />
          )}

          {section === 'fontes' && (
            <SystemsCatalog
              mode="fontes"
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              globalQuery={globalQuery}
            />
          )}

          {section === 'contatos' && (
            <ContactsDirectory onCopy={handleCopy} globalQuery={globalQuery} />
          )}

          {section === 'forense' && (
            <ForensicTools onCopy={handleCopy} onSendToOsint={sendToOsint} />
          )}

          {section === 'sobre' && (
            <AboutSection
              onCopy={handleCopy}
              canInstallPwa={Boolean(installPrompt)}
              onTriggerInstall={() => void triggerInstall()}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (iPhone / Android) */}
      <nav className="mobile-bottom-nav" aria-label="Menu inferior">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`mobile-nav-btn ${section === item.id ? 'active' : ''}`}
            onClick={() => setSection(item.id)}
          >
            {item.icon}
            <span>{item.mobileLabel}</span>
          </button>
        ))}
      </nav>

      {toastMsg && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={16} /> {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
