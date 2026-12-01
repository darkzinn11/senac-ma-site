import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowRight2 as ArrowUpRight, Book as BookOpen, Calendar as CalendarDays, ArrowRight2 as ChevronRight, Buildings2, ClipboardText as ClipboardList, DocumentText as FileText, Teacher as GraduationCap, Location as MapPin, SearchNormal1 as Search, Clock, Copy, Element3, Gallery, MedalStar, RowVertical, TickCircle } from 'iconsax-react';
import { HONORS_PATH, isCatalog, isNews, isNotices, localHref } from '../data/portalRoutes';
import { asset, links } from '../data/content';
import { publicUrl, routeHref } from '../data/basePath';
import { courseVisual } from '../data/courseVisuals';
import { courseStatus } from '../data/courseApi';
import useAsync from '../api/useAsync';
import { useSiteData } from '../api/SiteData';
import { listChildPages, listHonors, listNews, listNotices, listResults, listUnits } from '../api/content';
import Html, { sanitizeHtml } from './Html';
import { shapeContent } from './contentShape';
import Breadcrumb from './PageBreadcrumb';
import InformationPage from './InformationPages';
import ContactDirectory from './ContactDirectory';
import { unitContactHtml } from './unitContact';
import CourseCatalog from './CourseCatalog';
import CourseDetail from './CourseDetail';
import ServiceDetails, { servicePaths } from './ServiceDetails';
import PsgPage from './PsgPage';
import { ActionLink, Icon, noFinalPeriod } from './Ui';
import './portalPages.css';
import './articlePage.css';
import './missionPage.css';
import './adminPage.css';
import './honorsPage.css';

const fold = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const prettyDate = value => value ? new Date(value).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'}) : '';
const cleanTitle = text => String(text || '').replace(/\s+/g,' ').trim();
const dest = (link) => localHref(link);
const safeImage = (image) => image && (image.startsWith('https://') || (image.startsWith('/') && !image.startsWith('//'))) ? image : null;

