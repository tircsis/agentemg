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

function getCategoryIcon(cat: SystemCategory) {
  switch (cat) {
    case 'policial-mg':
      return <Shield size={18} />;
    case 'nacional-judicial':
      return <Scale size={18} />;
    case 'osint-rede':
      return <Globe size={18} />;
    case 'osint-telecom':
      return <Radio size={18} />;
    case 'osint-cripto':
      return <Bitcoin size={18} />;
    case 'osint-identidade':
      return <UserSearch size={18} />;
    case 'osint-geoint':
      return <Map size={18} />;
    case 'osint-juridico':
      return <Briefcase size={18} />;
    case 'osint-veiculos':
      return <Plane size={18} />;
    case 'osint-referencia':
      return <BookOpen size={18} />;
  }
}

export const SystemsCatalog: React.FC<SystemsCatalogProps> = ({
  mode,
  favorites,
  onToggleFavorite,
  globalQuery,
}) => {
  const [selectedCat, setSelectedCat] = useState<'all' | SystemCategory>('all');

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

  const renderCard = (item: SystemLink) => {
    const isFav = favorites.includes(item.id);
    const iconTone =
      item.access === 'restrito'
        ? 'warn'
        : item.category === 'osint-rede' || item.category === 'osint-geoint'
        ? 'info'
        : '';
    return (
      <div className="system-card" key={item.id}>
        <div className="system-card-top">
          <div className={`system-icon-wrap ${iconTone}`}>
            {getCategoryIcon(item.category)}
          </div>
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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {mode === 'sistemas' ? 'Sistemas Policiais & MG' : 'Catálogo de Fontes Abertas (OSINT)'}
          </h1>
          <p className="page-desc">
            {mode === 'sistemas'
              ? 'Acesso rápido aos sistemas institucionais de Minas Gerais (SIP, REDS, PCnet, ISP, SEI, SIAD, Webmail), plataformas federais e portais judiciais de operadoras.'
              : 'Curadoria de plataformas externas de inteligência em fontes abertas: redes sociais, vazamentos, infraestrutura, ERBs, criptomoedas, satélite e transparência.'}
          </p>
        </div>
      </div>

      {pinnedFavorites.length > 0 && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Star size={16} style={{ color: 'var(--warn)' }} /> Acesso Rápido (Favoritos)
              <span className="section-count">{pinnedFavorites.length}</span>
            </h2>
          </div>
          <div className="systems-grid">{pinnedFavorites.map(renderCard)}</div>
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
                <div className="systems-grid">{items.map(renderCard)}</div>
              </section>
            );
          })
      )}
    </div>
  );
};
