# Checklist de produção — InPETU hub

Tudo o que o código **não** resolve sozinho. Marque cada item antes de divulgar o site. Itens com **[PREENCHER]** aparecem em destaque no site enquanto faltarem.

> Este checklist é técnico e operacional. Os textos legais (Política de Privacidade, Termos, Reservas e Cancelamento) são **minutas** e precisam de revisão de um advogado antes da publicação com dados reais.

---

## 1. Variáveis de ambiente (Netlify → Site configuration → Environment variables)

Depois de salvar, faça **novo deploy** (as variáveis `VITE_*` entram no build). Nenhuma é segredo: todas ficam visíveis no navegador.

| Variável | O que é | Efeito no site | Preenchida? |
| --- | --- | --- | --- |
| `VITE_SITE_URL` | Endereço público, sem barra final (`https://inpetu.com.br`) | canonical, `og:image`, `robots.txt` e `sitemap.xml`. Se vazia, vale a `URL` que o Netlify já fornece | ☐ |
| `VITE_RAZAO_SOCIAL` | Razão social. **Já preenchida por padrão: UFSC** (o hub não tem CNPJ próprio) | Rodapé e páginas legais | ✔ (só para sobrescrever) |
| `VITE_CNPJ` | CNPJ. **Padrão: 83.899.526/0001-82 (UFSC)** | Rodapé e páginas legais | ✔ |
| `VITE_ENDERECO_COMPLETO` | Endereço. **Padrão: Av. Luiz Boiteux Piazza, 1380-1984 (Sapiens Parque), Canasvieiras, Florianópolis/SC, CEP 88054-700** | Rodapé e política | ✔ (confirmar o número) |
| `VITE_EMAIL_DESTINO` | E-mail de atendimento e de pedidos de titulares (padrão `contato@inpetu.com.br`) | Rodapé, políticas | ☐ |
| `VITE_TELEFONE` | Telefone de atendimento. **Padrão: +55 (48) 3239-2030** | Rodapé (link `tel:`) | ✔ |
| `VITE_WHATSAPP_NUMERO` | Só dígitos com país e DDD (`5548999990000`) | Política de reservas, em `/cancelamento` (link `wa.me`; o rodapé não exibe) | ☐ |
| `VITE_GA4_MEASUREMENT_ID` | ID do GA4 (`G-XXXXXXXXXX`) | Liga o GA4, **somente após o aceite de "Analíticos"** | ☐ |
| `VITE_GSC_VERIFICATION_CODE` | Só o valor do `content` da metatag do Search Console | Emite a metatag de verificação | ☐ |

Exemplo local: copie `.env.example` para `.env`.

## 2. Conteúdo jurídico e comercial

- ☐ **Revisão por advogado** das 3 páginas legais (`src/legal/*`) e dos dados em `src/config/privacidade.ts`.
- ☐ **Emissão de nota/recibo e cobrança:** como o hub não tem CNPJ, confirmar com a UFSC como as receitas são recebidas (ex.: GRU, fundação de apoio, convênio).
- ☐ **Decidir se haverá cobrança.** Hoje o site não processa pagamento. Se houver: preencher valores, formas e prazos em `src/legal/PoliticaReservas.tsx` e atualizar a Política de Privacidade (dados de pagamento, operador de pagamento).
- ☐ **Política de Reservas — todos os [PREENCHER]**: valores, formas de pagamento, prazo de pagamento, nota fiscal, prazo de resposta e de reembolso, antecedência e taxas de cancelamento, no-show, regras de reagendamento.
- ☐ **Encarregado (DPO):** como o controlador é a UFSC (órgão público), **consulte a UFSC sobre o Encarregado institucional** e, se for o dele, divulgue nome e contato (`ENCARREGADO` em `src/config/privacidade.ts`; LGPD art. 41 §1º). Enquanto isso, o e-mail geral atende.
- ☐ **Tratamento por ente público (LGPD, Cap. IV, arts. 23 a 30):** peça ao jurídico/DPO da UFSC que revise as bases legais, pois para a UFSC podem valer hipóteses próprias (ex.: art. 7º, III e art. 23).
- ☐ **Bases legais** e **prazos de retenção** (`TRATAMENTOS`): validar com o jurídico.
- ☐ **Foro** dos Termos de Uso (`src/legal/TermosDeUso.tsx`): por ser a UFSC (ente federal), peça ao jurídico a definição correta.
- ☐ **Direito de arrependimento (CDC art. 49):** confirmar com o jurídico a redação para o caso de reservas gratuitas e de eventos marcados em menos de 7 dias.
- ☐ **Processo interno:** quem atende pedidos de titulares (prazo de 15 dias para a declaração completa, LGPD art. 19) e quem comunica incidentes à ANPD (art. 48).

