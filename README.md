# Ferrero Rocher × 75 LAB · Trade 2027 · PDV dos tabletes

Apresentação das peças de PDV do lançamento dos tabletes Ferrero Rocher (Ao Leite, Branco, 70% Dark e Noz-Pecã & Avelã), job FER001.

- No ar: https://projetos.75lab.com.br/ferrero-trade-2027/
- Proposta anterior, de 19/11/2026 ("O PDV inteligente de Ferrero Rocher", 17 telas): preservada em `pdv-inteligente/` (https://projetos.75lab.com.br/ferrero-trade-2027/pdv-inteligente/) e no ramo `pdv-inteligente`.

## Telas (padrão Bordon do modo cleitinho)
1 Capa (composição do Mauricio em CAPA.psd, com o medalhão oficial e os elementos reais) · 2 Quem é a 75 LAB · 3 O key visual ·
4 Ponta de gôndola R06 (giro arrastável + fotos) · 5 Display de chão (fotos R02 + troca das laterais) · 6 Ilha promocional · 7 Display de balcão ·
8 Kit de gôndola (stopper, faixa-stopper, wobbler) · 9 Explore cada camada (QR + vídeo vertical no celular) · 10 Próximos passos e cartela da 75 LAB.

## Espaços reservados
Salve o arquivo em `assets/slots/` com o nome abaixo; ele entra sozinho, sem mexer no HTML.

| Nome | Onde | Formato |
|---|---|---|
| `ilha.webp` | palco da tela 6 | 1125 × 900 (5:4), fundo do showroom |
| `balcao.webp` | palco da tela 7 | idem |
| `chao-troca.webp` ou `.mp4` | modo "Troca das laterais" da tela 5 | WebP animado ou MP4 900 × 720 |
| `stopper.webp`, `faixa-stopper.webp`, `wobbler.webp` | abas da tela 8 | 4:3 |
| `video-camadas.mp4` | celular da tela 9 | 9:16, loop, sem som |
| `ar-ponta.svg`, `ar-chao.svg`, `ar-ilha.svg`, `ar-balcao.svg` | card "Veja em tamanho real" | QR em SVG |

Renders novos de uma peça: ajuste a lista em `fonte/assets_pecas.py` e rode `python3 fonte/assets_pecas.py --so-pecas`.

## Como editar
- Telas em `src/sNN-*.html`; estilo novo em `src/pecas.css` (sobre `base.css`, `tema.css`, `telas.css`, `celular.css`); player de giro e fotos em `src/player.js`.
- Montar: `python3 fonte/build.py` (gera `index.html`, `assets/deck.*` e `versao.txt`, e confere travessão).
- `?pdf=1` congela as telas para captura. Teclas: setas navegam, M abre o sumário, N mostra o roteiro de fala.
- Logo: medalhão oficial em alta (3581 px, objeto "Ferrero" da CAPA.psd). Não há versão vetorial no Drive do job; se a Ferrero mandar o .ai/.svg, troque `assets/marca/medalhao*.webp`.

## Atualização de 17/12, fim da tarde

- Voltaram as telas que explicam as peças e o sistema: objetivo, por que agora, insight, momentos, problema, Experiência em Camadas, enxoval, modularidade, clusters, Códice, realidade aumentada, gestão de campo, medição e piloto. Agora são 24 telas.
- Giro da ponta refeito a partir dos PNG originais do MODO (900 × 720, tamanho nativo), com limpeza leve de ruído só no fundo escuro, fora da silhueta da peça (`fonte/limpa_leve.py`), em WebP q94. Fotos da ponta e do chão refeitas dos renders originais com a mesma limpeza.
- Player: cada quadro só é desenhado depois de decodificado por inteiro (bitmap), o canvas usa o tamanho real dos quadros e nunca aparece maior que o nativo na tela. O giro de 1600 × 1280 entra só trocando os arquivos.
- Ponta ganhou o modo "Troca do miolo": `assets/slots/ponta-troca.webp`, fusão entre os renders R06 com aplique e R06 T1 com prateleiras, mesma câmera.
- Enxoval com renders: `assets/slots/render-ponta-gondola.webp` e `render-display-chao.webp` (600 × 760).

## Revisão crítica de 17/12, 17:50 (21 telas)

- O KV saiu da tela própria e entrou na tela do insight, em quadro horizontal com legenda e botão Ampliar.
- Realidade aumentada fundida na tela "Explore cada camada", como próximo nível por cluster (sem repetir "sem aplicativo").
- Códice fundido na "Gestão de campo": ID único, os dois QRs e os sensores, com a nota das telas reais.
- Modularidade com a animação da troca do miolo da ponta; kit de gôndola com o render real do stopper.
- Enxoval: cada card leva à tela da peça (`data-ir` aceita o título da tela); "Régua" virou "Faixa-stopper".
- Telas tiradas do deck ficam em `src/_fora/` (KV, Códice, AR).

## Rodada 17/12 · 18h20
- "Próximo" (seta, espaço, botão) passa primeiro pelos botões da tela (modos das peças e abas) e só depois muda a página; "Anterior" volta pelo mesmo caminho e entra na tela pelo último botão.
- Ponta: Giro, Troca do miolo, Fotos. Chão: Troca das laterais (MP4 da R03), Fotos (7 renders da R03). Giro do chão a renderizar.
- Kit de gôndola com os renders aprovados da PREVIA-01 (close + vista na gôndola, as duas ampliam). O PNG do stopper fica só na tela do QR.
- Modularidade mostra o display de chão com a troca da lateral.
- Zoom na troca do chão (modularidade e palco do chão): o vídeo corta os 145 px de cima, onde a lateral fica parada esperando; display e reflexo inteiros.

## Versão de validação 17/12 · 18h45
- Ilha (tela 12): fotos da R04 losangos (ILHA/PREVIA-05, versões flat). Balcão (tela 13): fotos da R06 (DISPLAY DE BALCÃO/PREVIA-07); o giro de 180° entra às 22h.
- Ponta: fotos 8 a 10 com o miolo de prateleiras sem a barra (PONTA DE GÔNDOLA/PREVIA-07); troca do miolo refeita com o E2 novo (26 quadros).
- Enxoval: cards do balcão e da ilha com a frente dos renders; nota com as quatro peças em render.
- Chão: mais zoom (modularidade mostra 280 a 840 px do vídeo; palco, 250 a 860).
- Gerado por scratchpad/scripts/assets_validacao.py e telas_validacao.py, com a limpeza leve de fonte/limpa_leve.py.
- Chão: a vista de três quartos com a lateral Ao Leite (C1) passa a ser a 1ª foto e o card do enxoval; a frente (C2) vira a 2ª. Manter essa ordem nas fotos limpas.
- Todas as peças abrem no três quartos esquerda: ilha (I1, com o móvel centralizado e menos teto), balcão (B1, também no card), chão (C1), ponta (fotos 1 e 8, card e giro deslocado para abrir no quadro 20 do vaivém).
- Ilha: fotos 1 a 3 e card com os renders r13 (móvel centralizado, menos teto), PNG com alfa composto sobre preto.
- AR: cada tela de peça tem o QR da peça (bloco clicável, abre https://projetos.75lab.com.br/ar/ferrero-trade-2027/?modelo=ponta|chao|ilha|balcao). O enxoval tem o QR geral das quatro peças. QRs em assets/ar/, copiados de ~/Documents/GitHub/ar/ferrero-trade-2027/.

## Renders limpos · 17/12 19h15
- Fotos de ponta (10), chão (7), ilha (5) e balcão (5) refeitas a partir de PEÇAS/<peça>/RENDER/*.jpg, sem a limpeza leve. Ordem: três quartos esq., frente, três quartos dir., depois os detalhes. Cards do enxoval com o três quartos esq. de cada peça.
- Troca do miolo: APLIQUE-E2 <-> PRATELEIRAS-E2 limpos (diferença fora do miolo 0,09).
- Script: scratchpad/scripts/renders_limpos.py (lista de arquivos e textos alternativos por peça).
- Balcão: giro de 180° (DISPLAY DE BALCÃO/ANIMACAO/GIRO-QUADROS, 48 PNG com alfa sobre preto) em vaivém de 94 quadros 1125 x 900, deslocado para abrir no três quartos esq. (quadro original 12). Botão Giro antes de Fotos.
- Kit de gôndola: stopper e faixa-stopper limpos (r15, PNG com alfa sobre preto). Wobbler em bandeira a entrar.
- Script: scratchpad/scripts/giro_balcao_leves.py.
- Kit de gôndola: stopper, faixa-stopper e wobbler em bandeira a partir de PEÇAS LEVES/RENDER/*.jpg; texto do wobbler atualizado (bandeira perpendicular, não cobre tablete).
- Chão: troca das laterais nova (sem granulado, sem a lateral parada no topo), mesma câmera; o zoom continua (modularidade 280 a 840, palco 250 a 860).
- Tela nova "Ponta de gôndola, peça por peça" (`src/s11b-ponta-pecas.html`), logo depois da ponta: componente de pontos da apresentação Sapólio adaptado ao tema. Render base em três quartos esquerda (`assets/pecas/ponta/pp/base.webp`, recorte 600 × 900 do R06 APLIQUE E1) e sete zooms dos renders R06 (`zoom-*.webp`), sem ampliar. As setas percorrem os pontos antes de mudar de tela. Textos só com o que já está na tela e no roteiro da ponta.
- Wobbler volta a ser placa pendurada na canaleta por uma aba de PET. Celular: as entradas animadas não ficam mais desfocadas (`.cel .anima{filter:none}`).
- Chão ganhou o Giro (antes da troca e das fotos): 32 PNG com alfa do R03 (−77° a +77°) sobre preto, em vaivém de 62 quadros (`assets/pecas/chao/giro/`), abrindo no g008, três quartos esquerda. Script: scratchpad/scripts/giro_chao_leves_r02.py.
- Kit de gôndola com as peças leves R02, padrão Nutrire com gôndola vazia (stopper S3 e G2, faixa-stopper F3 e G2, wobbler W3 e G2). Faixa-stopper: régua de 32 cm com dois stoppers nas pontas, segurando 4 frentes.
- Ilha ganhou o Giro antes das Fotos: 24 PNG com alfa do R04 (−63° a +63°) sobre preto, em vaivém de 46 quadros (`assets/pecas/ilha/giro/`), abrindo no g004, três quartos esquerda. Script: scratchpad/scripts/giro_ilha.py. Atenção: no render de 800 px a base oval passa da borda nos quadros g004 a g008 e g016 a g018; o esfumado das bordas disfarça, o ideal é um render mais largo.
- Kit de gôndola: wobbler com o close novo W3 (placa ocupando o quadro, frase legível) e W2 na gôndola; stopper na gôndola com o S2, mais fechado. Close do stopper continua S3.
- Ilha com o giro R02 (lente de 24 mm, −60° a +60°): 40 PNG em vaivém de 78 quadros, abrindo no g009, três quartos esquerda; esfumado lateral de 40 px, fora da base (x 57 a 742 de 800). Script: scratchpad/scripts/giro_ilha_r02.py. Substitui o giro anterior, que cortava a base.
- Ponta com o giro em 1600 × 1280 (44 PNG com alfa, −64° a +64°) sobre preto, sem redimensionar, em vaivém de 86 quadros (`assets/pecas/ponta/giro/`, WebP q88, 11 MB), abrindo no g006, três quartos esquerda. Substitui o giro de 900 × 720. Script: scratchpad/scripts/giro_ponta_1600.py.
- Ponta preparada para a animação das plaquinhas: botão "Comunicação cambiável" entre Giro e Troca do miolo, escondido até existir `assets/slots/ponta-plaquinhas.mp4` (ou .webp). O player agora liga cada animação ao seu botão (`.m6-anim[data-modo]`), recomeça o vídeo ao entrar e pausa ao sair; o zoom do vídeo do chão ficou só no slot `chao-troca`; animação `.inteiro` (5:4, mesma câmera do giro) ocupa o palco sem recorte.
- Ponta: animação das plaquinhas no ar (`assets/slots/ponta-plaquinhas.mp4`, PONTA-R06-PLAQUINHAS, 1600 × 1280, 6,8 s, mesma câmera do giro): as 8 placas, o logo e a testeira saem e voltam.
