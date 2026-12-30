export interface OfficialContact {
  id: string;
  nome: string;
  categoria: string;
  tags: string;
  email: string;
  telefone: string;
  cnpj: string;
  portal: string;
  extras: string;
}

export interface UsefulPhone {
  nome: string;
  numero: string;
  detalhe: string;
}

export const CONTACT_CATEGORIES: string[] = [
  "Aplicativos de Transporte, Delivery e Diversos",
  "Bancos, Criptomoedas e Pagamentos",
  "Conteúdo Adulto",
  "Fabricantes de Celulares",
  "Operadoras",
  "Outros",
  "Provedores de Email, Hospedagem e Internet",
  "Redes Sociais e Mensageria",
  "Varejo / E-commerce"
];

export const OFFICIAL_CONTACTS: OfficialContact[] = [
  {
    "id": "c-76",
    "nome": "99 Pop / Taxi",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo transporte 99",
    "email": "juridico@99app.com",
    "telefone": "(11) 96314-4719 / 0800-888-8999",
    "cnpj": "18.033.552/0001-61",
    "portal": "https://lert.didiglobal.com/BR",
    "extras": "CNPJ: 18.033.552/0001-61 | Plataforma: https://lert.didiglobal.com/BR"
  },
  {
    "id": "c-77",
    "nome": "Aiqfome",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "delivery",
    "email": "adhoc@aiqfome.com",
    "telefone": "",
    "cnpj": "09.186.786/0001-58",
    "portal": "",
    "extras": "CNPJ: 09.186.786/0001-58"
  },
  {
    "id": "c-78",
    "nome": "Airbnb",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo hospedagem airbnb",
    "email": "LEOinfo@airbnb.com, opt-out@airbnb.com",
    "telefone": "",
    "cnpj": "15.006.529/0001-44",
    "portal": "https://app.kodexglobal.com/airbnb/signin",
    "extras": "CNPJ: 15.006.529/0001-44 | Plataforma: https://app.kodexglobal.com/airbnb/signin"
  },
  {
    "id": "c-88",
    "nome": "Azul",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "companhia aerea transporte azul",
    "email": "contencioso.civel@voeazul.com.br",
    "telefone": "",
    "cnpj": "09.296.295/0001-60",
    "portal": "",
    "extras": "CNPJ: 09.296.295/0001-60"
  },
  {
    "id": "c-79",
    "nome": "BlaBlaCar",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo carona blablacar",
    "email": "blablasupport@blablacar.com",
    "telefone": "",
    "cnpj": "22.610.963/0001-20",
    "portal": "",
    "extras": "CNPJ: 22.610.963/0001-20"
  },
  {
    "id": "c-80",
    "nome": "Booking",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo hospedagem booking",
    "email": "luiza.falco@booking.com, customer.service@booking.com",
    "telefone": "(11) 3956-4000 / (21) 3958-1900",
    "cnpj": "10.625.931/0001-39",
    "portal": "",
    "extras": "CNPJ: 10.625.931/0001-39"
  },
  {
    "id": "c-81",
    "nome": "Buser",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo onibus buser",
    "email": "dpo@buser.com.br",
    "telefone": "",
    "cnpj": "26.680.704/0001-90",
    "portal": "",
    "extras": "CNPJ: 26.680.704/0001-90"
  },
  {
    "id": "c-82",
    "nome": "Ifood",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo delivery ifood",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://sira.ifood.com.br/",
    "extras": "Plataforma: https://sira.ifood.com.br/ | Fone: (11) 3634-3360"
  },
  {
    "id": "c-87",
    "nome": "Movida",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "transporte aluguel de carros movida",
    "email": "juridicocriminal@movida.com.br, fiscal.controladoria@movida.com.br",
    "telefone": "(11) 2377-7000",
    "cnpj": "07.976.147/0001-60",
    "portal": "",
    "extras": "CNPJ: 07.976.147/0001-60"
  },
  {
    "id": "c-83",
    "nome": "Netflix",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo streaming netflix",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://leportal.netflix.com/",
    "extras": "Plataforma: https://leportal.netflix.com/"
  },
  {
    "id": "c-84",
    "nome": "Rappi",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo delivery rappi",
    "email": "legal.br@rappi.com",
    "telefone": "(11) 3067-3414",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-85",
    "nome": "Spotify",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo streaming spotify",
    "email": "law-enforcement@spotify.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-86",
    "nome": "Uber / Uber Eats",
    "categoria": "Aplicativos de Transporte, Delivery e Diversos",
    "tags": "aplicativo transporte uber eats",
    "email": "lert@uber.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://lert.uber.com",
    "extras": "Plataforma: https://lert.uber.com | Fone: (11) 95439-9977"
  },
  {
    "id": "c-20",
    "nome": "99Pay",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamentos 99",
    "email": "correiobacen_cx@br.99app.com",
    "telefone": "",
    "cnpj": "24.313.102/0001-25",
    "portal": "",
    "extras": "CNPJ: 24.313.102/0001-25"
  },
  {
    "id": "c-21",
    "nome": "Adyen Latin America",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamentos",
    "email": "brazil@adyen.com, lgpd@adyen.com, dpo@adyen.com",
    "telefone": "(11) 3187-4315",
    "cnpj": "14.796.606/0001-90",
    "portal": "",
    "extras": "CNPJ: 14.796.606/0001-90"
  },
  {
    "id": "c-22",
    "nome": "Agibank",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco",
    "email": "oficios@agi.com.br",
    "telefone": "(81) 3198-0500",
    "cnpj": "10.664.513/0001-50",
    "portal": "",
    "extras": "CNPJ: 10.664.513/0001-50"
  },
  {
    "id": "c-23",
    "nome": "Ame Digital",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamento ame",
    "email": "pedro.hmartins@lasa.com.br, daniela.baker@b2wdigital.com, edison.alvares@lasa.com.br",
    "telefone": "(21) 98773-0078 / (21) 97615-5255",
    "cnpj": "32.778.350/0001-70",
    "portal": "",
    "extras": "CNPJ: 32.778.350/0001-70"
  },
  {
    "id": "c-24",
    "nome": "AQBank",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamentos",
    "email": "falecom.sp@aqbank.com.br",
    "telefone": "0800 770 0800",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-25",
    "nome": "Asaas",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamentos",
    "email": "financeiro@asaas.com.br",
    "telefone": "(11) 3230-0606 / (47) 3043-0062",
    "cnpj": "19.540.550/0001-21",
    "portal": "",
    "extras": "CNPJ: 19.540.550/0001-21"
  },
  {
    "id": "c-73",
    "nome": "Banco banQi / Casas Bahia",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco banqi casas bahia",
    "email": "demandajudicial.banqi@banqi.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-62",
    "nome": "Banco Bari",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco bari",
    "email": "oficiosjudiciais@bancobari.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-27",
    "nome": "Banco BMG",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco bmg",
    "email": "oficioscriminais@bancobmg.com.br, simba@bancobmg.com.br",
    "telefone": "(31) 2903-0000",
    "cnpj": "61.186.680/0001-74",
    "portal": "",
    "extras": "CNPJ: 61.186.680/0001-74"
  },
  {
    "id": "c-28",
    "nome": "Banco BS2",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco bs2",
    "email": "juridico.direcionamento@bancobs2.com.br, julia.machado@bancobs2.com.br",
    "telefone": "(31) 2103-7900",
    "cnpj": "71.027.866/0001-34",
    "portal": "",
    "extras": "CNPJ: 71.027.866/0001-34"
  },
  {
    "id": "c-26",
    "nome": "Banco Central do Brasil",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco central ccs bacen",
    "email": "",
    "telefone": "(61) 3414-2156",
    "cnpj": "00.038.166/0001-05",
    "portal": "https://protocolodigital.bcb.gov.br/protocolo/login/index.html",
    "extras": "CNPJ: 00.038.166/0001-05 | Plataforma: https://protocolodigital.bcb.gov.br/protocolo/login/index.html"
  },
  {
    "id": "c-74",
    "nome": "Banco Digimais",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco digimais",
    "email": "intimacoes@bancodigimais.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-29",
    "nome": "Banco do Brasil",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco brasil bb",
    "email": "cenopserv.oficioscwb@bb.com.br, ajure.terc.sp@bb.com.br, simba@bb.com.br",
    "telefone": "(61) 99291-6521 / (61) 99142-0073",
    "cnpj": "00.000.000/0001-91",
    "portal": "",
    "extras": "CNPJ: 00.000.000/0001-91"
  },
  {
    "id": "c-30",
    "nome": "Banco Inter",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco inter",
    "email": "oficios@bancointer.com.br, contadigital@bancointer.com.br, ouvidoria@bancointer.com.br",
    "telefone": "",
    "cnpj": "00.416.968/0001-01",
    "portal": "",
    "extras": "CNPJ: 00.416.968/0001-01"
  },
  {
    "id": "c-31",
    "nome": "Banco Itaú / ITI",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco itau iti",
    "email": "documento@itau-unibanco.com.br, itaujudicial@itau-unibanco.com.br, ellen.gazze@itauinibanco.com.br",
    "telefone": "(11) 2757-5088 / (11) 2757-3166",
    "cnpj": "60.701.190/0001-04",
    "portal": "",
    "extras": "CNPJ: 60.701.190/0001-04"
  },
  {
    "id": "c-32",
    "nome": "Banco Kanastra",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco",
    "email": "compliance@kanastra.com.br",
    "telefone": "",
    "cnpj": "49.288.113/0001-23",
    "portal": "",
    "extras": "CNPJ: 49.288.113/0001-23"
  },
  {
    "id": "c-33",
    "nome": "Banco Original",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco original",
    "email": "ordensjudiciais@original.com.br, juridico@original.com.br",
    "telefone": "0800-744-0744",
    "cnpj": "92.894.922/0001-08",
    "portal": "",
    "extras": "CNPJ: 92.894.922/0001-08"
  },
  {
    "id": "c-34",
    "nome": "Banco Pan",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pan",
    "email": "oficios.legal@grupopan.com, bojuridico_oficios@grupopan.com, triagemjuridicocorrespondencias@grupopan.com",
    "telefone": "(11) 3264-5543 / 0800-775-8686",
    "cnpj": "59.285.411/0001-13",
    "portal": "",
    "extras": "CNPJ: 59.285.411/0001-13"
  },
  {
    "id": "c-35",
    "nome": "Banco Safra",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco safra",
    "email": "oficiojudicial@safra.com.br, juridicooficios@safra.com.br",
    "telefone": "(11) 3175-8602",
    "cnpj": "58.160.789/0001-28",
    "portal": "",
    "extras": "CNPJ: 58.160.789/0001-28"
  },
  {
    "id": "c-69",
    "nome": "Banco Sofisa",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco sofisa",
    "email": "oficios@sofisa.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-75",
    "nome": "Banco XP Investimentos",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco xp investimentos",
    "email": "oficios@xpi.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-36",
    "nome": "Banco24Horas / TecBan",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamentos",
    "email": "ouvidoria@tecban.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-37",
    "nome": "Bankly",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "pagamentos banco",
    "email": "privacidade@bankly.com.br, ouvidoria_bankly@bankly.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-38",
    "nome": "Banrisul",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco banrisul",
    "email": "oficiosjudiciais@banrisul.com.br, simba@banrisul.com.br",
    "telefone": "(51) 3210-0122",
    "cnpj": "92.702.067/0001-96",
    "portal": "",
    "extras": "CNPJ: 92.702.067/0001-96"
  },
  {
    "id": "c-39",
    "nome": "Binance",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco criptomoeda binance",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://app.kodexglobal.com/",
    "extras": "Plataforma: https://app.kodexglobal.com/"
  },
  {
    "id": "c-40",
    "nome": "Bitcointoyou",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco criptomoeda bitcointoyou",
    "email": "andre.horta@bitcointoyou.com",
    "telefone": "",
    "cnpj": "13.064.551/0001-03",
    "portal": "",
    "extras": "CNPJ: 13.064.551/0001-03"
  },
  {
    "id": "c-41",
    "nome": "Bitget",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "criptomoeda",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://app.kodexglobal.com/",
    "extras": "Plataforma: https://app.kodexglobal.com/"
  },
  {
    "id": "c-42",
    "nome": "BPP (Brasil Pré-Pagos)",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco bpp pagamentos",
    "email": "juridico@bpp.com.br",
    "telefone": "",
    "cnpj": "13.370.835/0001-85",
    "portal": "",
    "extras": "CNPJ: 13.370.835/0001-85"
  },
  {
    "id": "c-43",
    "nome": "Bradesco",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco bradesco",
    "email": "oficiosjudiciais@bradesco.com.br, 4040.oficios@bradesco.com.br, simba@bradesco.com.br",
    "telefone": "(11) 3684-3621 / (11) 98914-9988",
    "cnpj": "60.746.948/0001-12",
    "portal": "",
    "extras": "CNPJ: 60.746.948/0001-12"
  },
  {
    "id": "c-44",
    "nome": "BTG Pactual",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco btg pactual",
    "email": "atendimento@btgpactualdigital.com, ouvidoria@btgpactual.com, OL-Oficios-Judiciais@btgpactual.com",
    "telefone": "4007-2511 / 0800-001-2511",
    "cnpj": "30.306.294/0001-45",
    "portal": "",
    "extras": "CNPJ: 30.306.294/0001-45"
  },
  {
    "id": "c-45",
    "nome": "C6 Bank",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco c6",
    "email": "oficiosbacen@c6bank.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-46",
    "nome": "Caixa Econômica Federal",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco caixa cef",
    "email": "sr2602mg@caixa.gov.br, Sr2606mg@caixa.gov.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-47",
    "nome": "Cielo",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco maquininha cielo",
    "email": "oficios.notificacoes@cielo.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-48",
    "nome": "Coinext",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco criptomoeda coinext",
    "email": "juridico@coinext.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-49",
    "nome": "FitBank",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco fitbank",
    "email": "dpo@fitbank.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-50",
    "nome": "Foxbit",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco criptomoeda foxbit",
    "email": "juridico@foxbit.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-51",
    "nome": "Getnet",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco maquininha getnet",
    "email": "oficiosjuridico@getnet.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-52",
    "nome": "Mastercard",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco cartao mastercard",
    "email": "juridicobr@mastercard.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-53",
    "nome": "Mercado Bitcoin",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco criptomoeda mercado bitcoin",
    "email": "juridico@mercadobitcoin.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-54",
    "nome": "Mercado Livre",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco ecommerce pagamento",
    "email": "oficios@mercadolivre.com",
    "telefone": "",
    "cnpj": "03.361.252/0001-34",
    "portal": "",
    "extras": "CNPJ: 03.361.252/0001-34"
  },
  {
    "id": "c-55",
    "nome": "Mercado Pago",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamento",
    "email": "oficios@mercadolivre.com",
    "telefone": "",
    "cnpj": "10.573.521/0001-91",
    "portal": "",
    "extras": "CNPJ: 10.573.521/0001-91"
  },
  {
    "id": "c-56",
    "nome": "Mercantil do Brasil",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco",
    "email": "ouvidoriamb@mercantil.com.br, atendimentoslegais@mercantil.com.br",
    "telefone": "",
    "cnpj": "17.184.037/0001-10",
    "portal": "",
    "extras": "CNPJ: 17.184.037/0001-10"
  },
  {
    "id": "c-57",
    "nome": "MW Pay",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "pagamentos banco",
    "email": "contato@mwip.com.br",
    "telefone": "(47) 9204-8580 / (47) 99189-6263",
    "cnpj": "53.822.116/0001-72",
    "portal": "",
    "extras": "CNPJ: 53.822.116/0001-72"
  },
  {
    "id": "c-58",
    "nome": "Neon Pagamentos",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco neon",
    "email": "dpo@neon.com.br, contencioso@neon.com.br",
    "telefone": "(11) 3064-1314",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-59",
    "nome": "Nu Bank",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco nubank nu",
    "email": "jud.ops@nubank.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "https://nubank.com.br/praja/",
    "extras": "Portal: https://nubank.com.br/praja/"
  },
  {
    "id": "c-60",
    "nome": "Pagar.me",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamento pagarme",
    "email": "relacionamento@pagar.me",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-61",
    "nome": "PagSeguro",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamento pagseguro",
    "email": "intimauol@uolinc.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-63",
    "nome": "Pague Safe",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pague safe",
    "email": "contato@stadv.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-64",
    "nome": "PayPal",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamento paypal",
    "email": "lawenforcement@paypal.com, eedoc@paypal.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-65",
    "nome": "Pic Pay",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco pagamento picpay",
    "email": "oficios@picpay.com, vinicius.assis@picpay.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-66",
    "nome": "Santander",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco santander",
    "email": "gerenciaoficios@santander.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-67",
    "nome": "Sicoob",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco sicoob",
    "email": "suportejuridico@credicom.com.br, segurancapatrimonial@sicoob.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-68",
    "nome": "Sicredi",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco sicredi",
    "email": "encarregado_cas@sicredi.com.br, cas_juridicointerno@sicredi.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-70",
    "nome": "Stone",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco maquininha stone",
    "email": "oficios@stone.com.br, contencioso@stone.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-71",
    "nome": "SumUp",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco maquininha sumup",
    "email": "verificacao@sumup.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-72",
    "nome": "Will Bank",
    "categoria": "Bancos, Criptomoedas e Pagamentos",
    "tags": "banco will meupag",
    "email": "juridicowill@willbank.com.br, juridico@meupag.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-115",
    "nome": "MundoSexAnuncio",
    "categoria": "Conteúdo Adulto",
    "tags": "site adulto classificados",
    "email": "mundosexanuncio@gmail.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-116",
    "nome": "OnlyFans",
    "categoria": "Conteúdo Adulto",
    "tags": "site adulto onlyfans",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://onlyfans.com/legalinquiry",
    "extras": "Contato Legal: https://onlyfans.com/legalinquiry"
  },
  {
    "id": "c-117",
    "nome": "PhotoAcompanhantes",
    "categoria": "Conteúdo Adulto",
    "tags": "site adulto classificados",
    "email": "info@photoacompanhantes.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-118",
    "nome": "Privacy",
    "categoria": "Conteúdo Adulto",
    "tags": "site adulto privacy",
    "email": "juridico@privacy.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-142",
    "nome": "Sexlog",
    "categoria": "Conteúdo Adulto",
    "tags": "adulto sexlog",
    "email": "contato@sexlog.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-140",
    "nome": "Skokka",
    "categoria": "Conteúdo Adulto",
    "tags": "classificados adulto skokka",
    "email": "privacy.br@skokka.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-141",
    "nome": "VivaLocal",
    "categoria": "Conteúdo Adulto",
    "tags": "classificados adulto vivalocal",
    "email": "ocorrencias-br@vivalocal.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-119",
    "nome": "XVideos",
    "categoria": "Conteúdo Adulto",
    "tags": "site adulto xvideos",
    "email": "content@xvideos.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://info.xvideos.com/takedown-amateur",
    "extras": "Link Takedown: https://info.xvideos.com/takedown-amateur"
  },
  {
    "id": "c-12",
    "nome": "Apple",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante iphone ios apple",
    "email": "lawenforcement@apple.com, exigent@apple.com",
    "telefone": "(11) 5503-0000",
    "cnpj": "00.623.904/0001-73",
    "portal": "https://lep.apple.com/#/",
    "extras": "CNPJ: 00.623.904/0001-73 | Plataforma: https://lep.apple.com/#/"
  },
  {
    "id": "c-13",
    "nome": "Asus Brasil",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante asus",
    "email": "fernanda_iwamizu@acbz.com.br, mirela_fukumura@acbz.com.br",
    "telefone": "(11) 4082-8888",
    "cnpj": "13.432.256/0001-52",
    "portal": "",
    "extras": "CNPJ: 13.432.256/0001-52"
  },
  {
    "id": "c-14",
    "nome": "LG",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante lg",
    "email": "mayara.dorlass@lge.com, luis.credie@lge.com",
    "telefone": "(11) 2162-8185",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-15",
    "nome": "Motorola / Lenovo",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante motorola lenovo",
    "email": "motorola.atendimento@atento.com.br, aap054@motorola.com",
    "telefone": "(11) 3847-0674, (19) 3847-7215",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-16",
    "nome": "Multilaser",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante multilaser",
    "email": "privacidade@multilaser.com.br, multi.juridico@multilaser.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-18",
    "nome": "Samsung",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante samsung android",
    "email": "protecao.dados@samsung.com",
    "telefone": "(11) 5644-7286",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-17",
    "nome": "Semp TCL",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante semp tcl",
    "email": "daniel.correa@semptcl.com.br, ricardo.barreira@semptcl.com.br",
    "telefone": "(11) 3232-2525",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-19",
    "nome": "Xiaomi Brasil",
    "categoria": "Fabricantes de Celulares",
    "tags": "celular fabricante xiaomi",
    "email": "dpo@mibrasil.com.br",
    "telefone": "(11) 4082-8888",
    "cnpj": "33.565.418/0001-31",
    "portal": "https://privacy.mi.com/support/contact?locale=pt",
    "extras": "CNPJ: 33.565.418/0001-31 | Plataforma: https://privacy.mi.com/support/contact?locale=pt"
  },
  {
    "id": "c-1",
    "nome": "Algar Telecom",
    "categoria": "Operadoras",
    "tags": "operadora telefonia internet",
    "email": "oficios@algartelecom.com.br",
    "telefone": "(34) 3256-2456",
    "cnpj": "71.208.516/0001-74",
    "portal": "",
    "extras": "CNPJ: 71.208.516/0001-74"
  },
  {
    "id": "c-11",
    "nome": "Blink",
    "categoria": "Operadoras",
    "tags": "operadora blink",
    "email": "dpo@blinktelecom.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": "DPO: Henrique Horta Barbosa Jacques"
  },
  {
    "id": "c-2",
    "nome": "Claro / NET Virtua / Embratel",
    "categoria": "Operadoras",
    "tags": "operadora claro net",
    "email": "oficios.doc@claro.com.br, oficios.juridico@claro.com.br",
    "telefone": "(11) 2111-2284, (11) 3579-6700",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-9",
    "nome": "Datora",
    "categoria": "Operadoras",
    "tags": "operadora datora",
    "email": "juridico@arqiadatora.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-4",
    "nome": "Nextel",
    "categoria": "Operadoras",
    "tags": "operadora nextel",
    "email": "sigilo@nextel.com.br",
    "telefone": "(11) 2145-1467",
    "cnpj": "",
    "portal": "",
    "extras": "Fax: (11) 5182-6331, (11) 5182-5549"
  },
  {
    "id": "c-3",
    "nome": "Oi",
    "categoria": "Operadoras",
    "tags": "operadora oi",
    "email": "qsoi@oi.net.br",
    "telefone": "0800 031 7053",
    "cnpj": "",
    "portal": "",
    "extras": "Senha Arquivos: oi31"
  },
  {
    "id": "c-7",
    "nome": "SKY",
    "categoria": "Operadoras",
    "tags": "operadora sky tv",
    "email": "gestaooficio@sky.com.br, pedro.mattaraia@sky.com.br",
    "telefone": "(11) 2123-0100",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-10",
    "nome": "Starlink",
    "categoria": "Operadoras",
    "tags": "operadora starlink internet satelite",
    "email": "privacy@spacex.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": "Endereço: 1 Rocket Road, Hawthorne, CA 90250 - EUA"
  },
  {
    "id": "c-8",
    "nome": "Surf Telecom",
    "categoria": "Operadoras",
    "tags": "operadora surf",
    "email": "jessica@surfgroup.com.br, interceptacao@surfgroup.com.br",
    "telefone": "(11) 3755-0155",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-5",
    "nome": "TIM",
    "categoria": "Operadoras",
    "tags": "operadora tim",
    "email": "graop_oficios@timbrasil.com.br",
    "telefone": "(11) 4251-6633",
    "cnpj": "",
    "portal": "https://infoguard.timbrasil.com.br",
    "extras": "Plataforma: https://infoguard.timbrasil.com.br | Senha: TBGR(ANO)"
  },
  {
    "id": "c-6",
    "nome": "Vivo",
    "categoria": "Operadoras",
    "tags": "operadora vivo telefônica",
    "email": "ordens.sigilo.br@telefonica.com",
    "telefone": "0800-770-8486",
    "cnpj": "",
    "portal": "https://portaljud.vivo.com.br",
    "extras": "Plataforma: https://portaljud.vivo.com.br | Senha: 8486"
  },
  {
    "id": "c-120",
    "nome": "Bandeiras Workspace",
    "categoria": "Outros",
    "tags": "outros coworking",
    "email": "bandeiras.workspace@gmail.com",
    "telefone": "(67) 9315-1765",
    "cnpj": "40.079.871/0001-67",
    "portal": "",
    "extras": "CNPJ: 40.079.871/0001-67"
  },
  {
    "id": "c-130",
    "nome": "4shared",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "drive arquivos 4shared",
    "email": "abuse@4shared.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-97",
    "nome": "Agera Telecom S.A.",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "provedor telefonia agera",
    "email": "contato@ageratelecom.com.br",
    "telefone": "(11) 2391-0091 / (11) 3471-0002",
    "cnpj": "01.009.876/0001-61",
    "portal": "",
    "extras": "CNPJ: 01.009.876/0001-61"
  },
  {
    "id": "c-98",
    "nome": "Alares",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "provedor internet alares",
    "email": "juridico@alaresinternet.com.br",
    "telefone": "(19) 2080-0600",
    "cnpj": "02.952.192/0001-61",
    "portal": "",
    "extras": "CNPJ: 02.952.192/0001-61"
  },
  {
    "id": "c-99",
    "nome": "AllCom Telecom",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "provedor internet allcom",
    "email": "compliance@allcom.com, contato@allcomtelecom.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-100",
    "nome": "Asernet Internet",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "provedor internet asernet",
    "email": "atendimento@asernet.com.br",
    "telefone": "0800 222 5262",
    "cnpj": "01.154.076/0001-34",
    "portal": "",
    "extras": "CNPJ: 01.154.076/0001-34"
  },
  {
    "id": "c-109",
    "nome": "AWS (Amazon Web Services)",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem aws amazon web services",
    "email": "aws-brasil-privacy@amazon.com, cmmoncau@amazon.com",
    "telefone": "",
    "cnpj": "23.473.774/0001-15",
    "portal": "",
    "extras": "CNPJ: 23.473.774/0001-15"
  },
  {
    "id": "c-103",
    "nome": "BOL / UOL",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "email provedor bol uol",
    "email": "intimauol@uolinc.com",
    "telefone": "(11) 2540-3633",
    "cnpj": "01.109.184/0001-95",
    "portal": "",
    "extras": "CNPJ: 01.109.184/0001-95"
  },
  {
    "id": "c-101",
    "nome": "Bragnet (Cross Conection)",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "provedor internet bragnet",
    "email": "gerencia.juridico@crossconection.com.br, aux.juridico@crossconection.com.br",
    "telefone": "",
    "cnpj": "37.575.449/0001-98",
    "portal": "",
    "extras": "CNPJ: 37.575.449/0001-98"
  },
  {
    "id": "c-102",
    "nome": "Brisanet Fibra Óptica e 5G",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "provedor telefonia internet brisanet",
    "email": "oficios.brisanet@grupobrisanet.com.br, juridico@grupobrisanet.com.br, annaclara@grupobrisanet.com.br",
    "telefone": "(88) 3447-6300 / (84) 99442-9804",
    "cnpj": "04.601.397/0001-28",
    "portal": "",
    "extras": "CNPJ: 04.601.397/0001-28"
  },
  {
    "id": "c-104",
    "nome": "Cloudflare",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio cloudflare",
    "email": "abuse+law@cloudflare.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-124",
    "nome": "DreamHost",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio dreamhost",
    "email": "legal@dreamhost.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-129",
    "nome": "Dropbox",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "drive nuvem dropbox",
    "email": "legal@dropbox.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-121",
    "nome": "GoDaddy",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio godaddy",
    "email": "privacy@godaddy.com, contentcomplaints@godaddy.com, childabuse@godaddy.com",
    "telefone": "(11) 3958-5679",
    "cnpj": "",
    "portal": "https://supportcenter.godaddy.com/AbuseReport",
    "extras": "Plataforma: https://supportcenter.godaddy.com/AbuseReport"
  },
  {
    "id": "c-105",
    "nome": "Google (Gmail, Drive, Youtube)",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "email provedor google gmail youtube",
    "email": "lis-latam@google.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://lers.google.com/",
    "extras": "Plataforma: https://lers.google.com/ | Fone: (11) 9 8516-9821"
  },
  {
    "id": "c-106",
    "nome": "Hostinger",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio hostinger",
    "email": "abuse@hostinger.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-133",
    "nome": "iG",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "email provedor ig",
    "email": "juridico@igcorp.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-123",
    "nome": "KingHost",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio kinghost",
    "email": "guilherme.menezes@kinghost.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-122",
    "nome": "Locaweb",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio locaweb",
    "email": "inbox.juridico@locaweb.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-107",
    "nome": "Microsoft (Outlook, Skype, Xbox)",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "email provedor microsoft hotmail outlook skype xbox",
    "email": "lelatam@microsoft.com, lealert@microsoft.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://leportal.microsoft.com/home",
    "extras": "Portal: https://leportal.microsoft.com/home | Fone: (61) 98179-0687"
  },
  {
    "id": "c-108",
    "nome": "Registro.br",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem dominio registrobr",
    "email": "juridico@registro.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-125",
    "nome": "Registro.br / NIC.br",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "dominio registro.br nic.br",
    "email": "juridico@registro.br",
    "telefone": "",
    "cnpj": "",
    "portal": "https://registro.br/tecnologia/ferramentas/whois/",
    "extras": "Plataforma: https://registro.br/tecnologia/ferramentas/whois/"
  },
  {
    "id": "c-131",
    "nome": "Terra",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "email provedor terra",
    "email": "ouvidoria@terra.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-126",
    "nome": "Webnode",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem sites webnode",
    "email": "abuse@webnode.com, suporte@webnode.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-127",
    "nome": "Wix",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem sites wix",
    "email": "legal@wix.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-128",
    "nome": "WordPress / Automattic",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "hospedagem blog wordpress",
    "email": "lawenforcement@wordpress.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-132",
    "nome": "Yahoo / Oath Brasil",
    "categoria": "Provedores de Email, Hospedagem e Internet",
    "tags": "email provedor yahoo oath",
    "email": "br-legalpoc@yahooinc.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": "Endereço: Av. Brigadeiro Faria Lima, 3600 - 9º andar, São Paulo - SP"
  },
  {
    "id": "c-89",
    "nome": "Badoo",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social badoo",
    "email": "police@corp.badoo.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://team.badoo.com/contacts/",
    "extras": "Plataforma: https://team.badoo.com/contacts/"
  },
  {
    "id": "c-90",
    "nome": "Bumble",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social bumble",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://app.kodexglobal.com/",
    "extras": "Plataforma: https://app.kodexglobal.com/"
  },
  {
    "id": "c-91",
    "nome": "Discord",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social mensageria discord",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://app.kodexglobal.com/signin",
    "extras": "Plataforma: https://app.kodexglobal.com/signin"
  },
  {
    "id": "c-92",
    "nome": "Facebook / Instagram",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social meta facebook instagram",
    "email": "records@facebook.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://www.facebook.com/records",
    "extras": "Plataforma: https://www.facebook.com/records | Fones: (11) 97246-3969"
  },
  {
    "id": "c-134",
    "nome": "Kwai",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social video kwai",
    "email": "dpo@kwai.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-135",
    "nome": "Reddit",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social forum reddit",
    "email": "lawenforcement@reddit.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-136",
    "nome": "Snapchat",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social mensageria snapchat",
    "email": "lawenforcement@snapchat.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-93",
    "nome": "Telegram",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social mensageria telegram",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://app.kodexglobal.com/signin",
    "extras": "Plataforma: https://app.kodexglobal.com/signin"
  },
  {
    "id": "c-94",
    "nome": "TikTok",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social tiktok",
    "email": "lert@tiktok.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://www.tiktok.com/legal/report/EDR",
    "extras": "Plataforma: https://www.tiktok.com/legal/report/EDR"
  },
  {
    "id": "c-137",
    "nome": "Tinder / Match Group",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social relacionamento tinder match",
    "email": "legaldept@match.com",
    "telefone": "(11) 3038-1000",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-138",
    "nome": "Tumblr",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social blog tumblr",
    "email": "lawenforcement@tumblr.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-139",
    "nome": "Vimeo",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "video rede social vimeo",
    "email": "legal@vimeo.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://vimeo.com/leo/request",
    "extras": "Plataforma: https://vimeo.com/leo/request"
  },
  {
    "id": "c-95",
    "nome": "WhatsApp",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social mensageria whatsapp",
    "email": "records@whatsapp.com",
    "telefone": "",
    "cnpj": "",
    "portal": "https://www.whatsapp.com/records",
    "extras": "Plataforma: https://www.whatsapp.com/records | Fones: (18) 99722-1331"
  },
  {
    "id": "c-96",
    "nome": "X / Twitter",
    "categoria": "Redes Sociais e Mensageria",
    "tags": "rede social twitter x",
    "email": "",
    "telefone": "",
    "cnpj": "",
    "portal": "https://legalrequests.twitter.com/forms/landing_disclaimer",
    "extras": "Plataforma: https://legalrequests.twitter.com/forms/landing_disclaimer"
  },
  {
    "id": "c-110",
    "nome": "Amazon",
    "categoria": "Varejo / E-commerce",
    "tags": "varejo ecommerce amazon aws",
    "email": "aws-brasil-privacy@amazon.com, cmmoncau@amazon.com",
    "telefone": "",
    "cnpj": "15.436.940/0001-03",
    "portal": "",
    "extras": "CNPJ: 15.436.940/0001-03"
  },
  {
    "id": "c-111",
    "nome": "Magazine Luiza",
    "categoria": "Varejo / E-commerce",
    "tags": "varejo ecommerce magalu",
    "email": "gisele.ramalho@magazineluiza.com.br, liporoni@magazineluiza.com.br",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-112",
    "nome": "Olist E-commerce",
    "categoria": "Varejo / E-commerce",
    "tags": "ecommerce varejo olist",
    "email": "encarregadodedados@olist.com, br@olist.com, ajuda.ecommerce@olist.com",
    "telefone": "(41) 3254-5821",
    "cnpj": "18.552.346/0001-68",
    "portal": "",
    "extras": "CNPJ: 18.552.346/0001-68"
  },
  {
    "id": "c-113",
    "nome": "OLX",
    "categoria": "Varejo / E-commerce",
    "tags": "varejo classificados olx",
    "email": "juridico@olxbr.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  },
  {
    "id": "c-114",
    "nome": "Shopee",
    "categoria": "Varejo / E-commerce",
    "tags": "varejo ecommerce shopee",
    "email": "dpo.br@shopee.com",
    "telefone": "",
    "cnpj": "",
    "portal": "",
    "extras": ""
  }
];

export const USEFUL_PHONES: UsefulPhone[] = [
  {
    "nome": "Polícia Civil",
    "numero": "197",
    "detalhe": "Emergência e atendimento PCMG"
  },
  {
    "nome": "Polícia Militar",
    "numero": "190",
    "detalhe": "Emergência policial ostensiva"
  },
  {
    "nome": "Disque Denúncia Unificado MG",
    "numero": "181",
    "detalhe": "Denúncia anônima 24h"
  },
  {
    "nome": "Pessoas Desaparecidas MG",
    "numero": "0800-2828-197",
    "detalhe": "Divisão de Referência PCMG"
  },
  {
    "nome": "Corpo de Bombeiros",
    "numero": "193",
    "detalhe": "Resgate, incêndio e salvamento"
  },
  {
    "nome": "SAMU",
    "numero": "192",
    "detalhe": "Atendimento móvel de urgência"
  },
  {
    "nome": "Polícia Rodoviária Federal",
    "numero": "191",
    "detalhe": "Rodovias federais"
  },
  {
    "nome": "Polícia Federal",
    "numero": "194",
    "detalhe": "Atendimento PF"
  },
  {
    "nome": "Defesa Civil",
    "numero": "199",
    "detalhe": "Desastres e emergências climáticas"
  },
  {
    "nome": "CEMIG",
    "numero": "116",
    "detalhe": "Energia elétrica MG"
  },
  {
    "nome": "COPASA",
    "numero": "115",
    "detalhe": "Água e saneamento MG"
  },
  {
    "nome": "Governo de Minas (LigMinas)",
    "numero": "155",
    "detalhe": "Serviços estaduais MG"
  },
  {
    "nome": "Ouvidoria Geral do Estado MG",
    "numero": "162",
    "detalhe": "ouvidoriageral.mg.gov.br"
  },
  {
    "nome": "Prefeitura de BH",
    "numero": "157",
    "detalhe": "Atendimento capital"
  },
  {
    "nome": "Prefeitura de BH (outros DDDs)",
    "numero": "(31) 3429-0405",
    "detalhe": "Ligações de outros municípios"
  },
  {
    "nome": "INSS",
    "numero": "135",
    "detalhe": "Previdência Social"
  },
  {
    "nome": "Ministério do Trabalho",
    "numero": "158",
    "detalhe": "Alô Trabalho"
  },
  {
    "nome": "Tribunal Regional Eleitoral",
    "numero": "148",
    "detalhe": "Disque-Eleitor TRE-MG"
  },
  {
    "nome": "Receita Federal",
    "numero": "146",
    "detalhe": "Receitafone"
  },
  {
    "nome": "Central de Atendimento à Mulher",
    "numero": "180",
    "detalhe": "Violência contra a mulher"
  },
  {
    "nome": "Disque Direitos Humanos",
    "numero": "100",
    "detalhe": "Proteção crianças, idosos e vulneráveis"
  }
];