## 3. Domínio e DNS (Registro.br)

- ☐ Dados do titular e contatos do domínio atualizados no Registro.br; e-mail de contato do domínio é uma caixa que você acessa.
- ☐ Renovação automática ligada e forma de pagamento válida; anotar a data de vencimento.
- ☐ Autenticação em dois fatores na conta do Registro.br.
- ☐ DNS apontando para o Netlify, **conforme o painel do Netlify** (Domain management → seu domínio → "Check DNS configuration"). Não copie IPs de tutoriais: o painel mostra os valores atuais.
  - Domínio principal (apex) e `www`: escolha **um** como principal e redirecione o outro para ele (no Netlify: Domain management → "Set as primary").
  - Reduza o TTL (ex.: 300 s) algumas horas antes de trocar o DNS e volte ao normal depois.
- ☐ DNSSEC: ligar se o provedor de DNS suportar (Registro.br → DNS).
- ☐ Teste de propagação: `nslookup seu-dominio.com.br` e abrir o site pelos dois endereços (apex e `www`).
- ☐ Registros de e-mail do domínio (ver seção 6): **MX, SPF, DKIM e DMARC**.

## 4. Certificado SSL / HTTPS

- ☐ Netlify → Domain management → **HTTPS**: certificado emitido (Let's Encrypt) para o apex e o `www`. Status "Your site has HTTPS enabled".
- ☐ **Force HTTPS** ligado (mesma tela). Teste: `curl -I http://seu-dominio.com.br` deve responder `301` para `https://`.
- ☐ O cabeçalho `Strict-Transport-Security` já vem do `netlify.toml`. Confira em `curl -I https://seu-dominio.com.br`.
- ☐ Teste de qualidade: <https://www.ssllabs.com/ssltest/> (meta: nota A ou A+) e <https://securityheaders.com> (meta: A).
- ☐ Confirme que a página abre sem aviso de "conteúdo misto" (cadeado fechado nas 4 páginas: `/`, `/privacidade`, `/termos`, `/cancelamento`).
- ☐ Só depois de tudo estável por algumas semanas: considerar o HSTS *preload* (irreversível na prática).

## 5. Backups

O site é estático (sem banco de dados), então o "backup" são o código, as variáveis e o DNS:

- ☐ **Repositório** no GitHub com proteção da branch principal, 2FA nas contas e ao menos mais um responsável com acesso. Considere um espelho (outro remoto).
- ☐ **Netlify:** cada deploy fica guardado; sabe voltar a uma versão anterior (Deploys → deploy antigo → "Publish deploy")? Teste uma vez.
- ☐ **Variáveis de ambiente:** guardar uma cópia em cofre de senhas (não no repositório).
- ☐ **Zona DNS:** exportar/printar a zona atual do Registro.br antes de qualquer mudança.
- ☐ **Caixas de e-mail do domínio:** confirmar com o provedor de e-mail se há backup, retenção e quanto tempo.
- ☐ **No dia em que houver backend ou banco** (hoje não há): backups automáticos diários, retenção definida, teste de restauração e contrato de operador (LGPD).

## 6. Caixas de entrada e canais (testar de verdade)

- ☐ `contato@inpetu.com.br` (ou o definido em `VITE_EMAIL_DESTINO`) **existe e recebe**: envie uma mensagem de uma conta externa (Gmail/Outlook) e responda.
- ☐ Verifique a pasta de spam do destinatário e de quem recebe a sua resposta.
- ☐ **SPF, DKIM e DMARC** configurados no DNS do domínio de e-mail; teste em <https://www.mail-tester.com> (meta: 9/10 ou mais).
- ☐ Responsável definido para ler a caixa e responder pedidos de titulares **em até 15 dias**; considere um alias dedicado (ex.: `privacidade@`) e resposta automática de confirmação.
- ☐ **WhatsApp:** número comercial ativo; abrir o link da página de reservas (`/cancelamento`) no celular e no desktop e conferir se abre a conversa com a mensagem inicial.
- ☐ Telefone do rodapé atende no horário que vocês informarem.

## 7. Google Analytics 4 e Search Console

**GA4**
- ☐ Criar a propriedade GA4 e um fluxo de dados *Web*; copiar o ID `G-…` para `VITE_GA4_MEASUREMENT_ID`; novo deploy.
- ☐ **Teste de consentimento** (DevTools → Network, filtro `googletagmanager`): ao abrir o site **não deve haver nenhuma requisição**; só depois de "Aceitar todos" (ou de marcar "Analíticos") elas aparecem; ao revogar em "Preferências de cookies", param.
- ☐ GA4 → Relatórios → Tempo real: o seu acesso aparece depois do aceite.
- ☐ GA4 → Administrador → coleta de dados: desligar sinais do Google e sinalizadores de publicidade se não forem usados; ajustar a retenção de dados (ex.: 2 meses ou 14 meses).
- ☐ A Política de Privacidade já cita o Google quando o GA4 está configurado; revisar o texto (transferência internacional) com o jurídico.

**Search Console**
- ☐ Adicionar a propriedade (prefixo de URL com `https://…`), escolher a verificação por **metatag HTML**, copiar só o valor do `content` para `VITE_GSC_VERIFICATION_CODE`, novo deploy, clicar em "Verificar".
- ☐ Sitemaps → enviar `sitemap.xml`.
- ☐ Inspeção de URL → solicitar indexação de `/`, `/privacidade`, `/termos` e `/cancelamento`.

## 8. SEO e compartilhamento (depois do deploy)

- ☐ `https://seu-dominio/robots.txt` mostra `Allow: /` e a linha `Sitemap:`.
- ☐ `https://seu-dominio/sitemap.xml` lista as 4 URLs com o domínio correto (não `localhost`, não `netlify.app`).
- ☐ Ver o código-fonte de cada página: `<title>`, `description`, `canonical` e `og:*` corretos. Não pode existir `noindex` (só o `404.html` tem).
- ☐ **Prévia de compartilhamento:** Facebook Sharing Debugger (<https://developers.facebook.com/tools/debug/>, "Scrape Again") e colar o link no WhatsApp para ver título, descrição e imagem. O WhatsApp guarda cache: se mudar, teste com `?v=2` no fim do link.
- ☐ Abrir uma URL inexistente: deve mostrar a página 404 do site **com status 404**.
- ☐ Lighthouse (Chrome DevTools) no celular: Desempenho, Acessibilidade, Boas práticas e SEO acima de 90.

## 9. Segurança e produto antes de operar com dados reais

- ☐ **Os formulários hoje são simulados: nada é enviado a servidor.** Não existe endpoint para receber `[EMAIL_DESTINO]`. Antes de operar de verdade é preciso um backend (função do Netlify, serviço de formulários ou API própria) que receba, valide **no servidor** e notifique a equipe.
- ☐ Ao criar esse backend: validação e sanitização no servidor, limite de requisições (*rate limit*), CAPTCHA/Turnstile/hCaptcha (o honeypot do front é só a 1ª barreira), `connect-src` da CSP liberando só o endereço dele, contrato de operador (LGPD).
- ☐ **Remover as credenciais de demonstração** do Gestor e do Prestador (`CONTAS_DEMO`, tela de login) e implantar autenticação real com senhas protegidas no servidor.
- ☐ **"Suas solicitações"** consulta por e-mail sem verificação: trocar por link com token enviado ao e-mail do solicitante.
- ☐ Se o GA4 **não** for usado, remova os domínios do Google da CSP no `netlify.toml` (comentário no próprio arquivo explica).
- ☐ Teste final de ponta a ponta em celular de verdade (iPhone e Android): reserva, visita, chamado, aceite de Termos, banner de cookies, modo escuro.
