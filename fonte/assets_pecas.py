#!/usr/bin/env python3
"""Converte os elementos da capa e os renders das peças para o site.

Rodar da raiz do repositório:  python3 fonte/assets_pecas.py [--so-pecas]

Entradas:
- cópias dos PSD no scratchpad (CAPA.psd e ELEMENTOS.psd do Mauricio, nunca os originais): pasta ELEM;
- renders e giros no Drive do job (somente leitura): pasta DRIVE.
Saída em assets/capa, assets/marca e assets/pecas/<peça>/.
"""
import sys, pathlib
from PIL import Image

R = pathlib.Path(__file__).resolve().parent.parent
DRIVE = pathlib.Path('/Users/mauriciooliveira/Library/CloudStorage/GoogleDrive-mauricio@75lab.com.br/.shortcut-targets-by-id/'
                     '1dGtGunNXK5DPPNnKWXcqw8IZIQuaQlVk/75 LAB | GERAL/75 LAB | 2026/FERRERO ROCHER/FER001 | 2026 | MPDV 2027/01. CRIAÇÃO/PEÇAS')
ELEM = pathlib.Path('/private/tmp/claude-501/s/334561681453/scratchpad')


def recorta(im):
    im = im.convert('RGBA')
    bb = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(bb) if bb else im


def salva(im, dest, lado, q=88):
    dest.parent.mkdir(parents=True, exist_ok=True)
    im = im.copy()
    im.thumbnail((lado, lado), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=q, method=6)
    print('  ', dest.relative_to(R), im.size)


def elementos():
    print('elementos da capa')
    A = R / 'assets'
    med = Image.open(ELEM / 'psd/so_Ferrero_full.png')          # medalhão oficial, 3581 px (CAPA.psd, objeto "Ferrero")
    med = recorta(med)
    salva(med, A / 'marca/medalhao.webp', 760, 92)
    salva(med, A / 'marca/medalhao-p.webp', 240, 92)
    salva(recorta(Image.open(ELEM / 'psd/so_Gruppo_1_copia_2_full.png')), A / 'capa/bombom-ouro.webp', 520)
    salva(recorta(Image.open(ELEM / 'el/Livello_5.png')), A / 'capa/bombom-choc.webp', 360)
    salva(recorta(Image.open(ELEM / 'el/NOCCIOLA_INTERA.png')), A / 'capa/avela-inteira.webp', 220)
    salva(recorta(Image.open(ELEM / 'el/NOCCIOLA_MEZZA.png')), A / 'capa/avela-meia.webp', 220)


def giro(origem, dest):
    im = Image.open(origem)
    dest.mkdir(parents=True, exist_ok=True)
    for i in range(im.n_frames):
        im.seek(i)
        im.convert('RGB').resize((900, 720), Image.LANCZOS).save(dest / f'g{i:03d}.webp', 'WEBP', quality=78, method=4)
    print('  giro', dest.relative_to(R), im.n_frames, 'quadros')
    return im.n_frames


def fotos(lista, dest):
    dest.mkdir(parents=True, exist_ok=True)
    for k, f in enumerate(lista, 1):
        im = Image.open(f).convert('RGB')
        if im.width / im.height < 1.2:                   # render em pé: centralizado no palco 5:4, bordas laterais esfumadas para o preto do showroom
            alt = 900; lar = round(im.width * alt / im.height)
            peq = im.resize((lar, alt), Image.LANCZOS)
            mask = Image.new('L', (lar, alt), 255)
            fx = 70
            for x in range(fx):
                v = round(255 * (x / fx) ** 1.6)
                for xx in (x, lar - 1 - x):
                    mask.paste(v, (xx, 0, xx + 1, alt))
            tela = Image.new('RGB', (1125, 900), (0, 0, 0))
            tela.paste(peq, ((1125 - lar) // 2, 0), mask)
            tela.save(dest / f'f{k}.webp', 'WEBP', quality=86, method=6)
        else:
            im.save(dest / f'f{k}.webp', 'WEBP', quality=86, method=6)
        th = im.copy()
        w, h = th.size                                   # miniatura 240 × 192 recortada no centro
        alvo = 240 / 192
        if w / h > alvo:
            nw = int(h * alvo); th = th.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
        else:
            nh = int(w / alvo); th = th.crop((0, int((h - nh) * .35), w, int((h - nh) * .35) + nh))
        th.resize((240, 192), Image.LANCZOS).save(dest / f't{k}.webp', 'WEBP', quality=82)
        print('  ', f.name, '->', f'f{k}.webp', im.size)


def giro_limpo(pasta, dest):
    """Quadros PNG originais do MODO já limpos por fonte/limpa_giro.py (ruído só nas áreas escuras), em vaivem, WebP q92."""
    fs = sorted(pathlib.Path(pasta).glob('g[0-9][0-9][0-9].png')); n = len(fs)
    ordem = list(range(n)) + list(range(n - 2, 0, -1))
    ims = [Image.open(f).convert('RGB').resize((900, 720), Image.LANCZOS) for f in fs]
    for k, i in enumerate(ordem):
        ims[i].save(dest / f'g{k:03d}.webp', 'WEBP', quality=92, method=5)
    print('  giro limpo', len(ordem), 'quadros')


def pecas():
    P = R / 'assets/pecas'
    print('ponta de gôndola R06')
    pg = DRIVE / 'PONTA DE GÔNDOLA'
    giro(pg / 'ANIMACAO/PONTA-R06-GIRO.webp', P / 'ponta/giro')
    fotos([pg / 'PREVIA-06' / n for n in (
        'PONTA-R06-ESCURO-APLIQUE-E2-frente.jpg',
        'PONTA-R06-ESCURO-APLIQUE-E1-34-esq.jpg',
        'PONTA-R06-ESCURO-APLIQUE-E3-34-dir.jpg',
        'PONTA-R06-ESCURO-APLIQUE-E7-close-aplique.jpg',
        'PONTA-R06-ESCURO-E5-testeira.jpg',
        'PONTA-R06-ESCURO-E4-close-protetor.jpg',
        'PONTA-R06-ESCURO-E6-close-perfil-h.jpg')], P / 'ponta')
    print('display de chão R02 (provisório até a R03)')
    ch = DRIVE / 'DISPLAY DE CHÃO/PREVIA-02'
    fotos([ch / n for n in (
        'CHAO-R02-C2-frente.jpg',
        'CHAO-R02-C1-34-esq.jpg',
        'CHAO-R02-C3-34-dir.jpg',
        'CHAO-R02-C4-lateral.jpg',
        'CHAO-R02-TROCA-C5-troca.jpg',
        'CHAO-R02-C6-close-topo.jpg')], P / 'chao')


if __name__ == '__main__':
    if '--so-pecas' not in sys.argv:
        elementos()
    pecas()
