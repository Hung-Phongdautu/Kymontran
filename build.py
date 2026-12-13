#!/usr/bin/env python3
"""Dựng index.html của Trận Pháp Kỳ Môn từ các tệp nguồn.

    python3 build.py              # ghi index.html
    python3 build.py --check      # báo lỗi nếu index.html chưa khớp với nguồn
    python3 build.py --site dist  # ghi thêm thư mục để đưa lên mạng (Cloudflare Pages hoặc GitHub Pages),
                                  # kèm các tệp web app trong public/pwa/ (manifest, sw.js, biểu tượng, _headers)
    python3 build.py --demo       # ghi demo.html: bản chạy thử có nút AI trả về nội dung minh họa

Nguồn (bố cục giống các dự án lập bàn Kỳ Môn: lib/ tính toán, views/ khung trang, public/ giao diện):
    views/index.html           khung trang, chứa các chỗ giữ chỗ {{...}}
    public/css/style.css       toàn bộ CSS                                   -> {{styles}}
    lib/*.js                   bộ máy lập trận (thứ tự ở LIB)               -> {{script}}
    public/js/*.js             mã giao diện (thứ tự ở GIAO_DIEN)             -> {{script}}
    public/img/<tên tệp>       ảnh, nhúng dạng data URI                      -> {{asset:<tên tệp>}}
    content/kien-thuc/*.md     bài viết Kiến Thức                            -> {{kien-thuc}}

Chỉ dùng thư viện chuẩn của Python 3.
© 2026 Trận Pháp Kỳ Môn. Bảo lưu mọi quyền — xem tệp LICENSE.
"""
import base64
import hashlib
import html
import mimetypes
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# Thứ tự ghép trong trình duyệt: mỗi tệp chỉ dùng những tệp đứng trước nó.
LIB = ["km.js", "cong-cu.js", "bang-tra.js", "tiet-khi-bang.js", "lich.js",
       "b01-tu-tru.js", "b02-phu-dau.js", "b03-dia-ban.js", "b04-tuan-thu.js", "b05-truc-phu-su.js", "b06-thien-ban.js",
       "b07-nhan-ban.js", "b08-than-ban.js", "b09-ma-tinh.js", "b10-khong-vong.js", "b11-than-dia-ban.js", "b12-am-can.js",
       "trinh-tu.js", "kymon.js"]
GIAO_DIEN = ["app.js", "mo-dun.js", "dang-ky.js", "ung-dung.js", "khoi-dong.js"]
OUTPUT = ROOT / "index.html"
ARTICLE_DIR = ROOT / "content" / "kien-thuc"


def read(path):
    return path.read_text(encoding="utf-8")


def inline(text):
    """Chuyển **đậm** và [chữ](liên kết) trong một dòng Markdown sang HTML."""
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    return re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", r'<a href="\2">\1</a>', text)


def parse_article(path):
    """Đọc một bài .md: phần đầu (id, title, link) rồi tới thân bài."""
    text = read(path)
    match = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    if not match:
        raise SystemExit(f"{path.name}: thiếu phần đầu '---' ở đầu tệp")
    meta = {"links": []}
    for line in match.group(1).splitlines():
        key, _, value = line.partition(":")
        key, value = key.strip(), value.strip()
        if key == "link":
            label, _, href = value.rpartition("|")
            if not label.strip() or not href.strip().startswith("#/"):
                raise SystemExit(f"{path.name}: dòng link phải có dạng 'chữ | #/trang/muc'")
            meta["links"].append((label.strip(), href.strip()))
        elif key in ("id", "title"):
            meta[key] = value
        elif key:
            raise SystemExit(f"{path.name}: không hiểu khóa '{key}' ở phần đầu")
    for key in ("id", "title"):
        if not meta.get(key):
            raise SystemExit(f"{path.name}: thiếu '{key}' ở phần đầu")
    if not re.fullmatch(r"[a-z0-9-]+", meta["id"]):
        raise SystemExit(f"{path.name}: id chỉ gồm chữ thường không dấu, số và dấu gạch nối")
    return meta, match.group(2)


def render_body(body):
    """Thân bài: đoạn văn, danh sách '- ' và khối ```verse <tiêu đề>."""
    out, lines, i = [], body.strip("\n").split("\n"), 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif line.startswith("```verse"):
            title, verse = line[len("```verse"):].strip(), []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                verse.append(inline(lines[i]))
                i += 1
            i += 1
            out.append(f'<div class="verse"><small>{inline(title)}</small>{"<br>".join(verse)}</div>')
        elif line.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(f"        <li>{inline(lines[i][2:])}</li>")
                i += 1
            out.append("<ul>\n" + "\n".join(items) + "\n      </ul>")
        else:
            para = []
            while i < len(lines) and lines[i].strip() and not lines[i].startswith(("- ", "```")):
                para.append(lines[i].strip())
                i += 1
            out.append(f"<p>{inline(' '.join(para))}</p>")
    return "\n      ".join(out)


def render_articles():
    blocks, seen = [], set()
    for path in sorted(ARTICLE_DIR.glob("*.md")):
        meta, body = parse_article(path)
        if meta["id"] in seen:
            raise SystemExit(f"{path.name}: id '{meta['id']}' bị trùng")
        seen.add(meta["id"])
        links = "".join(
            f'<a class="more" href="{html.escape(href)}">{inline(label)}</a>' for label, href in meta["links"]
        )
        blocks.append(
            f'    <article class="card" id="muc-{meta["id"]}"><h3>{inline(meta["title"])}</h3>\n'
            f"      {render_body(body)}\n"
            f"      {links}</article>"
        )
    if not blocks:
        raise SystemExit("content/kien-thuc/ chưa có bài .md nào")
    return "\n".join(blocks)


