# Painel de atualizações — fonte do aplicativo

1. Abra `painel_atualizacoes.html` no Microsoft Edge ou Google Chrome. Mantenha `fonte_app.js` na mesma pasta.
2. Clique em **Conectar base do app**.
3. Selecione `BD_Inventario_KW.xlsx` dentro da biblioteca **APP_GestaoDeRecursos** sincronizada no computador pelo OneDrive. Não selecione a cópia antiga da pasta PowerApps nem um arquivo baixado avulso.
4. Confirme a origem. O navegador precisa de sua seleção para conceder acesso de leitura; a planilha não é alterada.
5. O painel relê as tabelas **Equipamentos**, **Obras** e **Gestores** a cada 30 segundos enquanto estiver aberto. O OneDrive precisa estar ativo e atualizado. A indicação “verificado em” informa a leitura local, não confirma que o OneDrive já recebeu tudo da nuvem.
6. Escolha **Agrupar por → Gestor, CR ou Estado (UF)**. Cada opção mostra uma linha por grupo.
7. Preencha **Prazo individual** na linha desejada. Os prazos são independentes por gestor, CR e estado e são salvos somente neste navegador. Limpe o campo para remover um prazo. O prazo geral da versão anterior não é aplicado automaticamente a ninguém.

Ao reabrir ou recarregar a página, o painel recupera o arquivo salvo no IndexedDB e tenta reconectá-lo automaticamente. Se o navegador exigir permissão novamente, clique em **Autorizar acesso**, sem precisar selecionar o arquivo. Use **Trocar base** somente para escolher outro arquivo. Não é necessário importar os cadastros nem registrá-los novamente no painel. O botão **Atualizar agora** antecipa a próxima leitura.

O relatório usa linhas compactas e ajusta a altura conforme a janela. Verificado com 16 gestores em 1366 × 768, sem rolagem vertical para ver os gestores. Mais grupos ou janelas menores podem exigir rolagem. Estado usa a coluna UF da tabela Obras; registros sem vínculo com obra ficam em “Não informado”. Os prazos de grupos diferentes não se propagam entre si.

## O que é contado

Cada linha não vazia da tabela Equipamentos conta como um cadastro, agrupado pelo Gestor/EmailGestor e pela data CriadoEm. A coluna Quantidade não multiplica registros. Gestores sem cadastros aparecem a partir das tabelas Gestores e Obras. Registros sem data válida entram no total do gestor e ficam fora da linha do tempo, com aviso na conexão.

A base atual não contém histórico de edições por equipamento. Portanto o gráfico representa **cadastros**, e não todas as alterações feitas no app. Para contar edições será necessário registrar cada alteração no aplicativo, em uma tabela de histórico com identificador do equipamento, gestor, CR, data/hora e ação.

Os lançamentos manuais das versões anteriores não são somados à base do app. Eles permanecem no armazenamento anterior do navegador. Em falha de leitura, o painel preserva a última leitura válida da sessão e mostra o erro; não substitui dados por zeros.

## Verificação

Leitura XLSX e interface testadas no Edge, usando a cópia local antiga apenas como fixture de teste: tabelas com 26 equipamentos e 33 obras, nova leitura com 27 registros, prazos individuais preservados, agrupamentos por gestor/CR/UF com totais consistentes, datas Excel/brasileiras/ISO, fuso de São Paulo, histórico e tela móvel. A conexão com a biblioteca sincronizada atual é feita pelo usuário no seletor do navegador.

A integração usa File System Access (`showOpenFilePicker` e `getFile`), conforme a documentação do Chrome: https://developer.chrome.com/docs/capabilities/web-apis/file-system-access

## Resumo somente de coordenadores

O agrupamento por pessoa usa exclusivamente os responsáveis pelos CRs na tabela Obras: coluna Coordenador/EmailCoordenador quando disponível, senão Gestor/EmailGestor (campos usados pelo app para o coordenador). A tabela Gestores serve somente para padronizar nomes/e-mails; não inclui todas as pessoas do diretório no resumo. Gerente/EmailGerente não alimentam as linhas.

Os cadastros são atribuídos ao coordenador do CR, inclusive quando enviados por um gerente. CR sem vínculo com Obras fica em “Coordenador não informado”, sem presumir o cargo do autor. Prazos existentes dos mesmos responsáveis são preservados. Validado no Edge com 12 responsáveis vinculados às 33 obras da fixture, mantendo os 26 cadastros e os agrupamentos por CR e UF.


