import glob, os, subprocess
try:
 import imageio_ffmpeg
 ff = imageio_ffmpeg.get_ffmpeg_exe()
except ImportError:
 ff = os.environ.get('FFMPEG', 'ffmpeg')
source = sorted(glob.glob('Camera*.mp4'))[0]
second = sorted(glob.glob('Cybernetic*.mp4'))[0]
def run(args):
 subprocess.run([ff, '-hide_banner', '-loglevel', 'error', '-y', *args], check=True)
for folder, width, fps, quality in [('sequence', 1280, 12, 72), ('sequence-mobile', 640, 6, 65)]:
 os.makedirs('public/'+folder, exist_ok=True)
 run(['-i',source,'-vf',f'fps={fps},scale={width}:-1','-c:v','libwebp','-quality',str(quality),f'public/{folder}/frame_%04d.webp'])
run(['-ss','7','-i',second,'-frames:v','1','-vf','scale=1280:-1','public/media/portal.webp'])
run(['-i',second,'-an','-vf','scale=960:-2','-c:v','libx264','-crf','27','-preset','fast','-movflags','+faststart','public/media/immersion.mp4'])