function Intro({page,subtitle,eyebrow}) {
  return <header className="inner-page-heading">
    <Breadcrumb page={page}/>
    <h1>{page.title}</h1>
    {(subtitle || page.excerpt || page.seoDescription) && <p>{noFinalPeriod(subtitle || page.excerpt || page.seoDescription)}</p>}
  </header>;
}
// Imagem de card: se o arquivo ainda não existe no servidor de mídia, cai no pictograma (sem imagem quebrada).
function TileImage({src,alt='',className,eager=false,fallback=null}) {
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[src]);
  if(failed||!safeImage(src))return fallback;
  return <img className={className} src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" onError={()=>setFailed(true)}/>;
}
// Card de página: com foto, foto em cima e texto embaixo; sem foto (ou se ela falhar), um card só de texto com ícone,
// em vez de uma área vazia com pictograma.
function LinkTile({item,detail=false}) {
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[item.cover]);
  const photo=!failed&&safeImage(item.cover);
  const path=item.path||'';
  const TileIcon=item.kind==='post'?BookOpen:path.startsWith('/unidades/')?MapPin:path.startsWith('/institucional/')?Buildings2:GraduationCap;
  return <a className={'inner-tile'+(detail?' is-detail':'')+(photo?'':' is-text')} href={dest(item.path || item.href)}>
    {photo
      ? <div className="inner-tile-art"><img src={photo} alt="" loading="lazy" decoding="async" onError={()=>setFailed(true)}/></div>
      : <span className="inner-tile-icon" aria-hidden="true"><TileIcon size={26} variant="Bulk" color="currentColor"/></span>}
    <div className="inner-tile-text"><h3>{item.title || item.label}</h3>
      {item.excerpt && <p>{item.excerpt}</p>}
      <span>{detail ? 'Conhecer unidade' : 'Saiba mais'} <ArrowRight size={18} variant="Bold" color="currentColor"/></span>
    </div>
  </a>;
}
function ResourceLinks({items,title='Acessos e documentos'}) {
  const filtered=items.filter(item=>item.label && item.href && item.href!=='#');
  if (!filtered.length) return null;
  return <section className="inner-resources" aria-label={title}>
    <h2>{title}</h2><div className="inner-resource-list">
      {filtered.map((item,i)=><a key={i} href={dest(item.href)} className="inner-resource">
        <FileText size={21} variant="Bold" color="currentColor"/><span>{item.label}</span><ArrowUpRight size={19} variant="Bold" color="currentColor"/>
      </a>)}
    </div>
  </section>;
}
function UnitListing() {
  const units=useAsync(listUnits,[]);
  return <section className="inner-stack">
    <div className="inner-section-title"><div><h2>Encontre uma unidade</h2>
      <p>Escolha a unidade e confira estrutura, localização e informações de contato</p></div></div>
    {units.status==='loading'&&<p role="status" className="inner-no-results">Carregando unidades…</p>}
    {units.status==='error'&&<p role="alert" className="inner-no-results">Não foi possível carregar a lista de unidades agora.</p>}
    <div className="inner-tile-grid">{(units.data||[]).map(item=><LinkTile item={item} detail key={item.id}/>)}</div>
  </section>;
}
function InstitutionalRelated({items,title='Explore também'}) {
  if(!items.length)return null;
  return <section className="inner-stack institutional-explore" aria-labelledby="institutional-explore-title">
    <div className="inner-section-title"><h2 id="institutional-explore-title">{title}</h2></div>
    <div className="inner-tile-grid">{items.map(item=><LinkTile item={item} key={item.id}/>)}</div>
  </section>;
}
function MissionVisionPage({page}) {
  const parts=useMemo(()=>{
    const shaped=shapeContent(page.html);
    const doc=new DOMParser().parseFromString(shaped.html,'text/html');
    const purpose=doc.body.querySelector('.prose-purpose');
    if(!purpose)return null;
    const purposeHtml=purpose.outerHTML;
    purpose.remove();
    return {historyHtml:doc.body.innerHTML,purposeHtml};
  },[page.html]);
  const related=useAsync(async()=>(await listChildPages('/institucional/'))
    .filter(item=>item.path!==page.path).slice(0,3),[page.path]);
  if(!parts)return <ContentPage page={page}/>;
  return <div className="mission-page">
    <Breadcrumb page={page}/>
    <section className="mission-hero" aria-labelledby="mission-title">
      <div className="mission-hero-copy">
        <h1 id="mission-title">Missão e Visão</h1>
        <p>Desde 1947, a educação profissional do Senac impulsiona trajetórias e fortalece o comércio no Maranhão</p>
        <ActionLink className="mission-hero-link" href={dest(links.courses)} arrow>Conheça nossos cursos</ActionLink>
      </div>
      <div className="mission-hero-photos" aria-label="Fotografias de pessoas e atividades do Senac">
        <img className="mission-photo-main" src={publicUrl('/media/2025/09/SENAC_73-scaled.jpg')} alt="Jovem em fotografia institucional do Senac" width="2560" height="1703" fetchPriority="high"/>
        <img className="mission-photo-side" src={publicUrl('/media/2026/04/RA-16-1024x692.jpg')} alt="Profissionais de gastronomia do Senac em atividade" width="1024" height="692" loading="lazy"/>
        <img className="mission-photo-side" src={publicUrl('/media/2026/05/codo-formandas-cabelereira-e-depiladora-1-1024x684.jpg')} alt="Formandas de cursos profissionais em Codó" width="1024" height="684" loading="lazy"/>
      </div>
    </section>
    <section className="mission-history" aria-label="História do Senac">
      <div className="mission-history-dates">
        <p><strong>1946</strong><span>Criação do Senac no Brasil</span></p>
        <p><strong>1947</strong><span>Início da atuação no Maranhão</span></p>
        <figure className="mission-history-photo">
          <img src={publicUrl('/media/2024/01/CEP-SAO-LUIS-REDUZIDA-768x512-1.jpg')} alt="Fachada do Centro de Educação Profissional do Senac em São Luís" width="768" height="512" loading="lazy"/>
        </figure>
      </div>
      <Html html={parts.historyHtml} className="inner-prose mission-history-copy"/>
    </section>
    <section className="mission-principles" aria-labelledby="mission-principles-title">
      <h2 id="mission-principles-title">O que nos move</h2>
      <Html html={parts.purposeHtml} className="inner-prose mission-principles-content"/>
    </section>
    <ResourceLinks items={page.links||[]}/>
    <InstitutionalRelated items={related.data||[]}/>
  </div>;
}
function AdministrationRegionalPage({page}) {
  const sections=useMemo(()=>{
    const shaped=shapeContent(page.html);
    const doc=new DOMParser().parseFromString(shaped.html,'text/html');
    return [...doc.body.querySelectorAll(':scope > h2')].map(heading=>{
      const grid=heading.nextElementSibling?.classList.contains('prose-card-grid')?heading.nextElementSibling:null;
      const cards=grid?[...grid.querySelectorAll(':scope > .prose-card')].map(card=>{
        const title=cleanTitle(card.querySelector('h3')?.textContent);
        card.querySelector('h3')?.remove();
        return {title,html:card.innerHTML};
      }):[];
      return {title:cleanTitle(heading.textContent),cards};
    }).filter(section=>section.cards.length);
  },[page.html]);
  const related=useAsync(async()=>(await listChildPages('/institucional/'))
    .filter(item=>item.path!==page.path).slice(0,3),[page.path]);
  const council=sections[0];
  const department=sections[1];
  const councilTitle=council?.title.replace(/\s*-\s*Per[ií]odo:.*/i,'')||'Conselho Regional do Senac/MA';
  const period=council?.title.match(/Per[ií]odo:\s*(.+)$/i)?.[1]||'2022 a 2026';
  return <div className="administration-page">
    <Breadcrumb page={page}/>
    <header className="administration-hero">
      <div><h1>Administração Regional</h1><p>Conheça a composição do Conselho Regional e a estrutura de gestão do Senac no Maranhão</p></div>
      <p className="administration-hero-note"><span>Período do Conselho</span><strong>{period}</strong></p>
    </header>
    {council&&<section className="administration-council" aria-labelledby="council-title">
      <div className="administration-section-heading"><h2 id="council-title">{councilTitle}</h2><p>Representação institucional e participação dos setores que integram o Conselho</p></div>
      <div className="administration-council-layout">
        {council.cards[0]&&<article className="administration-president">
          <h3>{council.cards[0].title}</h3>
          <figure className="administration-president-photo">
            <img src={publicUrl('/media/2026/07/Foto-1-768x511.jpeg')} alt="Maurício Aragão Feijó, presidente do Conselho Regional do Senac no Maranhão" width="768" height="511" loading="lazy"/>
          </figure>
          <Html html={council.cards[0].html}/>
        </article>}
        <div className="administration-representatives">
          {council.cards.slice(1).map((card,index)=><article className={'administration-representative'+(index===0?' is-large':'')} key={card.title}>
            <h3>{card.title}</h3><Html html={card.html}/>
          </article>)}
        </div>
      </div>
    </section>}
    {department&&<section className="administration-directory" aria-labelledby="directory-title">
      <div className="administration-section-heading"><h2 id="directory-title">{department.title}</h2><p>Diretorias, assessorias, núcleos e unidades responsáveis pela gestão regional</p></div>
      {department.cards[0]&&<article className="administration-director">
        <div><span>Direção regional</span><h3>{department.cards[0].title}</h3></div><Html html={department.cards[0].html}/>
      </article>}
      <div className="administration-areas">
        {department.cards.slice(1).map((card,index)=><details key={card.title} open={index===0}>
          <summary>{card.title}<span aria-hidden="true">+</span></summary>
          <Html html={card.html} className="administration-area-content"/>
        </details>)}
      </div>
    </section>}
    <ResourceLinks items={page.links||[]}/>
    <InstitutionalRelated items={related.data||[]}/>
  </div>;
}
function ContentPage({page}) {
  const isUnits=page.path==='/unidades/';
  const isUnit=page.path.startsWith('/unidades/') && !isUnits;
  const isInstitutional=page.path.startsWith('/institucional/');
  // "Explore também": outras unidades ou páginas irmãs, vindas da API (sem bloquear a página).
  const related=useAsync(async()=>{
    if(isUnit)return (await listUnits()).filter(unit=>unit.path!==page.path).slice(0,3);
    if(isInstitutional && page.path!=='/institucional/')return (await listChildPages('/institucional/')).filter(item=>item.path!==page.path).slice(0,3);
    return [];
  },[page.path]);
  const relatives=related.data||[];
  return <>
    <InformationPage page={isUnits?{...page,children:[]}:page}/>
    <ResourceLinks items={page.links||[]} title={page.path.includes('psg')?'Editais e documentos':'Acessos e documentos'}/>
    {page.path==='/licitacoes-2016/' && <NoticesPage kind="licitacao" heading="Editais de licitação"/>}
    {isUnits && <UnitListing/>}
    {relatives.length>0 && <section className="inner-stack"><div className="inner-section-title"><h2>{isUnit?'Outras unidades':'Explore também'}</h2></div>
      <div className="inner-tile-grid">{relatives.map(item=><LinkTile item={item} detail={isUnit} key={item.id}/>)}</div>
    </section>}
  </>;
}