A conexão é lembrada no mesmo navegador, perfil e endereço do painel. Limpar os dados do navegador, usar uma janela privada ou mudar o endereço pode exigir uma nova seleção. A permissão de leitura é controlada pelo navegador. Quando disponível, escolha permitir o acesso nas próximas visitas. Testado no Edge com um FileSystemFileHandle real serializado em IndexedDB, recarga automática e fluxo de reautorização; o teste usou arquivo de teste local, sem alterar a base do app.

O eixo mostra semanas de segunda a domingo, com data e abreviação do dia da semana. A faixa fica vermelha nos dias até hoje, inclusive hoje, sem cadastro no grupo exibido. Dias com cadastro até hoje ficam verdes; dias futuros ficam cinza claro. A data atual usa o fuso de São Paulo. Essas cores representam tempo, sem indicar conclusão ou atraso. Os números mostram os cadastros por dia; o prazo individual continua tracejado.

## Conexão direta ao SharePoint (Microsoft Graph, somente leitura)

O painel pode ler `BD_Inventario_KW.xlsx` direto do site APP_GestaoDeRecursos, sem OneDrive sincronizado.

1. Registrar um aplicativo no Microsoft Entra ID (plataforma **SPA**) com permissões delegadas `Sites.Read.All` e `Files.Read.All` (pode exigir consentimento do administrador).
2. URI de redirecionamento: a URL em que o painel é aberto, por exemplo `http://localhost:5501/painel/painel_atualizacoes.html` (Live Server do VS Code). Não funciona em `file://`.
3. Colocar o ID do aplicativo em `clientId` no arquivo `config_sharepoint.js`.
4. Abrir o painel por essa URL e clicar em **Entrar com Microsoft**. A conexão é lembrada e atualiza a cada 30 s.

Com `clientId` vazio, o painel segue no modo OneDrive. O painel só faz leituras (GET) e não grava nada no SharePoint.


## Relatório analítico (PStock × cadastrado)

Na aba Mapa e inventário, abaixo de **Exportar relatório**, o botão **Exportar analítico** gera um Excel que lista todos os itens previstos no PStock, conforme os filtros (coordenador, CR, grupo e busca), com os itens cadastrados no app ao lado. Escolha **abas por Coordenador, CR ou aba única**. A planilha **Resumo** traz PStock, cadastrado, diferença e aderência por CR.

Pareamento (por CR): 1) mesma TAG, patrimônio ou série; 2) o restante pelo equipamento, consumindo os cadastros até cobrir a quantidade da linha do PStock. Status: Conferido (TAG), Cadastrado, Parcial, Não cadastrado e Cadastrado sem PStock. Somente leitura; o PStock é apenas referência.

O botão **PDF por coordenador** abre a impressão do navegador (escolha "Salvar como PDF") com uma seção por coordenador, cada uma em página nova (A4 paisagem), conforme os filtros.

## Referência PEX (PStock): o que fica de fora
Fonte: a planilha mais recente `pstock/PSTOCK_BD_por_CR_Coordenador_*.xlsx` (aba PSTOCK). Linhas repetidas não são descartadas: as quantidades são somadas, e `PEX_classificado.xlsx` mostra quantas linhas foram somadas e quantas eram idênticas. O coordenador vem sempre da aba Obras do app (pelo CR); CRs fora do app são ignorados. Também saem os itens de baixa durabilidade (`RE_BAIXA_DURAB`).

`python pstock/gerar_pex.py` gera `painel/pex_pstock.js` sem recursos de TI e sem itens de alta rotatividade/desgaste:
- grupo **Comunicação e TI** inteiro e **Materiais e acessórios**;
- tipos **Broca / bit** e **Lima / escova / raspador**;
- consumíveis por descrição (luva, fita, tapume, corrente plástica, protetor de corda, mola, abraçadeira, disco, lixa, eletrodo, arame, bocal, filtro etc.).
Os critérios ficam no topo de `pstock/gerar_pex.py` (`GRUPOS_FORA`, `TIPOS_FORA`, `RE_CONSUMIVEL`). Em 23/11/2026: 3.785 → 2.687 itens (1.098 removidos).

