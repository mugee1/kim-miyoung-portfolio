"""정지 렌더 한 장 → 천천히 확대되는 영상 (소수점 단위로 부드럽게)
사용: python zoom.py 입력.png 출력.mp4 W H 초 확대배율 목표x 목표y crf [포스터.jpg]"""
import sys, subprocess
from PIL import Image
FF = r"C:/Users/user/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-9.1-full_build/bin/ffmpeg.exe"
src, out, W, H, dur, Z, tx, ty, crf = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7]), float(sys.argv[8]), sys.argv[9]
poster = sys.argv[10] if len(sys.argv) > 10 else None
im = Image.open(src).convert("RGB"); iw, ih = im.size
FPS = 30; n = int(dur * FPS)
a = W / H
# 시작 사각형: 비율 a로 가장 크게, 목표점 쪽으로
w0 = min(iw, ih * a); h0 = w0 / a
def rect(z):
    w, h = w0 / z, h0 / z
    x = min(max(tx * iw - w / 2, 0), iw - w); y = min(max(ty * ih - h / 2, 0), ih - h)
    return x, y, w, h
p = subprocess.Popen([FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-c:v", "libx264", "-crf", crf, "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
for i in range(n):
    t = i / (n - 1)
    e = 1 - (1 - t) ** 2  # 처음엔 조금 빠르게, 끝은 부드럽게
    z = 1 + (Z - 1) * e
    x, y, w, h = rect(z)
    fr = im.transform((W, H), Image.Transform.EXTENT, (x, y, x + w, y + h), Image.Resampling.BICUBIC)
    if i == 0 and poster: fr.save(poster, quality=88)
    p.stdin.write(fr.tobytes())
p.stdin.close(); p.wait()
print("ok", out)
