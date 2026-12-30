# Painel Agenda (app do iPhone)

App web (PWA) que abre no iPhone a cópia da Agenda gerada pelo **Painel da Área Técnica**. Os dados **não passam
por este site**: o arquivo `agenda.painel` fica no OneDrive de cada pessoa, cifrado com o código pessoal dela, e é
aberto só no próprio iPhone. Este repositório tem só a "casca" do app.

## Publicar no GitHub Pages (uma vez)
1. No GitHub, crie um repositório chamado `painel-agenda` (pode ser **privado** se a sua conta permitir Pages
   em privado; senão, público — ele não contém dados).
2. Envie todos os arquivos desta pasta para o repositório (botão **Add file › Upload files**).
3. Em **Settings › Pages**: *Source* = **Deploy from a branch**, *Branch* = `main` e pasta `/ (root)` › **Save**.
4. Em 1–2 minutos o app fica em `https://SEU-USUARIO.github.io/painel-agenda/`.

## Instalar no iPhone
Abra o endereço no **Safari** › botão **Compartilhar** › **Adicionar à Tela de Início**. Abra pelo ícone
“Painel Agenda” › **Abrir Agenda** › Arquivos › OneDrive › a sua pasta › `agenda.painel` › digite o seu código.

## Publicar uma versão nova do app
Altere a versão **nos três lugares** (o mesmo número):
- `index.html` → `const APP_VER='1.0.1'`
- `sw.js` → `const CACHE = 'painel-agenda-1.0.1'`
- `version.json` → `"versao": "1.0.1"` (e o texto de `novidades`)

Envie os arquivos alterados ao repositório. Os iPhones mostram **“Nova versão do app disponível › Atualizar”**
ao abrir o app (e a cada 30 minutos com ele aberto).

## Segurança
- Só quem o administrador autoriza no Painel (Configurações › Agenda › Agenda no celular) recebe arquivo e código.
- Arquivo e alterações cifrados (AES-256-GCM, chave PBKDF2-SHA256 de 310 mil iterações a partir do código).
- Quem é “somente leitura” não vê valores comerciais e não pode alterar.
- Alterações só entram no banco depois que o administrador revisa e confirma no Painel.

## Modo OneDrive direto (versão 1.3.0)

Em Ajustes › Origem da agenda há dois modos:

- **Arquivo (como hoje):** abre `agenda.painel` pelo app Arquivos e envia as alterações salvando um arquivo.
- **OneDrive direto:** login com a conta Microsoft da empresa. O app procura sozinho uma `agenda.painel` mais nova na pasta escolhida e o "Enviar" grava `alteracoes_*.painel` direto nela.

O modo OneDrive precisa do cadastro do app no Entra ID (feito pela TI):

- Plataforma: Aplicativo de página única (SPA). URI de redirecionamento: o endereço do app no GitHub Pages (aparece em Ajustes).
- Permissões delegadas do Microsoft Graph: `User.Read` e `Files.ReadWrite.All`.

Com os dois IDs em mãos, há duas formas de configurar:

- cada pessoa cola os IDs em Ajustes; ou
- copie `onedrive.exemplo.json` para `onedrive.json`, preencha os IDs e publique. Todos os iPhones passam a usar os IDs sem digitar nada.

### Conta pessoal da Microsoft (versão 1.3.11)

Em Ajustes › Origem da agenda › OneDrive direto, escolha **Conta pessoal** e cole só o ID do aplicativo. O cadastro do app é feito com a sua conta pessoal (Outlook/Hotmail), com a opção “Contas pessoais da Microsoft” e a plataforma SPA com o endereço do app como URI de redirecionamento. Para publicar para todos, `onedrive.json` aceita `"tenantId": "consumers"`.

O modo **Arquivo** funciona com qualquer OneDrive, pessoal ou da empresa, sem cadastro.

## Pendências (versão 1.4.0)

A chave **Agenda | Pendências** no topo abre as **Pendências de Orçamentos** no iPhone, com o **mesmo código** da Agenda.

