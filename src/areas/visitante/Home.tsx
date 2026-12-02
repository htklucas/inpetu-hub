/**
 * Home do visitante e consulta "Suas solicitações". É a primeira tela, por isso fica no pacote principal.
 */
import React, { useState, useMemo } from 'react';
import { Building2, Calendar, LifeBuoy, Search } from 'lucide-react';
import { HERO_FOTO } from '../../config/site';
import { useLoja } from '../../state/loja';
import { emailNorm, faixa, fmtData, nomeDoEspaco, plural, validarEmail } from '../../domain/regras';
import { Alerta, Botao, CampoTexto, Chip, EstadoVazio, TagStatus } from '../../ui/componentes';
import { type TelaVisitante } from './tipos';

/* ── H · Home ───────────────────────────────────────────────────────────────── */

export function Home({ irPara }: { irPara: (t: TelaVisitante) => void }) {
  const servicos = [
    {
      icone: <Calendar size={22} aria-hidden="true" />,
      titulo: 'Reservar espaço',
      texto: 'Auditório, salas de reunião, coworking e espaços maker, por data e horário.',
      acao: 'Reservar',
      destino: 'reserva1' as TelaVisitante,
      variante: 'primario' as const,
    },
    {
      icone: <Building2 size={22} aria-hidden="true" />,
      titulo: 'Visita técnica guiada',
      texto: 'Conheça o hub e as startups residentes. Peça com 3 dias úteis de antecedência.',
      acao: 'Solicitar visita',
      destino: 'visita' as TelaVisitante,
      variante: 'primario' as const,
    },
    {
      icone: <LifeBuoy size={22} aria-hidden="true" />,
      titulo: 'Abrir chamado',
      texto: 'Relate problemas de infraestrutura, equipamentos, Wi-Fi ou acesso.',
      acao: 'Abrir chamado',
      destino: 'chamado' as TelaVisitante,
      variante: 'secundario' as const,
    },
  ];
  return (
    <div>
      <section className="ip-hero-sec ip-gutter">
        <div className={`ip-wrap py-14 sm:py-20 ${HERO_FOTO ? 'ip-hero-grid' : ''}`}>
          <div>
            <h1 className="ip-hero max-w-3xl">Reserve espaços e agende visitas técnicas no InPETU hub</h1>
            <p className="mt-5 max-w-2xl text-lg text-ip-muted">Sem criar conta: escolha o serviço, preencha seus dados e acompanhe a resposta por e-mail.</p>
          </div>
          {HERO_FOTO && <img src={HERO_FOTO} alt="" width={1280} height={800} decoding="async" fetchPriority="high" className="ip-hero-foto" />}
        </div>
      </section>
      <div className="ip-gutter">
        <div className="ip-wrap flex flex-col gap-12 py-12">
          <section aria-labelledby="h-servicos">
            <h2 id="h-servicos" className="ip-sec">
              O que você precisa?
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {servicos.map((s) => (
                <article key={s.titulo} className="ip-card ip-card-lg flex flex-col gap-3 p-6 sm:p-7">
                  <span className="ip-icone">{s.icone}</span>
                  <h3 className="text-xl font-bold">{s.titulo}</h3>
                  <p className="text-sm text-ip-muted">{s.texto}</p>
                  <div className="mt-auto pt-2">
                    <Botao variante={s.variante} onClick={() => irPara(s.destino)}>
                      {s.acao}
                    </Botao>
                  </div>
                </article>
              ))}
            </div>
          </section>
          <Alerta tom="aviso" titulo="Toda solicitação passa por aprovação">
            Reservas e visitas ficam "Pendentes" até a confirmação do Gestor do Hub, e você é avisado por e-mail.
          </Alerta>
          <MinhasSolicitacoes />
        </div>
      </div>
    </div>
  );
}

