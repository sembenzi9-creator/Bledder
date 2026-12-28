"""Cut the two-stone setting out of the 12 variant photos (same camera, same geometry)."""
import sys
from PIL import Image, ImageDraw, ImageFilter
src, dst = sys.argv[1], sys.argv[2]
BOX = (850, 1405, 1100, 1605)            # region around the setting in the 1920px photos
S = 4
POLY = [(27,22),(31,17),(38,16),(46,20),(53,27),(119,35),(122,32),(128,29),(136,30),(142,35),(150,34),(158,37),(164,44),
        (176,54),(189,69),(201,86),(210,98),(216,108),(220,120),(222,130),(228,132),(233,143),(231,152),(225,157),(220,161),
        (212,171),(201,179),(190,184),(178,186),(165,185),(150,181),(138,176),(128,175),(122,179),(119,185),(112,188),(105,184),
        (101,176),(97,173),(60,170),(30,167),(22,173),(12,173),(8,165),(13,156),(20,149),(24,120),(27,80),(31,45),(27,32)]
def cut(m, poly=POLY):
    im = Image.open(f"{src}/{m:02d}.jpg").convert("RGB").crop(BOX)
    mask = Image.new("L", (im.width*S, im.height*S), 0)
    ImageDraw.Draw(mask).polygon([(x*S, y*S) for x, y in poly], fill=255)
    mask = mask.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8))
    im.putalpha(mask); return im
if __name__ == "__main__":
    for m in range(1, 13): cut(m).save(f"{dst}/{m:02d}.png")
