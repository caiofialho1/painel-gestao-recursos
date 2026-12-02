/* Ícones e cores dos grupos de equipamento (usados na matriz da aba Posse de recursos). Extraído de mapa_equipamentos.js, que saiu do painel em 02/12/2026. */
'use strict';
(() => {
  // Ícone (SVG 24x24, traço branco) e cor de cada grupo de equipamento; grupo desconhecido usa a caixa cinza.
  const GRUPOS = {
    'Acessórios de andaime': ['#6b3410', '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>'],
    'Tubo de andaime': ['#8c4a14', '<path d="M4 9h16v6H4zM8 9v6M16 9v6"/>'],
    'Material de andaime': ['#6b3410', '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>'],
    'Escadas e acesso': ['#8a5a2b', '<path d="M8 3v18M16 3v18M8 7h8M8 12h8M8 17h8"/>'],
    'Bombas e hidráulica': ['#0057ff', '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'],
    'Climatização e secagem': ['#00d9c0', '<path d="M12 2v20M4.2 7l15.6 10M4.2 17 19.8 7"/>'],
    'Compressores e ar comprimido': ['#5b2eff', '<circle cx="12" cy="13" r="8"/><path d="m12 13 4-4M12 5v2M5 13h2"/>'],
    'Comunicação e TI': ['#b100e8', '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'],
    'Elevação e movimentação': ['#ffa000', '<path d="M5 21V4h13M18 4v6"/><circle cx="18" cy="13" r="3"/>'],
    'Ferramentas elétricas e pneumáticas': ['#e60000', '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'],
    'Ferramentas manuais': ['#00b84a', '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>'],
    'Geradores e energia': ['#ff2d9b', '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M10 9l-2 3h4l-2 3"/>'],
    'Instalações e apoio': ['#a6d800', '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>'],
    'Instrumentos e medição': ['#00b3ff', '<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/>'],
    'Isolamento térmico': ['#7f8fa0', '<path d="M12 3 3 8l9 5 9-5z"/><path d="m3 13 9 5 9-5"/>'],
    'Jateamento, pintura e limpeza': ['#ff5722', '<rect x="3" y="3" width="14" height="6" rx="1"/><path d="M17 6h3v5h-8v4M10 15h4v6h-4z"/>'],
    'Materiais e acessórios': ['#9c6b00', '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'],
    'Segurança e proteção coletiva': ['#1b5e20', '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'],
    'Soldagem e corte': ['#f2c200', '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>'],
    'Veículos e transporte': ['#263238', '<path d="M2 6h11v10H2zM13 9h5l3 3v4h-8"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'],
    'Outros': ['#8a948e', '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>']
  };
  const GENERICO = ['#8a948e', GRUPOS['Materiais e acessórios'][1]];
  const dadosGrupo = g => GRUPOS[g] || GENERICO;
  const svgIcone = (g, tam) => `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dadosGrupo(g)[1]}</svg>`;
  window.KW_ICONES = { cor: g => dadosGrupo(g)[0], svg: svgIcone };
})();