- O arquivo `pendencias.painel` é gravado na mesma pasta da `agenda.painel` pela estação do administrador
  (Pendências de Orçamentos 1.8.0 › Configurações › Pendências no celular). Modo OneDrive: “Atualizar” busca sozinho;
  modo Arquivo: “Abrir cópia” › escolha `pendencias.painel`.
- No celular: Meu dia / Todas (7, 15 ou 30 dias), marcar passos, registrar atualizações, concluir ou pedir conclusão,
  confirmar ou devolver, criar e editar pendências.
- “Enviar” grava `pendencias_alteracoes_*.painel` na pasta (cifrado com o código). As alterações **entram direto** nas
  Pendências quando o computador do administrador ler o arquivo (em geral até 15 min); o resultado aparece em “Enviar”.
- Nada muda na Agenda: as alterações da Agenda continuam passando pela revisão do administrador no Painel.
- 1.4.1: nas Pendências, as mesmas opções de atualização da Agenda — **puxar para atualizar**, aviso “Há uma cópia mais
  nova no OneDrive” com **Carregar**, aviso de **cópia antiga** (mais de 24 h) e Ajustes › “Procurar cópia mais nova”.
- 1.4.2: Agenda e Pendências com o mesmo seletor de período: **Dia, 7, 15 ou 30 dias** (a escolha fica lembrada).
- 1.4.3: **arrastar a tela para a direita volta** (Editar cartão, Enviar, Ajustes e as telas das Pendências), igual ao botão do canto superior esquerdo.
- 1.6.4: Agenda: nova visão “8 semanas” (próximos 56 dias), com separador por semana e quantos cartões cada uma tem.
- 1.6.5: Agenda mais limpa: nos períodos (7, 15, 30 dias e 8 semanas) saem o intervalo de datas, a contagem de cartões e as faixas de semana; no Dia fica só a data. A busca continua mostrando a quantidade.
- 1.8.0: nova barra de baixo, ao alcance do polegar: Agenda · Pendências · Orçamentos · Enviar · Mais (Atualizar cópia, Ajustes, Sobre o app). Novo/Nova vira o botão + flutuante; "Hoje" vira botão flutuante embaixo (aparece fora de hoje) e tocar de novo em Agenda volta para hoje. O topo fica só com o título, a data da cópia e a faixa de dias; a versão está em Mais › Sobre o app.
- 1.9.8 (26/12/2026): Agenda — fora da visão Dia, as visões começam no domingo da semana do dia escolhido e vão até o sábado, em semanas completas (botões renomeados: Dia · 1 semana · 3 semanas · 5 semanas · 8 semanas; textos aprovados pelo Flavio); o PDF da Agenda começa no domingo desta semana ou no domingo da semana da data escolhida (Início › Escolher data…) e termina no sábado, com as semanas da visão aberta (Dia = 1 semana).
- 1.9.9 (26/12/2026): o que é digitado ou colado vai em MAIÚSCULAS (maiusculas.js, o mesmo arquivo do Painel V33.0.5, assets/maiusculas.js); ficam como digitados buscas, código, IDs da Microsoft e campos marcados com data-livre. Exceções e texto de novidades aprovados pelo Flavio.
- 1.9.10 (30/12/2026): cada alteração enviada leva os envios anteriores da mesma pessoa no mesmo cartão, orçamento ou pendência (campo apos); com o Painel V33.0.6, uma alteração feita antes de o Painel ler o envio anterior não vira mais conflito. Texto de novidades aprovado pelo Flavio em 30/12/2026.
- 1.9.7 (26/12/2026; junto com o Painel V33.0.4; aprovado): o PDF das Pendências usa pendencias-pdf.js, o mesmo gerador do Painel V33.0.4, e passa a sair no layout do PDF de sempre da estação (sem a coluna Passos); o logo dos PDFs passa a ser o inteiro, como na estação (cópia idêntica de assets/pendencias-pdf.js do Painel; mudou lá, copie para cá). O agenda-pdf.js foi gerado de novo a partir do Painel V33.0.4 (nome do arquivo com a hora). O PDF da Agenda ganha, quando há alterações deste iPhone ainda não enviadas, a linha vermelha “Atenção: este PDF tem N alteração(ões) deste iPhone que ainda não chegaram ao Painel.” abaixo de “Impresso em” (texto aprovado em 26/12/2026; o desenho continua o do Painel). O PDF das Pendências não muda; com o Painel V33.0.4 gerando a cópia, a coluna Aguardando do PDF da Agenda passa a vir completa.
- 1.9.6 (25/12/2026, textos aprovados pelo Flavio; itens 10, 11 e 12 da avaliação): o script do index.html foi separado em arquivos por área (js/base.js, agenda.js, ajustes.js, agenda-envio.js, pendencias-base.js, orcamentos.js, menu.js, pendencias.js, pdf.js, pendencias-editar.js, inicio.js), sem mudar o código, e entram no cache do app; retirado código que nunca rodava (6 funções sem uso e 2 trechos depois de return); botões sem nome passam a ter nome para o VoiceOver (Voltar, Tirar … dos responsáveis), o aviso preto é lido pelo VoiceOver e a aba aberta é indicada; testes em testes/ (python3 testes/rodar.py), inclusive o de segurança, que coloca HTML nos dados e confere 12 telas. O zoom com os dedos continua: o iPhone ignora o limite de zoom da página; o limite só evita o zoom automático ao tocar num campo.
- 1.9.5 (25/12/2026, textos aprovados pelo Flavio): Agenda › Gerar PDF, a mesma página do PDF da Agenda do Painel (agenda-pdf.js, gerado de Painel_Area_Tecnica.html V33.0.3 por scripts/agpdf_build.py sem mudar o desenho; pdf-lib 1.17.1, licença MIT), no período e com os filtros da tela, A3 ou A4 deitada. Arquivos novos: pdf-lib.min.js, agenda-pdf.js, LICENCA-pdf-lib.txt. A coluna Aguardando só fica completa quando o Painel mandar ao celular os cartões de 31/12/2050 (próxima versão do Painel).
- 1.9.4 (25/12/2026, textos aprovados pelo Flavio; itens 1, 2, 4, 5 e 6 da avaliação): alterações não enviadas que o código atual não abre ficam guardadas à parte e são recuperadas com o código anterior (Agenda e Pendências); a Agenda avisa quando falta espaço; PDF comprimido (cerca de 8 vezes menor); pedido de armazenamento persistente e aviso para quem usa pelo Safari; registro dos 30 últimos erros e Ajustes › Copiar diagnóstico.
- 1.9.3: Pendências (25/12/2026, textos aprovados pelo Flavio): no PDF, faixa vermelha no topo quando há pendências com alterações deste iPhone que o Painel ainda não tem; “Uso interno · Construcap” no rodapé, sem a nota “Agenda é a data do orçamento/etapa…”; nome do arquivo com a hora e, por responsável, “_por-responsavel”.
- 1.9.2: Pendências (25/12/2026): o PDF do iPhone não tem mais a coluna Passos (a contagem 1/3); o espaço vai para “O que precisa ser feito — passo a passo”.
- 1.9.1: Pendências (25/12/2026): na janela Gerar PDF, Organizar (Como na lista / Por responsável) e Responsáveis (Todos ou as pessoas marcadas). A pendência com mais de um responsável aparece no grupo de cada um, como no Painel. Vale só para o PDF. Os botões mostram o primeiro nome (Ana L. / Ana S. quando dois têm o mesmo); o PDF mostra o nome completo.
- 1.9.0: Pendências (25/12/2026, aprovado pelo Flavio): botão Gerar PDF na linha de Ordem. O PDF tem a mesma tabela do “Gerar PDF” do módulo no Painel (orçamento/etapa, responsáveis, passos ☐/☑, prazo/Agenda, situação, prioridade, passos), com o que está na lista; papel A4 ou A3, deitado ou em pé. É gerado no iPhone, sem internet (jsPDF e jsPDF-AutoTable, licença MIT), e abre no Compartilhar. Arquivos novos: jspdf.umd.min.js, jspdf.plugin.autotable.min.js, logo-construcap.jpg (os três entram no cache do app).
- 1.8.9: Pendências (22/12/2026): em Editar, quando o orçamento tem uma só etapa em aberto na Agenda, o aviso abaixo de Etapa diz qual é e que a etapa se muda pelo cartão na Agenda (a lista mostra só as etapas da Agenda, como na estação).
- 1.8.8: Pendências (correção de 22/12/2026): no iPhone, ao escolher a data de um passo (Adicionar passo e Editar), o calendário fechava ao girar o mês e voltava para a edição antes de escolher o dia. Agora a data é aplicada ao fechar o calendário.
- 1.8.7: Atualizar a lista (aprovado em 19/12/2026): ao arrastar a Agenda ou as Pendências para atualizar sem achar cópia mais nova, se a cópia aberta tem mais de 24 horas a tarja diz “Não há cópia mais nova [das pendências] no OneDrive. A última foi gerada em {data}; as estações que geram as cópias podem estar desligadas.” (6 s). Abaixo de 24 horas, a tarja de sempre.
- 1.8.6: Pendências (aprovado pelo Flavio em 15/12/2026): na pendência aberta, tocar no texto do passo abre Editar nesse passo, com o cursor no fim do texto; tocar na data abre Editar com o prazo do passo aberto. O círculo continua só marcando. Na lista, o toque continua abrindo a pendência. Nenhum texto novo.
- 1.8.5: Busca (aprovado pelo Flavio em 15/12/2026): com texto na busca da Agenda, das Pendências ou dos Orçamentos, o cabeçalho encolhe e saem a faixa de dias (Agenda), os status (Orçamentos), o período Dia/7/15/30 (Pendências) e os botões flutuantes; a barra de abas some enquanto o teclado está aberto; ao apagar o texto, a tela volta ao normal. O preenchimento automático do iPhone fica desligado nos campos de busca. Nenhum texto novo.
- 1.8.4: Pendências: só o círculo marca ou desmarca o passo (área de toque maior); tocar no texto ou na data abre a pendência; desmarcar um passo já feito pede confirmação; depois de marcar ou desmarcar, “Desfazer” por 5 segundos (aprovado pelo Flavio em 15/12/2026).
- 1.8.3: Orçamentos: a lista mostra a **venda real** à direita de cada orçamento (em branco quando ainda não há) e a ordem “Valor” passa a seguir a venda real; o orçamento aberto continua com o valor estimado e a venda real (aprovado pelo Flavio em 14/12/2026).
- 1.8.2: textos com o nome do módulo: o que dizia “no Painel” ou “o computador” passa a dizer módulo Agenda, módulo Orçamentos ou módulo Pendências (planilha de textos do celular V1.8.2, aprovada em 14/12/2026). As Pendências vêm do Painel da Área Técnica (módulo Pendências). O formato dos arquivos não muda.
- 1.8.1: o título do cartão na Agenda fica igual ao do Painel: número - descrição do cartão // disciplinas (abreviação quando o Painel V32.2.64+ envia; antes disso, o nome da disciplina). Vale para a lista, o cabeçalho ao abrir o cartão e o menu de ações rápidas. A aba Orçamentos continua com o nome do módulo Orçamentos.
- 1.7.8: atualização mais confiável: ao instalar uma versão nova o app busca todos os arquivos no servidor (não reaproveita cópia antiga guardada pelo navegador) e verifica o sw.js sem cache; version.json com data e novidades corretas.
- 1.7.7: Pendências sem os botões "Meu dia" e "Todas": a lista mostra sempre todas as pendências que a pessoa pode ver.
- 1.7.6: Pendências: escolha de ordem (Prazo, com os grupos de sempre, ou Nº do orçamento, do mais alto para o mais baixo, com as Diversas no fim e etiqueta "atrasada" no cartão). A escolha fica guardada no iPhone.
- 1.7.5: Pendências, tela Editar: passos com o texto em largura total, Responsável e Prazo em botões com rótulo (mesmos atalhos de prazo), ✕ no canto com confirmação, "+ Adicionar passo" igual ao da tela da pendência, sem a borda laranja; prazo geral, prioridade e situação com rótulo. Corrige o texto do passo espremido em coluna estreita no iPhone.
- 1.7.4: Pendências: nova forma de adicionar passo. A linha "+ Adicionar passo" abre o texto em largura total, com Responsável e Prazo em botões com rótulo (Sem prazo, Hoje, Amanhã, Prazo da pendência, Escolher data) e os botões Cancelar e Adicionar; o passo novo aparece destacado e o campo fica pronto para o próximo.
- 1.7.3: Agenda sem a linha de chips (Meus, Ativa, Concluída...): os filtros ficam só no botão Filtros, que mostra quantos estão ligados. Ao instalar, o filtro começa com Todos + status Ativa (uma vez); depois vale a escolha guardada no iPhone.
- 1.7.2: sem as faixas "Cópia de ontem" (Agenda, Pendências e Orçamentos): quando a cópia passa de 24 h, a linha "cópia de ..." do topo fica amarela com ⚠ e tocar nela procura a cópia nova. Pendências sem a linha de intervalo e contagem nos períodos (Dia mostra só a data), como na Agenda.
- 1.7.1: Orçamentos: resultado de cada envio no iPhone (aplicada ou recusada, com o motivo; aviso ao chegar a cópia e faixa na ficha), aba com explicação quando a cópia vem de Painel antigo, ordem por Conclusão/Número/Valor, data com ano, conclusão vencida em destaque, filtro Meus (Comercial = você, ajustável em Ajustes), pendências do orçamento na ficha e Criar cartão na Agenda. Requer o Painel V32.2.62 para o resultado dos envios.
- 1.7.0: nova aba Orçamentos (para quem tem acesso ao módulo Orçamentos no Painel): lista com busca, status e filtros, ficha completa com os próximos cartões da Agenda e edição dos campos do cadastro. As edições vão no mesmo Enviar da Agenda e o Painel (V32.2.61) confere e aplica. Requer o Painel V32.2.61.
- 1.6.3: Agenda: na edição do cartão, as pessoas aparecem em ordem alfabética.
- 1.6.2: Agenda: a versão do app volta ao topo, logo abaixo do botão “Hoje” (toque abre Ajustes).
- 1.6.1: Agenda: a situação “Ativa” não aparece mais no cartão (as demais continuam, em cor).
- 1.6.0: Agenda: cartão com nº + projeto (até 2 linhas), status em cor, etapa e iniciais das pessoas (você em laranja);
  Dia sem grupos repetidos por etapa; topo fixo que fica compacto ao rolar; aviso de cópia antiga numa linha; barra
  Novo · Enviar · Atualizar · Ajustes; filtros Meus / Status / Etapas (chips rápidos + folha “Filtros”, guardados no
  iPhone); edição com o nome do projeto no título e o bloco Pessoas (o novo cartão já vem com você). “Meus” e “você”
  usam o nome do usuário da cópia igual ao nome da pessoa na Agenda.
- 1.5.0: Pendências organizadas por orçamento (exige Pendências V1.9.0 no computador): o cartão mostra o nº e o
  nome do projeto (ou “Diversa” + assunto); o que precisa ser feito são os passos, cada um com responsável (“você” em
  destaque) e prazo. Nova pendência num orçamento que já tem uma aberta acrescenta os passos nela. Concluir só com
  todos os passos marcados.
- 1.4.5: Pendências: bloco **Passo a passo** sempre visível na tela da pendência, com campo “Novo passo…”, prazo opcional
  e botão **+** (o passo entra na hora e segue no próximo envio, como uma edição da pendência). Telas da pendência e de
  edição mais compactas (letras, campos e espaços menores; título e passos com altura automática, sem texto cortado;
  sem zoom automático do iPhone ao tocar nos campos).
- 1.4.4: Pendências com o acesso definido no computador (Pendências de Orçamentos 1.8.2): **Só consulta** (sem Nova, Enviar,
  marcar passos ou editar) ou **Consulta e edição**. Quem usa **só as Pendências** (sem a Agenda) escolhe a pasta com
  `pendencias.painel`; o app abre direto nas Pendências e a chave Agenda | Pendências não aparece.
