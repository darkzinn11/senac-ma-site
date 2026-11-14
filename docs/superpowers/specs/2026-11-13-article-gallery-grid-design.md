# Galeria de notícias com enquadramento uniforme

## Objetivo

Ao inserir várias fotos em uma notícia, apresentar uma grade visualmente regular. A proporção original das fotos não deve alterar a altura das células; fotos verticais devem preencher a célula 4:3 com enquadramento ajustável por foto.

## Comportamento

- O modo **Grade** usa células 4:3 de tamanho uniforme, com `object-fit: cover`.
- A grade mantém a quantidade de colunas escolhida no painel: 2, 3 ou 4; no tablet usa no máximo 2 colunas e no celular usa 1.
- Cada foto selecionada dentro da galeria pode receber um ponto focal independente. O painel oferece posições em uma matriz 3x3 e uma ação para voltar ao centro.
- A posição focal é gravada em uma classe validada no HTML da foto. A sanitização da API só permite classes de foco enumeradas para `<img>` dentro de uma galeria.
- Ao clicar numa miniatura, abre-se uma visualização sobreposta com a foto original inteira, legenda ou texto alternativo, navegação entre as fotos da mesma galeria e fechamento por botão ou tecla Esc.
- O editor, a prévia de rascunho e a notícia publicada usam a mesma proporção e o mesmo ponto focal.
- O modo **Mosaico** continua preservando as proporções originais. Fotos inseridas fora do bloco Galeria continuam sendo imagens editoriais individuais.

## Abordagens consideradas

1. **Grade 4:3 preenchida com foco por foto (escolhida):** células do mesmo tamanho, aproveita a área e permite priorizar rosto ou roupa sem deslocar as demais fotos.
2. Grade 4:3 com imagem inteira: não corta conteúdo, mas deixa espaços laterais em fotos verticais e reduz a ocupação visual.
3. Mosaico de proporções originais: preserva cada foto, porém volta a criar linhas com alturas diferentes.

## Implementação prevista

1. Atualizar o CSS da galeria no painel e no site para usar a mesma célula 4:3 e os mesmos breakpoints.
2. Adicionar ao editor um controle de foco para a foto selecionada dentro da galeria, com centro como padrão.
3. Estender o nó de imagem do editor para ler e gravar o foco como classe controlada.
4. Permitir essas classes específicas no sanitizador da API e nas regras de DOMPurify do site.
5. Adicionar visualização ampliada navegável, com foco acessível, legenda, Escape e setas do teclado.
6. Manter o foco durante edição, salvamento, pré-visualização e publicação.

## Critérios de aceite

- Todas as células da mesma grade têm proporção 4:3, independentemente das dimensões de upload.
- Fotos verticais e horizontais preenchem o quadro; o foco de uma foto pode ser alterado sem mudar as outras.
- Clicar numa foto abre a imagem original inteira, com legenda e navegação pelas fotos do mesmo grupo.
- O foco persiste ao salvar e reabrir a notícia e aparece igual na prévia e no site.
- Mosaicos existentes continuam preservando a proporção original.
- As classes de enquadramento aceitas pelo servidor formam uma lista fechada; atributos arbitrários continuam removidos.

## Riscos e limites

Uma célula 4:3 necessariamente corta parte de uma foto vertical. O controle de foco desloca o recorte para manter o assunto principal visível, mas não consegue exibir a imagem inteira. Para isso, o editor mantém o modo Mosaico.
