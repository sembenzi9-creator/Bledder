# SÆVON video ads

Vertical (1080×1920, 30 fps) ads for SÆVON lifting straps, ready for Reels, TikTok and Stories. The videos have no sound, so add music when you post.

## Videos

| File | Length | What it shows |
|---|---|---|
| `videos/SAEVON_Lifting_Straps.mp4` | 15.5 s | Clean product promo: straps slide in, "Stronger grip / Heavier pulls / Zero slip", close-up, Black Week end card |
| `videos/SAEVON_Christmas_Gift.mp4` | 14.5 s | Dark festive version with snow: "The Perfect Christmas Gift for a Gym Lover 🎁" |
| `videos/SAEVON_Gift_Reel.mp4` | 16.8 s | Instagram-style gift reel: blurred gym background, handheld feel, "The Perfect Christmas Gift for a Gym Lover 🎁" / "Lifting Straps 🔥" captions, strap-on-the-bar demo |
| `videos/SAEVON_How_It_Works.mp4` | 18.5 s | Animated 4-step guide: loop on wrist, wrap the bar, roll tight, grip and lift |

## Rebuilding

You need Python 3 (with Pillow, NumPy and SciPy) and ffmpeg. Run this from the repo root:

```sh
./build.sh
```

- `scripts/cut.py` cuts the two straps out of `assets/saevon-straps.png` into `assets/strap-left.png` and `assets/strap-right.png`.
- `scripts/vid.py`, `scripts/vid2.py` and `scripts/vid3.py` draw the three videos. To change the text, edit the caption strings in those files.
