from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "grass_cow_pet"
SIZE = 256
SCALE = 4
CANVAS = SIZE * SCALE


PALETTE = {
    "outline": (58, 65, 56, 255),
    "cream": (255, 253, 244, 255),
    "milk": (248, 250, 243, 255),
    "muzzle": (255, 228, 207, 255),
    "grass": (164, 220, 128, 255),
    "grass_dark": (93, 154, 86, 255),
    "spot": (43, 47, 42, 255),
    "ear_inner": (226, 199, 181, 255),
    "blush": (255, 153, 162, 185),
    "shadow": (106, 150, 104, 52),
    "sun": (255, 210, 91, 255),
    "effect": (111, 184, 226, 255),
}


def sc(v):
    if isinstance(v, tuple):
        return tuple(int(round(x * SCALE)) for x in v)
    return int(round(v * SCALE))


def ellipse(draw, box, fill, outline=None, width=3):
    draw.ellipse(sc(box), fill=fill, outline=outline, width=sc(width) if outline else 1)


def polygon(draw, pts, fill, outline=None):
    draw.polygon([sc(p) for p in pts], fill=fill)
    if outline:
        draw.line([sc(p) for p in pts + [pts[0]]], fill=outline, width=sc(3), joint="curve")


def line(draw, pts, fill, width=3):
    draw.line([sc(p) for p in pts], fill=fill, width=sc(width), joint="curve")


def arc(draw, box, start, end, fill, width=3):
    draw.arc(sc(box), start, end, fill=fill, width=sc(width))


def rect(draw, box, fill, outline=None, width=3, radius=0):
    draw.rounded_rectangle(sc(box), radius=sc(radius), fill=fill, outline=outline, width=sc(width))


def draw_star(draw, cx, cy, r, fill):
    pts = []
    for i in range(10):
        ang = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.46
        pts.append((cx + math.cos(ang) * rr, cy + math.sin(ang) * rr))
    polygon(draw, pts, fill)


def draw_heart(draw, cx, cy, s, fill):
    ellipse(draw, (cx - s * 0.75, cy - s * 0.7, cx, cy + s * 0.05), fill)
    ellipse(draw, (cx, cy - s * 0.7, cx + s * 0.75, cy + s * 0.05), fill)
    polygon(draw, [(cx - s * 0.83, cy - s * 0.15), (cx + s * 0.83, cy - s * 0.15), (cx, cy + s)], fill)


def draw_grass(draw, x, y, scale=1.0):
    color = PALETTE["grass_dark"]
    for dx, h in [(-10, 16), (-3, 21), (5, 18), (12, 13)]:
        line(draw, [(x + dx * scale, y), (x + (dx - 4) * scale, y - h * scale)], color, 3)


