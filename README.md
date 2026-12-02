# InPETU Hub — MVP de CRM para gestão de espaços, visitas técnicas e chamados

**Demo:** <https://inpetu-hub.netlify.app/> · **Repositório:** <https://github.com/htklucas/inpetu-hub>

Protótipo funcional (SPA, sem backend) do Projeto Aplicado I — Análise e Desenvolvimento de Sistemas, Faculdade de Tecnologia SENAI (turma 494621, 2026/02).

---

## 1. Visão geral

**Problema.** O InPETU Hub (Centro de Inovação, Pesquisa, Empreendedorismo e Tecnologia da UFSC, no Sapiens Parque, Florianópolis) gerencia salas, auditório, atendimentos e visitas técnicas de forma manual e descentralizada (e-mail, WhatsApp e planilhas). Consequências: retrabalho, conflitos de agenda e ausência de visão gerencial.

**Solução.** Aplicação web que centraliza o fluxo *solicitação → aprovação → acompanhamento* em uma única fonte de estado, com prevenção de conflito de horário.

| Perfil | Acesso | Escopo |
| --- | --- | --- |
| Visitante (Empreendedor, Residente, Visitante, Instituição) | Sem login | Reservar espaço, solicitar visita técnica, abrir chamado, consultar solicitações pelo e-mail |
| Gestor do Hub | Login | Aprovar/recusar reservas e visitas; gerir espaços, solicitantes, chamados, agenda e relatórios |
| Prestador de Serviço/Técnico | Login | Atualizar o status dos chamados encaminhados pelo Gestor |

- **Natureza do código:** demonstração com dados fictícios. O estado vive em memória (`useReducer`); recarregar a página restaura os exemplos. E-mails, upload de fotos e relatórios são simulados.
- **Fora do escopo (ERE §1.2):** pagamentos, aplicativo móvel nativo, integração com Google Calendar/Outlook.
- **Equipe:** André Maciel Tratz, Lucas Josué Maia, João Henrique Espindola Dalfovo, Agustin Emanuel Fernandez.
- **Orientadora:** Milena Veiga · **Coorientação:** Luciano Costa, Gustavo Cantarelli, Rayse Souza.
- **Fontes de requisitos:** *Documento de Requisitos (ERE)* e *Plano de Trabalho Discente* do projeto.

---

## 2. Funcionalidades e regras de negócio

### 2.1 Mapeamento requisitos → código

Os símbolos ficam nos módulos descritos na seção 6: regras puras em `src/domain/regras*.ts`, estado em `src/state/loja.tsx`, telas do Visitante em `src/areas/visitante`, do Gestor em `src/areas/gestor`, do Prestador em `src/areas/prestador` e componentes de interface em `src/ui`.

| Funcionalidade | Código | ERE | Comportamento implementado |
| --- | --- | --- | --- |
| Cadastro e gestão de espaços | `GestorEspacos`, `EspacoFormulario`, `espaco/salvar`, `espaco/ativo` | RF01, RN04, RN05, UC01 | Nome, tipo (5), capacidade 1–1000, descrição, recursos (7), até 6 fotos (só nomes de arquivo; upload simulado), ativar/inativar. Inativo aparece como *Indisponível* e preserva o histórico |
| Consulta de disponibilidade | `ReservaPasso1`, `espacoDisponivel` | RF02, UC02 | Data (não pode ser passada) e faixa 07:00–22:00 em passos de 30 min, duração de 30 min a 12 h. *Disponível* = espaço ativo sem bloqueio confirmado na faixa. Acessível também ao Visitante (o ERE restringe a gestores autenticados) |
| Bloqueio de sobreposição | `sobrepoe`, `temConflito`, `sugerirHorarios` | RF03, RN01 | Intervalo semiaberto `[início, fim)`: encostar não conflita. No pedido bloqueiam reservas Pendentes e Confirmadas e reuniões internas. Sugere até 3 horários livres de mesma duração (grade de 1 h, 08:00–18:00). Revalida no envio e na aprovação |
| Solicitação de reserva | `ReservaPasso1`–`ReservaConfirmacao`, `reserva/criar` | RF04, RN02, UC03 | 3 passos. Cria reserva `Pendente`, grava histórico, dispara e-mail simulado e cadastra o solicitante se o e-mail for novo. Capacidade excedida gera alerta sem bloquear o envio (`BLOQUEAR_CAPACIDADE = false`) |
| Fila de aprovação | `GestorFila`, `ModalRecusa`, `reserva/decidir` | RF05, RN02, UC04 | Aprovar ou recusar. A aprovação revalida conflito (confirmadas e reuniões). A recusa exige justificativa (mín. 10 caracteres), com motivo sugerido para capacidade insuficiente. Indicadores: Pendentes, Confirmadas no mês, Espaços ativos |
| Cadastro de solicitantes | `GestorSolicitantes`, `SolicitanteFormulario` | RF06, UC05 | Tipos Empreendedor, Residente, Visitante, Instituição; e-mail único; busca por nome, e-mail ou empresa |
| Visita técnica | `VisitaForm`, `antecedenciaOk`, `visita/criar` | RF07, RN03, UC07 | Antecedência mínima de 3 dias úteis (sábado e domingo excluídos; `FERIADOS` vazia); duração fixa de 90 min. O texto de RF07 diz "3 dias"; RN03 ("dias úteis") prevalece |
| Agenda de visitas | `GestorVisitas`, `conflitoAgenda`, `itensDaSemana` | RF09, UC08 | Agenda semanal (seg.–sex.) com reuniões internas, reservas e visitas. A aprovação é bloqueada se a visita sobrepõe reunião interna ou visita já confirmada; a recusa exige justificativa |
| Perfis e acesso | `Cabecalho`, `autenticar`, `perfilDoHash` | RF10, RNF05 | 3 perfis fixos; Gestor e Prestador exigem login (contas de demonstração validadas no cliente). Não há tela para administrar permissões |
| Chamados | `ChamadoForm`, `GestorChamados`, `PrestadorChamados`, `ModalStatus` | Backlog Sprint 3, UC06, UC09 | Abertura sem login (5 categorias, espaço opcional), numeração sequencial, encaminhamento a prestador, status `Aberto → Em andamento → Resolvido → Fechado` (o modal sugere o próximo; aceita qualquer status diferente do atual), histórico e e-mail simulado |
| Relatórios | `GestorRelatorios`, `calcularRelatorio` | Backlog Sprint 4, UC10 | Filtros por mês inicial/final e espaço; indicadores (reservas confirmadas, visitas, chamados, horas reservadas), ranking de espaços e tabela mensal |
| Histórico | `Historico`, `registrar`, `ModalHistorico` | RNF04 | Cada mudança de status grava autor (Gestor, Prestador, Sistema), origem, destino e nota |
| Acompanhamento sem conta | `MinhasSolicitacoes` | RF04 (pós-condição) | Busca por e-mail lista reservas, visitas e chamados com status e justificativa de recusa |
| Acessibilidade | `Modal`, `isolarModal`, `CampoCaixa`, `focarPrimeiroErro`, link "Pular para o conteúdo" | — | Modais com `role="dialog"` nomeado, foco preso, `Esc` fecha, fundo `inert` e foco devolvido a quem abriu; campos com `aria-required` ou "(opcional)", erro ligado por `aria-describedby` e foco no primeiro campo inválido; avisos numa região viva permanente; títulos sem saltos; tabelas roláveis acessíveis por teclado; `prefers-reduced-motion` e `forced-colors`; layout responsivo com área segura (safe-area). Detalhes na seção 11 |

