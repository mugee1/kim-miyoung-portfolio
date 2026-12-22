# 렌더한 프레임에 빛 번짐을 더하고 검은 배경에 합친다: crystal-glow.sh <프레임 폴더> <출력 폴더>
# 페이지 배경도 검정이라 CSS mix-blend-mode: screen 으로 자연스럽게 얹힌다
mkdir -p "$2"
ffmpeg -v error -y -framerate 30 -start_number "${3:-0}" -i "$1/%04d.png" -filter_complex "[0]format=gbrap,premultiply=inplace=1,format=gbrp,split=3[a][b][c];[b]lutrgb=r='max(val-120,0)*1.7':g='max(val-120,0)*1.7':b='max(val-105,0)*1.7',split[b1][b2];[b1]gblur=5[s];[b2]gblur=26,colorchannelmixer=rr=.8:gg=1:bb=1.5[l];[c]nullsink;[a][s]blend=all_mode=screen:all_opacity=.55[x];[x][l]blend=all_mode=screen:all_opacity=.9,format=rgb24" "$2/%04d.png"
