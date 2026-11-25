import React, { useEffect, useMemo, useRef, useState } from 'react';
import DOMPurify from 'dompurify';
import { mediaUrl } from '../api/client';
import GalleryLightbox from './GalleryLightbox';

// O HTML dos conteúdos (notícias, páginas, cursos) vem da API já sanitizado (bluemonday). Mesmo assim ele é
// sanitizado de novo aqui (defesa em profundidade: a API pode mudar, e o conteúdo é de editores) com DOMPurify
// e só então injetado via dangerouslySetInnerHTML. Sem iframe/form/style/script; imagens só do site, da API ou https.
const WP_HOST = /^https?:\/\/(www\.)?ma\.senac\.br(\/|$)/i;
let hooked = false;
function installHooks() {
  if (hooked) return;
  hooked = true;
  DOMPurify.addHook('afterSanitizeAttributes', node => {
    if (node.tagName === 'IMG') {
      node.removeAttribute('srcset'); node.removeAttribute('sizes');
      const cropPositions = /^(?:0|5|10|15|20|25|30|35|40|45|50|55|60|65|70|75|80|85|90|95|100)$/;
      for (const axis of ['x', 'y']) {
        const key = `data-crop-${axis}`;
        const value = node.getAttribute(key);
        if (value !== null && !cropPositions.test(value)) node.removeAttribute(key);
      }
      const cropFit = node.getAttribute('data-crop-fit');
      if (cropFit !== null && cropFit !== 'cover' && cropFit !== 'contain') node.removeAttribute('data-crop-fit');
      const src = node.getAttribute('src') || '';
      // Imagem do WordPress antigo: o site não pode depender do ma.senac.br; some em vez de quebrar.
      if (!src || WP_HOST.test(src) || !/^(\/(?!\/)|https:\/\/|data:image\/)/i.test(src)) { node.parentNode?.removeChild(node); return; }
      node.setAttribute('src', mediaUrl(src));
      node.setAttribute('loading', 'lazy'); node.setAttribute('decoding', 'async');
      if (!node.hasAttribute('alt')) node.setAttribute('alt', '');
    }
    if (node.tagName === 'A') {
      const href = node.getAttribute('href') || '';
      if (href.startsWith('/v1/')) node.setAttribute('href', mediaUrl(href));
      if (/\/author\//.test(href)) node.removeAttribute('href'); // páginas de autor não existem mais (410)
      if (node.getAttribute('target') === '_blank') node.setAttribute('rel', 'noopener noreferrer');
    }
  });
}
export const sanitizeHtml = (html) => {
  installHooks();
  return DOMPurify.sanitize(String(html || ''), {
    USE_PROFILES: { html: true }, FORBID_TAGS: ['style', 'form', 'input', 'button', 'iframe', 'object', 'embed', 'svg', 'math'],
    FORBID_ATTR: ['style', 'srcdoc', 'formaction'], ALLOW_DATA_ATTR: false, ADD_ATTR: ['target', 'data-crop-x', 'data-crop-y', 'data-crop-fit'],
  });
};

// Imagens que falham (mídia ainda não copiada) são ocultadas junto do link/parágrafo que só as continha.
export function hideBrokenImage(img) {
  if (img.dataset.broken) return;
  img.dataset.broken = '1'; img.hidden = true;
  const link = img.closest('a');
  if (link && !link.textContent.trim() && !link.querySelector('img:not([hidden])')) link.hidden = true;
  const parent = (link || img).parentElement;
  if (parent && parent.tagName === 'P' && !parent.textContent.trim() && !parent.querySelector('img:not([hidden])')) parent.hidden = true;
}


// Legendas vindas do WordPress: o texto logo abaixo de uma foto, em itálico/negrito ou com "Imagem: …",
// vira <figcaption> (foto única) ou parágrafo de legenda (galeria). Só mexe em texto curto colado na foto.
const CAPTION_HINT = /\b(imagem|imagens|foto|fotos|fotografia|crédito|créditos|divulgação|reprodução|arquivo)\b\s*[:/(]|\((?:foto|imagem|divulgação|arquivo)/i;
const CAPTION_MAX = 300;
const BARE_CAPTION_MAX = 200;
const hasImage = el => el.nodeType === 1 && (el.tagName === 'IMG' || Boolean(el.querySelector?.('img'))) && !el.textContent.trim();
const isEmptyBlock = node => (node.nodeType === 3 && !node.nodeValue.trim()) || (node.nodeType === 1 && node.tagName === 'P' && !node.textContent.trim() && !node.querySelector('img'));
function captionText(node) {
  if (node.nodeType === 3) {
    const text = node.nodeValue.trim();
    // Texto solto (fora de <p>) e curto colado na foto: nas matérias do WordPress é a legenda.
    return text && (text.length <= BARE_CAPTION_MAX || (text.length <= CAPTION_MAX && CAPTION_HINT.test(text))) ? text : '';
  }
  if (node.nodeType !== 1 || !['P', 'EM', 'STRONG', 'I', 'B'].includes(node.tagName)) return '';
  const text = node.textContent.replace(/\s+/g, ' ').trim();
  if (!text || text.length > CAPTION_MAX || node.querySelector('img')) return '';
  const onlyEmphasis = [...node.childNodes].every(child => (child.nodeType === 3 && !child.nodeValue.trim())
    || (child.nodeType === 1 && ['EM', 'STRONG', 'I', 'B', 'BR'].includes(child.tagName) && !child.querySelector('a')));
  return onlyEmphasis || CAPTION_HINT.test(text) ? text : '';
}
export function markCaptions(doc) {
  const blocks = [...doc.body.children].filter(el => hasImage(el) || el.classList.contains('article-gallery'));
  for (const block of blocks) {
    let next = block.nextSibling;
    while (next && isEmptyBlock(next)) next = next.nextSibling;
    if (!next) continue;
    const text = captionText(next);
    if (!text) continue;
    if (block.classList.contains('article-gallery')) {
      const caption = doc.createElement('p');
      caption.className = 'img-caption';
      caption.textContent = text;
      next.replaceWith(caption);
    } else {
      const figure = doc.createElement('figure');
      const caption = doc.createElement('figcaption');
      caption.textContent = text;
      block.replaceWith(figure);
      figure.append(...(block.tagName === 'IMG' ? [block] : block.childNodes), caption);
      next.remove();
    }
  }
}

export default function Html({ html, className = 'inner-prose' }) {
  const ref = useRef(null);
  const [lightbox, setLightbox] = useState(null);
  const safe = useMemo(() => {
    const sanitized = sanitizeHtml(html);
    const doc = new DOMParser().parseFromString(sanitized, 'text/html');
    markCaptions(doc);
    return doc.body.innerHTML;
  }, [html]);
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const onError = event => { if (event.target?.tagName === 'IMG') hideBrokenImage(event.target); };
    const openImage = image => {
      if (!image || !root.contains(image)) return;
      const gallery = image.closest('.gallery');
      const images = [...(gallery?.querySelectorAll('img') || [])].filter(item => !item.hidden && (item.currentSrc || item.src)).map(item => ({
        src: item.currentSrc || item.src,
        alt: item.alt || '',
        caption: item.closest('figure')?.querySelector('figcaption')?.textContent?.trim() || '',
      }));
      const index = [...(gallery?.querySelectorAll('img') || [])].filter(item => !item.hidden).indexOf(image);
      if (images.length) setLightbox({ images, index, trigger: image });
    };
    const onClick = event => {
      if (!(event.target instanceof Element)) return;
      openImage(event.target.closest('.gallery img'));
    };
    const onKeyDown = event => {
      if ((event.key !== 'Enter' && event.key !== ' ') || !(event.target instanceof HTMLImageElement)) return;
      if (!event.target.closest('.gallery')) return;
      event.preventDefault();
      openImage(event.target);
    };
    root.addEventListener('error', onError, true);
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKeyDown);
    root.querySelectorAll('.gallery img').forEach(img => {
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', img.alt ? `Ampliar imagem: ${img.alt}` : 'Ampliar imagem');
    });
    root.querySelectorAll('img').forEach(img => { if (img.complete && img.naturalWidth === 0) hideBrokenImage(img); });
    return () => {
      root.removeEventListener('error', onError, true);
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKeyDown);
    };
  }, [safe]);
  // eslint-disable-next-line react/no-danger
  return <>
    <div ref={ref} className={className} dangerouslySetInnerHTML={{ __html: safe }} />
    {lightbox && <GalleryLightbox gallery={lightbox} onClose={() => setLightbox(null)} />}
  </>;
}
