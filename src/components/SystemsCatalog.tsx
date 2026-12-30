import React, { useState } from 'react';
import {
  Shield,
  Scale,
  Globe,
  Radio,
  Bitcoin,
  UserSearch,
  Map,
  Briefcase,
  Plane,
  BookOpen,
  Star,
  ExternalLink,
  Lock,
  LayoutGrid,
  List,
  Fingerprint,
  FileText,
  Mail,
  Building2,
  Car,
  Gavel,
  GraduationCap,
  Landmark,
  Radar,
  PhoneCall,
} from 'lucide-react';
import {
  SYSTEM_CATEGORIES,
  SYSTEM_LINKS,
  type SystemCategory,
  type SystemLink,
} from '../data/systems';

interface SystemsCatalogProps {
  mode: 'sistemas' | 'fontes';
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  globalQuery: string;
}

const VIEW_PREF_KEY = 'investigator_mg_view_mode_v2';

function getItemIcon(item: SystemLink, size = 19) {
  switch (item.id) {
    case 'sip':
      return <Fingerprint size={size} />;
    case 'reds':
    case 'delegacia-virtual':
    case 'sei-mg':
      return <FileText size={size} />;
    case 'pcnet':
      return <Briefcase size={size} />;
    case 'webmail-pcmg':
      return <Mail size={size} />;
    case 'detran-mg':
    case 'senatran':
      return <Car size={size} />;
    case 'cortex-mj':
    case 'infoseg':
      return <Radar size={size} />;
    case 'bnmp-cnj':
    case 'tjmg-consulta':
      return <Gavel size={size} />;
    case 'sisbajud':
    case 'tce-mg':
    case 'tse-contas':
      return <Landmark size={size} />;
    case 'ead-pcmg':
      return <GraduationCap size={size} />;
    case 'portaljud-vivo':
    case 'infoguard-tim':
    case 'vigia-claro':
    case 'anatel-prestadoras':
      return <PhoneCall size={size} />;
    case 'consulta-delegacia':
    case 'mg-gov':
    case 'portal-servidor-mg':
    case 'siad':
    case 'sisad':
    case 'sac24-mg':
      return <Building2 size={size} />;
    default:
      return getCategoryIcon(item.category, size);
  }
}

function getCategoryIcon(cat: SystemCategory, size = 19) {
  switch (cat) {
    case 'policial-mg':
      return <Shield size={size} />;
    case 'nacional-judicial':
      return <Scale size={size} />;
    case 'osint-rede':
      return <Globe size={size} />;
    case 'osint-telecom':
      return <Radio size={size} />;
    case 'osint-cripto':
      return <Bitcoin size={size} />;
    case 'osint-identidade':
      return <UserSearch size={size} />;
    case 'osint-geoint':
      return <Map size={size} />;
    case 'osint-juridico':
      return <Briefcase size={size} />;
    case 'osint-veiculos':
      return <Plane size={size} />;
    case 'osint-referencia':
      return <BookOpen size={size} />;
  }
}

function getCompactTitle(name: string): string {
  const byDash = name.split(' — ')[0];
  if (byDash.length > 13 && byDash.includes(' / ')) {
    return byDash.split(' / ')[0];
  }
  return byDash;
}