def draw_cow(
    pose="stand",
    expression="neutral",
    effect=None,
    prop=None,
    angle=0,
    offset=(0, 0),
    scale=1.0,
):
    img = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    ox, oy = offset
    s = scale

    def tx(x, y):
        return (128 + (x - 128) * s + ox, 128 + (y - 128) * s + oy)

    def box(x1, y1, x2, y2):
        a = tx(x1, y1)
        b = tx(x2, y2)
        return (a[0], a[1], b[0], b[1])

    # Soft grounding shadow, still transparent outside the subject.
    if pose not in {"jump", "peek"}:
        ellipse(d, box(62, 205, 195, 226), PALETTE["shadow"])

    body_box = box(58, 79, 198, 221)
    if pose in {"lie", "sleep"}:
        body_box = box(48, 119, 208, 222)
    if pose == "ball":
        body_box = box(49, 78, 207, 224)

    # Tail behind body.
    if effect == "tail":
        line(d, [tx(190, 142), tx(218, 128), tx(232, 142)], PALETTE["outline"], 7)
        ellipse(d, box(221, 135, 238, 153), PALETTE["grass"], PALETTE["outline"], 3)
    elif pose not in {"ball", "peek"}:
        line(d, [tx(187, 146), tx(214, 139)], PALETTE["outline"], 5)
        ellipse(d, box(207, 137, 221, 150), PALETTE["grass"], PALETTE["outline"], 2)

    ellipse(d, body_box, PALETTE["milk"], PALETTE["outline"], 4)

    # Body patches.
    ellipse(d, box(67, 104, 103, 142), PALETTE["spot"])
    ellipse(d, box(159, 141, 190, 183), PALETTE["spot"])
    ellipse(d, box(91, 177, 124, 203), PALETTE["grass"])
    if pose in {"lie", "sleep", "ball"}:
        ellipse(d, box(101, 176, 135, 202), PALETTE["grass"])

    # Little arms like the reference meme cow.
    if pose not in {"lie", "sleep", "ball", "peek"}:
        if prop == "mic":
            ellipse(d, box(88, 141, 112, 184), PALETTE["cream"], PALETTE["outline"], 3)
            ellipse(d, box(135, 141, 159, 184), PALETTE["cream"], PALETTE["outline"], 3)
        elif prop == "v":
            ellipse(d, box(183, 124, 207, 158), PALETTE["cream"], PALETTE["outline"], 3)
        else:
            ellipse(d, box(50, 130, 75, 166), PALETTE["cream"], PALETTE["outline"], 3)
            ellipse(d, box(181, 130, 206, 166), PALETTE["cream"], PALETTE["outline"], 3)

    # Legs.
    leg_sets = {
        "stand": [(78, 184, 92, 224), (160, 185, 176, 224), (104, 188, 118, 222), (138, 188, 152, 222)],
        "walk": [(76, 184, 94, 222), (153, 183, 175, 222), (111, 190, 127, 217), (135, 190, 149, 225)],
        "run": [(75, 187, 101, 217), (151, 186, 182, 211), (103, 194, 126, 222), (132, 191, 154, 217)],
        "jump": [(82, 188, 102, 212), (153, 186, 172, 211), (110, 191, 130, 208), (134, 191, 154, 208)],
        "sit": [(82, 193, 112, 222), (143, 192, 174, 222), (105, 198, 130, 221), (128, 198, 153, 221)],
    }
    if pose not in {"lie", "sleep", "ball", "peek"}:
        legs = leg_sets.get(pose, leg_sets["stand"])
        for i, lb in enumerate(legs):
            fill = PALETTE["cream"] if i < 2 else PALETTE["milk"]
            ellipse(d, box(*lb), fill, PALETTE["outline"], 3)
            rect(d, box(lb[0] - 1, lb[3] - 8, lb[2] + 1, lb[3] + 1), PALETTE["spot"], radius=3)
    elif pose in {"lie", "sleep"}:
        for lb in [(81, 194, 129, 216), (143, 194, 190, 216)]:
            ellipse(d, box(*lb), PALETTE["cream"], PALETTE["outline"], 3)

    # Head and ears.
    head_box = box(61, 25, 196, 151)
    if pose == "peek":
        head_box = box(59, 44, 197, 166)
    if pose == "ball":
        head_box = box(61, 46, 195, 162)
    polygon(d, [tx(68, 73), tx(23, 51), tx(38, 103)], PALETTE["spot"], PALETTE["outline"])
    polygon(d, [tx(188, 73), tx(233, 51), tx(218, 103)], PALETTE["spot"], PALETTE["outline"])
    polygon(d, [tx(64, 76), tx(35, 61), tx(43, 93)], PALETTE["ear_inner"])
    polygon(d, [tx(192, 76), tx(221, 61), tx(213, 93)], PALETTE["ear_inner"])
    polygon(d, [tx(89, 38), tx(97, 17), tx(110, 43)], PALETTE["spot"], PALETTE["outline"])
    polygon(d, [tx(146, 43), tx(158, 18), tx(166, 48)], PALETTE["spot"], PALETTE["outline"])
    ellipse(d, head_box, PALETTE["cream"], PALETTE["outline"], 4)

    # Reference-like black head cap with white center blaze, plus a small grass tuft.
    ellipse(d, box(61, 25, 119, 88), PALETTE["spot"])
    ellipse(d, box(137, 31, 197, 91), PALETTE["spot"])
    polygon(d, [tx(111, 23), tx(128, 78), tx(146, 27), tx(147, 101), tx(108, 101)], PALETTE["cream"])
    line(d, [tx(127, 41), tx(127, 70)], PALETTE["outline"], 4)
    polygon(d, [tx(109, 31), tx(116, 14), tx(123, 34), tx(132, 13), tx(139, 36)], PALETTE["grass"], PALETTE["outline"])

    # Muzzle.
    ellipse(d, box(73, 82, 184, 149), PALETTE["muzzle"], PALETTE["outline"], 3)
    ellipse(d, box(102, 108, 111, 116), PALETTE["outline"])
    ellipse(d, box(145, 108, 154, 116), PALETTE["outline"])

    # Eyes.
    eye_y = 78
    if expression in {"sleep", "happy", "shy", "plead", "wink"}:
        if expression == "wink":
            ellipse(d, box(91, 70, 107, 87), PALETTE["outline"])
            arc(d, box(149, 72, 168, 87), 10, 170, PALETTE["outline"], 4)
        else:
            arc(d, box(90, 70, 113, 88), 20, 160, PALETTE["outline"], 4)
            arc(d, box(144, 70, 167, 88), 20, 160, PALETTE["outline"], 4)
    elif expression == "angry":
        line(d, [tx(84, 64), tx(113, 78)], PALETTE["outline"], 5)
        line(d, [tx(172, 64), tx(143, 78)], PALETTE["outline"], 5)
        ellipse(d, box(96, 78, 108, 90), PALETTE["outline"])
        ellipse(d, box(148, 78, 160, 90), PALETTE["outline"])
    elif expression == "surprise":
        ellipse(d, box(88, 70, 110, 94), PALETTE["outline"])
        ellipse(d, box(146, 70, 168, 94), PALETTE["outline"])
        ellipse(d, box(96, 77, 104, 86), (255, 255, 255, 255))
        ellipse(d, box(154, 77, 162, 86), (255, 255, 255, 255))
    elif expression == "dizzy":
        arc(d, box(88, 70, 114, 96), 0, 330, PALETTE["outline"], 3)
        arc(d, box(144, 70, 170, 96), 0, 330, PALETTE["outline"], 3)
    else:
        ellipse(d, box(91, 72, 107, 89), PALETTE["outline"])
        ellipse(d, box(149, 72, 165, 89), PALETTE["outline"])
        ellipse(d, box(96, 75, 101, 80), (255, 255, 255, 255))
        ellipse(d, box(154, 75, 159, 80), (255, 255, 255, 255))

    # Mouth.
    if expression == "happy":
        arc(d, box(111, 118, 147, 141), 0, 180, PALETTE["outline"], 4)
        ellipse(d, box(119, 126, 140, 142), (255, 118, 132, 220))
    elif expression == "shy":
        arc(d, box(115, 120, 143, 134), 15, 165, PALETTE["outline"], 3)
    elif expression == "plead":
        arc(d, box(112, 124, 146, 140), 200, 340, PALETTE["outline"], 4)
    elif expression == "angry":
        arc(d, box(112, 123, 146, 141), 200, 340, PALETTE["outline"], 4)
    elif expression == "surprise":
        ellipse(d, box(121, 121, 138, 140), PALETTE["outline"])
    elif expression == "yawn":
        ellipse(d, box(114, 115, 147, 142), PALETTE["outline"])
        ellipse(d, box(121, 121, 140, 142), (95, 62, 70, 255))
    elif expression == "smug":
        arc(d, box(112, 118, 147, 135), 10, 150, PALETTE["outline"], 4)
    elif expression == "love":
        draw_heart(d, 103, 80, 7, (255, 93, 116, 255))
        draw_heart(d, 155, 80, 7, (255, 93, 116, 255))
        arc(d, box(112, 118, 148, 138), 0, 180, PALETTE["outline"], 4)
    else:
        arc(d, box(115, 120, 143, 133), 20, 160, PALETTE["outline"], 3)

    if expression in {"shy", "plead", "happy"}:
        ellipse(d, box(73, 99, 99, 117), PALETTE["blush"])
        ellipse(d, box(158, 99, 184, 117), PALETTE["blush"])
    if expression == "angry":
        ellipse(d, box(70, 101, 101, 124), (255, 141, 132, 150))
        ellipse(d, box(156, 101, 187, 124), (255, 141, 132, 150))

    # Props and effects.
    if prop == "grass":
        draw_grass(d, *tx(126, 146), scale=s)
        line(d, [tx(121, 133), tx(131, 142), tx(141, 132)], PALETTE["grass_dark"], 3)
    if prop == "v":
        line(d, [tx(198, 135), tx(222, 112)], PALETTE["outline"], 7)
        line(d, [tx(199, 135), tx(225, 146)], PALETTE["outline"], 7)
        ellipse(d, box(190, 130, 207, 148), PALETTE["cream"], PALETTE["outline"], 3)
    if prop == "mic":
        rect(d, box(116, 154, 126, 200), (180, 186, 186, 255), PALETTE["outline"], 2, 3)
        ellipse(d, box(102, 129, 139, 163), (220, 225, 224, 255), PALETTE["outline"], 3)
        for x in [111, 121, 131]:
            line(d, [tx(x, 134), tx(x, 158)], (132, 140, 140, 255), 1)
    if prop == "snack":
        ellipse(d, box(183, 163, 220, 198), (103, 182, 93, 255), PALETTE["outline"], 3)
        polygon(d, [tx(186, 164), tx(215, 174), tx(194, 196)], (255, 99, 94, 255))

    if effect == "sleep":
        for i, z in enumerate([(188, 55), (207, 38), (224, 23)]):
            rect(d, (z[0], z[1], z[0] + 13 + i * 3, z[1] + 10 + i * 3), (128, 171, 216, 210), radius=2)
    if effect == "sweat":
        ellipse(d, box(177, 68, 190, 88), PALETTE["effect"], PALETTE["outline"], 2)
        polygon(d, [tx(183, 58), tx(177, 76), tx(190, 76)], PALETTE["effect"])
    if effect == "sun":
        ellipse(d, box(183, 26, 224, 67), PALETTE["sun"], (230, 155, 56, 255), 3)
        for a in range(0, 360, 45):
            x1 = 204 + math.cos(math.radians(a)) * 27
            y1 = 47 + math.sin(math.radians(a)) * 27
            x2 = 204 + math.cos(math.radians(a)) * 37
            y2 = 47 + math.sin(math.radians(a)) * 37
            line(d, [(x1, y1), (x2, y2)], (230, 155, 56, 255), 3)
    if effect == "bounce":
        arc(d, box(80, 202, 176, 242), 200, 340, PALETTE["grass_dark"], 3)
        for p in [(66, 190), (188, 190)]:
            draw_star(d, p[0], p[1], 8, PALETTE["sun"])
    if effect == "shake":
        arc(d, box(31, 72, 72, 112), 250, 80, PALETTE["effect"], 3)
        arc(d, box(184, 72, 225, 112), 100, 290, PALETTE["effect"], 3)
    if effect == "fart":
        for cb in [(198, 162, 222, 184), (217, 152, 239, 174), (225, 170, 246, 190)]:
            ellipse(d, box(*cb), (180, 224, 151, 185), PALETTE["grass_dark"], 2)
    if effect == "question":
        arc(d, box(188, 42, 218, 72), 180, 520, PALETTE["effect"], 5)
        ellipse(d, box(201, 83, 208, 90), PALETTE["effect"])
    if effect == "sparkle":
        draw_star(d, 196, 68, 10, PALETTE["sun"])
        draw_star(d, 55, 86, 7, PALETTE["sun"])
    if effect == "cry":
        line(d, [tx(104, 98), tx(100, 130)], PALETTE["effect"], 5)
        line(d, [tx(154, 98), tx(158, 130)], PALETTE["effect"], 5)

    if angle:
        img = img.rotate(angle, resample=Image.Resampling.BICUBIC, center=sc((128, 140)))
    return img.resize((SIZE, SIZE), Image.Resampling.LANCZOS)


