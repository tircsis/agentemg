import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Laptop,
  ShieldAlert,
  Copy,
  HeartHandshake,
  CheckCircle2,
  Download,
  Cloud,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import qrDonationImg from '../assets/qrcode_donation.jpeg';
import { getWorkerUrl, setWorkerUrl, testWorkerHealth } from '../services/osintApi';

interface AboutSectionProps {
  onCopy: (text: string, label?: string) => void;
  canInstallPwa: boolean;
  onTriggerInstall: () => void;
}

const PIX_CNPJ = '47.754.121/0001-92';
const PIX_RAW = '47754121000192';

export const AboutSection: React.FC<AboutSectionProps> = ({
  onCopy,
  canInstallPwa,
  onTriggerInstall,
}) => {
  const [workerInput, setWorkerInput] = useState(() => getWorkerUrl());
  const [workerStatus, setWorkerStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle');
  const [workerVersion, setWorkerVersion] = useState('');

  useEffect(() => {
    const current = getWorkerUrl();
    if (current) {
      setWorkerStatus('testing');
      void testWorkerHealth(current).then((res) => {
        if (res.ok) {
          setWorkerStatus('ok');
          setWorkerVersion(res.version || '2.1');
        } else {
          setWorkerStatus('error');
        }
      });
    }
  }, []);

  const handleSaveWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = workerInput.trim().replace(/\/+$/, '');
    setWorkerUrl(cleaned);
    if (!cleaned) {
      setWorkerStatus('idle');
      setWorkerVersion('');
      return;
    }
    setWorkerStatus('testing');
    const res = await testWorkerHealth(cleaned);
    if (res.ok) {
      setWorkerStatus('ok');
      setWorkerVersion(res.version || '2.1');
    } else {
      setWorkerStatus('error');
    }
  };

  const isAndroidPlayApp =
    typeof navigator !== 'undefined' && navigator.userAgent.includes('InvestigatorMG-Android');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sobre o Investigator MG &amp; Instalação</h1>
          <p className="page-desc">
            Versão Web/PWA 2.1 — desenhada para funcionar em iPhone, Android e PC com atualizações instantâneas sem depender de novas compilações na loja.
          </p>
        </div>
      </div>

      <div className="alert-box warn" style={{ marginBottom: 20 }}>
        <ShieldAlert size={19} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>Aviso de Independência e Fontes Oficiais:</strong> O <strong>Investigator MG</strong> é uma
          ferramenta independente desenvolvida pela <strong>Tirc Sistemas</strong> e <strong>não</strong> possui
          vínculo oficial, patrocínio ou representação governamental da Polícia Civil de Minas Gerais, do Governo de
          Minas Gerais ou de qualquer órgão público. O aplicativo apenas organiza atalhos para portais públicos/oficiais
          já existentes na internet e consultas abertas (OSINT).
        </div>
      </div>

      {/* Cloudflare Worker OSINT Engine Config */}
      <div className="tool-panel" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Cloud size={20} style={{ color: 'var(--accent-ink)' }} />
            <h2 className="tool-panel-title">Motor OSINT Edge (Cloudflare Worker)</h2>
          </div>
          {workerStatus === 'ok' && (
            <span className="tag-chip open">Conectado • v{workerVersion}</span>
          )}
          {workerStatus === 'testing' && (
            <span className="tag-chip"><Loader2 size={11} className="spin" style={{ marginRight: 5 }} /> Verificando...</span>
          )}
          {workerStatus === 'error' && (
            <span className="tag-chip restricted">Inacessível</span>
          )}
          {workerStatus === 'idle' && (
            <span className="tag-chip">Modo Direto (sem Worker)</span>
          )}
        </div>
        <p style={{ margin: '0 0 12px', fontSize: 13.5, color: 'var(--text-secondary)' }}>
          Conecta consultas sem bloqueio de CORS diretamente no navegador: <strong>DataJud CNJ</strong> (capa e movimentações de processos em 90+ tribunais), <strong>varredura de @username em 12 plataformas</strong>, <strong>subdomínios crt.sh</strong> e proxy <strong>Querido Diário / Hudson Rock</strong>.
        </p>
        <form className="input-row" style={{ marginBottom: 6 }} onSubmit={(e) => void handleSaveWorker(e)}>
          <input
            id="worker-url-input"
            className="field-input mono"
            placeholder="https://investigator-mg-osint.<seu-subdominio>.workers.dev"
            value={workerInput}
            onChange={(e) => setWorkerInput(e.target.value)}
          />
          <button id="worker-save-btn" type="submit" className="btn btn-primary">
            Testar &amp; Salvar
          </button>
        </form>
        {workerStatus === 'error' && (
          <div className="alert-box error" style={{ marginTop: 10, marginBottom: 0 }}>
            <AlertCircle size={16} /> <span>Não foi possível alcançar <code>/api/health</code> nesta URL. Verifique se o Worker foi publicado.</span>
          </div>
        )}
      </div>

      <div className="about-grid" style={{ marginBottom: 20 }}>
        <div className="tool-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Smartphone size={20} style={{ color: 'var(--accent-ink)' }} />
            <h2 className="tool-panel-title">Instalar no iPhone (iOS / Safari)</h2>
          </div>
          <ol style={{ margin: '8px 0 0', paddingLeft: 20, color: 'var(--text-secondary)', fontSize: 13.5, lineHeight: 1.7 }}>
            <li>Abra este endereço no navegador <strong>Safari</strong> do iPhone ou iPad.</li>
            <li>Toque no ícone de <strong>Compartilhar</strong> (quadrado com seta para cima na barra inferior).</li>
            <li>Role e toque em <strong>“Adicionar à Tela de Início”</strong>.</li>
            <li>Confirme em <strong>Adicionar</strong> — o ícone do Investigator MG abrirá em tela cheia como aplicativo nativo e sempre atualizado.</li>
          </ol>
        </div>

        <div className="tool-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Laptop size={20} style={{ color: 'var(--accent-ink)' }} />
            <h2 className="tool-panel-title">Instalar no Android ou PC</h2>
          </div>
          <p style={{ margin: '6px 0 14px', color: 'var(--text-secondary)', fontSize: 13.5 }}>
            No Chrome, Edge ou Brave (Android, Windows, macOS ou Linux), você pode instalar como aplicativo PWA ou usar o app da Play Store (atualizado automaticamente via Web).
          </p>
          {canInstallPwa ? (
            <button className="btn btn-primary" onClick={onTriggerInstall}>
              <Download size={16} /> Instalar Aplicativo Agora
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--accent-ink)' }}>
              <CheckCircle2 size={16} />
              <span>Use o menu do navegador (“Instalar app” / “Adicionar à tela inicial”).</span>
            </div>
          )}
        </div>

        {!isAndroidPlayApp && (
          <div className="tool-panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <HeartHandshake size={20} style={{ color: 'var(--accent-ink)' }} />
              <h2 className="tool-panel-title">Apoie este Projeto</h2>
            </div>
            <p style={{ margin: '4px 0 12px', color: 'var(--text-secondary)', fontSize: 13.5 }}>
              O Investigator MG é mantido gratuitamente. Caso queira incentivar novas ferramentas e a atualização constante da base de contatos, contribua com qualquer valor via Pix:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <img
                src={qrDonationImg}
                alt="QR Code Pix de apoio ao projeto Investigator MG"
                className="qr-image"
              />
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onCopy(PIX_RAW, 'Chave Pix (CNPJ) copiada!')}
              >
                <Copy size={14} /> Chave Pix CNPJ: <span className="mono">{PIX_CNPJ}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="tool-panel legal-text">
        <h2 className="tool-panel-title" style={{ marginBottom: 12 }}>
          Política de Privacidade e Termos de Uso
        </h2>
        <p>
          Este serviço é fornecido pela <strong>Tirc Sistemas</strong> sem custo e destina-se ao uso como ferramenta
          de produtividade, consulta de fontes abertas (OSINT) e acesso rápido a portais públicos e institucionais.
        </p>

        <h3>1. Coleta e Armazenamento de Dados</h3>
        <p>
          O Investigator MG <strong>não coleta, não armazena em servidor e não compartilha</strong> dados pessoais de
          usuários, consultas realizadas, arquivos analisados ou anotações. Ferramentas como Extrator EXIF, Gerador de
          Hash (SHA-256/512), Extrator de Indicadores, Validadores, Favoritos e Caderno de Diligências executam 100%
          localmente no navegador do usuário.
        </p>

        <h3>2. Consultas a APIs Públicas e Links de Terceiros</h3>
        <p>
          As consultas ao vivo (CNPJ, CEP, IP, RDAP/WHOIS, DNS e Bancos) são feitas diretamente do dispositivo do
          usuário para APIs públicas de terceiros (BrasilAPI, MinhaReceita, ViaCEP, Registro.br RDAP, RDAP.org,
          Cloudflare DoH e ipwho.is). Da mesma forma, ao abrir portais externos (como SIP, REDS, PCnet, INFOSEG ou
          serviços OSINT), o usuário passa a estar sujeito às políticas de privacidade e autenticação de cada órgão ou
          site de destino.
        </p>

        <h3>3. Responsabilidade de Uso</h3>
        <p>
          O acesso a sistemas restritos (como SIP, REDS, PCnet, INFOSEG, Córtex, PortalJud, InfoGuard e Vigia) exige
          credenciais institucionais válidas concedidas exclusivamente às autoridades competentes. O uso das informações
          públicas deve respeitar a LGPD (Lei nº 13.709/2018) e a legislação processual penal vigente.
        </p>

        <h3>4. Contato e Atualizações</h3>
        <p>
          Dúvidas, correções de contatos para ofícios ou sugestões podem ser encaminhadas à Tirc Sistemas. Esta
          política entrou em vigor em sua versão 2.0 (2026) e pode ser atualizada diretamente na plataforma web.
        </p>
      </div>
    </div>
  );
};
