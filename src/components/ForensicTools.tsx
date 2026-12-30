import React, { useState, useRef } from 'react';
import {
  Camera,
  FileCheck2,
  ScanText,
  Clock,
  NotebookPen,
  Upload,
  Copy,
  MapPin,
  ExternalLink,
  Trash2,
  Download,
  Plus,
  ShieldAlert,
} from 'lucide-react';
import { parseImageExif, computeFileHashes, type ExifData } from '../utils/exif';
import { decimalToDMS, extractIndicators } from '../utils/validators';
import type { OsintSubTab } from './OsintWorkbench';

interface ForensicToolsProps {
  onCopy: (text: string, label?: string) => void;
  onSendToOsint: (tab: OsintSubTab, value: string) => void;
}

interface DiligenceNote {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

const NOTES_STORAGE_KEY = 'investigator_mg_notes_v2';

type ForensicSubTab = 'exif' | 'hash' | 'ioc' | 'converters' | 'notes';

export const ForensicTools: React.FC<ForensicToolsProps> = ({ onCopy, onSendToOsint }) => {
  const [subTab, setSubTab] = useState<ForensicSubTab>('exif');

  // EXIF
  const [exifData, setExifData] = useState<ExifData | null>(null);
  const [exifPreview, setExifPreview] = useState<string>('');
  const exifInputRef = useRef<HTMLInputElement>(null);

  // Hash
  const [hashFileInfo, setHashFileInfo] = useState<{
    name: string;
    size: number;
    type: string;
    timestamp: string;
    sha256: string;
    sha512: string;
    sha1: string;
  } | null>(null);
  const [hashLoading, setHashLoading] = useState(false);
  const hashInputRef = useRef<HTMLInputElement>(null);

  // IoC Extractor
  const [rawText, setRawText] = useState('');

  // Converters
  const [epochInput, setEpochInput] = useState(String(Math.floor(Date.now() / 1000)));
  const [latInput, setLatInput] = useState('-19.9191');
  const [lonInput, setLonInput] = useState('-43.9386');
  const [b64Input, setB64Input] = useState('');
  const [b64Output, setB64Output] = useState('');

  // Local Notes
  const [notes, setNotes] = useState<DiligenceNote[]>(() => {
    try {
      const saved = localStorage.getItem(NOTES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as DiligenceNote[]) : [];
    } catch {
      return [];
    }
  });
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const persistNotes = (next: DiligenceNote[]) => {
    setNotes(next);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  async function handleExifFile(file?: File) {
    if (!file) return;
    if (exifPreview) URL.revokeObjectURL(exifPreview);
    setExifPreview(URL.createObjectURL(file));
    const parsed = await parseImageExif(file);
    setExifData(parsed);
  }

  async function handleHashFile(file?: File) {
    if (!file) return;
    setHashLoading(true);
    try {
      const hashes = await computeFileHashes(file);
      setHashFileInfo({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        timestamp: new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }) + ' (BRT)',
        ...hashes,
      });
    } finally {
      setHashLoading(false);
    }
  }

  const iocs = rawText.trim() ? extractIndicators(rawText) : null;
  const totalIocs = iocs
    ? iocs.ips.length +
      iocs.emails.length +
      iocs.urls.length +
      iocs.cpfs.length +
      iocs.cnpjs.length +
      iocs.phones.length +
      iocs.btcWallets.length +
      iocs.ethWallets.length
    : 0;

  const parsedEpochDate = (() => {
    const num = Number(epochInput.trim());
    if (!Number.isFinite(num) || !epochInput.trim()) return null;
    const ms = epochInput.trim().length > 11 ? num : num * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  })();