ASSETS = [
    ("idle_stand_daze", "基础待机/站着发呆", dict(pose="stand", expression="neutral")),
    ("idle_sleep_prone", "基础待机/趴着睡觉", dict(pose="sleep", expression="sleep", effect="sleep", offset=(0, 12), scale=0.98)),
    ("idle_lazy_lie", "基础待机/慵懒躺平", dict(pose="lie", expression="smug", angle=-7, offset=(0, 12))),
    ("idle_head_tilt_blink", "基础待机/歪头眨眼", dict(pose="stand", expression="wink", angle=-8)),
    ("move_walk", "移动状态/走路", dict(pose="walk", expression="neutral")),
    ("move_tiny_run", "移动状态/小碎步跑动", dict(pose="run", expression="happy", effect="sparkle")),
    ("move_sway", "移动状态/左右摇摆", dict(pose="stand", expression="smug", effect="shake", angle=7)),
    ("move_jump", "移动状态/蹦跳", dict(pose="jump", expression="happy", effect="bounce", offset=(0, -22))),
    ("emotion_laugh", "情绪交互/开心大笑", dict(pose="stand", expression="happy", effect="sparkle")),
    ("emotion_shy_blush", "情绪交互/害羞脸红", dict(pose="stand", expression="shy", angle=-4)),
    ("emotion_wronged_pout", "情绪交互/委屈瘪嘴", dict(pose="sit", expression="plead", effect="cry")),
    ("emotion_angry_puff", "情绪交互/生气鼓脸", dict(pose="stand", expression="angry")),
    ("emotion_surprised", "情绪交互/惊讶瞪眼", dict(pose="stand", expression="surprise", effect="question")),
    ("emotion_nuzzle", "情绪交互/撒娇蹭蹭", dict(pose="stand", expression="shy", angle=9, offset=(-8, 0))),
    ("fun_eat_grass", "趣味互动/吃青草", dict(pose="sit", expression="happy", prop="grass")),
    ("fun_tail_wag", "趣味互动/甩尾巴", dict(pose="stand", expression="happy", effect="tail")),
    ("fun_scratch", "趣味互动/挠痒痒", dict(pose="sit", expression="smug", angle=-5, effect="shake")),
    ("fun_yawn", "趣味互动/打哈欠", dict(pose="sit", expression="yawn", effect="sleep")),
    ("fun_wink", "趣味互动/眨眼wink", dict(pose="stand", expression="wink", effect="sparkle")),
    ("fun_v_sign", "趣味互动/比耶", dict(pose="stand", expression="happy", prop="v")),
    ("fun_ear_wiggle", "趣味互动/摇耳朵", dict(pose="stand", expression="happy", effect="shake")),
    ("special_sunbathe", "特殊彩蛋/晒太阳", dict(pose="lie", expression="smug", effect="sun")),
    ("special_peek", "特殊彩蛋/偷偷探头", dict(pose="peek", expression="neutral", offset=(0, 28), scale=1.04)),
    ("special_ball", "特殊彩蛋/缩成一团", dict(pose="ball", expression="sleep", effect="sleep")),
    ("special_fart", "特殊彩蛋/放屁小特效", dict(pose="stand", expression="smug", effect="fart")),
    ("special_sweat", "特殊彩蛋/流汗", dict(pose="stand", expression="plead", effect="sweat")),
    ("meme_singing_mic", "表情包/严肃唱歌麦克风", dict(pose="stand", expression="angry", prop="mic")),
    ("meme_smug_side_eye", "表情包/得意斜眼", dict(pose="stand", expression="smug", angle=4)),
    ("meme_heart_eyes", "表情包/爱心眼", dict(pose="stand", expression="love", effect="sparkle")),
    ("meme_crying", "表情包/爆哭", dict(pose="sit", expression="plead", effect="cry")),
    ("meme_dizzy", "表情包/晕乎乎", dict(pose="stand", expression="dizzy", effect="question")),
    ("meme_question", "表情包/疑惑", dict(pose="stand", expression="neutral", effect="question", angle=-6)),
    ("meme_snack_time", "表情包/吃瓜围观", dict(pose="sit", expression="smug", prop="snack")),
    ("meme_star_excited", "表情包/星星兴奋", dict(pose="jump", expression="happy", effect="sparkle", offset=(0, -18))),
    ("meme_no_energy", "表情包/没电躺平", dict(pose="lie", expression="dizzy", angle=6)),
    ("meme_proud_victory", "表情包/胜利臭美", dict(pose="stand", expression="smug", prop="v", effect="sparkle")),
]


def make_contact_sheet(files):
    cols = 6
    cell = 300
    rows = math.ceil(len(files) / cols)
    sheet = Image.new("RGBA", (cols * cell, rows * cell), (246, 250, 242, 255))
    for i, (slug, label) in enumerate(files):
        x = (i % cols) * cell
        y = (i // cols) * cell
        im = Image.open(OUT / f"{slug}.png")
        sheet.alpha_composite(im, (x + 22, y + 10))
        # Minimal filename labels only in the preview sheet, not in sprite assets.
        dd = ImageDraw.Draw(sheet)
        dd.text((x + 18, y + 265), slug, fill=(84, 113, 87, 255))
    sheet.save(OUT / "contact_sheet.png")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = []
    for slug, label, kwargs in ASSETS:
        img = draw_cow(**kwargs)
        img.save(OUT / f"{slug}.png")
        manifest.append(
            {
                "file": f"{slug}.png",
                "slug": slug,
                "label": label,
                "size": [SIZE, SIZE],
                "format": "PNG",
                "background": "transparent",
            }
        )
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    make_contact_sheet([(m["slug"], m["label"]) for m in manifest])
    print(f"Generated {len(manifest)} PNG assets in {OUT}")


if __name__ == "__main__":
    main()