export const SystemsCatalog: React.FC<SystemsCatalogProps> = ({
  mode,
  favorites,
  onToggleFavorite,
  globalQuery,
}) => {
  const [selectedCat, setSelectedCat] = useState<'all' | SystemCategory>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(() => {
    try {
      const saved = localStorage.getItem(VIEW_PREF_KEY);
      if (saved === 'list' || saved === 'grid') return saved;
    } catch {
      // ignore
    }
    return 'grid';
  });

  const changeViewMode = (next: 'grid' | 'list') => {
    setViewMode(next);
    try {
      localStorage.setItem(VIEW_PREF_KEY, next);
    } catch {
      // ignore
    }
  };

  const categories = SYSTEM_CATEGORIES.filter((c) =>
    mode === 'sistemas' ? c.group === 'sistemas' : c.group === 'osint'
  );
  const allowedIds = new Set(categories.map((c) => c.id));

  const q = globalQuery.trim().toLowerCase();

  const matchingLinks = SYSTEM_LINKS.filter((item) => {
    if (!allowedIds.has(item.category)) return false;
    if (selectedCat !== 'all' && item.category !== selectedCat) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.shortDesc.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q)) ||
      (item.badge || '').toLowerCase().includes(q)
    );
  });

  const pinnedFavorites =
    mode === 'sistemas' && !q && selectedCat === 'all'
      ? SYSTEM_LINKS.filter((l) => favorites.includes(l.id))
      : [];

  const renderTile = (item: SystemLink, index: number) => {
    const isFav = favorites.includes(item.id);
    const iconTone =
      item.access === 'restrito'
        ? 'warn'
        : item.category === 'osint-rede' || item.category === 'osint-geoint'
        ? 'info'
        : '';

    return (
      <div
        className="system-tile"
        key={item.id}
        style={{ '--tile-idx': index } as React.CSSProperties}
      >
        <span
          className={`tile-access-dot ${item.access === 'restrito' ? 'restricted' : 'open'}`}
          title={item.access === 'restrito' ? 'Acesso Restrito (credencial institucional)' : 'Fonte Aberta'}
        >
          {item.access === 'restrito' ? <Lock size={9} /> : <Globe size={9} />}
          <span>{item.access === 'restrito' ? 'Restrito' : item.badge || 'Aberto'}</span>
        </span>

        <button
          type="button"
          className={`tile-fav-btn ${isFav ? 'starred' : ''}`}
          title={isFav ? 'Remover dos favoritos' : 'Fixar nos favoritos'}
          aria-label={isFav ? 'Remover dos favoritos' : 'Fixar nos favoritos'}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
        >
          <Star size={14} fill={isFav ? 'currentColor' : 'none'} />
        </button>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="system-tile-link"
          title={`${item.name} — ${item.shortDesc}`}
        >
          <div className={`tile-icon-medallion ${iconTone}`}>{getItemIcon(item, 20)}</div>
          <div className="tile-title">{getCompactTitle(item.name)}</div>
          <div className="tile-caption">{item.shortDesc}</div>
        </a>
      </div>
    );
  };

  const renderListCard = (item: SystemLink, index: number) => {
    const isFav = favorites.includes(item.id);
    const iconTone =
      item.access === 'restrito'
        ? 'warn'
        : item.category === 'osint-rede' || item.category === 'osint-geoint'
        ? 'info'
        : '';

    return (
      <div
        className="system-card"
        key={item.id}
        style={{ '--tile-idx': index } as React.CSSProperties}
      >
        <div className="system-card-top">
          <div className={`system-icon-wrap ${iconTone}`}>{getItemIcon(item, 18)}</div>
          <button
            type="button"
            className={`fav-btn ${isFav ? 'starred' : ''}`}
            title={isFav ? 'Remover dos favoritos' : 'Fixar nos favoritos'}
            aria-label={isFav ? 'Remover dos favoritos' : 'Fixar nos favoritos'}
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(item.id);
            }}
          >
            <Star size={16} fill={isFav ? 'currentColor' : 'none'} />
          </button>
        </div>

        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}
        >
          <div className="system-card-title">
            <span>{item.name}</span>
          </div>
          <div className="system-card-desc">{item.shortDesc}</div>
          <div className="system-card-footer">
            <span className={`tag-chip ${item.access === 'restrito' ? 'restricted' : 'open'}`}>
              {item.access === 'restrito' ? (
                <>
                  <Lock size={10} style={{ marginRight: 4 }} />
                  Acesso Restrito
                </>
              ) : (
                item.badge || 'Fonte Aberta'
              )}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Abrir <ExternalLink size={12} />
            </span>
          </div>
        </a>
      </div>
    );
  };

  const renderCollection = (items: SystemLink[]) =>
    viewMode === 'grid' ? (
      <div className="tiles-grid">{items.map((item, idx) => renderTile(item, idx))}</div>
    ) : (
      <div className="systems-grid">{items.map((item, idx) => renderListCard(item, idx))}</div>
    );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {mode === 'sistemas' ? 'Sistemas Policiais & MG' : 'Fontes Abertas (OSINT)'}
          </h1>
          <p className="page-desc">
            {mode === 'sistemas'
              ? 'Acesso rápido em grade aos sistemas de MG, plataformas federais e portais judiciais.'
              : 'Plataformas curadas de inteligência em fontes abertas por especialidade.'}
          </p>
        </div>

        <div className="view-switcher" role="group" aria-label="Modo de exibição">
          <button
            id="view-mode-grid"
            type="button"
            className={`view-switch-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => changeViewMode('grid')}
          >
            <LayoutGrid size={14} /> Grade
          </button>
          <button
            id="view-mode-list"
            type="button"
            className={`view-switch-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => changeViewMode('list')}
          >
            <List size={14} /> Detalhado
          </button>
        </div>
      </div>

      {pinnedFavorites.length > 0 && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Star size={15} style={{ color: 'var(--warn)' }} /> Acesso Rápido
              <span className="section-count">{pinnedFavorites.length}</span>
            </h2>
          </div>
          {renderCollection(pinnedFavorites)}
        </section>
      )}

      <div className="pill-bar" role="tablist" aria-label="Filtrar categoria">
        <button
          className={`pill-btn ${selectedCat === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCat('all')}
        >
          Todos ({SYSTEM_LINKS.filter((l) => allowedIds.has(l.category)).length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`pill-btn ${selectedCat === cat.id ? 'active' : ''}`}
            onClick={() => setSelectedCat(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {matchingLinks.length === 0 ? (
        <div className="alert-box info">
          <span>Nenhum sistema encontrado para "{globalQuery}". Limpe a busca ou troque a categoria.</span>
        </div>
      ) : (
        categories
          .filter((c) => selectedCat === 'all' || c.id === selectedCat)
          .map((cat) => {
            const items = matchingLinks.filter((l) => l.category === cat.id);
            if (items.length === 0) return null;
            return (
              <section className="section-block" key={cat.id}>
                <div className="section-header">
                  <h2 className="section-title">
                    {cat.label}
                    <span className="section-count">{items.length}</span>
                  </h2>
                </div>
                {renderCollection(items)}
              </section>
            );
          })
      )}
    </div>
  );
};