  const parsedLat = Number(latInput.replace(',', '.'));
  const parsedLon = Number(lonInput.replace(',', '.'));
  const validCoords =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLon) &&
    Math.abs(parsedLat) <= 90 &&
    Math.abs(parsedLon) <= 180;

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() && !noteBody.trim()) return;
    const item: DiligenceNote = {
      id: `n-${Date.now()}`,
      title: noteTitle.trim() || 'Anotação de Diligência',
      body: noteBody.trim(),
      createdAt: new Date().toLocaleString('pt-BR'),
    };
    persistNotes([item, ...notes]);
    setNoteTitle('');
    setNoteBody('');
  };

  const exportNotes = () => {
    const content = notes
      .map((n) => `=== ${n.title} (${n.createdAt}) ===\n${n.body}\n`)
      .join('\n----------------------------------------\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diligencias-investigator-mg-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Laboratório Forense Local</h1>
          <p className="page-desc">
            Processamento 100% local no seu aparelho — nenhum arquivo, foto ou anotação sai do navegador.
          </p>
        </div>
      </div>

      <div className="forensic-hub-grid" role="tablist" aria-label="Ferramentas Forenses">
        <button
          id="forensic-tab-exif"
          type="button"
          className={`hub-tile ${subTab === 'exif' ? 'active' : ''}`}
          style={{ '--tile-idx': 0 } as React.CSSProperties}
          onClick={() => setSubTab('exif')}
        >
          <div className="hub-tile-icon"><Camera size={17} /></div>
          <div className="hub-tile-text">
            <span className="hub-tile-title">EXIF &amp; GPS</span>
            <span className="hub-tile-sub">Metadados de fotos</span>
          </div>
        </button>
        <button
          id="forensic-tab-hash"
          type="button"
          className={`hub-tile ${subTab === 'hash' ? 'active' : ''}`}
          style={{ '--tile-idx': 1 } as React.CSSProperties}
          onClick={() => setSubTab('hash')}
        >
          <div className="hub-tile-icon"><FileCheck2 size={17} /></div>
          <div className="hub-tile-text">
            <span className="hub-tile-title">Hash Custódia</span>
            <span className="hub-tile-sub">SHA-256 / SHA-512</span>
          </div>
        </button>
        <button
          id="forensic-tab-ioc"
          type="button"
          className={`hub-tile ${subTab === 'ioc' ? 'active' : ''}`}
          style={{ '--tile-idx': 2 } as React.CSSProperties}
          onClick={() => setSubTab('ioc')}
        >
          <div className="hub-tile-icon"><ScanText size={17} /></div>
          <div className="hub-tile-text">
            <span className="hub-tile-title">Extrator IoC</span>
            <span className="hub-tile-sub">IP, CPF, CNPJ, Tel</span>
          </div>
        </button>
        <button
          id="forensic-tab-converters"
          type="button"
          className={`hub-tile ${subTab === 'converters' ? 'active' : ''}`}
          style={{ '--tile-idx': 3 } as React.CSSProperties}
          onClick={() => setSubTab('converters')}
        >
          <div className="hub-tile-icon"><Clock size={17} /></div>
          <div className="hub-tile-text">
            <span className="hub-tile-title">Conversores</span>
            <span className="hub-tile-sub">Epoch, Geo, Base64</span>
          </div>
        </button>
        <button
          id="forensic-tab-notes"
          type="button"
          className={`hub-tile ${subTab === 'notes' ? 'active' : ''}`}
          style={{ '--tile-idx': 4 } as React.CSSProperties}
          onClick={() => setSubTab('notes')}
        >
          <div className="hub-tile-icon"><NotebookPen size={17} /></div>
          <div className="hub-tile-text">
            <span className="hub-tile-title">Caderno ({notes.length})</span>
            <span className="hub-tile-sub">Anotações locais</span>
          </div>
        </button>
      </div>

      {/* ==================== EXIF ==================== */}
      {subTab === 'exif' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Extrator de Metadados EXIF e GPS</h2>
              <p className="tool-panel-subtitle">
                Inspecione câmera, data/hora original e coordenadas GPS embutidas em fotos originais (JPEG).
              </p>
            </div>
          </div>

          <input
            ref={exifInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={(e) => void handleExifFile(e.target.files?.[0])}
          />
          <div
            className="dropzone"
            onClick={() => exifInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleExifFile(e.dataTransfer.files?.[0]);
            }}
          >
            <Upload size={26} style={{ color: 'var(--accent-ink)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600 }}>Clique ou arraste uma fotografia para analisar localmente</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
              A imagem nunca é enviada à internet — leitura binária feita diretamente no dispositivo.
            </div>
          </div>

          {exifData && (
            <div style={{ marginTop: 18 }}>
              {exifData.note && (
                <div className="alert-box warn">
                  <ShieldAlert size={17} /> <span>{exifData.note}</span>
                </div>
              )}

              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">Arquivo</div>
                  <div className="result-v mono">{exifData.fileName}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Dimensões / Tamanho</div>
                  <div className="result-v mono">
                    {exifData.width && exifData.height ? `${exifData.width}×${exifData.height}px` : '—'} •{' '}
                    {(exifData.fileSize / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Fabricante / Câmera</div>
                  <div className="result-v">{[exifData.make, exifData.model].filter(Boolean).join(' ') || 'Não presente'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Data/Hora Original</div>
                  <div className="result-v mono">{exifData.dateTimeOriginal || exifData.dateTime || 'Não presente'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Software / Edição</div>
                  <div className="result-v">{exifData.software || 'Não informado'}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Coordenadas GPS</div>
                  <div className="result-v mono">
                    {exifData.latitude !== undefined && exifData.longitude !== undefined
                      ? `${exifData.latitude}, ${exifData.longitude}`
                      : 'Sem GPS embutido'}
                  </div>
                </div>
              </div>

              {exifData.latitude !== undefined && exifData.longitude !== undefined && (
                <div className="quick-links-bar">
                  <a
                    className="btn btn-primary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps?q=${exifData.latitude},${exifData.longitude}`}
                  >
                    <MapPin size={14} /> Abrir Localização no Google Maps
                  </a>
                  <a
                    className="btn btn-secondary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${exifData.latitude},${exifData.longitude}`}
                  >
                    <ExternalLink size={14} /> Street View
                  </a>
                  <a
                    className="btn btn-secondary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.suncalc.org/#/${exifData.latitude},${exifData.longitude},16/`}
                  >
                    <ExternalLink size={14} /> SunCalc (Sombras)
                  </a>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onCopy(`${exifData.latitude}, ${exifData.longitude}`, 'Coordenadas copiadas!')}
                  >
                    <Copy size={14} /> Copiar Coordenadas
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== HASH ==================== */}
      {subTab === 'hash' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Gerador de Hash Criptográfico (Cadeia de Custódia)</h2>
              <p className="tool-panel-subtitle">
                Gera SHA-256, SHA-512 e SHA-1 localmente (art. 158-A a 158-F do CPP / Lei 13.964/2019) com termo pronto para PCnet/SEI.
              </p>
            </div>
          </div>

          <input
            ref={hashInputRef}
            type="file"
            style={{ display: 'none' }}
            onChange={(e) => void handleHashFile(e.target.files?.[0])}
          />
          <div
            className="dropzone"
            onClick={() => hashInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleHashFile(e.dataTransfer.files?.[0]);
            }}
          >
            <FileCheck2 size={26} style={{ color: 'var(--accent-ink)', marginBottom: 8 }} />
            <div style={{ fontWeight: 600 }}>
              {hashLoading ? 'Calculando hashes criptográficos...' : 'Selecione ou arraste o arquivo de evidência (vídeo, áudio, PDF, print)'}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
              Cálculo via Web Crypto API nativa no navegador — zero upload.
            </div>
          </div>

          {hashFileInfo && (
            <div style={{ marginTop: 18 }}>
              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">Arquivo</div>
                  <div className="result-v mono">{hashFileInfo.name}</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Tamanho Exato</div>
                  <div className="result-v mono">{hashFileInfo.size.toLocaleString('pt-BR')} bytes</div>
                </div>
                <div className="result-kv">
                  <div className="result-k">Data/Hora da Verificação</div>
                  <div className="result-v mono">{hashFileInfo.timestamp}</div>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div className="result-k">SHA-256 (Padrão Forense)</div>
                <div className="code-block">{hashFileInfo.sha256}</div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="result-k">SHA-512</div>
                <div className="code-block">{hashFileInfo.sha512}</div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="result-k">SHA-1</div>
                <div className="code-block">{hashFileInfo.sha1}</div>
              </div>

              <div className="quick-links-bar">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const report = [
                      'REGISTRO DE INTEGRIDADE DIGITAL (HASH CRIPTOGRÁFICO)',
                      `Arquivo: ${hashFileInfo.name}`,
                      `Tamanho: ${hashFileInfo.size} bytes`,
                      `Tipo MIME: ${hashFileInfo.type}`,
                      `Data/Hora do Cálculo: ${hashFileInfo.timestamp}`,
                      `SHA-256: ${hashFileInfo.sha256}`,
                      `SHA-512: ${hashFileInfo.sha512}`,
                      `SHA-1:   ${hashFileInfo.sha1}`,
                    ].join('\n');
                    onCopy(report, 'Termo de integridade copiado!');
                  }}
                >
                  <Copy size={14} /> Copiar Termo para PCnet / SEI
                </button>
                <a
                  className="btn btn-secondary btn-sm"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://www.virustotal.com/gui/file/${hashFileInfo.sha256}`}
                >
                  <ExternalLink size={14} /> Verificar Hash no VirusTotal
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== IOC EXTRACTOR ==================== */}
      {subTab === 'ioc' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Extrator Automático de Indicadores (IoC)</h2>
              <p className="tool-panel-subtitle">
                Cole um trecho de REDS, resposta de ofício, e-mail ou conversa — o sistema extrai IPs, e-mails, URLs, CPFs, CNPJs, telefones e carteiras cripto.
              </p>
            </div>
          </div>

          <textarea
            id="ioc-textarea"
            className="field-textarea mono"
            placeholder="Cole aqui qualquer texto bruto contendo IPs, telefones, CNPJs, e-mails, URLs ou carteiras Bitcoin/Ethereum..."
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
          />

          {iocs && totalIocs > 0 && (
            <div className="contacts-grid" style={{ marginTop: 16 }}>
              {iocs.ips.length > 0 && (
                <div className="result-kv">
                  <div className="result-k">Endereços IP ({iocs.ips.length})</div>
                  {iocs.ips.map((ip) => (
                    <div key={ip} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <span className="mono" style={{ wordBreak: 'break-all' }}>{ip}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSendToOsint('ip', ip)}>
                        GeoIP
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {iocs.cnpjs.length > 0 && (
                <div className="result-kv">
                  <div className="result-k">CNPJs ({iocs.cnpjs.length})</div>
                  {iocs.cnpjs.map((c) => (
                    <div key={c} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <span className="mono" style={{ wordBreak: 'break-all' }}>{c}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSendToOsint('cnpj', c)}>
                        Consultar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {iocs.phones.length > 0 && (
                <div className="result-kv">
                  <div className="result-k">Telefones ({iocs.phones.length})</div>
                  {iocs.phones.map((p) => (
                    <div key={p} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <span className="mono" style={{ wordBreak: 'break-all' }}>{p}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSendToOsint('phone', p)}>
                        Analisar
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {iocs.emails.length > 0 && (
                <div className="result-kv">
                  <div className="result-k">E-mails ({iocs.emails.length})</div>
                  {iocs.emails.map((em) => (
                    <div key={em} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <span className="mono" style={{ fontSize: 12.5, wordBreak: 'break-all' }}>{em}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSendToOsint('dossie', em)}>
                        Dossiê 360°
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {iocs.cpfs.length > 0 && (
                <div className="result-kv">
                  <div className="result-k">CPFs ({iocs.cpfs.length})</div>
                  {iocs.cpfs.map((c) => (
                    <div key={c} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <span className="mono" style={{ wordBreak: 'break-all' }}>{c}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSendToOsint('dossie', c)}>
                        Dossiê 360°
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {iocs.urls.length > 0 && (
                <div className="result-kv">
                  <div className="result-k">URLs ({iocs.urls.length})</div>
                  {iocs.urls.map((u) => (
                    <div key={u} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 6 }}>
                      <span className="mono" style={{ fontSize: 12, wordBreak: 'break-all' }}>{u}</span>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSendToOsint('domain', u)}>
                        RDAP
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {(iocs.btcWallets.length > 0 || iocs.ethWallets.length > 0) && (
                <div className="result-kv">
                  <div className="result-k">Carteiras Cripto</div>
                  {[...iocs.btcWallets, ...iocs.ethWallets].map((w) => (
                    <div key={w} className="mono" style={{ fontSize: 12, marginTop: 5, wordBreak: 'break-all' }}>
                      {w}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== CONVERTERS ==================== */}
      {subTab === 'converters' && (
        <div className="about-grid">
          <div className="tool-panel">
            <h2 className="tool-panel-title" style={{ marginBottom: 6 }}>Unix Timestamp ↔ Horário de Brasília</h2>
            <p className="tool-panel-subtitle" style={{ marginBottom: 14 }}>
              Converta timestamps de logs de operadoras, Meta/WhatsApp e Google LERS.
            </p>
            <div className="input-row">
              <input
                className="field-input mono"
                value={epochInput}
                onChange={(e) => setEpochInput(e.target.value)}
                placeholder="Ex: 1700000000"
              />
              <button
                className="btn btn-secondary"
                onClick={() => setEpochInput(String(Math.floor(Date.now() / 1000)))}
              >
                Agora
              </button>
            </div>
            {parsedEpochDate && (
              <div className="result-grid">
                <div className="result-kv">
                  <div className="result-k">Brasília (UTC-3)</div>
                  <div className="result-v mono">
                    {parsedEpochDate.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
                  </div>
                </div>
                <div className="result-kv">
                  <div className="result-k">UTC / GMT (ISO)</div>
                  <div className="result-v mono">{parsedEpochDate.toISOString()}</div>
                </div>
              </div>
            )}
          </div>

          <div className="tool-panel">
            <h2 className="tool-panel-title" style={{ marginBottom: 6 }}>Coordenadas ERB / GPS</h2>
            <p className="tool-panel-subtitle" style={{ marginBottom: 14 }}>
              Converta latitude/longitude decimal para graus (DMS) e abra no Maps ou Street View.
            </p>
            <div className="input-row">
              <input
                className="field-input mono"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder="Latitude (ex: -19.9191)"
              />
              <input
                className="field-input mono"
                value={lonInput}
                onChange={(e) => setLonInput(e.target.value)}
                placeholder="Longitude (ex: -43.9386)"
              />
            </div>
            {validCoords && (
              <>
                <div className="result-kv">
                  <div className="result-k">Graus, Minutos e Segundos (DMS)</div>
                  <div className="result-v mono">
                    {decimalToDMS(parsedLat, true)} • {decimalToDMS(parsedLon, false)}
                  </div>
                </div>
                <div className="quick-links-bar">
                  <a
                    className="btn btn-primary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps?q=${parsedLat},${parsedLon}`}
                  >
                    <MapPin size={14} /> Google Maps
                  </a>
                  <a
                    className="btn btn-secondary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${parsedLat},${parsedLon}`}
                  >
                    <ExternalLink size={14} /> Street View
                  </a>
                  <a
                    className="btn btn-secondary btn-sm"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.suncalc.org/#/${parsedLat},${parsedLon},16/`}
                  >
                    <ExternalLink size={14} /> SunCalc
                  </a>
                </div>
              </>
            )}
          </div>

          <div className="tool-panel" style={{ gridColumn: '1 / -1' }}>
            <h2 className="tool-panel-title" style={{ marginBottom: 6 }}>Decodificador Base64 & URL</h2>
            <p className="tool-panel-subtitle" style={{ marginBottom: 12 }}>
              Decodifique parâmetros de links suspeitos, cabeçalhos ou payloads de golpes.
            </p>
            <textarea
              className="field-textarea mono"
              placeholder="Cole o texto codificado ou normal aqui..."
              value={b64Input}
              onChange={(e) => setB64Input(e.target.value)}
            />
            <div className="quick-links-bar" style={{ borderTop: 'none', paddingTop: 10 }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  try {
                    setB64Output(decodeURIComponent(escape(atob(b64Input.trim()))));
                  } catch {
                    setB64Output('Erro: texto não é um Base64 válido.');
                  }
                }}
              >
                Decodificar Base64
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  try {
                    setB64Output(btoa(unescape(encodeURIComponent(b64Input))));
                  } catch {
                    setB64Output('Erro ao codificar Base64.');
                  }
                }}
              >
                Codificar Base64
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  try {
                    setB64Output(decodeURIComponent(b64Input));
                  } catch {
                    setB64Output('Erro ao decodificar URL.');
                  }
                }}
              >
                URL Decode
              </button>
            </div>
            {b64Output && (
              <div style={{ marginTop: 12 }}>
                <div className="code-block">{b64Output}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== LOCAL NOTES ==================== */}
      {subTab === 'notes' && (
        <div className="tool-panel">
          <div className="tool-panel-header">
            <div>
              <h2 className="tool-panel-title">Caderno Rápido de Diligências (Offline)</h2>
              <p className="tool-panel-subtitle">
                Armazenado exclusivamente no navegador deste dispositivo (localStorage). Exporte ou apague tudo a qualquer momento.
              </p>
            </div>
            {notes.length > 0 && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={exportNotes}>
                  <Download size={14} /> Exportar .TXT
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    if (window.confirm('Apagar todas as anotações locais deste dispositivo?')) {
                      persistNotes([]);
                    }
                  }}
                >
                  <Trash2 size={14} /> Limpar Tudo
                </button>
              </div>
            )}
          </div>

          <form onSubmit={addNote} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              id="note-title-input"
              className="field-input"
              placeholder="Título / Nº REDS ou Inquérito (ex: Diligência estelionato PIX)"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
            />
            <textarea
              id="note-body-input"
              className="field-textarea"
              placeholder="Anote placas, IPs, telefones, horários, endereços ou observações de campo..."
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
            />
            <div>
              <button id="note-add-btn" type="submit" className="btn btn-primary">
                <Plus size={16} /> Salvar Anotação Local
              </button>
            </div>
          </form>

          {notes.length > 0 && (
            <div className="notes-list">
              {notes.map((n) => (
                <div className="note-item" key={n.id}>
                  <div className="note-item-head">
                    <span className="note-title">{n.title}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="note-date">{n.createdAt}</span>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onCopy(`${n.title}\n${n.body}`, 'Anotação copiada!')}
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => persistNotes(notes.filter((x) => x.id !== n.id))}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="note-body">{n.body}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