- **Backlog (ERE §5):** histórias das Sprints 1–4 implementadas em forma de protótipo, exceto a definição de perfis pelo Gestor (perfis são fixos no código).
- **Plano de Trabalho §7.2:** espaços, agendamento (reservas e visitas) e atendimento/cadastro do empreendedor cobertos. "Controle de serviços internos e externos" (desejável) coberto apenas pela central de chamados e prestadores.
- **Rastreabilidade do ERE:** o Quadro 4 não define RF08, e o Quadro 13 cita RF07, RF08, RF10 e RF11 com numeração divergente. O mapeamento acima usa a descrição funcional e os UC.

### 2.2 Regras de negócio e parâmetros

| ID | Regra (ERE) | Implementação |
| --- | --- | --- |
| RN01 | Sem reservas sobrepostas no mesmo espaço | `temConflito`: no pedido, pendentes + confirmadas + reuniões; na aprovação, confirmadas + reuniões |
| RN02 | Reserva depende de aprovação do Gestor | Status inicial `Pendente`; decisão (`reserva/decidir`) exposta apenas na área do Gestor |
| RN03 | Visita com antecedência mínima de 3 dias úteis | `primeiraDataVisita()` = hoje + 3 dias úteis (14/10/2026 → 19/10/2026) |
| RN04 | Só o Gestor cadastra, edita ou inativa espaços | Aba *Espaços* disponível apenas na sessão do Gestor |
| RN05 | Espaço inativo não recebe pedidos e mantém histórico | `espacoDisponivel` exige `ativo`; botão *Reservar* desabilitado; reservas e relatórios preservados |

| Constante | Valor | Efeito |
| --- | --- | --- |
| `ANTECEDENCIA_VISITA_DIAS_UTEIS` | `3` | RN03 |
| `DURACAO_VISITA_MIN` | `90` | Término da visita = início + 90 min |
| `BLOQUEAR_CAPACIDADE` | `false` | `true` impede o envio acima da capacidade |
| `FERIADOS` | `[]` | Datas `aaaa-mm-dd` excluídas dos dias úteis |
| `JANELA_SUGESTOES` | 08:00–18:00, passo 60 min, máx. 3 | Grade de horários sugeridos |
| `VITE_HOJE_SIMULADO` | `2026-10-14` | "Hoje" da demonstração (ver §4) |

```mermaid
flowchart TD
  A["Consultar data e faixa de horário"] --> B["Espaços: Disponível ou Indisponível"]
  B --> C{"Reservar: sobreposição com pendente, confirmada ou reunião?"}
  C -->|conflito| D["Alerta + até 3 horários livres sugeridos"]
  D --> A
  C -->|livre| E["Dados do solicitante e finalidade"]
  E --> F{"Revalidação no envio"}
  F -->|conflito| D
  F -->|livre| G["Reserva Pendente + histórico + e-mail simulado"]
  G --> H{"Decisão do Gestor"}
  H -->|recusar| I["Recusada (justificativa mín. 10 caracteres)"]
  H -->|aprovar| J{"Conflito com confirmadas ou reuniões?"}
  J -->|sim| K["Aprovação bloqueada: recusar a solicitação"]
  J -->|não| L["Confirmada + e-mail simulado"]
```

Visitas seguem o mesmo ciclo `Pendente → Confirmada | Recusada`, com a checagem de `conflitoAgenda` na aprovação.

### 2.3 Aderência aos requisitos não funcionais