def data_uri(name):
    path = ROOT / "public" / "img" / name
    if not path.is_file():
        raise SystemExit(f"Thiếu tệp ảnh public/img/{name}")
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('ascii')}"


def linked_asset(name):
    if not (ROOT / "public" / "img" / name).is_file():
        raise SystemExit(f"Thiếu tệp ảnh public/img/{name}")
    return f"img/{name}"


def strip_line_comments(text):
    """Bỏ các dòng chú thích riêng lẻ khi nhúng JavaScript vào trang."""
    return "\n".join(line for line in text.splitlines() if not line.lstrip().startswith("//"))


def build(linked_assets=False):
    """linked_assets=True (bản đưa lên mạng): ảnh trỏ tới img/<tên tệp> thay vì nhúng, để trang nhẹ khi mở trên điện thoại."""
    page = read(ROOT / "views" / "index.html")
    parts = {
        "styles": read(ROOT / "public" / "css" / "style.css").strip("\n"),
        "script": "\n".join([strip_line_comments(read(ROOT / "lib" / f).strip("\n")) for f in LIB] +
                             [strip_line_comments(read(ROOT / "public" / "js" / f).strip("\n")) for f in GIAO_DIEN]),
        "kien-thuc": render_articles(),
    }
    for key, value in parts.items():
        token = "{{" + key + "}}"
        if page.count(token) != 1:
            raise SystemExit(f"views/index.html phải chứa đúng một {token}")
        page = page.replace(token, value)
    cache = {}
    page = re.sub(
        r"\{\{asset:([\w.-]+)\}\}",
        lambda m: cache.setdefault(m.group(1), linked_asset(m.group(1)) if linked_assets else data_uri(m.group(1))),
        page,
    )
    left = re.search(r"\{\{[\w:.-]+\}\}", page)
    if left:
        raise SystemExit(f"Còn chỗ giữ chỗ chưa thay: {left.group(0)}")
    return page


def write_index():
    page = build()
    OUTPUT.write_text(page, encoding="utf-8")
    print(f"Đã ghi {OUTPUT.name} ({len(page.encode('utf-8')) // 1024} KB)")
    return page


def write_site(folder):
    """Ghi thư mục đưa lên mạng: trang chính, trang 404 và các tệp cho máy tìm kiếm."""
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    # Bản trên mạng: ảnh là tệp riêng (trình duyệt và sw.js lưu một lần), trang chỉ còn khoảng 200 KB.
    page = build(linked_assets=True)
    (folder / "index.html").write_text(page, encoding="utf-8")
    images = folder / "img"
    images.mkdir(exist_ok=True)
    for path in sorted((ROOT / "public" / "img").iterdir()):
        if path.is_file():
            (images / path.name).write_bytes(path.read_bytes())
    # Địa chỉ gõ sai vẫn mở được trang (bộ định tuyến đưa về trang chủ).
    (folder / "404.html").write_text(page, encoding="utf-8")
    (folder / "robots.txt").write_text("User-agent: *\nAllow: /\n", encoding="utf-8")
    # Báo cho GitHub Pages phục vụ nguyên trạng, không chạy Jekyll.
    (folder / ".nojekyll").write_text("", encoding="utf-8")
    write_pwa(folder, page)
    return folder


def write_pwa(folder, page):
    """Tệp web app: manifest, bộ nhớ đệm sw.js (gắn phiên bản theo index.html), biểu tượng, _headers."""
    pwa = ROOT / "public" / "pwa"
    version = hashlib.sha256(page.encode("utf-8")).hexdigest()[:12]
    sw = read(pwa / "sw.js")
    if sw.count("{{phien-ban}}") != 1:
        raise SystemExit("public/pwa/sw.js phải chứa đúng một {{phien-ban}}")
    (folder / "sw.js").write_text(sw.replace("{{phien-ban}}", version), encoding="utf-8")
    for name in ("manifest.webmanifest", "_headers"):
        (folder / name).write_text(read(pwa / name), encoding="utf-8")
    icons = folder / "icons"
    icons.mkdir(exist_ok=True)
    for path in sorted(pwa.glob("*.png")):
        (icons / path.name).write_bytes(path.read_bytes())


def write_demo():
    """Bản chạy thử: bật nút "Luận giải bằng AI" ở chế độ minh họa, không gọi dịch vụ nào."""
    page, off, on = build(), "var AI_ENDPOINT='';", "var AI_ENDPOINT='demo';"
    if page.count(off) != 1:
        raise SystemExit("Không tìm thấy đúng một dòng AI_ENDPOINT trống trong public/js/app.js để tạo bản demo")
    page = page.replace(off, on).replace("<title>", "<title>[Demo] ", 1)
    (ROOT / "demo.html").write_text(page, encoding="utf-8")
    print("Đã ghi demo.html (bản chạy thử, không đưa lên mạng thay cho index.html)")


def main():
    args = sys.argv[1:]
    if "--demo" in args:
        write_demo()
        return
    if "--check" in args:
        if not OUTPUT.is_file() or read(OUTPUT) != build():
            raise SystemExit("index.html chưa khớp với nguồn — hãy chạy: python3 build.py")
        print("index.html khớp với nguồn.")
        return
    write_index()
    if "--site" in args:
        position = args.index("--site") + 1
        if position >= len(args):
            raise SystemExit("Thiếu tên thư mục sau --site")
        print(f"Đã ghi thư mục {write_site(ROOT / args[position]).name}/")


if __name__ == "__main__":
    main()
