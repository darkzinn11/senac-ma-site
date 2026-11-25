import React, { useEffect, useState } from 'react';
import PortalPages from './PortalPages';
import { mediaUrl } from '../api/client';

// Pré-visualização de notícia: o painel abre esta página numa nova aba e envia o conteúdo por postMessage
// (nada é gravado nem fica público). Só aceita mensagens da aba que abriu esta (window.opener) E da origem
// do painel; o HTML recebido passa pelo mesmo sanitizador do site (componente Html), como numa notícia publicada.
const ADMIN_ORIGINS = {
  'ma.senac.br': 'https://admin.ma.senac.br',
  'www.ma.senac.br': 'https://admin.ma.senac.br',
  localhost: 'http://localhost:5173',
  '127.0.0.1': 'http://localhost:5173',
};
const adminOrigin = () => ADMIN_ORIGINS[window.location.hostname] || '';

export default function NewsPreview() {
  const [page, setPage] = useState(null);
  const origin = adminOrigin();

  useEffect(() => {
    if (!origin || !window.opener) return undefined;
    const onMessage = event => {
      if (event.origin !== origin || event.source !== window.opener) return;
      const data = event.data;
      if (!data || data.type !== 'senac-preview-data' || typeof data.html !== 'string') return;
      const cover = data.cover ? mediaUrl(String(data.cover)) : '';
      setPage({
        id: 'preview', kind: 'post', title: String(data.title || 'Sem título'), slug: 'previa', path: '/previa-noticia/',
        date: data.date || new Date().toISOString(), excerpt: String(data.subtitle || ''), cover, image: cover,
        coverAlt: String(data.coverAlt || ''), html: data.html, blocks: [], links: [], parent: '/noticias/',
        author: String(data.author || ''), category: '', categorySlug: '', tags: [],
      });
    };
    window.addEventListener('message', onMessage);
    window.opener.postMessage({ type: 'senac-preview-ready' }, origin);
    return () => window.removeEventListener('message', onMessage);
  }, [origin]);

  return <>
    <div role="status" style={{ position: 'sticky', top: 0, zIndex: 50, padding: '10px 16px', background: '#f7941f', color: '#00284d', fontWeight: 700, textAlign: 'center' }}>
      Pré-visualização: esta notícia ainda não foi publicada. Feche esta aba para voltar ao painel.
    </div>
    {page ? <PortalPages page={page} path="/previa-noticia/" /> : <p style={{ padding: '80px 16px', textAlign: 'center' }}>
      {origin && window.opener ? 'Carregando a pré-visualização…' : 'Abra a pré-visualização pelo botão "Visualizar" do painel.'}
    </p>}
  </>;
}
