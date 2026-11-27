# Direcção da home do Fedha LIVE

## Decisão editorial

A home dirige-se ao streamer que recebe um link do Fedha e quer perceber se vale a pena configurar a próxima live. A primeira dobra deve permitir-lhe reconhecer três coisas numa única cena: quem envia, o que se ouve e onde aparece o valor. O espectador que chega para apoiar um streamer já tem uma entrada própria em /:handle.

O disco da versão anterior sugeria música. O mecanismo de trocar amostras chamava mais atenção do que a relação entre o espectador e o criador. O símbolo, reduzido a uma etiqueta no disco, tinha pouca influência sobre o resto da composição.

Na [LivePix](https://livepix.gg/), mensagens ao vivo, configuração, carteira e taxas têm explicações concretas. A adaptação ao Fedha é acompanhar uma única mensagem de Mila através destas perguntas. Os 1 000 Kz do alerta reaparecem na explicação da taxa. A direcção fotográfica e as decisões de movimento são próprias do Fedha.

## Composição e sistema

| Elemento | Decisão e razão |
| --- | --- |
| Fotografia | Um único fotograma ilustrativo. A expressão da criadora é o ponto de entrada. No desktop, usar o espaço à esquerda para o título e colocar o talão abaixo do rosto. No telemóvel, mostrar primeiro o enquadramento, com título e controlo sobre uma superfície sólida. |
| Palavra e número | Usar Sora nos títulos e controlos da aplicação. IBM Plex Mono identifica valores e informação de transmissão. No estudo HTML autónomo usam-se fontes locais para abrir sem rede. |
| Cor | Fundo claro para leitura. Verde escuro nas superfícies de acção. O lima identifica o botão de reprodução e o valor que chegou. Verificar contraste do título contra a fotografia em cada recorte. |
| Símbolo | Preservar o ficheiro de marca. Retomar a curva inferior e o remate ascendente no pictograma de mensagem, e a direcção da seta no de saída para a transmissão. O talão mantém o corte inferior. |
| Ícones | Três desenhos vetoriais sobre grelha de 24 unidades, traço de 1,8 e terminais arredondados. Cada um acompanha um verbo ou título. As acções de teclado e os nomes acessíveis pertencem aos controlos. |
| Movimento | Um toque revela o talão com deslocação de 18 px na horizontal e 9 px na vertical em 420 ms. O texto fica legível até ao próximo toque. O botão permite parar ou repetir. Com movimento reduzido, a mudança de estado é imediata. |

## Sequência de execução

1. **Validar a primeira dobra.** Abrir o estudo e pedir a um streamer que explique quem pagou, quanto e o que chegou à live. Observar se encontra o botão de reprodução sem instruções.
2. **Fechar a composição móvel.** Rever a 320, 390, 768 e 1440 px, com zoom de 200%. Garantir que o talão preserva o rosto e que nome, texto e preço não se sobrepõem ao aumentar a letra.
3. **Transformar o estudo em componentes da aplicação.** Reutilizar Logo e o contrato visual do talão. Separar a cena, o controlo do alerta e a secção de configuração. Integrar links com o router e reutilizar os tokens da marca. Gerar variantes WebP/AVIF com srcset, dimensões explícitas e recorte móvel dedicado. Carregar a imagem principal com prioridade e medir o impacto na primeira pintura.
4. **Fechar conteúdo e som.** Gravar uma amostra aprovada em português de Angola para que o botão reproduza a mesma voz nos dispositivos. O estudo usa síntese do navegador. Confirmar as taxas e os métodos efectivamente disponíveis antes da publicação.
5. **Validar e publicar.** Testar toque, teclado, foco, som bloqueado, interrupção, repetição e preferência de movimento reduzido. Verificar configuração por plataforma, links de registo e consulta de pedido. Publicar primeiro uma pré-visualização para revisão da composição em contexto.

## Activos do estudo

Fotografia conceptual gerada com ImageGen. A criadora e a mensagem são ilustrativas. Os três pictogramas e a animação estão incorporados no protótipo. O prompt de fotografia utilizado está em fotografia.txt.
