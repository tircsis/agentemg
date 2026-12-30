# Kit de Publicação — Google Play Console (`br.com.investigatormg`)

Guia pronto para copiar e colar na atualização do **Investigator MG 2.1** na Google Play Console, atendendo às políticas vigentes de **Apps Governamentais**, **Segurança de Dados**, **Pagamentos** e **Público-Alvo**.

---

## 1. Detalhes do App (Ficha da Loja)

### Nome do app (até 30 caracteres)
`Investigator MG — OSINT`

### Descrição curta (até 80 caracteres)
`Ferramenta independente de consultas OSINT, fontes abertas e contatos oficiais.`

### Descrição completa (pronta para colar — em conformidade com a política de Apps Governamentais)

```text
AVISO DE INDEPENDÊNCIA (NÃO GOVERNAMENTAL):
O Investigator MG é um aplicativo independente desenvolvido pela Tirc Sistemas e NÃO possui vínculo, patrocínio, afiliação ou representação oficial do Governo de Minas Gerais, da Polícia Civil de Minas Gerais (PCMG) ou de qualquer órgão governamental. O aplicativo apenas organiza atalhos para portais públicos/oficiais já existentes na internet e consultas em fontes abertas (OSINT).

O Investigator MG foi totalmente reformulado para oferecer uma central moderna de inteligência em fontes abertas (OSINT), utilitários forenses locais e acesso rápido a portais públicos e institucionais.

PRINCIPAIS RECURSOS:
• Acesso rápido em grade a portais públicos e institucionais (acesso a sistemas restritos requer credenciais próprias fornecidas pelos respectivos órgãos).
• Dossiê 360° e Consultas OSINT ao vivo: CNPJ e Quadro Societário (QSA), processos judiciais (API Pública DataJud/CNJ), CEP e mapas, GeoIP/ASN, RDAP/WHOIS e DNS, análise de DDD/telefone e validação offline de CPF, CNPJ e IMEI.
• Diretório de Contatos para Ofícios: base pesquisável de canais jurídicos/DPO de operadoras, instituições financeiras, plataformas digitais e telefones úteis de Minas Gerais.
• Laboratório Forense Local (100% no dispositivo, sem envio de arquivos a servidores): extrator de metadados EXIF/GPS de fotografias, gerador de hashes criptográficos (SHA-256, SHA-512 e SHA-1) para integridade digital, extrator de indicadores (IoC), conversor de timestamps/coordenadas e caderno local offline.
• Atualização contínua via Web: links, ferramentas OSINT e contatos são atualizados na nuvem sem precisar baixar novas versões constantemente.

FONTES OFICIAIS E PÚBLICAS UTILIZADAS:
• Receita Federal / Dados Abertos CNPJ (via BrasilAPI / MinhaReceita): https://dados.gov.br e https://brasilapi.com.br
• Base Nacional de Dados do Poder Judiciário (DataJud — CNJ): https://datajud-wiki.cnj.jus.br
• Banco Nacional de Medidas Penais e Prisões (BNMP — CNJ): https://portalbnmp.cnj.jus.br
• Portais públicos de Minas Gerais: https://www.mg.gov.br, https://www.tjmg.jus.br, https://portal.trf6.jus.br, https://transito.mg.gov.br, https://www.transparencia.mg.gov.br
• ANATEL (Prestadoras e Celular Legal): https://www.gov.br/anatel
• Registro.br / NIC.br (RDAP/WHOIS): https://registro.br
• Tribunal Superior Eleitoral (DivulgaCand): https://divulgacandcontas.tse.jus.br
• Open Knowledge Brasil (Querido Diário): https://queridodiario.ok.org.br

PRIVACIDADE:
O aplicativo não exige cadastro e não armazena dados de pesquisas ou arquivos do usuário em servidores próprios. Política de privacidade completa disponível em: https://tircsis.github.io/agentemg/privacidade.html
```

---

## 2. Adequações Obrigatórias no Google Play Console

