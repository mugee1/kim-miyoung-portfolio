# 렌더 뒤처리: 부드러운 번짐 + 모래알 노이즈
# python flex-post.py <in.png> <out.jpg> [grain=0.075]
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageChops, ImageEnhance

src, dst = sys.argv[1], sys.argv[2]
grain = float(sys.argv[3]) if len(sys.argv) > 3 else 0.075
im = Image.open(src).convert("RGB")
bl = im.filter(ImageFilter.GaussianBlur(im.width / 45))
out = ImageChops.screen(im, ImageEnhance.Brightness(bl).enhance(0.32))
out = ImageEnhance.Brightness(out).enhance(1.07)
out = ImageEnhance.Color(out).enhance(1.1)
a = np.asarray(out).astype(np.float32) / 255
rng = np.random.default_rng(7)
# 모래알: 픽셀 단위 흑백 노이즈 + 살짝 굵은 알갱이
n = rng.normal(0, 1, a.shape[:2])
n2 = np.asarray(Image.fromarray(((rng.normal(0, 1, (a.shape[0] // 2, a.shape[1] // 2)) * 40 + 128).clip(0, 255)).astype(np.uint8)).resize((a.shape[1], a.shape[0]), Image.BILINEAR)).astype(np.float32)
n = n * 0.7 + (n2 - 128) / 40 * 0.5
a = a + n[..., None] * grain * (0.6 + 0.4 * a)
Image.fromarray((a.clip(0, 1) * 255).astype(np.uint8)).save(dst, quality=92)
print("ok", dst)