/** resumo das solicitações do visitante, buscado pelo e-mail (não há conta). */
function MinhasSolicitacoes() {
  const { estado, despachar } = useLoja();
  const [campo, setCampo] = useState(estado.ultimoEmail);
  const [aplicado, setAplicado] = useState(estado.ultimoEmail);
  const [erro, setErro] = useState<string | null>(null);

  const buscar = (valor: string) => {
    const e = validarEmail(valor);
    setErro(e);
    if (e) {
      document.getElementById('busca-email')?.focus(); // o leitor de tela lê o erro ao focar o campo
      return;
    }
    setAplicado(emailNorm(valor));
    despachar({ tipo: 'ultimoEmail', email: valor });
  };

  const itens = useMemo(() => {
    const lista = [
      ...estado.reservas
        .filter((r) => r.email === aplicado)
        .map((r) => ({
          chave: `r-${r.id}`,
          ordem: r.criadoEm,
          icone: <Calendar size={18} aria-hidden="true" />,
          titulo: `${nomeDoEspaco(estado, r.espacoId)} · ${fmtData(r.data)}, ${faixa(r.inicio, r.fim)}`,
          detalhe: `Reserva · ${r.finalidade}`,
          status: r.status as string,
          ativo: r.status !== 'Recusada',
          motivo: r.motivoRecusa,
        })),
      ...estado.visitas
        .filter((v) => v.email === aplicado)
        .map((v) => ({
          chave: `v-${v.id}`,
          ordem: v.criadoEm,
          icone: <Building2 size={18} aria-hidden="true" />,
          titulo: `Visita técnica · ${fmtData(v.data)}, ${faixa(v.inicio, v.fim)}`,
          detalhe: `${v.instituicao} · ${plural(v.visitantes, 'visitante', 'visitantes')}`,
          status: v.status as string,
          ativo: v.status !== 'Recusada',
          motivo: v.motivoRecusa,
        })),
      ...estado.chamados
        .filter((c) => c.email === aplicado)
        .map((c) => ({
          chave: `c-${c.numero}`,
          ordem: `${c.abertoEm}T23:59`,
          icone: <LifeBuoy size={18} aria-hidden="true" />,
          titulo: `Chamado #${c.numero} · ${c.assunto}`,
          detalhe: `Chamado · aberto em ${fmtData(c.abertoEm)}`,
          status: c.status as string,
          ativo: c.status !== 'Fechado' && c.status !== 'Resolvido',
          motivo: undefined as string | undefined,
        })),
    ];
    return lista.sort((a, b) => Number(b.ativo) - Number(a.ativo) || b.ordem.localeCompare(a.ordem));
  }, [estado.reservas, estado.visitas, estado.chamados, estado.espacos, aplicado]);

  const exemplos = ['nilda@empresa.com.br', 'rafael@startupbeta.com', 'visitas@escola.edu.br'];

  return (
    <section aria-labelledby="h-minhas" className="ip-card p-5 sm:p-6">
      <h2 id="h-minhas" className="ip-sec">
        Suas solicitações
      </h2>
      <p className="mt-1 text-sm text-ip-muted">Como não há conta, a busca é pelo e-mail usado no pedido. Reservas, visitas e chamados aparecem com o status atual.</p>
      <form
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start"
        noValidate
        onSubmit={(ev: React.FormEvent<HTMLFormElement>) => {
          ev.preventDefault();
          buscar(campo);
        }}
      >
        <CampoTexto id="busca-email" rotulo="E-mail do solicitante" obrigatorio valor={campo} onMudar={setCampo} erro={erro} placeholder="nome@empresa.com.br" tipo="email" className="sm:max-w-md sm:flex-1" />
        <div className="ip-sob-rotulo">
          <Botao tipo="submit" variante="secundario">
            <Search size={16} aria-hidden="true" />
            Buscar
          </Botao>
        </div>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-ip-muted">Exemplos:</span>
        {exemplos.map((x) => (
          <Chip
            key={x}
            onClick={() => {
              setCampo(x);
              buscar(x);
            }}
          >
            {x}
          </Chip>
        ))}
      </div>
      <div className="mt-5" aria-live="polite">
        {itens.length === 0 ? (
          <EstadoVazio titulo={`Nenhuma solicitação para ${aplicado}`} texto="Faça uma reserva, peça uma visita ou abra um chamado e ela aparece aqui." />
        ) : (
          <ul className="flex flex-col gap-3">
            {itens.map((i) => (
              <li key={i.chave} className={`flex flex-wrap items-start gap-3 rounded-xl border border-ip-line p-4 ${i.ativo ? 'bg-ip-surface' : 'bg-ip-bg'}`}>
                <span className="mt-0.5 text-ip-muted">{i.icone}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{i.titulo}</p>
                  <p className="ip-t13 mt-0.5 text-ip-muted">{i.detalhe}</p>
                  {i.motivo && <p className="ip-t13 mt-1 text-ip-bad">Justificativa do Gestor: {i.motivo}</p>}
                </div>
                <TagStatus status={i.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