### Atualização 26/11/2026: EPI/EPC e consumíveis
Também ficam fora do PEX: o grupo **Segurança e proteção coletiva** inteiro (extintor, cone, bloqueio/LOTO, sinalização, manta/lona antichama, rede de segurança etc.), EPI e EPC em outros grupos (`RE_EPI_EPC`: guarda-corpo, lava-olhos, cinto/talabarte/trava-quedas, respirador, protetor auricular, botina, colete etc.) e mais consumíveis (fita/corrente/pedestal zebrado, placa de andaime, lona, serra copo e seu suporte, espátula, arco de serra, soquete de bit, lima, ponta/jogo de bits, macho de rosca, giz de linha). Resultado: 2.687 → 2.582 itens (a referência já vinha com a PStock de 10/11/2026). `painel/pex_pstock.js` é gerado e está no `.gitignore`; rode o script para atualizar o painel.

### Nomenclatura canônica (app é a referência)
O nome do equipamento do PStock é levado ao tipo do catálogo do app (aba Tipos de `BD_Inventario_KW.xlsx`), para a comparação por equipamento fechar:
- `pstock/classificar_pex.py` (`REGRAS`, específicas primeiro) converte cada descrição do PStock no tipo do app (ex.: "DETECTOR XL 4 GASE / KA42…" e "DETECTOR DE XL 4 GASE" → *Detector portátil de gás*; bomba d'água → *Motobomba*; ventilador/exaustor → *Exaustor / ventilador industrial*; tubo de andaime → *Tubo galvanizado*). Quando o app não tem tipo equivalente, fica um nome genérico (ex.: *Ferramenta elétrica / pneumática*).
- Cadastros "Outro equipamento" do app usam as mesmas regras (pelo modelo/observação); os demais tipos do app entram como estão, sem tradução.
- Para novo equipamento: acrescente a regra em `REGRAS` e rode `python pstock/gerar_pex.py`.

### Itens que ficam no PEX apesar das exclusões
`pstock/listas/itens_manter_pex.lst` (descrição exata) tem prioridade sobre todas as exclusões: ferramentas e equipamentos elétricos, pneumáticos e hidráulicos que haviam sido removidos (chaves de impacto elétricas/a bateria, martelos demoledores, talhas elétrica/pneumática, ar-condicionado, compressor, bomba, máquinas de solda, locações de esmerilhadeira etc.). `pstock/PEX_removidos.xlsx` lista tudo o que foi removido, com o motivo.

## Aba "Posse de recursos"

`posse_recursos.js` mostra onde estão os recursos, com quem e quanto: estados (mapa e rosca), PStock × apropriado por coordenador, matriz obra × grupo (colunas com ícones), condição da posse, equipamentos e itens (com CSV).

- **Padrão de filtros:** em todas as abas os filtros ficam no painel lateral esquerdo (classe `.filters`); a barra de conexão ocupa uma linha. Na posse, a busca vale para a página toda.
- **Uma tela:** filtros na lateral esquerda e painéis ajustados à altura da janela (rolagem interna); matriz, equipamentos e itens em abas. Abaixo de 1100 px de largura a página volta a empilhar.
- **Bases (nunca somadas):** PStock em posse (saldo + cautelas, com valor estimado) ou cadastros do app.
- **Visão:** "Uma base por vez" (PStock ou Inventário, com o filtro Base) ou "PStock × Inventário", que compara as duas bases no mesmo relatório: barras e linhas das duas bases no histograma, dois mapas, barras pareadas por coordenador e matriz com diferença (app − PStock) por grupo e tipo.
- **Análise:** "Físico (peças)", "Financeiro (CEAA)" ou "Físico × Financeiro". Muda o histograma (só barras de peças, só barras de CEAA, ou barras + linha), o mapa, o gráfico por coordenador (no cruzado, unidades e CEAA lado a lado) e a matriz (físico sem CEAA; financeiro com CEAA, % e CEAA médio por peça).
- **Inventário só com o que o PStock considera:** cadastros do app cujo tipo de equipamento não existe no PStock são removidos da aba (o rodapé informa quantos). O cadastro no app não muda.
- **Recortes:** Equipamentos e ferramentas, Material de andaime ou Tudo. O andaime é separado porque domina as unidades e quase não tem preço.
- **Valor:** vem de `VALOR_ESTIMADO` da planilha do PStock (preço do PStock ou estimativa web). É estimativa, não valor contábil. Origens: preço do PStock, pesquisa web, web com confiança baixa e estimativa por analogia (código 4 em `KW_PEX.itens`, coluna 12). Os CRs fora do app aparecem apenas em "Sobre estes dados".
- Colunas extras de `KW_PEX.itens` (10: em cautela; 11: valor; 12: origem do valor) e `KW_PEX.foraApp`, geradas por `pstock/gerar_pex.py`.
- **Custo dos cadastros do app:** `KW_PEX.precos` leva o `VALOR_UNIT` do PStock (todas as linhas com preço). O painel casa cada cadastro por (1) mesma descrição, (2) no andaime, mesmo equipamento e medida, (3) mediana ponderada do equipamento. Tipos genéricos e sem correspondência ficam sem preço. Só leitura: nada é gravado no app.
- **PStock × apropriado:** por coordenador, duas séries de colunas: PStock em posse e cadastros do app (mesmos preços). Mostra sempre as duas bases e respeita os filtros, o recorte e a medida (valor ou unidades). O percentual é apropriado ÷ PStock. Substituiu o gráfico de blocos por obra.
- **Escala visual da aba:** letras 11/12/14/22 px (apoio, texto, título, número), controles 28 px, cabeçalhos e linhas de tabela 32 px, margem interna 12 px e 8 px entre quadros. Texto à esquerda, números à direita, cabeçalho alinhado à coluna. Variáveis no início do bloco da aba em `mapa_recursos.css`.
- **Retirados em 01/12/2026 por repetirem informação:** manchete em texto (segue só para leitor de tela), quadro "Com quem está" (gerente e nº de obras passaram para a dica do gráfico por coordenador) e as composições por situação (já é um dos números do topo) e por GPS (está na aba Mapa).
- **Tecnologia da aba (02/12/2026):** subprojeto `painel-ui/` (Vite 8, React 18.3.1, Tailwind 4, shadcn/ui, Apache ECharts 5.5.1). O código-fonte fica em `painel-ui/src` (`dados.js`, `graficos.jsx`, `App.jsx`, `components/ui/`); o build grava `painel/posse/posse.js` e `posse.css`, que são versionados e publicados como o resto do painel. **Depois de mudar `painel-ui/src`, rode `npm run build` em `painel-ui/` e inclua `painel/posse/` no commit.** Tailwind sem o reset global e com tokens `--ui-*` ligados ao design system KW. Não precisa de internet para a aba. As demais abas seguem em JavaScript puro.
- **Equipamentos retirados do PEX a pedido:** nomes canônicos em `pstock/listas/tipos_fora_pex.lst`; bags e pranchas de madeira pela regra `RE_PRANCHA_BAG`. O preço unitário deles continua disponível para custear cadastros do app.
- **Itens retirados a pedido pela descrição:** `pstock/listas/itens_pedido_fora_pex.lst` (descrição exata, uma por linha; vale mesmo para itens da lista de manter).

## Definições comuns a todas as abas (02/12/2026)
- **Unidade:** peça. Cadastro do app sem quantidade conta 1. O comprimento dos tubos de andaime (mil m) aparece só como informação adicional no mapa de equipamentos e nunca entra nos totais.
- **Obras:** universo único = CRs cadastrados no app (aba Obras de `BD_Inventario_KW.xlsx`). "Com recursos" = tem itens na base escolhida (PStock ou app).
- **Totais de referência:** Unidades PStock (inventário filtrado) e unidades cadastradas no app são os mesmos números na aba Mapa e inventário, na Posse e no mapa de equipamentos (este só conta o que tem posição possível no mapa).

## Glossário de textos (02/12/2026)
Coordenador (responsável pela obra) e Gerente (superior); Obra (CR só em dica e exportações); Unidades (peças) e Cadastros (linhas do app); Cobertura do cadastro = cadastrado ÷ PStock; "No app" = base de cadastros. Mensagens de erro dizem o que falhou e o que fazer; o detalhe técnico fica na dica (`title`) da linha de conexão. As planilhas exportadas mantêm os nomes de coluna anteriores (ex.: "Aderência").

## Posse de recursos: base "Ambos" e exportação (02/12/2026)
- **Base:** PStock, No app ou **Ambos**. Em "Ambos" o topo mostra PStock, No app, cobertura (▲ se acima de 100%), diferença, obras e coordenadores; os gráficos por estado e por coordenador viram PStock × cadastrado; as abas e a condição da posse mostram uma base por vez (botão "Detalhar"). Com uma base só, somem cobertura, diferença e as séries da outra base.
- **Exportar banco completo:** botão na lateral. Gera `banco_completo_AAAA-MM-DD.xlsx` com TODOS os cadastros do app (com campos do cadastro e preço aplicado), todo o PStock do painel, as obras e o PStock fora do app, sem filtros, recorte ou base da tela. Fotos não entram. Carrega o ExcelJS 4.4.0 (cdnjs) só ao exportar, então precisa de internet. Código em `painel-ui/src/exportar.js`.

## Aba "Mapa de equipamentos" (excluída em 02/12/2026)
O painel tem agora 3 abas: Inventário, Mapa e inventário de recursos e Posse de recursos. Código, HTML e CSS da aba antiga estão em `obsoletos/painel/`. `painel/icones_grupos.js` guarda os ícones e cores dos grupos de equipamento (usados na matriz da Posse). O link `#equipamentos` deixou de existir.

## Posse de recursos sem gráficos (02/12/2026)
Todos os gráficos foram retirados a pedido, para serem refeitos do zero. Ficam filtros (Base PStock/No app/Ambos, Recorte, Medir por), faixa de números, matriz Obra × grupo, lista de Itens (com CSV) e Exportar banco completo. O módulo antigo está em `obsoletos/painel-ui/src/graficos.jsx`; `echarts` continua em `painel-ui/package.json` para a nova versão. Sem gráficos, o build caiu de 1,4 MB para 330 KB.

A matriz Obra × grupo também foi retirada (02/12/2026; código em `obsoletos/painel-ui/src/Matriz.jsx`). A Posse mostra agora filtros, faixa de números e a lista de Itens.

## Posse de recursos em branco (02/12/2026)
A aba Posse foi esvaziada a pedido. A versão anterior está em `obsoletos/painel-ui/src/App_posse_anterior.jsx`; `dados.js`, `exportar.js` e os componentes shadcn continuam em `painel-ui/src` para a nova versão. As outras abas seguem normais.

## Posse de recursos: etapa 1, histograma por grupo (02/12/2026)
Barras = unidades (eixo esquerdo), linha = custo estimado em R$ mil (eixo direito). Escolhas: cada eixo com a cor da sua série e título com unidade; grade horizontal única (5 divisões nos dois eixos, em passos redondos); valores exatos sob o nome de cada grupo (verde = unidades, âmbar = custo), para nada se sobrepor; título com a leitura ("X lidera em unidades e em custo"); tabela com os mesmos dados em "Ver os dados em tabela". Controles: Base (PStock ou No app) e Recorte (equipamentos, andaime, tudo; o andaime sozinho ofusca os demais grupos). Código: `painel-ui/src/histograma.jsx` (ECharts modular, só barras/linhas/SVG) e `App.jsx`.

## painel-ui em TypeScript (02/12/2026)
O subprojeto `painel-ui/` usa TypeScript (`src/*.ts`, `*.tsx`). `npm run typecheck` confere os tipos e `npm run build` confere e gera `painel/posse/`. Textos do gráfico revisados: o título diz a leitura ("concentra X% das unidades"), os eixos são "Unidades" e "Custo (R$ mil)", e o tooltip usa singular/plural.

## Padrão dos gráficos (vale para todo gráfico novo)
Partir de `painel-ui/src/histograma.tsx` e `barras_uf.tsx`. Checklist: título com a leitura; rótulos de dados nas marcas; eixo X só com nomes; grade em linhas contínuas finas (horizontal --neutral-200, vertical --neutral-100, eixo base --neutral-400); eixos com a cor da série e unidade no título; legenda com forma e unidade; nunca só cor; tooltip com singular/plural; mensagens de vazio que dizem o que fazer; tabela alternativa em `<details>`; `role="img"` com `aria-label`; respeitar `prefers-reduced-motion`; nota de rodapé com fonte e limites; testar no navegador sem rótulos sobrepostos.

## Relatório por link (02/12/2026)
O Diagnóstico por coordenador abre direto por link: `painel_atualizacoes.html#diagnostico` (todos) ou `#diagnostico=Nome%20do%20coordenador`. O botão "Copiar link do relatório" fica nos filtros. Os dados continuam atrás do login. A exportação em HTML estático foi removida (código em `obsoletos/painel-ui/src/`).
