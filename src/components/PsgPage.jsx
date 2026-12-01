import React, { useEffect, useState } from 'react';
import { ArrowDown2, MenuBoard } from 'iconsax-react';
import { publicUrl, routeHref } from '../data/basePath';
import { links } from '../data/content';
import PageBreadcrumb from './PageBreadcrumb';
import { ActionLink } from './Ui';
import { PsgEligibility, PsgApprenticeship, PsgRegulation, PsgQuestions } from './PsgInformation';
import './psgPage.css';

const topics = [
  ['psg-about', 'O programa'],
  ['psg-income', 'Participação e renda'],
  ['psg-enrollment', 'Inscrição e matrícula'],
  ['psg-learning', 'Aprendizagem Comercial'],
  ['psg-rules', 'Regulamento e metodologia'],
  ['psg-faq', 'Perguntas frequentes'],
];

function TopicIndex() {
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(topics[0][0]);

  useEffect(() => {
    const headings = topics.map(([id]) => document.getElementById(id)).filter(Boolean);
    if (!headings.length) return;
    let frame = 0;
    function update() {
      frame = 0;
      const top = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 28;
      const current = [...headings].reverse().find(heading => heading.getBoundingClientRect().top <= top);
      setActive((current || headings[0]).id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  function selectTopic(event, id) {
    // No índice recolhível, feche a lista antes de calcular a posição da seção.
    if (!expanded || !window.matchMedia('(max-width: 900px)').matches ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setExpanded(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      if (window.location.hash !== '#' + id) window.history.pushState(null, '', '#' + id);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      setActive(id);
    });
  }

  return <nav className="psg-index" aria-label="Índice de seções">
    <button className="psg-index-toggle" type="button" aria-label={expanded ? 'Fechar índice de seções' : 'Abrir índice de seções'} aria-expanded={expanded} aria-controls="psg-topics" onClick={() => setExpanded(!expanded)}>
      <MenuBoard className="psg-duotone" size={24} variant="Bulk" color="currentColor" aria-hidden="true" /><ArrowDown2 size={18} variant="Bold" color="currentColor" aria-hidden="true" />
    </button>
    <ul id="psg-topics" className={expanded ? 'is-open' : undefined}>
      {topics.map(([id, label]) => <li key={id}>
        <a href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={event => selectTopic(event, id)}>{label}</a>
      </li>)}
    </ul>
  </nav>;
}

function ProgramOverview() {
  return <section aria-labelledby="psg-about">
    <h2 id="psg-about" tabIndex={-1}>O que é o PSG?</h2>
    <div className="psg-overview">
      <div className="psg-overview-content">
        <div className="psg-prose">
          <p>O Programa Senac de Gratuidade (PSG) oferece vagas gratuitas em cursos de formação inicial e continuada e em cursos técnicos de nível médio. Seu objetivo é dar acesso à educação profissional de qualidade a quem tem renda familiar mensal de até dois salários mínimos federais por pessoa.</p>
          <p>O programa nasceu de um acordo firmado em 22 de julho de 2008 entre o Senac, a Confederação Nacional do Comércio de Bens, Serviços e Turismo (CNC) e os ministérios da Educação, do Trabalho e da Fazenda. O Decreto nº 6.633, de 5 de novembro de 2008, ratificou o acordo.</p>
        </div>
        <p className="psg-investment"><strong>66,67%</strong> <span>da Receita Líquida de Contribuição do Senac são investidos no PSG desde 2014. O acordo destina esses recursos à inclusão por meio da educação profissional.</span></p>
      </div>
      <img className="psg-overview-photo" src={publicUrl('/assets/courses-fresh/18337050.webp')} alt="Profissional de gastronomia finaliza pratos na bancada de uma cozinha." width="640" height="420" loading="lazy" decoding="async" />
    </div>
  </section>;
}

function Enrollment() {
  return <section aria-labelledby="psg-enrollment">
    <h2 id="psg-enrollment" tabIndex={-1}>Inscrição e matrícula</h2>
    <div className="psg-prose">
      <h3 id="psg-vacancies" tabIndex={-1}>Consulta de vagas</h3>
      <p>Nos <a href={routeHref(links.notices)}>editais do PSG</a>, você encontra os cursos com vagas gratuitas, os turnos e as unidades. Consulte o cronograma da turma para saber se as inscrições estão abertas. A página de <a href={routeHref(links.results)}>resultados</a> reúne as publicações dos processos seletivos.</p>
      <h3>Como se inscrever</h3>
      <p>Escolha o curso, o turno e a unidade. Confira os requisitos, os documentos e o prazo no edital. Durante o período indicado, siga as instruções do edital para preencher seu cadastro no sistema de inscrições. As vagas seguem a ordem de inscrição prevista para a seleção. Se precisar de ajuda, <a href={routeHref(links.contact)}>entre em contato com a unidade</a>.</p>
      <p>A pré-inscrição direta vale para os cursos do PSG em geral. Na <a href="#psg-learning">Aprendizagem Profissional Comercial</a>, a legislação e as normas do programa atribuem a inscrição ao empregador.</p>
      <h3 id="psg-results" tabIndex={-1}>Resultado e matrícula</h3>
      <p>Encerrado o prazo de pré-inscrição, acompanhe o <a href={routeHref(links.results)}>resultado da seleção</a>. Se você for convocado, compareça presencialmente à unidade indicada e apresente os documentos exigidos no edital para efetivar a matrícula.</p>
    </div>
  </section>;
}

export default function PsgPage({ page }) {
  // A rota chega da API depois da tentativa inicial do navegador de localizar a âncora.
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target?.closest('.psg-page')) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, []);

  return <div className="psg-page">
    <PageBreadcrumb page={page} />
    <header className="psg-hero">
      <div className="psg-hero-copy">
        <h1>Programa Senac <span>de Gratuidade</span></h1>
        <p>Formação profissional gratuita no Maranhão. Conheça os critérios para participar do PSG e acompanhe as seleções.</p>
        <div className="psg-hero-actions">
          <ActionLink href={routeHref(links.notices)} className="psg-primary" arrow>Consultar editais</ActionLink>
          <ActionLink href={routeHref(links.results)} className="psg-secondary" arrow>Ver resultados</ActionLink>
        </div>
      </div>
      <div className="psg-hero-photo">
        <img src={publicUrl('/assets/psg/oficina-de-costura.webp')}
          srcSet={publicUrl('/assets/psg/oficina-de-costura-640.webp') + ' 640w, ' + publicUrl('/assets/psg/oficina-de-costura.webp') + ' 1600w'}
          sizes="(max-width: 760px) 100vw, 50vw" alt="Costureira conduz o tecido pela máquina de costura em um ateliê." width="1600" height="1200" fetchPriority="high" />
      </div>
    </header>
    <div className="psg-layout">
      <TopicIndex />
      <div className="psg-chapters">
        <ProgramOverview />
        <PsgEligibility />
        <Enrollment />
        <PsgApprenticeship />
        <PsgRegulation />
        <PsgQuestions />
      </div>
    </div>
  </div>;
}
