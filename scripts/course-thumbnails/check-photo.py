"""Check candidate photos against the central image usage registry before using them anywhere.

    python scripts/course-thumbnails/check-photo.py <image> [<image> ...]

Needs Pillow, imagehash and (for HEIC) pillow-heif. A distance of 12 or less on pHash or dHash means the same or a
near-identical picture: that photo is already used (HR Remedy India, Kargar, Prezenti or Skill Guru) and must not be
used again. Exit code 1 if any candidate matches. Matches near 12 are worth a look by eye; small logos can collide.
After a photo is used, add it to `uses` in docs/course-thumbnails/photos/image-usage-registry.json.
"""
import json, sys
from pathlib import Path
from PIL import Image, ImageOps
import imagehash

try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:
    pass

REGISTRY = Path(__file__).resolve().parents[2] / 'docs/course-thumbnails/photos/image-usage-registry.json'
LIMIT = 12


def known():
    reg = json.loads(REGISTRY.read_text(encoding='utf8'))
    for u in reg['uses']:
        for k in ('source', 'thumbnail'):
            yield f"{u['project']}: {u['course']} ({k})", u[f'{k}_phash'], u[f'{k}_dhash']
    for a in reg['existing_assets']:
        yield f"{a['project']}: {a['path']}", a['phash'], a['dhash']


def nearest(path, entries):
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    p, d = imagehash.phash(im), imagehash.dhash(im)
    return min((min(p - imagehash.hex_to_hash(ph), d - imagehash.hex_to_hash(dh)), name) for name, ph, dh in entries)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    entries = list(known())
    used = 0
    for f in sys.argv[1:]:
        dist, name = nearest(f, entries)
        ok = dist > LIMIT
        used += not ok
        print(f"{'OK  ' if ok else 'USED'} {f}  nearest: {name} (distance {dist})")
    sys.exit(1 if used else 0)
