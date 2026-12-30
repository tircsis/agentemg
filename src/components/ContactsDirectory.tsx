import React, { useState, useMemo } from 'react';
import {
  Mail,
  Phone,
  ExternalLink,
  Copy,
  FileText,
  Search,
  PhoneCall,
  Building,
} from 'lucide-react';
import {
  CONTACT_CATEGORIES,
  OFFICIAL_CONTACTS,
  USEFUL_PHONES,
  type OfficialContact,
} from '../data/contacts';

interface ContactsDirectoryProps {
  onCopy: (text: string, label?: string) => void;
  globalQuery: string;
}

export const ContactsDirectory: React.FC<ContactsDirectoryProps> = ({ onCopy, globalQuery }) => {
  const [localQuery, setLocalQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [showPhones, setShowPhones] = useState(false);

  const effectiveQuery = (localQuery || globalQuery).trim().toLowerCase();

  const filteredContacts = useMemo(() => {
    return OFFICIAL_CONTACTS.filter((c) => {
      if (selectedCat !== 'all' && c.categoria !== selectedCat) return false;
      if (!effectiveQuery) return true;
      const haystack = `${c.nome} ${c.categoria} ${c.tags} ${c.email} ${c.telefone} ${c.cnpj} ${c.extras}`.toLowerCase();
      return haystack.includes(effectiveQuery);
    });
  }, [selectedCat, effectiveQuery]);

  const copyFullContact = (c: OfficialContact) => {
    const lines = [
      `Instituição: ${c.nome}`,
      `Categoria: ${c.categoria}`,
      c.cnpj ? `CNPJ: ${c.cnpj}` : '',
      c.email ? `E-mail Ofícios: ${c.email}` : '',
      c.telefone ? `Telefone: ${c.telefone}` : '',
      c.portal ? `Portal Judicial: ${c.portal}` : '',
      c.extras ? `Observações: ${c.extras}` : '',
    ].filter(Boolean);
    onCopy(lines.join('\n'), `Ficha de ${c.nome} copiada!`);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Diretório de Contatos para Ofícios</h1>
          <p className="page-desc">
            Base unificada com {OFFICIAL_CONTACTS.length} instituições (operadoras, bancos, cripto, redes sociais, apps, provedores e fabricantes) e telefones úteis de Minas Gerais.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            id="toggle-useful-phones"
            className={`btn btn-sm ${showPhones ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowPhones((v) => !v)}
          >
            <PhoneCall size={14} /> {showPhones ? 'Voltar aos Ofícios' : `Telefones Úteis MG (${USEFUL_PHONES.length})`}
          </button>
        </div>
      </div>

      {showPhones ? (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              Telefones Úteis & Emergências — Minas Gerais
              <span className="section-count">{USEFUL_PHONES.length}</span>
            </h2>
          </div>
          <div className="phones-grid">
            {USEFUL_PHONES.map((p) => (
              <a
                key={p.nome}
                href={`tel:${p.numero.replace(/[^0-9]/g, '')}`}
                className="phone-card"
              >
                <div>
                  <div className="phone-name">{p.nome}</div>
                  <div className="phone-sub">{p.detalhe}</div>
                </div>
                <span className="phone-number">{p.numero}</span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="input-row">
            <div style={{ position: 'relative', flex: 1 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 13,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                id="contacts-search-input"
                className="field-input"
                style={{ width: '100%', paddingLeft: 38 }}
                placeholder="Pesquisar instituição, banco, operadora, CNPJ ou e-mail (ex: Nubank, Binance, Vivo, Uber, WhatsApp)..."
                value={localQuery}
                onChange={(e) => setLocalQuery(e.target.value)}
              />
            </div>
            <a
              className="btn btn-secondary"
              target="_blank"
              rel="noreferrer"
              href="https://sistemas.anatel.gov.br/stel/consultas/ListaPrestadorasLocalidade/tela.asp?pNumServico=045"
            >
              <ExternalLink size={15} /> Provedores ANATEL
            </a>
          </div>

          <div className="pill-bar">
            <button
              className={`pill-btn ${selectedCat === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCat('all')}
            >
              Todas ({OFFICIAL_CONTACTS.length})
            </button>
            {CONTACT_CATEGORIES.map((cat) => {
              const count = OFFICIAL_CONTACTS.filter((c) => c.categoria === cat).length;
              return (
                <button
                  key={cat}
                  className={`pill-btn ${selectedCat === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCat(cat)}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          <div className="section-header">
            <span className="section-count">
              Exibindo {filteredContacts.length} de {OFFICIAL_CONTACTS.length} registros
            </span>
          </div>

          <div className="contacts-grid">
            {filteredContacts.map((c) => (
              <article className="contact-card" key={c.id}>
                <div className="contact-header">
                  <h3 className="contact-name">{c.nome}</h3>
                  <span className="tag-chip">{c.categoria.split(',')[0].split('/')[0].trim()}</span>
                </div>

                <div className="contact-rows">
                  {c.email && (
                    <div className="contact-row">
                      <Mail size={14} />
                      <span className="mono" style={{ fontSize: 12.5 }}>{c.email}</span>
                    </div>
                  )}
                  {c.telefone && (
                    <div className="contact-row">
                      <Phone size={14} />
                      <span className="mono" style={{ fontSize: 12.5 }}>{c.telefone}</span>
                    </div>
                  )}
                  {c.cnpj && (
                    <div className="contact-row">
                      <Building size={14} />
                      <span className="mono" style={{ fontSize: 12.5 }}>CNPJ: {c.cnpj}</span>
                    </div>
                  )}
                  {c.extras && (
                    <div className="contact-row">
                      <FileText size={14} />
                      <span style={{ fontSize: 12.5 }}>{c.extras}</span>
                    </div>
                  )}
                </div>

                <div className="contact-actions">
                  {c.email && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onCopy(c.email, `E-mail de ${c.nome} copiado!`)}
                    >
                      <Copy size={13} /> E-mail
                    </button>
                  )}
                  {c.cnpj && (
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onCopy(c.cnpj, `CNPJ de ${c.nome} copiado!`)}
                    >
                      <Copy size={13} /> CNPJ
                    </button>
                  )}
                  {c.portal && (
                    <a
                      className="btn btn-primary btn-sm"
                      href={c.portal}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={13} /> Portal
                    </a>
                  )}
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => copyFullContact(c)}
                  >
                    <Copy size={13} /> Ficha
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