| Seção no Play Console | O que preencher |
| :--- | :--- |
| **Declaração de apps de saúde** | Marcar **"Meu app não tem recursos de saúde"** e salvar. |
| **SDK Google Mobile Ads (GMA 20.5.0 sunset)** | **Resolvido automaticamente** ao subir o novo `.aab` (`versionCode 21`), que removeu completamente o SDK antigo do AdMob. |
| **API Level Android 15 / 16 (API 35 e 36)** | **Resolvido automaticamente** pelo novo `.aab` (`compileSdk 36` / `targetSdk 36`). |
| **Segurança de Dados (removida em 2022)** | Reenviar o formulário marcando: **Coleta dados do usuário?** `Não` • **Compartilha dados com terceiros?** `Não` • **Criptografia em trânsito?** `Sim` (HTTPS obrigatório). A recusa anterior de 2022 ocorreu porque o app antigo continha o SDK AdMob sem declarar coleta de ID de publicidade — agora sem AdMob, o formulário fica 100% consistente com o binário. |
| **Status de comerciante (DSA)** | Preencher em **Declaração de status de comerciante**: marque *"Fornecido por um comerciante"* se usar os dados empresariais da Tirc Sistemas (CNPJ) ou *"Não é fornecido por um comerciante"* se for uso pessoal sem fins comerciais. |
| **Política de Privacidade** | `https://tircsis.github.io/agentemg/privacidade.html` |
| **Apps Governamentais** | Marcar **"Não"** (não é um app oficial do governo). O aviso de não-afiliação e as fontes oficiais já estão destacados tanto na descrição acima quanto dentro do app (aba *Sobre* e `privacidade.html`). |
| **Anúncios (Ads)** | Marcar **"Não, meu app não contém anúncios"** (a v2.1 removeu SDKs de anúncios). |
| **Pagamentos / Doações (Pix)** | O cartão de apoio via Pix foi **ocultado automaticamente dentro do app Android** (`User-Agent: InvestigatorMG-Android`), mantendo conformidade total com a política de Pagamentos do Google Play (permanece ativo apenas na versão Web/PC/iPhone). |
| **Acesso ao App (App Access)** | Marcar **"Todas as funcionalidades estão disponíveis sem restrições"** e informar nas notas ao revisor: *"Todas as ferramentas OSINT, contatos e laboratório forense funcionam livremente sem login. Apenas os atalhos externos para portais institucionais (ex.: SIP, REDS, PCnet) abrem no navegador externo e exigem credencial do servidor público."* |
| **Público-Alvo e Classificação** | **18+ anos** (ferramenta profissional voltada a maiores de idade; nunca marcar público infantil). |
| **Ícone e Artes da Loja (`play-store/`)** | Subir o pacote completo gerado em `play-store/`: `icon-512x512.png` (`512×512`), `feature-graphic-1024x500.png` (`1024×500`), `phone-01..04` (`1080×1920`) e `tablet-01..02` (`1920×1080`). Todos sem brasões oficiais de polícia ou governo. |

---

## 3. Assinatura do `.aab` com a sua Chave da Play Store

Como `br.com.investigatormg` já está em produção na Play Store, o `.aab` precisa ser assinado com a **mesma chave de upload (`.jks`)** usada nas versões anteriores:

1. **Se você tem a chave `.jks` original no seu computador:**
   - Assine o arquivo `InvestigatorMG-v2.1.0-release-unsigned.aab` diretamente com `jarsigner`:
     ```bash
     jarsigner -verbose -sigalg SHA256withRSA -digestalg SHA-256 \
       -keystore SUA_CHAVE.jks \
       InvestigatorMG-v2.1.0-release-unsigned.aab \
       SEU_ALIAS
     ```
   - Ou crie `android/keystore.properties` (fora do git) com `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` e rode `bash android/build_aab.sh`.
2. **Se você perdeu a chave `.jks` antiga:**
   - No Google Play Console, acesse **Configuração → Integridade do app → Assinatura de apps do Google Play → Solicitar redefinição da chave de upload** (o Google permite trocar a chave de upload em poucos minutos/horas sem perder o app nem os usuários!).
3. **Confira o `versionCode`:**
   - Este build usa `versionCode 21` (`versionName "2.1.0"`). Confirme na Play Console se a versão atual em produção tem `versionCode` menor que `21`. Se for maior, basta ajustar em `android/app/build.gradle` e rodar `bash android/build_aab.sh`.
