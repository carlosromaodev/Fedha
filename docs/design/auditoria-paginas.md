# Auditoria das páginas Fedha LIVE

20 de novembro de 2026 · web publicada na Vercel. Conta de ensaio separada da conta usada na transmissão.

## Material comparado

Os ficheiros **Fedha Live 1 Desktop**, **Fedha Live 2 Mobile**, **Fedha Live 2 Mobile v2** e **Fedha Live Telas v5** identificam os ecrãs e estados por função. O ficheiro **Fedha Live 3 Widgets** cobre as saídas sobre a transmissão. **Fedha Live Site** e **Site Mobile** tratam das páginas institucionais. No frontend, o mapeamento abaixo segue o router ativo. Existem também componentes antigos em `pages/streamer` e `pages/admin` que usam dados demonstrativos.

[Abrir comparação lado a lado de 15 páginas desktop](comparacao-paginas.html)

## Cobertura visual por área

| Página ou família de rotas | Referência | O que existe e o que falta validar ou aplicar |
|---|---|---|
| Início, Mensagens, Widgets público, Taxas, Sobre, Ajuda | Site e Site Mobile | Têm composição própria em Site. Apresentação pública e demonstrações são distintas das páginas privadas do criador. Revisão móvel detalhada pendente. |
| Registo, verificar, escolher link, login, recuperação, 2FA, boas-vindas | F1–F7 e desktop 02–07 | A mesma estrutura muda por etapa em AccountFlow. Os estados de erro de OTP, recuperação e segundo fator precisam de ensaio por canal real. |
| Verificação de identidade | F8 | A rota usa o formulário comum de Workspace. O fluxo de envio e a composição por estado carecem de revisão. |
| Perfil do telespectador, texto e gravação | A1–A3, A8–A9 | Composer tem identidade, mensagem, preços e prévia. A gravação e a permissão do microfone em aparelho físico continuam por provar. |
| Pagar, Express, referência | A4–A6 | As três rotas apontam para PayPage. A experiência específica de aprovação com contagem e a de referência precisam de composição própria. |
| Acompanhamento, recibo e consulta | A7, A9 | Existem estado, montante, fila e recibo. O estado público de pedido inexistente foi exercitado. |
| Dashboard | E1–E2 | Tem composição dedicada com receita, carteira e saídas. Comparação desktop disponível. |
| Fila, bloqueio e denúncia | B1–B3, B7 | Dados da fila e ações presentes. A lista e os detalhes usam componentes comuns; falta aplicar a composição completa para moderação. |
| Player no painel e por token | Desktop/mobile 13, B4 | Repostos painel verde, saídas, próxima mensagem e ativação do áudio. Foram exercitados o seletor de saída, link privado e reprodução. O estado móvel em reprodução ainda não reproduz todos os controlos do B4. |
| Carteira e levantamento | Desktop 25, B5, B7 | Três saldos, tabela de movimentos, modal de levantamento, histórico e CSV. Os dados de mês na API correspondem a 30 dias, por isso o rótulo indica esse intervalo. Envio financeiro real não exercitado. |
| Preços e filtros | B6 | O formulário existe; filtros e preços partilham o mesmo ecrã. Falta correspondência visual completa de grupos e estados. |
| Histórico | E3, desktop 26 | Pesquisa, exportação e detalhe existem. A apresentação em talões diverge da tabela da referência desktop. |
| Widgets, personalização e ajuda | E4, desktop 11–14 | Mantida a versão da lista escolhida pelo utilizador. Os seis cartões de prévia usam demonstração; os botões copiam tokens reais. Personalização e resolução de problemas continuam em revisão relativamente aos mockups. |
| Metas, página pública e conta | E5–E8 | Formulários e dados existem nas rotas respetivas; faltam composições específicas e revisão dos estados vazios e de edição. |
| Assistentes, notificações e suporte do criador | Painel do streamer | Rotas inventariadas e abertas. Convites, notificações e conversas precisam de ensaio com dois intervenientes. |
| Assistente, convite e Player | C1–C2 | As três rotas usam Assistant. O desenho da fila e os estados de convite expirado não estão homologados. |
| Overlay W1–W6 | C3 e Widgets 20–24 | O W1 foi exercitado com um alerta real de teste numa conta isolada. A compatibilidade de cada fonte com o PRISM no aparelho do utilizador continua por confirmar. |
| Administração: resumo, transações, reembolsos, falhas, levantamentos | D1–D3, D5 | Operations usa componentes comuns de tabela e decisão. A equivalência dos detalhes, estados e motivos de decisão está pendente. |
| Administração: streamers, verificações, reconciliação, antifraude, moderação, configurações, suporte e papéis | D4–D5, desktop 29–31 | Rotas inventariadas no código. Acesso anónimo redireciona para login. A inspeção autenticada e as ações administrativas em ambiente isolado continuam pendentes. |

## Exercícios funcionais