| RNF | Parâmetro (ERE) | Situação no código |
| --- | --- | --- |
| RNF01 Usabilidade | Reserva em até 3 telas | Atendido: `PASSOS_RESERVA` (Espaço e horário → Seus dados → Confirmação) |
| RNF02 Desempenho | Disponibilidade em até 2 s | Cálculo síncrono em memória, sem rede, com as listas pesadas memoizadas. Carregamento inicial de 294 KiB de JS (93 KiB com gzip), com o restante sob demanda (seção 11); sem medição automatizada |
| RNF03 Confiabilidade | Fonte única de verdade | Parcial: estado único (`useReducer`), porém volátil |
| RNF04 Auditabilidade | Histórico por no mínimo 12 meses | Parcial: histórico de status por reserva, visita e chamado, mantido só na sessão |
| RNF05 Segurança | Autenticação e controle de acesso | Parcial: login de Gestor e Prestador no cliente (contas de demonstração); Visitante sem login, conforme pré-condições de RF03/RF04 |
| RNF06 Compatibilidade | Chrome e Edge recentes | SPA web padrão; sem testes de navegador no repositório |
| RNF07 Disponibilidade | 95 % em horário comercial | Hospedagem estática no Netlify; sem monitoramento ou SLA configurado |
| RNF08 Manutenibilidade | Princípios de POO | Parcial: tipos TypeScript, funções puras e reducer (paradigma funcional, sem classes); código em camadas (`domain`, `state`, `ui`, `areas`) |

### 2.4 Limitações conhecidas

- Sem backend, banco de dados ou persistência. O Plano de Trabalho (§7.3) prevê MySQL e back-end orientado a objetos, que não fazem parte deste repositório.
- Autenticação simulada. A consulta "Suas solicitações" não verifica a titularidade do e-mail informado.
- Relatórios usam base fictícia (jul–out/2026) somada às ações da sessão. A tela cita as views `vw_uso_espacos` e `vw_volume_mensal` como origem prevista dos dados no sistema com banco.
- Reuniões internas existem apenas como dados de exemplo (`RI-1`, `RI-2`); não há cadastro na interface.
- Feriados não entram no cálculo de dias úteis (`FERIADOS = []`).
- Sem testes automatizados nem linter; a verificação de tipos é feita por `npm run typecheck`.

---

## 3. Stack tecnológica e pré-requisitos

| Camada | Tecnologia | Declarado (`package.json`) | Resolvido (`package-lock.json`) |
| --- | --- | --- | --- |
| UI | React e React DOM | `^19.0.0` | 19.3.1 |
| Ícones | lucide-react | `^0.468.0` | 0.468.0 |
| Estilo | Tailwind CSS + `@tailwindcss/vite` (sem `tailwind.config`) | `^4.0.0` | 4.3.5 |
| Build | Vite + `@vitejs/plugin-react` | `^6.0.0` / `^4.3.4` | 6.4.6 / 4.7.0 |
| Linguagem | TypeScript (`strict`, `noEmit`) | `^5.7.2` | 5.9.3 |
| Estado | `useReducer` + Context API (`LojaCtx`) | — | — |
| Roteamento | Hash da URL (`#visitante`, `#gestor`, `#prestador`), sem biblioteca | — | — |
| Tipografia | Plus Jakarta Sans (títulos) + Lato (apoio), hospedadas no próprio site (`src/assets/fonts`, `src/styles/fonts.css`) | — | — |
| Tema | Claro/escuro por `prefers-color-scheme` + botão Sistema/Claro/Escuro (`src/theme`, `src/styles/tokens.css`) | — | — |
| Runtime | Node.js | `>=20` (`engines`); 22 em `.nvmrc` e no Netlify | — |
| Pacotes | npm (`lockfileVersion` 3) | — | — |
| Hospedagem | Netlify (site estático) | — | — |

**Pré-requisitos:** Node.js 20 ou superior (22 recomendado) e npm (já incluso no Node).

---

## 4. Instalação e configuração

```bash
git clone https://github.com/htklucas/inpetu-hub.git
cd inpetu-hub
npm install              # .npmrc ativa legacy-peer-deps (conflito de peerDependencies React/lucide-react)
cp .env.example .env     # opcional
```

| Variável | Obrigatória | Padrão | Descrição |
| --- | --- | --- | --- |
| `VITE_HOJE_SIMULADO` | Não | `2026-10-14` | Data usada como "hoje" (`aaaa-mm-dd`). Valor vazio ou inválido (ex.: `real`) usa a data do navegador. Afeta antecedência de visitas, bloqueio de datas passadas, data padrão da consulta (hoje + 29 dias) e relatórios |

- Variáveis `VITE_*` são embutidas no JavaScript do build e ficam **visíveis no navegador**; alterá-las exige novo build.
- O projeto não usa chaves de API, segredos nem serviços externos (a fonte é servida pelo próprio site).

---

## 5. Execução e uso

```bash
npm run dev         # desenvolvimento em http://localhost:5173
npm run build       # gera dist/ (sem sourcemaps)
npm run preview     # serve o dist/ localmente
npm run typecheck   # tsc --noEmit
```

### Acesso por perfil

| Visão | URL | Credenciais de demonstração (já preenchidas nas telas de login) |
| --- | --- | --- |
| Visitante | `/#visitante` (padrão) | — |
| Gestor | `/#gestor` | `marina.costa@inpetuhub.ufsc.br` / `gestor123` |
| Prestador | `/#prestador` | `carlos.menezes@servicos.com.br` / `prestador123` (Manutenção e infraestrutura) · `marta.quintino@redesul.com.br` / `prestador123` (Redes e Wi-Fi) |

A validação ocorre no cliente (`autenticar`) e não constitui segurança.

### Roteiro de validação (dados de exemplo; "hoje" = 14/10/2026)

