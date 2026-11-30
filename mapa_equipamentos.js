/* Aba "Mapa de equipamentos": todos os equipamentos cadastrados (events), um ponto por cadastro, com filtros na lateral.
   Somente leitura. Usa os cadastros lidos por fonte_app.js e os auxiliares expostos por mapa_recursos.js (KW_MAPA). */
'use strict';
(() => {
  const BRASIL = [[-34.5, -74.5], [5.5, -33.5]];
  const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });
  const norm = s => String(s ?? '').toLocaleLowerCase('pt-BR');
  // Ícone (SVG 24x24, traço branco) e cor de cada grupo de equipamento; grupo desconhecido usa a caixa cinza.
  const GRUPOS = {
    'Andaimes e acesso': ['#8d5a2b', '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>'],
    'Bombas e hidráulica': ['#0b63ff', '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'],
    'Climatização e secagem': ['#00a3a3', '<path d="M12 2v20M4.2 7l15.6 10M4.2 17 19.8 7"/>'],
    'Compressores e ar comprimido': ['#3949ab', '<circle cx="12" cy="13" r="8"/><path d="m12 13 4-4M12 5v2M5 13h2"/>'],
    'Comunicação e TI': ['#7a3db8', '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'],
    'Elevação e movimentação': ['#e8921c', '<path d="M5 21V4h13M18 4v6"/><circle cx="18" cy="13" r="3"/>'],
    'Ferramentas elétricas e pneumáticas': ['#b42318', '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'],
    'Ferramentas manuais': ['#1e684b', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'],
    'Geradores e energia': ['#c2185b', '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M10 9l-2 3h4l-2 3"/>'],
    'Instalações e apoio': ['#6d8f00', '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>'],
    'Instrumentos e medição': ['#1565c0', '<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>'],
    'Isolamento térmico': ['#6a7f8c', '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>'],
    'Jateamento, pintura e limpeza': ['#d9480f', '<rect x="3" y="3" width="14" height="6" rx="1"/><path d="M17 6h3v5h-8v4M10 15h4v6h-4z"/>'],
    'Materiais e acessórios': ['#5d4037', '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'],
    'Segurança e proteção coletiva': ['#2e7d32', '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'],
    'Soldagem e corte': ['#f57f17', '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>'],
    'Veículos e transporte': ['#37474f', '<path d="M2 6h11v10H2zM13 9h5l3 3v4h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'],
    'Outros': ['#8a948e', '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>']
  };
  const GENERICO = ['#8a948e', GRUPOS['Materiais e acessórios'][1]];
  const dadosGrupo = g => GRUPOS[g] || GENERICO;
  const svgIcone = (g, tam) => `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dadosGrupo(g)[1]}</svg>`;
  const F = ['gSearch', 'gCoord', 'gUf', 'gCr', 'gGroup', 'gEquip', 'gSit', 'gLoc'];
  let totalUn = 1, maxQ = 1;   // escala das bolhas: total de unidades e maior quantidade individual no filtro
  let map = null, cluster = null, ufLayer = null, shown = false, lastBounds = null, tilesOn = false;
  const A = () => window.KW_MAPA;

  const fillSelect = (id, values, label) => {
    const sel = $(id), keep = sel.value, list = [...new Set(values.filter(v => v && v !== 'Não informado'))].sort((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
    sel.innerHTML = `<option value="">${label}</option>` + list.map(v => `<option value="${escape(v)}">${escape(v)}</option>`).join('');
    sel.value = list.includes(keep) ? keep : '';
  };

  // Posição de cada cadastro: GPS próprio; senão o centro dos GPS do mesmo CR; senão o centro do estado.
  function posicoes() {
    const { UF } = A(), porCr = new Map();
    events.forEach(e => { if (e.lat !== null && e.cr) { const p = porCr.get(e.cr) || { la: 0, lo: 0, n: 0 }; p.la += e.lat; p.lo += e.lon; p.n++; porCr.set(e.cr, p); } });
    const ufDe = new Map(BASE.filter(b => b.cr).map(b => [b.cr, b.uf]));
    return events.map(e => {
      if (e.lat !== null) return { e, lat: e.lat, lon: e.lon, tipo: 'gps' };
      const c = porCr.get(e.cr); if (c) return { e, lat: c.la / c.n, lon: c.lo / c.n, tipo: 'cr' };
      const u = UF[e.uf] || UF[ufDe.get(e.cr)]; return u ? { e, lat: u[0], lon: u[1], tipo: 'uf' } : { e, lat: null, lon: null, tipo: 'sem' };
    });
  }

  function filtrar(todos) {
    const { canon } = A(), q = norm($('gSearch').value.trim()), co = $('gCoord').value, uf = $('gUf').value, cr = $('gCr').value,
      g = $('gGroup').value, eq = $('gEquip').value, st = $('gSit').value, loc = $('gLoc').value;
    return todos.filter(({ e, tipo }) => {
      const c = canon(e);
      return (!co || e.gestor === co) && (!uf || e.uf === uf) && (!cr || e.cr === cr) && (!g || c.grupo === g) && (!eq || c.tipo === eq) && (!st || e.situacao === st) &&
        (!loc || (loc === 'gps' ? tipo === 'gps' : tipo !== 'gps')) &&
        (!q || norm([c.tipo, e.equipamento, e.modelo, e.tag, e.cr, e.obraNome, c.grupo, e.gestor].join(' ')).includes(q));
    });
  }

  // Satélite Esri: onde não há imagem no zoom pedido, o servidor devolve um bloco cinza "Map data not yet available".
  // Esta camada detecta esse bloco e usa a imagem do nível anterior (até 4 níveis acima), ampliada, no lugar dele.
  const SAT_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/';
  function placeholder(img) {
    const c = document.createElement('canvas'); c.width = c.height = 24;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data; let cinza = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 204) < 10 && Math.abs(d[i + 1] - 204) < 10 && Math.abs(d[i + 2] - 204) < 10) cinza++;
    return cinza / 576 > .9;
  }
  function satImagem() {
    const Camada = L.GridLayer.extend({
      createTile(coords, done) {
        const tile = document.createElement('canvas'), T = this.getTileSize().x; tile.width = tile.height = T;
        const tenta = dz => {
          const z = coords.z - dz;
          if (z < 0 || dz > 4) { done(null, tile); return; }
          const x = coords.x >> dz, y = coords.y >> dz, img = new Image(); img.crossOrigin = 'anonymous';
          img.onload = () => {
            let ph = false; try { ph = placeholder(img); } catch (e) { /* sem leitura de pixels: aceita a imagem */ }
            if (ph && dz < 4) { tenta(dz + 1); return; }
            const f = 2 ** dz, w = T / f, sx = (coords.x - x * f) * w, sy = (coords.y - y * f) * w;
            tile.getContext('2d').drawImage(img, sx, sy, w, w, 0, 0, T, T); done(null, tile);
          };
          img.onerror = () => dz < 4 ? tenta(dz + 1) : done(null, tile);
          img.src = `${SAT_URL}${z}/${y}/${x}`;
        };
        tenta(0); return tile;
      }
    });
    return new Camada({ maxZoom: 19, attribution: 'Imagens © Esri, Maxar, Earthstar Geographics' });
  }

  function iniciaMapa() {
    if (map) return true;
    if (!window.L) { $('gMap').innerHTML = '<p class="muted" style="padding:16px">Biblioteca do mapa (Leaflet) indisponível. Verifique a conexão com a internet.</p>'; return false; }
    map = L.map('gMap', { zoomSnap: .25, minZoom: 3, maxZoom: 19, maxBounds: L.latLngBounds(BRASIL).pad(.8), attributionControl: false, preferCanvas: true });
    const estados = L.layerGroup();
    if (window.KW_BR_UF) L.geoJSON(window.KW_BR_UF, { style: { color: '#7c9a88', weight: 1, fillColor: '#ffffff', fillOpacity: 1 }, interactive: false }).addTo(estados);
    // Estilos de mapa no padrão do Power BI: ruas (padrão), cinza claro, escuro e satélite com nomes.
    const esri = (serv, extra) => L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/${serv}/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 19, attribution: 'Esri, HERE, Garmin, © OpenStreetMap contributors', ...extra });
    const ruas = esri('World_Street_Map');
    const claro = L.layerGroup([esri('Canvas/World_Light_Gray_Base', { maxNativeZoom: 16 }), esri('Canvas/World_Light_Gray_Reference', { maxNativeZoom: 16 })]);
    const escuro = L.layerGroup([esri('Canvas/World_Dark_Gray_Base', { maxNativeZoom: 16 }), esri('Canvas/World_Dark_Gray_Reference', { maxNativeZoom: 16 })]);
    const satelite = L.layerGroup([
      satImagem(),
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })]);
    ruas.addTo(map);
    L.control.layers({ 'Mapa (ruas)': ruas, 'Cinza claro': claro, 'Escuro': escuro, 'Satélite': satelite, 'Estados': estados }, null, { position: 'topright', collapsed: false }).addTo(map);
    L.control.attribution({ prefix: false }).addTo(map);
    cluster = window.L.markerClusterGroup
      ? L.markerClusterGroup({ chunkedLoading: true, maxClusterRadius: 38, iconCreateFunction: bolha, showCoverageOnHover: false, zoomToBoundsOnClick: false, spiderfyOnMaxZoom: false, disableClusteringAtZoom: 18 })
      : L.layerGroup();
    // Pontos no mesmo local (equipamentos da mesma obra costumam ter o mesmo GPS) não se separam com zoom:
    // o clique abre a lista dos itens; já os pontos espalhados são enquadrados com zoom.
    cluster.on?.('clusterclick', a => {
      const b = a.layer.getBounds();
      if (b.getSouthWest().distanceTo(b.getNorthEast()) > 40) { a.layer.zoomToBounds({ padding: [40, 40] }); return; }
      lista(a.layer.getAllChildMarkers(), a.layer.getLatLng());
    });
    cluster.addTo(map);
    map.on('popupopen', ev => carregaFotos(ev.popup.getElement()));
    map.fitBounds(BRASIL);
    return true;
  }

  function popup({ e, tipo }) {
    const { canon, qty, porNome } = A(), c = canon(e), un = e.unidade && e.unidade !== 'Sem unidade' ? e.unidade : 'un';
    const onde = { gps: 'GPS do cadastro', cr: 'Aproximada pelo CR (sem GPS no cadastro)', uf: 'Aproximada pelo estado (sem GPS)' }[tipo];
    return `${miniatura(e, true)}<b>${escape(c.tipo)}</b>${e.tag ? ` · <b>${escape(e.tag)}</b>` : ''}<br>${e.modelo ? escape(e.modelo) + '<br>' : ''}${escape(c.grupo)} · ${number.format(qty(e))} ${escape(un)}<br>` +
      `CR ${escape(e.cr || '—')}${e.obraNome ? ' · ' + escape(e.obraNome) : ''}${e.uf ? ' · ' + escape(e.uf) : ''}<br>Coordenador: ${escape(e.gestor || '—')}${e.situacao ? '<br>Situação: ' + escape(e.situacao) : ''}` +
      `<br>Atualizado por ${escape(porNome(e.por))}${(e.atualizado || e.date) ? ' em ' + escape(fmt(e.atualizado || e.date)) : ''}<br><i>${onde}</i><br><button data-eq="${escape(e.order)}">Ver ficha e fotos</button>`;
  }

  // Miniatura da primeira foto do cadastro (carregada sob demanda quando o popup abre).
  const miniatura = (e, grande) => `<span class="eq-th${grande ? ' eq-th-g' : ''}"${e.fotos?.length ? ` data-src="${escape(e.fotos[0])}"` : ''}>${e.fotos?.length ? '' : '<small>sem foto</small>'}</span>`;
  function carregaFotos(el) {
    el?.querySelectorAll('.eq-th[data-src]:not(:has(img))').forEach(async th => {
      try {
        const url = await AppSource.photoUrl(th.dataset.src);
        th.innerHTML = url ? `<img src="${url}" alt="" loading="lazy">` : '<small>indisponível</small>';
      } catch (err) { th.innerHTML = '<small>indisponível</small>'; }
    });
  }

  // Bolhas proporcionais à quantidade (como o mapa de bolhas do Power BI): a ÁREA do círculo cresce com o total de unidades.
  const compacto = n => n >= 1e6 ? (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : n >= 1e4 ? Math.round(n / 1e3) + ' mil' : n >= 1e3 ? (n / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : number.format(Math.round(n));
  function bolha(cl) {
    const ms = cl.getAllChildMarkers(), un = ms.reduce((s, m) => s + (m._q || 1), 0);
    const rel = Math.sqrt(un / totalUn), d = Math.round(Math.min(96, 24 + 76 * rel));
    // Cor pelo peso da bolha no total: amarelo (pequena), laranja (média), vermelho (grande).
    const [cor, txt] = rel >= .3 ? ['#ff1f3d', '#fff'] : rel >= .1 ? ['#ff7a00', '#fff'] : ['#ffc400', '#1b1b1b'];
    return L.divIcon({ className: 'eq-wrap', iconSize: [d, d], html: `<div class="eq-bub" style="--b:${cor};color:${txt};width:${d}px;height:${d}px;font-size:${Math.max(11, Math.min(16, d / 3))}px" title="${ms.length} cadastros · ${number.format(un)} unidades">${compacto(un)}</div>` });
  }

  // Lista rolável dos itens que estão no mesmo ponto; cada linha abre a ficha (tratada pelo clique em button[data-eq]).
  function lista(markers, at) {
    const { canon, qty } = A(), itens = markers.map(m => m._p).filter(Boolean).sort((x, y) => canon(x.e).grupo.localeCompare(canon(y.e).grupo, 'pt-BR') || canon(x.e).tipo.localeCompare(canon(y.e).tipo, 'pt-BR')), e0 = itens[0]?.e || {};
    const MAX = 300, linhas = itens.slice(0, MAX).map(({ e }) => `<button class="eq-row" data-eq="${escape(e.order)}">${miniatura(e)}<span class="eq-tx"><b>${escape(canon(e).tipo)}</b>${e.tag ? ' · ' + escape(e.tag) : ''}<small>${escape(canon(e).grupo)} · ${number.format(qty(e))} ${escape(e.unidade && e.unidade !== 'Sem unidade' ? e.unidade : 'un')}</small></span></button>`).join('');
    L.popup({ maxWidth: 400, minWidth: 340 }).setLatLng(at).setContent(`<b>${escape(e0.obraNome || ('CR ' + (e0.cr || '—')))}</b><br>${number.format(itens.length)} equipamentos neste ponto${itens.length > MAX ? ` (mostrando ${MAX})` : ''}<div class="eq-list">${linhas}</div>`).openOn(map);
  }

  function desenha(sel) {
    const { canon } = A();
    const cont = new Map(); sel.forEach(({ e }) => { const g = canon(e).grupo; cont.set(g, (cont.get(g) || 0) + 1); });
    const ordem = [...cont].sort((a, b) => b[1] - a[1]);
    const comPos = sel.filter(p => p.lat !== null), pts = [];
    const { qty } = A();
    totalUn = Math.max(1, comPos.reduce((t, p) => t + qty(p.e), 0)); maxQ = Math.max(1, ...comPos.map(p => qty(p.e)));
    comPos.forEach(p => {
      const q = qty(p.e), d = Math.round(24 + 24 * Math.sqrt(q / maxQ));   // pino individual: 24 a 48 px conforme a quantidade
      const g = canon(p.e).grupo, c = dadosGrupo(g)[0], gps = p.tipo === 'gps';
      // Ícone do grupo sobre a cor do grupo; sem GPS próprio o pino fica vazado (borda tracejada, mais claro).
      const icon = L.divIcon({ className: 'eq-wrap', iconSize: [d, d], iconAnchor: [d / 2, d / 2], popupAnchor: [0, -d / 2],
        html: `<div class="eq-pin${gps ? '' : ' eq-apx'}" style="--c:${c};width:${d}px;height:${d}px">${svgIcone(g, Math.round(d * .57))}</div>` });
      const m = L.marker([p.lat, p.lon], { icon, title: canon(p.e).tipo + ' · ' + number.format(q) + ' un' });
      m._p = p; m._q = q; m.bindPopup(() => popup(p), { maxWidth: 320 });
      pts.push(m);
    });
    cluster.clearLayers(); cluster.addLayers ? cluster.addLayers(pts) : pts.forEach(m => cluster.addLayer(m));
    lastBounds = comPos.length ? L.latLngBounds(comPos.map(p => [p.lat, p.lon])) : null;
    legenda(ordem);
    return comPos.length;
  }

  function legenda(ordem) {
    $('gLegend').innerHTML = '<h3>Equipamentos por grupo</h3>' + ordem.map(([g, n]) => `<div class="g-leg" title="${escape(g)}"><i class="g-ico" style="background:${dadosGrupo(g)[0]}">${svgIcone(g, 12)}</i><span>${escape(g)}</span><b>${number.format(n)}</b></div>`).join('') +
      '<div class="g-leg g-note g-size"><span>Tamanho do círculo = quantidade de unidades (área proporcional)</span></div><div class="g-leg g-note"><i class="g-gps"></i><span>Pino cheio = GPS do cadastro</span></div><div class="g-leg g-note"><i class="g-apx"></i><span>Pino vazado = posição aproximada</span></div>';
  }

  function render(refit) {
    if (!shown || !iniciaMapa()) return;
    const { canon, qty } = A(), todos = posicoes();
    fillSelect('gCoord', BASE.map(b => b.gestor).filter(n => n && n !== 'Coordenador não informado'), 'Todos os coordenadores');
    fillSelect('gUf', events.map(e => e.uf), 'Todos os estados');
    fillSelect('gCr', events.map(e => e.cr), 'Todos os CRs');
    fillSelect('gGroup', events.map(e => canon(e).grupo), 'Todos os grupos');
    fillSelect('gEquip', events.map(e => canon(e).tipo), 'Todos os equipamentos');
    fillSelect('gSit', events.map(e => e.situacao), 'Todas as situações');
    const sel = filtrar(todos), n = desenha(sel);
    const gps = sel.filter(p => p.tipo === 'gps').length, apx = sel.filter(p => p.tipo === 'cr' || p.tipo === 'uf').length, sem = sel.length - gps - apx;
    const un = sel.reduce((s, p) => s + qty(p.e), 0);
    $('gKpis').innerHTML = [['Equipamentos no mapa', n], ['Unidades', un], ['Com GPS', gps], ['Posição aproximada', apx]].map(([k, v]) => `<div class="kpi"><small>${k}</small><b>${number.format(v)}</b></div>`).join('');
    $('gNote').textContent = (sourceConnected ? `${number.format(sel.length)} de ${number.format(events.length)} cadastros no filtro` : 'Conecte a base do app para exibir os equipamentos.') + (sem ? ` · ${sem} sem localização possível (fora do mapa)` : '');
    if (refit === true) { if (lastBounds) map.fitBounds(lastBounds.pad(.15), { maxZoom: 15 }); else map.fitBounds(BRASIL); }
  }

  function show(v) {
    shown = v;
    if (!v) return;
    render(false);
    setTimeout(() => { map?.invalidateSize(); if (lastBounds) map.fitBounds(lastBounds.pad(.15), { maxZoom: 15 }); else map.fitBounds(BRASIL); }, 0);
  }

  F.forEach(id => { $(id).oninput = () => render(true); });
  $('gClear').onclick = () => { F.forEach(id => { $(id).value = ''; }); render(true); };
  $('gFit').onclick = () => map && (lastBounds ? map.fitBounds(lastBounds.pad(.15), { maxZoom: 15 }) : map.fitBounds(BRASIL));
  document.addEventListener('click', e => {
    const b = e.target.closest('.leaflet-popup-content button[data-eq]'); if (!b) return;
    const ev = events.find(x => String(x.order) === b.dataset.eq); if (ev) A().abrirItem(ev);
  });

  window.KW_EQUIP = { show, render };
  if (location.hash === '#equipamentos') show(true);
})();