// Contatos: reproduz o conteúdo da página oficial (cada unidade com endereço, CEP, telefones e e-mail em linhas
// separadas). O HTML vem da API e é sanitizado de novo antes de ser exibido.
const escapeHtml=value=>String(value||'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
// A Ouvidoria já tem bloco próprio no fim da página: o link solto no texto de um cartão é removido.
function withoutOmbudsmanLink(html) {
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.body.querySelectorAll('a').forEach(link=>{ if(fold(link.textContent).includes('ouvidoria')) link.remove(); });
  return doc.body.innerHTML.replace(/(?:\s|&nbsp;)+(<\/p>)/g,'$1');
}
function contactGroups(page) {
  const doc=new DOMParser().parseFromString(sanitizeHtml(page.html||''),'text/html');
  const groups=[];
  doc.body.querySelectorAll('h3').forEach(heading=>{
    const title=(heading.textContent||'').replace(/\s+/g,' ').trim();
    let html='',node=heading.nextElementSibling;
    while(node&&node.tagName!=='H3') { if(node.tagName==='P') html+=node.outerHTML; node=node.nextElementSibling; }
    if(title) groups.push({title,html:withoutOmbudsmanLink(html)});
  });
  if(groups.length) return groups;
  // Sem HTML estruturado na origem: usa o texto já extraído da página.
  for (let i=0;i<page.blocks.length;i++) {
    const block=page.blocks[i];
    if (block.type==='h3') groups.push({title:block.text,html:page.blocks[i+1]?.type==='p'?'<p>'+escapeHtml(page.blocks[i+1].text)+'</p>':''});
  }
  return groups;
}

// Cartões de contato: Sede (Configurações) + Unidades (cadastro do admin) + contatos do texto da página que NÃO são
// unidade (ex.: Assessoria de Imprensa). Se a API de unidades não respondeu, vale o texto antigo inteiro.
function buildContactCards(page,units,apiUnits,settings) {
  const fromPage=contactGroups(page);
  const withData=(units||[]).filter(unit=>unitContactHtml(unit));
  if(!apiUnits||!withData.length) return fromPage;
  const covers=title=>{
    const t=fold(title);
    if(/^sede/.test(t)) return Boolean(settings?.address);
    if(!/^(centro|posto|restaurante|unidade|nucleo)/.test(t)) return false;
    return withData.some(unit=>t.includes(fold(unit.city))||(t.includes('restaurante')&&fold(unit.name).includes('restaurante')));
  };
  const sede=settings?.address?[{title:'Sede Administrativa',html:'<p>'+[
    ...String(settings.address).split(/\r?\n/).map(escapeHtml),settings.phone&&escapeHtml(settings.phone),
    settings.email&&'Email: <a href="mailto:'+escapeHtml(settings.email)+'">'+escapeHtml(settings.email)+'</a>'].filter(Boolean).join('<br>')+'</p>'}]:[];
  const cards=withData.slice().sort((a,b)=>(a.order-b.order)||a.name.localeCompare(b.name,'pt-BR'))
    .map(unit=>({title:unit.name,html:unitContactHtml(unit)}));
  return [...sede,...cards,...fromPage.filter(group=>!covers(group.title))];
}

function ContactPage({page}) {
  const {units,apiUnits,settings}=useSiteData();
  const groups=useMemo(()=>buildContactCards(page,units,apiUnits,settings),[page,units,apiUnits,settings]);
  const ombudsman=(page.links||[]).find(item=>fold(item.label).includes('ouvidoria'));
  return <ContactDirectory page={page} groups={groups} ombudsman={ombudsman}/>;
}

// Busca com atraso: evita uma requisição a cada tecla digitada.
function useDebounced(value,delay=300) {
  const [debounced,setDebounced]=useState(value);
  useEffect(()=>{const timer=setTimeout(()=>setDebounced(value),delay);return()=>clearTimeout(timer)},[value,delay]);
  return debounced;
}
// Listagem paginada no servidor: busca (q) + "carregar mais". Mantém o que já foi carregado ao pedir a próxima página.
function usePagedList(fetchPage,query,perPage) {
  const [state,setState]=useState({items:[],total:0,page:0,totalPages:1,status:'loading',more:false});
  const seq=useRef(0);
  const load=(page,reset)=>{
    const mine=++seq.current;
    setState(current=>({...(reset?{items:[],total:0,page:0,totalPages:1}:current),status:'loading',more:!reset}));
    fetchPage({page,perPage,q:query}).then(result=>{
      if(mine!==seq.current)return;
      setState(current=>({items:reset?result.items:[...current.items,...result.items],total:result.total,page:result.page,totalPages:result.totalPages,status:'ready',more:false}));
    }).catch(()=>{if(mine===seq.current)setState(current=>({...current,status:'error',more:false}))});
  };
  useEffect(()=>{load(1,true);},[query]);
  return {...state,loadMore:()=>load(state.page+1,false),retry:()=>state.page<1?load(1,true):load(state.page+1,false)};
}
function NewsCard({item}) {
  return <a className="inner-news-card" href={item.path}>
    <div className="inner-news-photo">
      <TileImage src={item.cover} fallback={<BookOpen size={36} variant="Bold" color="currentColor"/>}/>
    </div><div className="inner-news-body"><span className="inner-news-date"><CalendarDays size={15} variant="Bold" color="currentColor"/>{prettyDate(item.date)}</span>
      <h3>{item.title}</h3>{item.excerpt&&<p>{item.excerpt}</p>}<span className="inner-news-link">Ler notícia <ArrowRight size={17} variant="Bold" color="currentColor"/></span></div>
  </a>;
}
// Um único título na página; a busca fica ao lado dele.
function NewsListing({page}) {
  const [search,setSearch]=useState('');
  const query=useDebounced(search);
  const list=usePagedList(listNews,query,12);
  return <>
    <header className="inner-news-heading">
      <div className="inner-page-heading"><Breadcrumb page={page}/><h1>{page.title}</h1>
        <p>Notícias e acontecimentos do Senac Maranhão</p></div>
      <label className="inner-search"><Search size={20} variant="Linear" color="currentColor"/><input type="search" value={search}
        onChange={e=>setSearch(e.target.value)} placeholder="Buscar notícia" aria-label="Buscar notícia"/></label>
    </header>
    <section className="inner-news-results" aria-label="Notícias">
    <div className="inner-news-grid">{list.items.map(a=><NewsCard item={a} key={a.id}/>)}</div>
    {list.status==='loading'&&<p role="status" className="inner-no-results">{list.items.length?'Carregando mais notícias…':'Carregando notícias…'}</p>}
    {list.status==='error'&&<p role="alert" className="inner-no-results">Não foi possível carregar as notícias agora. <button type="button" className="button button-outline" onClick={list.retry}>Tentar novamente</button></p>}
    {list.status==='ready'&&!list.items.length && <p className="inner-no-results">Nenhuma notícia encontrada para esta busca.</p>}
    <div className="inner-list-actions">{list.status==='ready'&&list.page<list.totalPages && <button className="button" onClick={list.loadMore}>Carregar mais notícias <ArrowRight size={18} variant="Bold" color="currentColor"/></button>}</div>
    </section>
  </>;
}

const HONORS_PAGE_SIZE = 12;
function HonorCard({item}) {
  const titleId = useId();
  return <a className="honors-card" href={dest(item.path)} aria-labelledby={titleId}>
    <div className="honors-card-photo">
      <TileImage src={item.cover} alt={item.coverAlt} fallback={
        <MedalStar size={40} variant="Linear" color="currentColor" aria-hidden="true"/>
      }/>
    </div>
    <div className="honors-card-copy">
      <h2 id={titleId}>{item.title}</h2>
      {item.summary && <p>{item.summary}</p>}
    </div>
  </a>;
}

function HonorFilter({label, name, value, options, allLabel, onChange}) {
  const id = useId();
  const [placement, setPlacement] = useState(null);
  const open = placement !== null;
  const field = useRef(null);
  const trigger = useRef(null);
  const list = useRef(null);

  useEffect(() => {
    if (!open) return;
    const selected = list.current?.querySelector('[aria-selected="true"]');
    selected?.focus({preventScroll: true});
    selected?.scrollIntoView({block: 'nearest'});
    function closeOutside(event) {
      if (!field.current?.contains(event.target)) setPlacement(null);
    }
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  function showOptions() {
    const rect = trigger.current.getBoundingClientRect();
    const above = rect.top - (document.querySelector('.navigation-shell')?.getBoundingClientRect().bottom || 0) - 16;
    const below = document.documentElement.clientHeight - rect.bottom - 16;
    const preferAbove = below < Math.min(230, 16 + (options.length + 1) * 44) && above > below;
    setPlacement({above: preferAbove, height: Math.max(80, preferAbove ? above : below)});
  }

  function close() {
    trigger.current?.focus({preventScroll: true});
    setPlacement(null);
  }

  function handleKeys(event) {
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (open && event.key === 'Tab') {
      close();
      return;
    }

    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    if (!open) {
      showOptions();
      return;
    }

    const choices = [...list.current.querySelectorAll('[role="option"]')];
    const index = choices.indexOf(event.target);
    const next = {
      ArrowDown: Math.min(index + 1, choices.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: choices.length - 1,
    }[event.key];
    choices[next]?.focus();
  }

  return <div className={'honors-filter honors-filter-' + name} ref={field}
    onKeyDown={handleKeys} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setPlacement(null);
    }}>
    <span id={id + '-label'}>{label}</span>
    <button type="button" ref={trigger} className="honors-filter-trigger"
      aria-labelledby={id + '-label ' + id + '-value'} aria-haspopup="listbox"
      aria-expanded={open} aria-controls={id + '-options'} onClick={() => open ? close() : showOptions()}>
      <span id={id + '-value'}>{value || allLabel}</span><Icon name="chevron"/>
    </button>
    <ul id={id + '-options'} ref={list} role="listbox" aria-labelledby={id + '-label'}
      className="honors-filter-options" hidden={!open} data-above={placement?.above}
      style={placement ? {'--filter-space': placement.height + 'px'} : undefined}>
      {['', ...options].map(option => <li key={option} role="presentation">
        <button type="button" role="option" className="honors-filter-option" tabIndex={-1}
          aria-selected={value === option} onClick={() => {
            onChange(name, option);
            close();
          }}>
          <span>{option || allLabel}</span>
          {value === option && <TickCircle size={17} variant="Linear" color="currentColor" aria-hidden="true"/>}
        </button>
      </li>)}
    </ul>
  </div>;
}

function HonorsGallery({page}) {
  const [filters, setFilters] = useState({search: '', category: '', year: ''});
  const [view, setView] = useState('cards');
  const [visibleCount, setVisibleCount] = useState(HONORS_PAGE_SIZE);
  const [attempt, setAttempt] = useState(0);
  const searchInput = useRef(null);
  const searchId = useId();
  const list = useAsync(listHonors, [attempt]);
  const items = list.data || [];
  const categories = [...new Set(items.map(item => item.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const years = [...new Set(items.map(item => item.year).filter(Boolean))].sort((a, b) => Number(b) - Number(a));
  const query = fold(filters.search.trim());
  const filtered = Boolean(query || filters.category || filters.year);
  const results = items.filter(item => (!query || fold(item.title).includes(query))
    && (!filters.category || item.category === filters.category)
    && (!filters.year || item.year === filters.year));
  const resultLabel = results.length === 1 ? '1 homenagem' : `${results.length} homenagens`;

  function changeFilter(name, value) {
    setFilters(current => ({ ...current, [name]: value }));
    setVisibleCount(HONORS_PAGE_SIZE);
  }

  function clearFilters() {
    setFilters({search: '', category: '', year: ''});
    setVisibleCount(HONORS_PAGE_SIZE);
    searchInput.current?.focus();
  }
  return <div className="honors-page">
    <Breadcrumb page={page}/>
    <header className="honors-heading">
      <h1>{page.title}</h1>
      <p>{page.seoDescription || page.excerpt || 'Conheça as homenagens recebidas pelo Senac Maranhão e a história de cada reconhecimento.'}</p>
    </header>
    {page.html && <Html html={page.html} className="inner-prose honors-introduction"/>}
    <section className="honors-collection" aria-label="Homenagens recebidas">
      <div className="honors-toolbar">
        <div className="honors-filters" role="group" aria-label="Filtros do acervo">
          <div className="honors-search">
            <label htmlFor={searchId}>Buscar no acervo</label>
            <div className="inner-search">
              <Search size={20} variant="Linear" color="currentColor" aria-hidden="true"/>
              <input ref={searchInput} id={searchId} type="search" name="search" placeholder="Nome da homenagem"
                value={filters.search} onChange={event => changeFilter('search', event.target.value)}/>
            </div>
          </div>
          {categories.length > 0 && <HonorFilter label="Categoria" name="category" value={filters.category}
            options={categories} allLabel="Todas" onChange={changeFilter}/>}
          {years.length > 0 && <HonorFilter label="Ano" name="year" value={filters.year}
            options={years} allLabel="Todos" onChange={changeFilter}/>}
        </div>
        <div className="honors-view">
          <span id="honors-view-label">Visualização</span>
          <div className="honors-view-options" role="group" aria-labelledby="honors-view-label">
            <button type="button" aria-pressed={view === 'cards'} onClick={() => setView('cards')}>
              <RowVertical size={20} variant="Linear" color="currentColor" aria-hidden="true"/>
              Cartões
            </button>
            <button type="button" aria-pressed={view === 'mosaic'} onClick={() => setView('mosaic')}>
              <Element3 size={20} variant="Linear" color="currentColor" aria-hidden="true"/>
              Mosaico
            </button>
          </div>
        </div>
      </div>
      <div className="honors-results-bar">
        <p className="honors-result-count" role="status">
          {list.status === 'loading'
            ? <span className="sr-only">Carregando homenagens</span>
            : list.status === 'ready' && resultLabel}
        </p>
        {filtered && <button type="button" className="button button-outline honors-clear" onClick={clearFilters}>
          Limpar filtros
        </button>}
      </div>
      {results.length > 0 && <ul className={`honors-grid is-${view}`} role="list">
        {results.slice(0, visibleCount).map(item => <li key={item.path}><HonorCard item={item}/></li>)}
      </ul>}
      {list.status === 'loading' && <div className={`honors-grid is-${view}`} aria-hidden="true">
        {[1, 2, 3].map(item => <div className="honors-card" key={item}>
          <div className="honors-card-photo skeleton-block"/>
          <div className="honors-card-copy">
            <div className="honors-placeholder-title skeleton-block"/>
            <div className="honors-placeholder-summary skeleton-block"/>
          </div>
        </div>)}
      </div>}
      {list.status === 'error' && <div className="honors-state">
        <p role="alert">Não foi possível carregar as homenagens agora.</p>
        <button type="button" className="button button-soft" onClick={() => setAttempt(current => current + 1)}>Tentar novamente</button>
      </div>}
      {list.status === 'ready' && !results.length && <div className="honors-state">
        <Gallery size={36} variant="Linear" color="currentColor" aria-hidden="true"/>
        {filtered ? <>
          <h2>Nenhuma homenagem encontrada</h2>
          <p>Altere a busca ou os filtros para consultar outros registros.</p>
        </> : <>
          <h2>A galeria está sendo preparada</h2>
          <p>As fotos e histórias das homenagens serão publicadas aqui.</p>
        </>}
      </div>}
      {results.length > visibleCount && <div className="inner-list-actions">
        <button type="button" className="button button-soft" onClick={() => setVisibleCount(current => current + HONORS_PAGE_SIZE)}>
          Carregar mais homenagens
        </button>
      </div>}
    </section>
  </div>;
}

function splitHonorContent(html) {
  const body = groupImages(html);
  if (!body.includes('article-gallery')) return { body };

  const doc = new DOMParser().parseFromString(sanitizeHtml(body), 'text/html');
  const gallery = doc.body.lastElementChild;
  if (!gallery?.classList.contains('article-gallery')) return { body };

  // Destaque a galeria final sem deslocar fotos que fazem parte do texto.
  const heading = gallery.previousElementSibling;
  const range = doc.createRange();
  range.setStartBefore(heading?.matches('h2,h3') ? heading : gallery);
  range.setEndAfter(gallery);
  const contentAfter = doc.createRange();
  contentAfter.setStartAfter(gallery);
  contentAfter.setEnd(doc.body, doc.body.childNodes.length);
  if (contentAfter.toString().trim()) return { body };

  const photos = doc.createElement('div');
  photos.append(range.extractContents());
  return { body: doc.body.innerHTML.trim(), photos: photos.innerHTML };
}

function HonorDetail({page}) {
  const cover = safeImage(page.cover);
  const {body, photos} = useMemo(() => splitHonorContent(page.html), [page.html]);
  return <article className="honors-detail">
    <a className="button button-soft honors-detail-back" href={routeHref(HONORS_PATH)}>
      <ArrowLeft size={18} variant="Linear" color="currentColor" aria-hidden="true"/>
      Voltar à galeria
    </a>
    <header className="honors-detail-heading">
      <h1>{page.title}</h1>
    </header>
    {(cover || body) && <div className="honors-detail-overview">
      {cover && <figure className="honors-detail-frame">
        <TileImage className="honors-detail-cover" src={cover} alt={page.coverAlt} eager/>
      </figure>}
      {body && <Html html={body} className="inner-prose honors-detail-story"/>}
    </div>}
    {photos && <section className="honors-detail-photos" aria-label="Fotos da homenagem">
      <Html html={photos}/>
    </section>}
  </article>;
}

const SHARE_TARGETS=[
  {name:'WhatsApp',icon:'whatsapp',href:(url,title)=>'https://wa.me/?text='+encodeURIComponent(title+' '+url)},
  {name:'X',icon:'x',href:(url,title)=>'https://twitter.com/intent/tweet?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(title)},
  {name:'Facebook',icon:'facebook',href:url=>'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)},
];
function ArticleShare({title}) {
  const [copyState,setCopyState]=useState('ready');
  useEffect(()=>{
    if(copyState==='ready')return undefined;
    const timer=setTimeout(()=>setCopyState('ready'),4000);
    return()=>clearTimeout(timer);
  },[copyState]);
  const url=typeof window==='undefined'?'':window.location.origin+window.location.pathname;
  async function copyLink(){
    try{await navigator.clipboard.writeText(url);setCopyState('copied');}
    catch{setCopyState('error');}
  }
  return <div className="article-share" aria-label="Compartilhar notícia">
    <span className="article-share-label">Compartilhe esta notícia</span>
    <ul>{SHARE_TARGETS.map(t=><li key={t.icon}><a href={t.href(url,title)} target="_blank" rel="noopener noreferrer" aria-label={'Compartilhar no '+t.name}>
      <img src={publicUrl('/assets/share/'+t.icon+'.svg')} alt="" width="28" height="28"/></a></li>)}</ul>
    <button type="button" className="article-copy-link" onClick={copyLink}>{copyState==='copied'?<TickCircle size={19} color="currentColor" aria-hidden="true"/>:<Copy size={19} color="currentColor" aria-hidden="true"/>}{copyState==='copied'?'Link copiado':'Copiar link'}</button>
    <span role="status" className={copyState==='error'?'article-share-status':'sr-only'}>{copyState==='copied'?'Link da notícia copiado.':copyState==='error'?'Não foi possível copiar. Copie o endereço na barra do navegador.':''}</span>
  </div>;
}

function ArticlePage({page}) {
  const related=useAsync(async()=>(await listNews({perPage:5})).items.filter(a=>a.id!==page.id).slice(0,4),[page.id]);
  const articleImage=safeImage(page.image) || safeImage(page.cover);
  const [coverFailed,setCoverFailed]=useState(false);
  useEffect(()=>setCoverFailed(false),[articleImage]);
  // Sem agrupamento automático: fotos seguidas ficam uma embaixo da outra; o grid só existe quando o editor usa o botão Galeria no painel.
  const body=page.html;
  const readingMinutes=useMemo(()=>{
    const doc=new DOMParser().parseFromString(sanitizeHtml(page.html),'text/html');
    return Math.max(1,Math.ceil((doc.body.textContent.trim().match(/\S+/g)||[]).length/200));
  },[page.html]);
  const hasCover=Boolean(articleImage&&!coverFailed);
  return <>
      <article className="article-page">
        <Breadcrumb page={page}/>
        <div className={'article-intro'+(hasCover?' has-cover':'')}>
          <header className="article-heading">
            <h1>{page.title}</h1>
            {page.excerpt&&<p className="article-subtitle">{page.excerpt}</p>}
            <ul className="article-meta">
              {page.date&&<li><CalendarDays size={17} color="currentColor" aria-hidden="true"/><time dateTime={page.date}>{prettyDate(page.date)}</time></li>}
              <li><Clock size={17} color="currentColor" aria-hidden="true"/><span>Leitura estimada: {readingMinutes} min</span></li>
            </ul>
            {page.author&&<p className="article-author">Por {page.author}</p>}
          </header>
          {hasCover&&<figure className="article-cover">
            <img src={articleImage} alt={page.coverAlt||''} loading="eager" fetchPriority="high" decoding="async" onError={()=>setCoverFailed(true)}/>
          </figure>}
        </div>
        <ArticleShare title={page.title}/>
        <div className="article-body"><Html html={body}/></div>
        <footer className="article-end">
          <a href={routeHref('/noticias/')} className="button button-soft"><ArrowLeft size={18} variant="Linear" color="currentColor"/>Voltar para notícias</a>
          <a href="#main" className="article-top-link">Voltar ao início da notícia</a>
        </footer>
      </article>
    {(related.data||[]).length>0&&<section className="article-related" aria-labelledby="article-related-title">
      <div className="article-related-head"><h2 id="article-related-title">Outras notícias</h2>
        <a className="button" href={routeHref('/noticias/')}>Ver todas as notícias <ArrowRight size={18} variant="Linear" color="currentColor"/></a></div>
      <div className="inner-news-grid article-related-grid">{related.data.map(item=><NewsCard item={item} key={item.id}/>)}</div>
    </section>}
  </>;
}

function CoursePage({page}) {
  const visual=courseVisual({id:page.id,title:page.title,image:page.image});
  return <CourseDetail course={{...page,category:page.category||visual.area}} breadcrumb={<Breadcrumb page={page}/>} image={visual.image}/>;
}

// Lista de editais/resultados com busca e paginação no servidor.
function NoticesPage({kind='psg',heading='Consulte os documentos'}) {
  const [query,setQuery]=useState('');
  const term=useDebounced(query);
  const fetcher=React.useMemo(()=>kind==='results'?listResults:(params=>listNotices({...params,type:kind==='licitacao'?'licitacao':'psg'})),[kind]);
  const list=usePagedList(fetcher,term,18);
  return <section className="inner-stack">
    <div className="inner-section-title"><div><h2>{heading}</h2>
      <p>Consulte editais, documentos e comunicados disponíveis nesta página</p></div>
      <label className="inner-search"><Search size={20} variant="Linear" color="currentColor"/><input type="search" aria-label="Buscar edital" value={query}
        onChange={e=>setQuery(e.target.value)} placeholder={kind==='results'?'Buscar resultado':'Buscar edital'}/></label>
    </div>
    <div className="inner-resource-list">
      {list.items.map(b=><a key={b.id} href={b.path} className="inner-resource">
        <ClipboardList size={23} variant="Bold" color="currentColor"/><span>{b.title}</span><ArrowUpRight size={20} variant="Bold" color="currentColor"/>
      </a>)}
    </div>
    {list.status==='loading'&&<p role="status" className="inner-no-results">{list.items.length?'Carregando mais…':'Carregando documentos…'}</p>}
    {list.status==='error'&&<p role="alert" className="inner-no-results">Não foi possível carregar a lista agora. <button type="button" className="button button-outline" onClick={list.retry}>Tentar novamente</button></p>}
    {list.status==='ready'&&!list.items.length && <p className="inner-no-results">Nenhum documento encontrado nesta seleção.</p>}
    <div className="inner-list-actions">{list.status==='ready'&&list.page<list.totalPages&&<button className="button" onClick={list.loadMore}>Carregar mais</button>}</div>
  </section>;
}

function NoticeDetailPage({page}) {
  const isResult=page.parent==='/resultados-psg/' || /^RESULTADO/i.test(page.title);
  const isPsg=page.parent!=='/licitacoes-2016/';
  const typeLabel=isResult?'Resultado PSG':/^COMUNICADO/i.test(page.title)?(isPsg?'Comunicado PSG':'Comunicado'):/^TERMO/i.test(page.title)?'Termo aditivo':isPsg?'Edital PSG':'Licitação';
  const documents=(page.links||[]).filter(item=>/\.(pdf|docx?|xlsx?|pptx?|odt|ods|csv)($|\?)/i.test(item.href)||/\/media\//i.test(item.href));
  const actions=(page.links||[]).filter(item=>!documents.some(doc=>doc.href===item.href));
  const paragraphs=(page.blocks||[]).filter(block=>block.type==='p'&&block.text.length>30&&
    !documents.some(doc=>fold(doc.label)===fold(block.text))&&!actions.some(action=>fold(action.label)===fold(block.text)));
  const primaryDoc=documents[0];
  // Editais PSG levam à inscrição; o documento oficial vira um acesso secundário.
  const signup=isPsg&&!isResult;
  return <>
    <header className="notice-detail-heading">
      <Breadcrumb page={page}/>
      <span className="notice-detail-type">{typeLabel}</span>
      <h1>{page.title}</h1>
      {page.excerpt&&<p>{noFinalPeriod(page.excerpt)}</p>}
    </header>
    <div className="notice-detail-layout">
      <article className="notice-detail-main">
        {page.originalNotice&&<section className="notice-detail-related" aria-labelledby="notice-original-title">
          <div><h2 id="notice-original-title">Aditivo do edital original</h2>
            <p>Nº {page.originalNotice.number}/{page.originalNotice.year} · {page.originalNotice.title}</p></div>
          <a href={page.originalNotice.path}>Consultar edital original <ArrowRight size={18} variant="Linear" color="currentColor"/></a>
        </section>}
        <section className="notice-detail-summary">
          <h2>Informações do {isResult?'resultado':'documento'}</h2>
          {paragraphs.length ? paragraphs.map((block,index)=><p key={index}>{block.text}</p>)
            : <p>Consulte abaixo os documentos e acessos relacionados a esta publicação{isPsg?' do Programa Senac de Gratuidade':''}</p>}
        </section>
        {!!documents.length&&<section className="notice-detail-documents" aria-labelledby="notice-documents-title">
          <div className="notice-detail-section-heading"><div><h2 id="notice-documents-title">Documentos</h2>
            <p>Acesse os arquivos oficiais relacionados a esta publicação</p></div></div>
          <div className="notice-document-grid">{documents.map((item,index)=><a href={item.href} className="notice-document-card" key={item.href}>
            <span className="notice-document-icon"><FileText size={25} variant="Bold" color="currentColor"/></span>
            <span className="notice-document-copy"><strong>{item.label||('Documento '+(index+1))}</strong><small>{/\.pdf($|\?)/i.test(item.href)?'Documento oficial em PDF':'Documento oficial'}</small></span>
            <span className="notice-document-action">Abrir documento <ArrowRight size={18} variant="Linear" color="currentColor"/></span>
          </a>)}</div>
        </section>}
        {!!page.addenda?.length&&<section className="notice-detail-addenda" aria-labelledby="notice-addenda-title">
          <div className="notice-detail-section-heading"><div><h2 id="notice-addenda-title">Aditivos deste edital</h2>
            <p>Publicações complementares vinculadas a este edital</p></div></div>
          <div className="notice-detail-addenda-list">{page.addenda.map(item=><a key={item.id} href={item.path}>
            <span>Termo aditivo · Nº {item.number}/{item.year}</span><strong>{item.title}</strong><ArrowRight size={18} variant="Linear" color="currentColor"/>
          </a>)}</div>
        </section>}
      </article>
      <aside className="notice-detail-side">
        <h2>{signup?'Quer participar?':'Acessos rápidos'}</h2>
        <p>{signup?'Leia o edital e faça sua inscrição no Programa Senac de Gratuidade.'
          :'Consulte o documento oficial'+(isPsg?' e acompanhe as etapas do Programa Senac de Gratuidade':'')+'.'}</p>
        {signup ? <ActionLink href={links.psgSignup} target="_blank" rel="noopener" arrow>Inscreva-se no PSG</ActionLink>
          : primaryDoc&&<ActionLink href={primaryDoc.href} arrow>Abrir documento</ActionLink>}
        {!!actions.length&&<div className="notice-detail-links">
          {actions.map(action=><a className="notice-detail-secondary" href={action.href} key={action.href}>
            <ArrowUpRight size={20} variant="Bold" color="currentColor"/><span>{action.label||'Acessar serviço'}</span><ArrowRight size={17} variant="Linear" color="currentColor"/>
          </a>)}
        </div>}
        {!signup&&<a className="notice-detail-back" href={page.parent}><ArrowLeft size={17} variant="Linear" color="currentColor"/>{isResult?'Voltar para resultados':isPsg?'Voltar para editais':'Voltar para licitações'}</a>}
      </aside>
    </div>
  </>;
}

export default function PortalPages({page,path}) {
  if (!page) return <section className="container not-found-page" aria-labelledby="not-found-title">
    <img className="not-found-illustration" src={publicUrl('/assets/illustrations/erro-404.webp')} alt="" aria-hidden="true" width="1600" height="1073" />
    <div className="not-found-content">
      <h1 id="not-found-title">Página não encontrada</h1>
      <p>Não encontramos a página que você procura. Ela pode ter mudado de endereço ou não estar mais disponível.</p>
      <ActionLink href={routeHref('/')} arrow>Voltar para a página inicial</ActionLink>
    </div>
  </section>;
  return <div className={'container inner-page'+(isCatalog(page.path)?' is-course-catalog':'')} key={page.path}>
    {page.kind==='post' ? <ArticlePage page={page}/> :
      page.kind==='course' ? <CoursePage page={page}/> :
      page.kind==='notice' ? <NoticeDetailPage page={page}/> :
      isNews(page.path) ? <NewsListing page={page}/> :
      isCatalog(page.path) ? <>
        <nav className="inner-catalog-breadcrumb" aria-label="Você está aqui">
          <a href={routeHref('/')}>Início</a><ChevronRight size={16} variant="Bold" color="currentColor"/><span aria-current="page">Cursos</span>
        </nav>
        <CourseCatalog/>
      </> :
      page.path==='/fale-conosco/' ? <ContactPage page={page}/> :
      page.path===HONORS_PATH ? <HonorsGallery page={page}/> :
      page.parent===HONORS_PATH ? <HonorDetail page={page}/> :
      page.path===links.psg ? <PsgPage page={page}/> :
      servicePaths.has(page.path) ? <ServiceDetails page={page}/> :
      isNotices(page.path) ? <><Intro page={page}/><NoticesPage kind={page.path==='/resultados-psg/'?'results':'psg'}/></> :
      page.path==='/institucional/missao-e-visao/' ? <MissionVisionPage page={page}/> :
      page.path==='/institucional/administracao-regional/' ? <AdministrationRegionalPage page={page}/> :
      <ContentPage page={page}/>}
  </div>;
}