| Cenário | Passos | Resultado esperado |
| --- | --- | --- |
| Conflito de horário (RF03/RN01) | Visitante → *Espaços* → manter 12/11/2026 14:00–15:00 → *Consultar* → *Reservar* na Sala de Reunião | Alerta de conflito com a reserva pendente R-001 e sugestões 13:00–14:00, 15:00–16:00 e 16:00–17:00. A Sala de Reunião 1 (Coworking) aparece *Indisponível* (reunião interna) |
| Alerta de capacidade (RF04) | Escolher a sugestão 13:00–14:00 → *Reservar* na Sala de Reunião (capacidade 16) → informar 20 participantes | Alerta de capacidade, envio permitido. Na fila do Gestor a reserva aparece como "acima da capacidade" |
| Antecedência de visita (RF07/RN03) | Visitante → *Visita técnica* → data 16/10/2026 | Erro de antecedência; primeira data válida: 19/10/2026 |
| Conflito na aprovação de visita (RF09) | Solicitar visita em 17/11/2026 às 14:00; Gestor → *Visitas técnicas* → *Aprovar* | Aprovação bloqueada: sobrepõe reunião interna (14:00–15:00) |
| Recusa com justificativa (RN02) | Gestor → *Fila de aprovação* → *Recusar* a reserva R-001 | Justificativa obrigatória (mín. 10 caracteres), com motivo sugerido; o solicitante vê o motivo em *Suas solicitações* (`nilda@empresa.com.br`) |
| Chamado ponta a ponta | Visitante → *Abrir chamado*; Gestor → *Chamados* → *Encaminhar para…*; Prestador → *Atualizar status* | Chamado #104 nasce sem prestador, aparece em *Meus chamados* após o encaminhamento; cada mudança gera histórico e e-mail simulado |

### Deploy (Netlify)

| Item | Valor |
| --- | --- |
| Build command / Publish directory | `npm run build` / `dist` |
| Node | 22 (`netlify.toml`, `.nvmrc`) |
| Fallback de SPA | `/*` → `/index.html` (status 200) |
| Cabeçalhos | `/assets/*`: cache imutável de 1 ano · `/brand/*` e `/espacos/*`: 1 semana + `stale-while-revalidate` · `/*`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` |
| Variáveis | `VITE_HOJE_SIMULADO` (opcional) |

- **Integração com GitHub:** cada `git push` na `main` publica novamente.
- **CLI:** `netlify deploy --build --prod`.
- **Upload manual:** arrastar a pasta `dist/`. As variáveis do painel não se aplicam; crie o `.env` antes do `npm run build`.

---

## 6. Estrutura do projeto

```text
inpetu-hub/
├── index.html          # entrada do Vite; lang pt-BR; fonte Plus Jakarta Sans
├── netlify.toml        # build, publish, Node 22, fallback de SPA, cabeçalhos
├── package.json        # scripts e dependências (engines: node >=20)
├── vite.config.ts      # plugins react(), tailwindcss() e inpetu-seo (HTML por rota, robots, sitemap); saída em dist/
├── tsconfig.json       # TypeScript strict, noEmit
├── .env.example        # VITE_HOJE_SIMULADO
├── .nvmrc  .npmrc      # Node 22; legacy-peer-deps=true
├── public/
│   ├── brand/          # 12 SVGs oficiais (logo-padrao|compacta|institucional × cor|cor-escuro|preto|branco), favicon.svg, ícones PNG e og-image.png
│   ├── espacos/        # fotos de capa das salas (WebP, 640 px)
│   ├── manifest.webmanifest
│   ├── 404.html  404.css   # página de erro estática (status 404)
│   └── tema-init.js        # aplica o tema antes da 1ª pintura
└── src/
    ├── main.tsx        # monta <App /> em #root dentro de <TemaProvider> (StrictMode)
    ├── index.css       # @import "tailwindcss" + src/styles/*
    ├── App.tsx         # raiz (≈ 190 linhas): sessão, roteamento por hash, <Suspense> das telas sob demanda, link "Pular para o conteúdo"
    ├── areas/          # telas, por perfil
    │   ├── carregamento.ts    # React.lazy de cada tela fora da dobra + pré-carregamento em ociosidade
    │   ├── compartilhado.tsx  # Modal acessível, login, avisos e modais de chamado (Gestor e Prestador)
    │   ├── visitante/  # Home.tsx (pacote principal), Fluxos.tsx (reserva, visita e chamado; sob demanda), AreaVisitante.tsx, tipos.ts
    │   ├── gestor/     # Gestor.tsx (6 abas; sob demanda), abas.ts
    │   └── prestador/  # Prestador.tsx (sob demanda)
    ├── domain/         # tipos.ts, dados.ts e dadosAreas.ts (constantes), seed.ts (estado inicial), regras.ts e regrasAreas.ts (funções puras)
    ├── state/
    │   └── loja.tsx    # reducer, LojaCtx, useLoja, useAvisoTemporario
    ├── ui/             # componentes.tsx (Botao, Campo*, Alerta, Toasts…), componentesAreas.tsx, Cabecalho.tsx, Rodape.tsx, FotoEspaco.tsx
    ├── config/
    │   ├── espacos.ts  # FONTE ÚNICA das salas (nomes, cadeiras, fotos) + lista de pendências
    │   ├── privacidade.ts # controlador, Encarregado, tratamentos, bases legais, inventário de cookies (LGPD)
    │   ├── site.ts     # variáveis VITE_* (empresa, contatos, GA4, site)
    │   └── seo.ts      # metadados por rota (lidos pelo app E pelo build)
    ├── components/
    │   ├── Logo.tsx    # <Logo layout=horizontal|vertical|completa variante=cor|mono/>; cores vêm do CSS
    │   ├── logo-paths.ts # geometria OFICIAL (Padrão, Compacta, Institucional). Trocar a marca = trocar este arquivo + public/brand
    │   └── logo-slogan.ts # slogan institucional (carregado sob demanda via LogoSlogan.tsx)
    ├── privacy/        # consentimento.ts (opt-in granular, revogável) e BannerPrivacidade.tsx
    ├── legal/          # PoliticaPrivacidade, TermosDeUso e PoliticaReservas (carregados sob demanda)
    ├── rotas.ts        # caminhos reais dos documentos legais (/privacidade…), navegação sem recarregar
    ├── seo.ts          # título, descrição, canonical e Open Graph por tela
    ├── theme/
    │   └── tema.tsx    # TemaProvider, useTema, TemaToggle (Sistema → Claro → Escuro)
    ├── styles/
    │   ├── tokens.css  # variáveis semânticas do tema claro e escuro
    │   ├── app.css     # estilos dos componentes (classes `ip-*`)
    │   └── fonts.css   # @font-face da Plus Jakarta Sans
    ├── assets/fonts/   # woff2 latin e latin-ext
    └── vite-env.d.ts
