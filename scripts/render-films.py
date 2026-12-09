"""Render the portfolio's three silent, scroll-seekable films with Pillow and FFmpeg."""
import argparse
import math
from pathlib import Path
import random
import subprocess

from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

WIDTH, HEIGHT, FPS, FRAMES = 960, 540, 30, 180
PROJECT = Path(__file__).resolve().parents[1]
ROOT = PROJECT / 'public' / 'media'
CYAN, AMBER, PINK = '#60eaff', '#ffc286', '#ff66c3'
FONT = ImageFont.truetype('DejaVuSansMono.ttf', 14)
SMALL = ImageFont.truetype('DejaVuSansMono.ttf', 10)
rng = random.Random(8)
STARS = [(rng.random(), rng.random(), rng.random()) for _ in range(160)]


def background(accent, center):
    image = Image.new('RGB', (WIDTH, HEIGHT), '#07091c')
    haze = Image.new('RGB', image.size)
    ImageDraw.Draw(haze).ellipse((center-230, 130, center+230, 500), fill=accent)
    return Image.blend(image, haze.filter(ImageFilter.GaussianBlur(110)), .36)


BACKS = [background(c, 650) for c in ('#176d95', '#764aee', '#d03d84')]


def circuit(draw, t, color):
    horizon = 326
    for index in range(-13, 14):
        draw.line((640+index*19, horizon, 640+index*110, HEIGHT), fill='#283657')
    for i in range(11):
        step = (i + t * 7) % 11 / 11
        y = horizon + (HEIGHT-horizon)*step**2
        draw.line((0, y, WIDTH, y), fill='#303858')
    for x, y, phase in STARS:
        radius = 1 + int(phase > .89)
        x = ((x + t * (.018 + phase * .08)) % 1) * WIDTH
        y *= HEIGHT
        draw.ellipse((x-radius,y-radius,x+radius,y+radius), fill=color if phase>.84 else '#36476a')


def camera_plate(plate, t, index, blend):
    if plate is None:
        return BACKS[index].copy()
    zoom = 1 + t*.12
    w, h = round(WIDTH*zoom), round(HEIGHT*zoom)
    x, y = int((w-WIDTH)*.65), int((h-HEIGHT)*.42)
    base = plate.resize((w,h), Image.Resampling.BICUBIC).crop((x,y,x+WIDTH,y+HEIGHT))
    return Image.blend(base, BACKS[index], blend)


def opening(t, plate):
    image = camera_plate(plate, t, 0, .13)
    if plate is None:
        circuit(ImageDraw.Draw(image), t, CYAN)
    traces = Image.new('RGBA', image.size)
    draw = ImageDraw.Draw(traces)
    for n in range(9):
        points = [(x, 405 - .19*x + 44*math.sin(x*.005+t*2+n*.13)+n*3) for x in range(240, WIDTH+10, 10)]
        draw.line(points, fill=(100,232,255,45+n*8), width=1)
        for j in range(4):
            x,y = points[int((t*47 + j*17+n*4) % len(points))]
            draw.ellipse((x-2,y-2,x+2,y+2), fill=AMBER if n%3==0 else CYAN)
    image = Image.alpha_composite(image.convert('RGBA'), traces.filter(ImageFilter.GaussianBlur(5)))
    return Image.alpha_composite(image, traces).convert('RGB')