- W1: copiar no painel, verificar o token, abrir o link, receber a confirmação da ligação, enviar o alerta pelo painel e observar o texto aparecer e desaparecer.
- Carteira: abrir o modal, fechar, seguir para o histórico e obter o ficheiro CSV nos tamanhos de 390 e 1440 píxeis.
- Player: alterar a saída da conta de ensaio, abrir o link privado, ativar o som, enviar teste e observar o relógio do elemento de áudio avançar. No fim, repor o modo overlay.
- API: 28 testes de integração passaram, incluindo fila, pagamentos simulados, regras e widgets.
- Nenhum levantamento, decisão de moderação ou alteração da fila do utilizador faz parte destes exercícios.

## Verificação após o reinício da API

Na conta de ensaio, copiámos individualmente os seis links pelo painel. Cada endereço coincidiu com o do widget selecionado, respondeu com HTTP 200 e confirmou a ligação ao servidor. O servidor confirmou o envio dos alertas para W1 e W6. No W1 observámos o texto do alerta aparecer e desaparecer. No W2–W5 verificámos a ligação. A apresentação com dados de uma transmissão e o comportamento no PRISM físico continuam por validar.

Pelo domínio publicado, guardámos uma alteração à biografia, lemos o valor guardado e repusemos a biografia anterior. Criámos e encerrámos uma meta e emitimos um novo token W3 na conta de ensaio. A submissão de levantamento e a entrega de SMS continuam por validar.

## Inventário de navegação no navegador

A coluna de observação regista a abertura de cada rota e as respostas HTTP da API durante a primeira renderização. Não constitui teste de todos os botões.

| Origem | Destino observado | Observação |
|---|---|---|
| `/` | `/` | Sem erro HTTP observado na janela de inspeção |
| `/mensagens` | `/mensagens` | Sem erro HTTP observado na janela de inspeção |
| `/widgets` | `/widgets` | Sem erro HTTP observado na janela de inspeção |
| `/taxas` | `/taxas` | Sem erro HTTP observado na janela de inspeção |
| `/sobre` | `/sobre` | Sem erro HTTP observado na janela de inspeção |
| `/ajuda` | `/ajuda` | Sem erro HTTP observado na janela de inspeção |
| `/pedido` | `/pedido` | Sem erro HTTP observado na janela de inspeção |
| `/auth/entrar` | `/auth/entrar` | Sem erro HTTP observado na janela de inspeção |
| `/auth/recuperar` | `/auth/recuperar` | Sem erro HTTP observado na janela de inspeção |
| `/auth/2fa` | `/auth/2fa` | Sem erro HTTP observado na janela de inspeção |
| `/auth/registo` | `/auth/registo` | Sem erro HTTP observado na janela de inspeção |
| `/auth/verificar` | `/auth/verificar` | Sem erro HTTP observado na janela de inspeção |
| `/auth/link` | `/auth/link` | Sem erro HTTP observado na janela de inspeção |
| `/boas-vindas` | `/boas-vindas` | Sem erro HTTP observado na janela de inspeção |
| `/verificacao` | `/verificacao` | Sem erro HTTP observado na janela de inspeção |
| `/qainterface` | `/qainterface` | Sem erro HTTP observado na janela de inspeção |
| `/qainterface/pagar` | `/qainterface/pagar` | Sem pedido selecionado. Num segundo teste, «Escrever mensagem» abriu o formulário do criador. |
| `/painel` | `/painel` | Sem erro HTTP observado na janela de inspeção |
| `/player` | `/player` | Sem erro HTTP observado na janela de inspeção |
| `/painel/fila` | `/painel/fila` | Sem erro HTTP observado na janela de inspeção |
| `/painel/player` | `/painel/player` | Sem erro HTTP observado na janela de inspeção |
| `/painel/widgets` | `/painel/widgets` | Sem erro HTTP observado na janela de inspeção |
| `/painel/widgets/ajuda` | `/painel/widgets/ajuda` | Sem erro HTTP observado na janela de inspeção |
| `/painel/widgets/w1` | `/painel/widgets/w1` | Sem erro HTTP observado na janela de inspeção |
| `/painel/overlay` | `/painel/widgets` | Sem erro HTTP observado na janela de inspeção |
| `/painel/historico` | `/painel/historico` | Sem erro HTTP observado na janela de inspeção |
| `/painel/carteira` | `/painel/carteira` | Sem erro HTTP observado na janela de inspeção |
| `/painel/metas` | `/painel/metas` | Sem erro HTTP observado na janela de inspeção |
| `/painel/pagina` | `/painel/pagina` | Sem erro HTTP observado na janela de inspeção |
| `/painel/precos` | `/painel/precos` | Sem erro HTTP observado na janela de inspeção |
| `/painel/filtros` | `/painel/precos` | Sem erro HTTP observado na janela de inspeção |
| `/painel/assistentes` | `/painel/assistentes` | Sem erro HTTP observado na janela de inspeção |
| `/painel/notificacoes` | `/painel/notificacoes` | Sem erro HTTP observado na janela de inspeção |
| `/painel/conta` | `/painel/conta` | Sem erro HTTP observado na janela de inspeção |
| `/painel/ajuda` | `/painel/ajuda` | Sem erro HTTP observado na janela de inspeção |