```

**Organização por camadas** (antes tudo ficava em um `App.tsx` de 4,5 mil linhas)

| Camada | Onde | Conteúdo |
| --- | --- | --- |
| Tipos | `src/domain/tipos.ts` (e `Espaco` em `src/config/espacos.ts`) | `Solicitante`, `Reserva`, `Visita`, `Reuniao`, `Prestador`, `Chamado`, `Historico`, `Estado`, `Acao` |
| Constantes e dados | `src/domain/dados.ts`, `dadosAreas.ts`, `seed.ts` | Parâmetros de negócio, `CONTAS_DEMO`, `PRESTADORES`, `BASE_RELATORIOS`, `criarEstadoInicial()` |
| Regras de negócio | `src/domain/regras.ts`, `regrasAreas.ts` | Funções puras: datas, validações, conflitos, sugestões, agenda, relatórios, `autenticar` |
| Estado global | `src/state/loja.tsx` | `reducer`, `registrar` (histórico + e-mail simulado), `LojaCtx`, `useLoja` |
| Interface | `src/ui/*` | `Botao`, `Campo*`, `Tag`, `Alerta`, `Toasts`, `Cabecalho`, `Rodape`, `FotoEspaco`; estilos `ip-*` em `src/styles/app.css` |
| Telas | `src/areas/*` | Visitante (`Home`, reserva em 3 passos, `VisitaForm`, `ChamadoForm`), Gestor (`GestorFila`, `GestorEspacos`, `GestorVisitas`, `GestorSolicitantes`, `GestorRelatorios`, `GestorChamados`), Prestador (`PrestadorLogin`, `PrestadorChamados`) |
| Raiz | `src/App.tsx` | Sessão, roteamento por hash e `<Suspense>` |

Os arquivos com o sufixo `Areas` (`dadosAreas`, `regrasAreas`, `componentesAreas`) guardam só o que as telas sob demanda usam, para não pesar no pacote da primeira tela.

```mermaid
flowchart LR
  UI["Telas React (src/areas)"]
  V["Visitante"] --> UI
  G["Gestor"] --> UI
  P["Prestador"] --> UI
  UI -->|"despachar(Acao)"| R["reducer"]
  R --> E[("Estado em memória")]
  E -->|"LojaCtx"| UI
  RN["Regras puras: conflitos, antecedência, relatórios"] --> UI
  RN --> R
```

**Modelo de dados (em memória)**

| Entidade | Campos principais | Identificador |
| --- | --- | --- |
| `Espaco` | nome, tipo, capacidade, recursos, ativo, fotos | `esp-*` |
| `Solicitante` | nome, tipo, empresa, e-mail, telefone | `sol-NNN` |
| `Reserva` | espacoId, data, início, fim, participantes, finalidade, status, motivoRecusa (a capacidade excedida é calculada na hora por `acimaDaCapacidade`) | `R-NNN` |
| `Visita` | instituição, data, início, fim (início + 90 min), visitantes, objetivo, status, motivoRecusa | `V-NNN` |
| `Reuniao` | data, início, fim, título, espacoId (somente dado de exemplo) | `RI-N` |
| `Chamado` | categoria, espacoId (opcional), assunto, descrição, status, prestadorId (opcional), abertoEm | número sequencial (#104 em diante) |
| `Prestador` | nome, área (2 fixos) | `pr-N` |
| `Historico` | ref (reserva, visita ou chamado), refId, quando, autor, de → para, nota | `H-N` |

---

## 7. LGPD e privacidade

Referência: Lei nº 13.709/2018, texto compilado em `github.com/ctresb/leis` (`federal/leis-ordinarias/2018/lei-13709-2018-08-14.md`).

| Tema | Onde está | Artigos |
| --- | --- | --- |
| Política de Privacidade, Termos de Uso e Política de Reservas/Cancelamento (`/privacidade`, `/termos`, `/cancelamento`) | `src/legal/*`, dados em `src/config/privacidade.ts` | 6º VI, 9º; CDC art. 49 |
| Encarregado (DPO) e controlador públicos (`/privacidade#encarregado`, rodapé) | `ENCARREGADO` e `CONTROLADOR` em `src/config/privacidade.ts` | 5º VI–VIII, 41 §1º |
| Direitos do titular e prazos | Seção 7 da política (lê `DIREITOS_TITULAR`) | 18, 19 |
| Aviso de privacidade, preferências e revogação ("Preferências de cookies" no rodapé) | `src/privacy/*` | 7º I, 8º, 9º |
| Aviso de finalidade e ciência (caixa desmarcada) nos formulários de reserva, visita e chamado | `CienciaPrivacidade` em `src/areas/visitante/Fluxos.tsx` | 6º I/III/VI, 9º |
| Aceite obrigatório na reserva: "Li e concordo com os Termos de Uso e estou ciente da Política de Privacidade do Inpetu Hub." (caixa desmarcada, links em nova aba). Sem marcar, o envio é barrado com mensagem. O aceite vai junto da reserva (`aceite`: `termosDeUso`, `politicaDePrivacidade`, `aceitoEm` em ISO UTC, `versaoDocumentos`), entra no histórico e aparece ao Gestor | `CienciaPrivacidade` (`Fluxos.tsx`), `AceiteLegal` (`src/domain/tipos.ts`) | 8º §2º, 9º, CDC |
| Minimização: telefone opcional, limites de tamanho, alerta contra dados sensíveis nos textos livres | formulários em `src/areas/visitante/Fluxos.tsx` | 6º III, 5º II |
| Segurança: CSP restrita ao próprio site, HSTS, X-Frame-Options, Permissions-Policy | `netlify.toml`, `public/tema-init.js` | 6º VII, 46, 49 |

**Mapa de dados.** Não há backend, cookies, analytics nem recursos de terceiros. O único armazenamento no navegador é `localStorage`: `inpetu-consentimento` (escolha de privacidade) e `inpetu-tema` (só após o clique no botão de tema). O inventário fica em `ARMAZENAMENTO` (`src/config/privacidade.ts`) e aparece na política e na central de preferências.

**Adotar uma ferramenta externa (analytics, pixel, chat):** (1) registre-a em `FERRAMENTAS_OPCIONAIS` (`src/privacy/consentimento.ts`), que só a executa após o aceite da categoria e a desfaz na revogação; (2) libere o domínio em `script-src`/`connect-src` no `netlify.toml`; (3) atualize `ARMAZENAMENTO`, a política e `VERSAO_POLITICA`. Nunca coloque `<script>` de terceiros no `index.html`.

**Pendências que dependem de decisão jurídica/negocial**

| # | Pendência | Onde preencher |
| --- | --- | --- |
| 1 | Indicar formalmente o Encarregado (DPO) e divulgar o nome (Art. 41 §1º). Enquanto isso, `contato@inpetu.com.br` (`CONTATO_GERAL`) recebe os pedidos dos titulares; se o Encarregado tiver e-mail próprio, preencha `ENCARREGADO.email` | `ENCARREGADO`, `CONTATO_GERAL` |
| 2 | Razão social, CNPJ e endereço já usam os dados da UFSC (mantenedora; o hub não tem CNPJ próprio). Falta o foro dos Termos e confirmar o número do endereço (1380-1984) | `src/config/site.ts`; `TermosDeUso.tsx` |
| 3 | Validar as bases legais (todas marcadas "a confirmar") e os prazos de retenção (hoje "a definir pelo hub") | `TRATAMENTOS` |
| 4 | Provedor de hospedagem (Netlify): contrato de operador e transferência internacional (Arts. 33–36) | seção 5 da política |
| 5 | **"Suas solicitações"** consulta só pelo e-mail, sem verificação, e a Home sugere e-mails de exemplo. Em produção, trocar por link com token enviado ao e-mail do solicitante (exige backend) | `MinhasSolicitacoes` em `src/areas/visitante/Home.tsx` |
| 6 | **Credenciais de demonstração** do Gestor/Prestador aparecem preenchidas nas telas de login e no código. Remover antes de operar com dados reais; o login real exige backend com senha protegida | `CONTAS_DEMO`, `LoginCard` |
| 7 | Processo para atender requisições de titulares (prazo de 15 dias, Art. 19) e para comunicar incidentes à ANPD (Art. 48) | procedimento interno |
| 8 | Revisão jurídica final dos textos (marcados como minuta) | `src/legal/*` |

---

## 8. Identidade visual (logos)

| Onde | Componente / arquivo | Layout e variante |
| --- | --- | --- |
| Cabeçalho | `<Logo />` em `src/ui/Cabecalho.tsx` | horizontal, cor (azul-marinho + azul; no escuro, "InPETU" claro) |
| Rodapé | `<Logo layout="completa" />` em `src/ui/Rodape.tsx` | marca + slogan, em cor (as cores seguem o tema; o slogan só é baixado quando o rodapé está perto de aparecer) |
| Logins (Gestor e Prestador) | `<Logo layout="vertical" />` | empilhada, cor |
| Estados vazios | `<Logo variante="mono" decorativo />` | horizontal, uma cor, discreta |
| Favicon e ícones do app | `public/brand/favicon.svg` (+ PNG 32 de reserva), `icone-192/512.png`, `apple-touch-icon.png` | glifo "In" branco sobre azul-marinho |
| Carregamento inicial | bloco `.ip-splash` no `index.html` | glifo "In" pulsando até o React montar |
| Compartilhamento (Open Graph/Twitter) | `public/brand/og-image.png` (1200×630) + metatags no `index.html` | marca completa branca sobre azul-marinho |

- **Cores**: nada fica gravado no SVG do componente. `--ip-logo-ink`, `--ip-logo-blue` e `--ip-ink` (em `src/styles/tokens.css`) mudam com o tema.
- **Open Graph exige URL absoluta**: o build troca `__SITE_URL__` por `VITE_SITE_URL` (se definida) ou pela variável `URL` que o Netlify já fornece. Sem nenhuma das duas, o caminho fica relativo.
- **Masters**: `public/brand/logo-*.svg` guardam as cores originais para uso fora do app (apresentações, e-mail, impressos).
- **404**: `public/404.html` (+ `404.css`) é uma página estática do site. O `netlify.toml` não tem mais o coringa `/*`, então um caminho inexistente responde **status 404** de verdade (sem soft-404).

---

## 9. Produção no Brasil: rodapé legal, SEO e GA4

Guia completo de configuração externa (DNS, SSL, backups, e-mail, GA4, Search Console): [`docs/CHECKLIST-PRODUCAO.md`](docs/CHECKLIST-PRODUCAO.md).

**Variáveis de ambiente** (todas opcionais; `.env.example` lista todas, e no Netlify entram em *Environment variables*):
`VITE_SITE_URL`, `VITE_RAZAO_SOCIAL`, `VITE_CNPJ`, `VITE_ENDERECO_COMPLETO`, `VITE_EMAIL_DESTINO`, `VITE_TELEFONE`, `VITE_WHATSAPP_NUMERO`, `VITE_GA4_MEASUREMENT_ID`, `VITE_GSC_VERIFICATION_CODE`.
Sem valor, o rodapé e as políticas mostram **[PREENCHER]** em destaque; GA4 e WhatsApp simplesmente não aparecem.

| Item | Como funciona |
| --- | --- |
| Rodapé (Decreto nº 7.962/2013) | Razão social, CNPJ, endereço, e-mail, telefone, links legais e "Preferências de cookies", sempre visíveis (o WhatsApp, se configurado, aparece só na política de reservas) |
| Rotas | `/privacidade`, `/termos`, `/cancelamento` têm URL própria. O build gera um HTML estático para cada uma (título, descrição, canonical e Open Graph próprios; o WhatsApp não executa JavaScript). `/` continua sendo o app |
| `robots.txt` e `sitemap.xml` | Gerados no build (`vite.config.ts`). O sitemap usa `VITE_SITE_URL` ou a `URL` do Netlify; sem nenhum dos dois o build avisa e omite o sitemap |
| Metatags | `<meta name="robots" content="index, follow">`, canonical, Open Graph, Twitter Card, verificação do Search Console (só se houver código) |
| Google Tag Manager | Contêiner `GTM-TR7XMJJ2` (troque com `VITE_GTM_ID`; vazio desliga). Também carregado por `src/privacy/consentimento.ts`, **só depois** do aceite de "Analíticos", sem `<script>` no HTML; ao revogar, o script e os cookies `_ga*` são removidos (o que já executou na visita só some ao recarregar) |
| GA4 | Carregado por `src/privacy/consentimento.ts` **somente** se houver `VITE_GA4_MEASUREMENT_ID` **e** o aceite de "Analíticos"; é removido (e os cookies `_ga*` apagados) ao revogar. A CSP libera os domínios do Google no `netlify.toml` |
| Anti-spam e sanitização | Campo-isca invisível nos 3 formulários, remoção de caracteres de controle e de direção invisível, limites de tamanho nos campos |
| Mobile | Alvos de toque de no mínimo 44×44 px abaixo de 768 px ou em telas por toque, sem rolagem horizontal (conferido em 9 telas a 375 px) |
| Imagens | Fotos das salas em WebP (≈ 20 KB cada), `loading="lazy"`, `decoding="async"` e `width`/`height` explícitos; o logo é SVG. O hero só pede imagem se `HERO_FOTO` (em `src/config/site.ts`) tiver um caminho (antes pedia `/hub/capa.jpg`, que não existe, e dava 404 a cada visita) |
| Formulários e endpoints | **Os formulários são simulados: não há endpoint.** Receber os pedidos exige um backend (ver seção 9 do checklist) |

---

## 10. Identidade visual oficial: tokens e SVGs

Fonte: site oficial do hub (WordPress + Divi) e o pacote de SVGs oficiais. Os tokens vivem em `src/styles/tokens.css`.

| Token | Valor oficial | Onde aparece |
| --- | --- | --- |
| Azul da marca | `#0077CC` | botões, bordas ativas, "hub" no logo, gradiente do hero |
| Azul-marinho | `#181F37` | "InPETU" no logo, fim do gradiente do hero, títulos |
| Rodapé | claro: `#FFFFFF` com texto `#1C1C1C` · escuro: `#222222` com texto `#FFFFFF` (o `#main-footer` do site oficial) | rodapé |
| Off-white | `#FAFAFA` | fundo da página e do cabeçalho |
| Azul-escuro / azul-claro / ciano | `#02569A` / `#70B0DD` / `#00C3FF` | hover do botão e texto de link / link no escuro / realce do menu |
| Texto | `#1C1C1C`, secundário `#666`, linhas `#E6E6E6` e `#D8D8D8` | corpo, apoio, bordas |
| Tipografia | Plus Jakarta Sans 800 (títulos, `clamp(28px,3vw,40px)`), Lato (corpo; menu 700 caixa-alta 13px; botões 700) | todo o site |
| Raios | botão/campo 8 · interno 12 · aviso 16 · **cartão/modal/imagem 24** (o banner do hero ocupa a largura toda, sem cantos arredondados) | `--ip-r-*` |
| Sombras | cabeçalho `0 12px 18px -6px rgba(0,0,0,.12)` · cartão `0 2px 5px rgba(0,0,0,.1)` · hover `0 4px 24px rgba(0,0,0,.08)` | `--ip-sh*` |
| Movimento | `0,2 s ease-in-out` | `--ip-t` |
| Hero | `linear-gradient(180deg, #0077CC, #181F37)`, texto branco | `.ip-hero-sec` |

**Desvios de propósito (acessibilidade).** O hover `#00C3FF` do menu tem contraste 1,9:1 e o `#73859F` como texto 3,7:1; por isso o ciano é só realce (barra superior do item em hover) e o texto usa `#02569A` / `#666`. Os links usam `#02569A` (7,5:1) em vez de `#0077CC` (4,7:1). **Tema escuro** (modelado na versão escura de referência do site oficial): carvão neutro `#1A1C1E` de fundo, cartões `#202324`, campos mais fundos `#181A1B`, cabeçalho `#1C1E1F`, linhas azul-acinzentadas `#2B3540`, texto off-white quente `#E8E6E3` (secundário `#A39B90`), links e menu em azul-céu `#52B7FF` (hover `#8CCFFF`), botões no azul da marca `#0077CC` e hero em azul fosco `#1B578B → #16222F`. Todos os pares de texto passam de 4,5:1.

**SVGs.** Os 12 arquivos oficiais estão em `public/brand/` (renomeados por versão e cor). O app usa a geometria deles inline (`logo-paths.ts`), pintada pelo CSS: Padrão no cabeçalho, Compacta nos logins, Institucional no rodapé. O pacote não traz ícones de funcionalidades, selos nem ilustrações; os ícones da interface continuam sendo da biblioteca lucide-react. O glifo "In" do favicon usa os caminhos oficiais do "I" e do "n".

Conferido no navegador nos dois temas: 0 textos abaixo de AA em cerca de 900 medidos por tema, 0 alvos de toque abaixo de 44 px e nenhuma rolagem horizontal a 375 px.

---

## 11. Desempenho e acessibilidade

### 11.1 Carregamento sob demanda

A primeira tela baixa só o essencial; o resto vem quando a pessoa está prestes a precisar (`src/areas/carregamento.ts`).

| Pacote | gzip | Quando carrega |
| --- | --- | --- |
| `index` (cabeçalho, Home, rodapé, estado) + `react` + CSS | 26,1 + 69,2 + 9,5 KB | primeira tela |
| Fluxos do visitante (`Fluxos`, `componentesAreas`, `FotoEspaco`) | 7,7 + 4,1 + 1,1 KB | em ociosidade logo depois da Home (não baixa com "economia de dados" nem em rede 2G) |
| Gestor (`Gestor`, `compartilhado`) | 9,7 + 3,3 KB | ao aproximar o mouse, focar ou tocar em "Área do gestor" |
| Prestador | 1,5 KB | idem, em "Área do prestador" |
| Política de Privacidade, Termos de Uso e Política de Reservas | 4,8 / 1,7 / 2,2 KB | ao abrir cada documento |
| Slogan do logo (`LogoSlogan`) | 8,0 KB | quando o rodapé está a 400 px de aparecer na tela |

- **Resultado:** o JavaScript inicial caiu de 371 KiB (112,8 KiB com gzip) para 294 KiB (93,3 KiB); o pacote do app, de ≈ 150 KiB para 76 KiB.
- **Sem saltos:** `useTransition` mantém a tela atual até o pacote da próxima chegar; o `<Suspense>` usa um aviso com a altura de uma tela (`Carregando`), então o rodapé não se mexe.
- **Renderização:** `Cabecalho`, `Rodape`, `Toasts` e `BannerPrivacidade` são memoizados e recebem callbacks estáveis, então digitar em um formulário não os renderiza de novo. `useMemo` só nas listas que custam algo (fila, agenda, relatórios). Chaves das listas são ids; timers, listeners e observers são desfeitos ao sair da tela.
- **Código removido:** campo derivado `Reserva.acimaCapacidade`, classes e tokens de CSS sem uso, variante `sobre-azul` e `LogoIcon` do logo, exports sem importador.
- **Medido no build local:** CLS ≈ 0, nenhuma tarefa longa (> 50 ms) e 11 requisições na Home. O Lighthouse não foi executado nesta máquina; veja a lista abaixo.

### 11.2 Convenções de acessibilidade

| Tema | Como está no código |
| --- | --- |
| Campos | `obrigatorio` põe `aria-required` no controle; `opcional` acrescenta "(opcional)" ao rótulo visível (sem asterisco: quem não tem a marca é obrigatório). Erro com `aria-invalid` + `aria-describedby`, e o foco vai para o primeiro campo inválido (`focarPrimeiroErro`) |
| Modal | `role="dialog"` com nome vindo do título (`useId`), foco inicial dentro, Tab preso, `Esc` fecha, fundo `inert`, rolagem travada sem "pular" a página e foco devolvido a quem abriu (ou ao `<main>` se esse item sumiu) |
| Títulos | um `h1` por tela (`Pagina`); `h2` para seções e itens de lista; `h3` só dentro de uma seção `h2` |
| Imagens e ícones | fotos dos espaços e do hero com `alt=""` (o nome já está no título do cartão); logo SVG com `role="img"` e nome, ou `aria-hidden` quando decorativo. O lucide-react 0.468 **não** põe `aria-hidden` nos ícones: passe sempre `aria-hidden="true"` |
| Avisos | região viva permanente (`Toasts`); o relógio de 8 s para enquanto o ponteiro ou o foco estiver no aviso (WCAG 2.2.1). Erros pontuais usam `role="alert"` |
| Tabelas | `<caption>` + `th scope`; as que rolam na horizontal ficam em uma região focável com nome (`role="region"` + `tabIndex={0}`) |
| Foco | `:focus-visible` com contorno de 2 px; o link "Pular para o conteúdo" é o primeiro item e leva o foco ao `<main>`; o aviso de privacidade vem logo depois dele na ordem do DOM |
| Movimento e contraste | `prefers-reduced-motion` desliga transições e animações; `forced-colors` (temas de contraste do Windows) mantém visíveis chips ligados, interruptores, barras e o banner |
| Toque | 44 × 44 px abaixo de 768 px ou com `pointer: coarse`; interruptores têm área de toque ampliada por `::after` |

### 11.3 Como validar

1. **Lighthouse** (DevTools → Lighthouse, Navegação, Mobile e Desktop) sobre `npm run build && npm run preview`. Metas: Desempenho ≥ 90, Acessibilidade 100, CLS < 0,1, LCP < 2,5 s.
2. **Teclado**: Tab e Shift+Tab percorrem skip link → aviso de privacidade → cabeçalho → conteúdo → rodapé, sem armadilhas; Enter e Espaço acionam botões; `Esc` fecha modais e o foco volta ao botão que os abriu; o contorno de foco é sempre visível.
3. **Leitor de tela** (NVDA no Windows ou VoiceOver): conferir o nome e o papel dos campos ("obrigatório"), a leitura do erro ao focar o campo, o anúncio dos avisos de e-mail, a lista de títulos (H) e a de regiões (D).
4. **Rede e perfil** (DevTools → Network com "Disable cache" e Slow 4G; Performance): na Home só `index`, `react`, CSS e 3 fontes; `Fluxos` chega em ociosidade; `Gestor` só ao aproximar o mouse do botão; nenhuma tarefa longa ao digitar nos formulários.