def code(t, plate):
    image = camera_plate(plate, t, 1, .38)
    draw = ImageDraw.Draw(image)
    circuit(draw, t, CYAN)
    panels = [
        (740, 129, 280, 178, '#a48aff', '03 / DATA', ['Project {', '  id: UUID', '  status: ready', '}']),
        (694, 214, 318, 192, PINK, '02 / API', ['GET /projects', '  validate(request)', '  return projects.list()']),
        (634, 324, 352, 205, CYAN, '01 / INTERFACE', ['type Project = {', '  title: string', "  status: 'draft' | 'ready'", '}']),
    ]
    for index, (x,y,w,h,accent,label,lines) in enumerate(panels):
        x += 27*math.sin(t*2.5+index*.44)
        y += 17*math.sin(t*3+index)
        points = [(x-w/2,y-h/2+29),(x+w/2,y-h/2),(x+w/2,y+h/2-22),(x-w/2,y+h/2)]
        draw.polygon([(px+11,py+14) for px,py in points],fill='#241b46',outline='#554174',width=2)
        draw.polygon(points,fill='#11172d',outline=accent,width=2)
        draw.text((x-w/2+20,y-h/2+34),label,font=SMALL,fill=accent)
        for j,line in enumerate(lines):
            draw.text((x-w/2+22,y-h/2+65+j*22),line,font=FONT,fill='#e4e7ff')
        draw.line((x-w/2+18,y+h/2-20,x-w/2+47+((t*410+index*60)%150),y+h/2-25),fill=accent,width=2)
    return image


def deployment(t, plate):
    image = camera_plate(plate, t, 2, .46)
    draw = ImageDraw.Draw(image)
    circuit(draw, t, PINK)
    cx, cy = 690 + 20*math.sin(t*2.1), 269
    for j in reversed(range(9)):
        width = 176 + j*15
        sw = width*(.84+.16*math.sin(t*2.5-j*.14))
        y = cy-j*9
        corners = [(cx-sw,y-84),(cx,y-128),(cx+sw,y-84),(cx+sw*.82,y+49),(cx,y+122),(cx-sw*.82,y+49)]
        draw.polygon(corners, fill='#15152c' if j==0 else None, outline=['#4e305c','#713b68','#a54477'][j%3], width=2)
    for j in range(3):
        size=1-j*.14
        shield=[(0,-105),(97,-69),(81,36),(0,100),(-81,36),(-97,-69),(0,-105)]
        draw.line([(cx+x*size,cy+y*size) for x,y in shield],fill=(AMBER,CYAN,PINK)[j],width=3)
    draw.line((cx-31,cy, cx-8,cy+27,cx+42,cy-28), fill=AMBER,width=6)
    positions=[425,543,661,779,897]
    active = 425 + 472*t
    draw.line((positions[0],445,positions[-1],445),fill='#674368',width=2)
    draw.line((positions[0],445,active,445),fill=AMBER,width=3)
    for x,label in zip(positions, ['BUILD','TESTS','DÉPENDANCES','SECRETS','DEPLOY']):
        c=AMBER if x<=active else CYAN
        draw.rectangle((x-5,440,x+5,450),fill='#1b172a',outline=c,width=2)
        draw.text((x,467),label,font=SMALL,fill=c,anchor='mt')
    draw.ellipse((active-5,440,active+5,450),fill='#fff0d5')
    return image


def render(name, shot, plate):
    with subprocess.Popen([
        'ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24',
        '-s',f'{WIDTH}x{HEIGHT}','-r',str(FPS),'-i','-','-an','-c:v','libx264',
        '-preset','fast','-crf','23','-g','10','-keyint_min','10','-sc_threshold','0',
        '-pix_fmt','yuv420p','-movflags','+faststart',str(ROOT/f'story-{name}.mp4'),
    ], stdin=subprocess.PIPE) as ffmpeg:
        for frame in range(FRAMES):
            image=shot(frame/(FRAMES-1), plate)
            if frame==70:
                image.save(ROOT/f'story-{name}.webp',quality=85)
            ffmpeg.stdin.write(image.tobytes())
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            raise RuntimeError(f'FFmpeg failed for {name}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('chapter', choices=['all','dakar','code','deploy'], default='all', nargs='?')
    args = parser.parse_args()
    for name,shot in [('dakar',opening),('code',code),('deploy',deployment)]:
        if args.chapter in ('all',name):
            source = PROJECT / 'analysis' / 'film-plates' / f'{name}.webp'
            plate = None
            if source.exists():
                with Image.open(source) as image:
                    plate = ImageOps.fit(image.convert('RGB'), (WIDTH, HEIGHT), centering=(.6,.5))
            render(name,shot,plate)
