"use strict";
(() => {
const C = {
  bg: "#090909",
  floor: "#171614",
  orange: "#FF7A1A",
  orangeSoft: "#FFB16D",
  red: "#D71920",
  redDark: "#7D1015",
  ink: "#F5F0E8",
  muted: "#B3AAA0",
  line: "#342B23",
  panel: "#0F0E0D"
};
const LABELS = {
  coordenando: "Coordenando",
  trabalhando: "Trabalhando",
  aguardando: "Aguardando",
  livre: "Livre",
  revisando: "Revisando"
};
const LOOKS = {
  ceo: { shirt: "#34302D", shade: "#211F1D", hair: "#211A17", skin: "#C98E68", style: "suit" },
  claude: { shirt: "#F07820", shade: "#B95012", hair: "#6B3D24", skin: "#E8B890", style: "curly" },
  grok: { shirt: "#D8D0C3", shade: "#9F978B", hair: "#151515", skin: "#8F5E43", style: "phones" },
  codex: { shirt: "#7C4B32", shade: "#523320", hair: "#2E2926", skin: "#D9A47E", style: "glasses" },
  kimi: { shirt: "#B65A2B", shade: "#84401F", hair: "#171313", skin: "#F0C9A6", style: "long" }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const active = (s) => s === "trabalhando" || s === "coordenando";
function statusColor(s) {
  if (active(s)) return C.orange;
  if (s === "revisando") return C.red;
  return "#8D847A";
}
function makeLayout(w, h, mobile2) {
  const st = {};
  const obstacles = [];
  const wide = !mobile2 && w / h > 2.05;
  const s = mobile2 ? clamp(w / 390, 0.82, 1.35) * 0.9 : clamp(Math.min(h / 850, w / 1100), 0.72, 1.55);
  const fs = mobile2 ? clamp(w / 30, 11.5, 15) : clamp(12 + (w - 850) / 330, 12.5, 20);
  let ceo;
  let lounge = null;
  let bottom;
  const place = (id, x, y, cell, side) => {
    const dw = Math.min(cell * (mobile2 ? 0.82 : 0.62), 244 * s);
    const desk = { x: x - dw / 2, y: y + 2 * s, w: dw, h: 58 * s };
    st[id] = {
      x,
      y,
      desk,
      cell,
      visit: { x: x + side * (dw / 2 + 25 * s), y: y + 37 * s }
    };
    obstacles.push({ x: desk.x, y: desk.y + 8 * s, w: desk.w, h: desk.h - 8 * s });
  };
  if (mobile2) {
    ceo = { x: 6, y: 6, w: w - 12, h: h * 0.285 - 6 };
    const rh = h * 0.285;
    place("ceo", w * 0.5, h * 0.29 * 0.43, w * 0.58, 1);
    const row1 = h * 0.285;
    const row2 = h * 0.57;
    place("claude", w * 0.25, row1 + rh * 0.43, w * 0.5, 1);
    place("grok", w * 0.75, row1 + rh * 0.43, w * 0.5, -1);
    place("codex", w * 0.25, row2 + rh * 0.43, w * 0.5, 1);
    place("kimi", w * 0.75, row2 + rh * 0.43, w * 0.5, -1);
    bottom = { x: 6, y: h * 0.855, w: w - 12, h: h * 0.145 - 6 };
  } else {
    const ceoW = wide ? w * 0.245 : w * 0.285;
    ceo = { x: 8, y: 8, w: ceoW - 8, h: h - 16 };
    if (wide) lounge = { x: w * 0.79, y: 8, w: w * 0.21 - 8, h: h - 16 };
    const left = ceoW;
    const right = lounge ? lounge.x : w;
    const mw = right - left;
    place("ceo", ceo.x + ceo.w * 0.48, h * 0.235, ceo.w, 1);
    place("claude", left + mw * 0.27, h * 0.205, mw * 0.5, 1);
    place("grok", left + mw * 0.73, h * 0.205, mw * 0.5, -1);
    place("codex", left + mw * 0.27, h * (wide ? 0.64 : 0.61), mw * 0.5, 1);
    place("kimi", left + mw * 0.73, h * (wide ? 0.64 : 0.61), mw * 0.5, -1);
    bottom = { x: left, y: h * 0.86, w: mw, h: h * 0.14 - 8 };
  }
  let coffee;
  let sofa;
  let car;
  if (lounge) {
    coffee = { x: lounge.x + lounge.w * 0.12, y: lounge.y + 100 * s, w: lounge.w * 0.76, h: 62 * s };
    sofa = { x: lounge.x + lounge.w * 0.16, y: lounge.y + lounge.h * 0.36, w: lounge.w * 0.68, h: 120 * s };
    car = { x: lounge.x + lounge.w / 2, y: lounge.y + lounge.h * 0.79 };
  } else if (mobile2) {
    coffee = { x: w * 0.06, y: bottom.y + bottom.h * 0.32, w: w * 0.27, h: 42 * s };
    sofa = { x: w * 0.43, y: bottom.y + bottom.h * 0.28, w: w * 0.27, h: 50 * s };
    car = { x: w * 0.85, y: bottom.y + bottom.h * 0.52 };
  } else {
    coffee = { x: bottom.x + bottom.w * 0.04, y: bottom.y + bottom.h * 0.27, w: Math.min(210 * s, bottom.w * 0.27), h: 48 * s };
    sofa = { x: bottom.x + bottom.w * 0.45, y: bottom.y + bottom.h * 0.2, w: Math.min(230 * s, bottom.w * 0.28), h: 62 * s };
    car = { x: bottom.x + bottom.w * 0.86, y: bottom.y + bottom.h * 0.48 };
  }
  obstacles.push(coffee, sofa);
  if (mobile2) {
    obstacles.push({ x: 0, y: ceo.y + ceo.h - 5, w: w * 0.5 - 28, h: 10 });
    obstacles.push({ x: w * 0.5 + 28, y: ceo.y + ceo.h - 5, w: w * 0.5 - 28, h: 10 });
  } else {
    const wallX = ceo.x + ceo.w;
    const doorY = h * 0.47;
    obstacles.push({ x: wallX - 6, y: 0, w: 12, h: doorY - 48 * s });
    obstacles.push({ x: wallX - 6, y: doorY + 48 * s, w: 12, h: h - doorY - 48 * s });
  }
  const coffeeSpots = [0, 1, 2, 3, 4].map((i) => {
    if (mobile2) return { x: w * (0.12 + i * 0.055), y: bottom.y + 20 };
    if (lounge) return {
      x: lounge.x + lounge.w * (0.2 + i % 3 * 0.3),
      y: coffee.y + coffee.h + (75 + Math.floor(i / 3) * 4) * s
    };
    return { x: coffee.x + coffee.w + (28 + i * 32) * s, y: bottom.y + bottom.h * 0.62 };
  });
  return { w, h, mobile: mobile2, s, fs, ceo, lounge, bottom, st, obstacles, coffee, sofa, car, coffeeSpots };
}
function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
}
function outline(c, r, color, lw = 1) {
  c.strokeStyle = color;
  c.lineWidth = lw;
  c.strokeRect(Math.round(r.x) + 0.5, Math.round(r.y) + 0.5, Math.round(r.w), Math.round(r.h));
}
function linesOf(c, text, max) {
  const words = text.split(/\s+/).filter(Boolean);
  const out = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (line && c.measureText(next).width > max) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}
function textAt(c, text, x, y, size, color, font, weight = 500, align = "center") {
  c.font = weight + " " + size + "px " + font;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(text, x, y);
}
function plant(c, x, y, s) {
  const p = (a, b, w, h, col) => rect(c, x + a * s, y + b * s, w * s, h * s, col);
  p(-13, 10, 30, 12, "#0D0C0B");
  p(-10, -2, 20, 20, "#3C3027");
  p(-12, -4, 24, 6, "#5A4433");
  p(-3, -25, 6, 25, "#3F5133");
  p(-17, -18, 14, 8, "#435C37");
  p(-13, -26, 10, 12, "#536F40");
  p(3, -22, 15, 8, "#5D7946");
  p(5, -14, 10, 9, "#354A2E");
  p(-7, -35, 8, 16, "#66844B");
  p(1, -32, 7, 15, "#4D6839");
  p(-15, -8, 13, 6, "#354A2E");
}
function shelf(c, x, y, w, h, s) {
  rect(c, x + 4, y + 6, w, h, "#0B0A09");
  rect(c, x, y, w, h, "#3A2C22");
  rect(c, x + 4 * s, y + 4 * s, w - 8 * s, h - 8 * s, "#181411");
  const cols = ["#A95324", "#C9BBA7", "#6F6255", "#8E2924", "#4D463E", "#D97832"];
  let i = 0;
  for (let k = x + 9 * s; k < x + w - 12 * s; k += 12 * s) {
    const bh = h * (0.45 + i * 7 % 4 * 0.1);
    rect(c, k, y + h - 8 * s - bh, 8 * s, bh, cols[i % cols.length]);
    i++;
  }
}
function drawCar(c, x, y, s, vertical) {
  c.save();
  c.translate(x, y);
  if (vertical) c.rotate(-Math.PI / 2);
  c.scale(s, s);
  const p = (a, b, w, h, col) => rect(c, a, b, w, h, col);
  p(-70, -30, 142, 66, "#0C0B0A");
  p(-48, -34, 25, 12, "#080808");
  p(30, -34, 25, 12, "#080808");
  p(-48, 24, 25, 12, "#080808");
  p(30, 24, 25, 12, "#080808");
  p(-64, -23, 125, 46, C.redDark);
  p(-59, -28, 113, 53, C.red);
  p(-66, -18, 136, 35, "#E12628");
  p(25, -21, 36, 40, "#E8322D");
  p(14, -22, 16, 43, "#202326");
  p(-26, -20, 39, 39, "#B91B20");
  p(-41, -20, 14, 39, "#1C1D20");
  p(-60, -23, 8, 45, "#431010");
  p(-5, -28, 5, 56, "#171313");
  p(64, -19, 5, 10, "#FFE0B2");
  p(64, 9, 5, 10, "#FFE0B2");
  p(-66, -19, 4, 10, "#FF7A1A");
  p(-66, 9, 4, 10, "#FF7A1A");
  c.restore();
}
function drawSofa(c, r, tall) {
  rect(c, r.x + 5, r.y + 7, r.w, r.h, "#0D0C0B");
  rect(c, r.x, r.y, r.w, r.h, "#3D332B");
  rect(c, r.x, r.y, r.w, Math.max(10, r.h * 0.24), "#574638");
  const cw2 = (r.w - 16) / 3;
  for (let i = 0; i < 3; i++) {
    rect(c, r.x + 8 + i * cw2 + 1, r.y + r.h * 0.26, cw2 - 3, r.h * 0.57, i === 1 ? "#9C4E20" : "#6C513D");
    rect(c, r.x + 8 + i * cw2 + 1, r.y + r.h * 0.77, cw2 - 3, r.h * 0.12, "#493628");
  }
  rect(c, r.x, r.y + 4, 10, r.h - 4, "#30261F");
  rect(c, r.x + r.w - 10, r.y + 4, 10, r.h - 4, "#30261F");
  if (tall) {
    rect(c, r.x + r.w * 0.25, r.y + r.h + 24, r.w * 0.5, r.h * 0.28, "#29221C");
    outline(c, { x: r.x + r.w * 0.25, y: r.y + r.h + 24, w: r.w * 0.5, h: r.h * 0.28 }, "#4B3B2D");
  }
}
function corners(c, r, color, len = 16, lw = 2) {
  const { x, y, w, h } = r;
  rect(c, x, y, len, lw, color);
  rect(c, x, y, lw, len, color);
  rect(c, x + w - len, y, len, lw, color);
  rect(c, x + w - lw, y, lw, len, color);
  rect(c, x, y + h - lw, len, lw, color);
  rect(c, x, y + h - len, lw, len, color);
  rect(c, x + w - len, y + h - lw, len, lw, color);
  rect(c, x + w - lw, y + h - len, lw, len, color);
}
function drawBackground(c, L, f) {
  const { w, h, s } = L;
  rect(c, 0, 0, w, h, C.floor);
  const tile = Math.round(36 * Math.max(0.8, s));
  for (let y = 0; y < h; y += tile) {
    for (let x = 0; x < w; x += tile) {
      const n = (Math.floor(x / tile) * 7 + Math.floor(y / tile) * 11) % 5;
      rect(c, x, y, tile - 1, tile - 1, n === 0 ? "#1D1B18" : n === 2 ? "#191815" : "#1B1917");
    }
  }
  const r = L.ceo;
  rect(c, r.x, r.y, r.w, r.h, "#201713");
  for (let y = r.y + 4; y < r.y + r.h; y += 18 * s) {
    rect(c, r.x, y, r.w, 1, "#281D17");
  }
  const ceo = L.st.ceo;
  const rug = {
    x: ceo.x - Math.min(r.w * 0.43, 175 * s),
    y: ceo.y - 48 * s,
    w: Math.min(r.w * 0.86, 350 * s),
    h: 125 * s
  };
  rect(c, rug.x, rug.y, rug.w, rug.h, "#301A16");
  outline(c, rug, "#6E3022", 2);
  if (L.mobile) {
    plant(c, 30 * s, ceo.y + 12 * s, s);
    plant(c, w - 30 * s, ceo.y + 12 * s, s);
  } else {
    shelf(c, r.x + 22 * s, r.y + r.h - 54 * s, r.w * 0.43, 32 * s, s);
    const mx = r.x + r.w / 2;
    const my = h * 0.7;
    const tw = Math.min(r.w * 0.62, 230 * s);
    const th = 78 * s;
    rect(c, mx - tw / 2 - 24 * s, my - th / 2 - 30 * s, tw + 48 * s, th + 60 * s, "#191310");
    for (let i = 0; i < 3; i++) {
      const cx = mx - tw * 0.32 + i * tw * 0.32;
      rect(c, cx - 14 * s, my - th / 2 - 23 * s, 28 * s, 18 * s, "#39312B");
      rect(c, cx - 14 * s, my + th / 2 + 5 * s, 28 * s, 18 * s, "#39312B");
    }
    rect(c, mx + 5 - tw / 2, my + 8 - th / 2, tw, th, "#0D0B0A");
    rect(c, mx - tw / 2, my - th / 2, tw, th, "#65432C");
    rect(c, mx - tw / 2, my + th / 2 - 9 * s, tw, 9 * s, "#3B271B");
    rect(c, mx - tw / 2 + 16 * s, my - 18 * s, 30 * s, 22 * s, "#D5CBBA");
    rect(c, mx + tw / 2 - 48 * s, my - 10 * s, 30 * s, 22 * s, "#B9AE9E");
    rect(c, mx - 23 * s, my - 8 * s, 46 * s, 18 * s, "#171513");
    rect(c, mx - 19 * s, my - 4 * s, 38 * s, 3 * s, C.orange);
    plant(c, r.x + 30 * s, h * 0.46, s * 1.15);
    plant(c, r.x + r.w - 34 * s, r.y + r.h - 38 * s, s * 1.25);
    plant(c, r.x + r.w - 32 * s, h * 0.46, s);
  }
  if (!L.mobile) {
    const left = r.x + r.w;
    const right = L.lounge ? L.lounge.x : w - 8;
    const top = 8;
    rect(c, left, top, right - left, 22 * s, "#0D0E10");
    const count = Math.max(2, Math.floor((right - left) / (150 * s)));
    const ww = (right - left) / count;
    for (let i = 0; i < count; i++) {
      const x = left + i * ww + 8;
      rect(c, x, top + 3, ww - 16, 17 * s, "#20232A");
      for (let b = 0; b < 9; b++) {
        const bh = (4 + (b * 7 + i * 3) % 11) * s;
        const bx = x + 4 + b * ((ww - 26) / 9);
        rect(c, bx, top + 3 + 17 * s - bh, (ww - 26) / 9 - 2, bh, "#30333A");
        if ((b + i) % 2 === 0) rect(c, bx + 2, top + 3 + 17 * s - bh + 2, 2, 2, "#B8763D");
      }
    }
    rect(c, left, top + 22 * s, right - left, 3, "#6B4528");
    const cy = h * 0.445;
    c.save();
    c.strokeStyle = "#3A2D22";
    c.lineWidth = 2;
    c.setLineDash([12 * s, 10 * s]);
    c.beginPath();
    c.moveTo(left + 12, cy);
    c.lineTo(right - 12, cy);
    c.stroke();
    c.restore();
    for (const id of ["claude", "grok", "codex", "kimi"]) {
      const a = L.st[id];
      const rw = Math.min(a.cell - 28, a.desk.w + 74 * s);
      rect(c, a.x - rw / 2, a.y - 48 * s, rw, 130 * s, "#201D19");
      corners(c, { x: a.x - rw / 2, y: a.y - 48 * s, w: rw, h: 130 * s }, "#4A392A", 12, 2);
    }
    plant(c, left + 28 * s, h * 0.075 + 22 * s, s * 1.1);
    plant(c, right - 28 * s, h * 0.075 + 22 * s, s * 1.1);
    plant(c, left + 28 * s, h * 0.8, s * 1.1);
    plant(c, right - 28 * s, h * 0.8, s * 1.1);
  } else {
    for (const id of ["claude", "grok", "codex", "kimi"]) {
      const a = L.st[id];
      const rw = a.cell - 16;
      rect(c, a.x - rw / 2, a.y - 43 * s, rw, 133 * s, "#201D19");
    }
  }
  if (L.lounge) {
    const common = L.lounge;
    rect(c, common.x, common.y, common.w, common.h, "#141311");
    outline(c, common, "#3A2E24", 2);
    textAt(c, "\xC1REA COMUM", common.x + 20 * s, common.y + 28 * s, L.fs, C.orangeSoft, f.mono, 600, "left");
    plant(c, common.x + common.w - 32 * s, common.y + 65 * s, s * 1.2);
    plant(c, common.x + 30 * s, common.y + common.h - 35 * s, s * 1.2);
    plant(c, common.x + common.w - 30 * s, common.y + common.h - 35 * s, s * 1.2);
    const left = L.bottom.x;
    const bw = L.bottom.w;
    shelf(c, left + bw * 0.12, L.bottom.y + L.bottom.h * 0.32, bw * 0.25, 40 * s, s);
    shelf(c, left + bw * 0.62, L.bottom.y + L.bottom.h * 0.32, bw * 0.25, 40 * s, s);
    plant(c, left + bw * 0.49, L.bottom.y + L.bottom.h * 0.55, s * 1.2);
  } else {
    const common = L.bottom;
    rect(c, common.x, common.y, common.w, common.h, "#141311");
    rect(c, common.x, common.y, common.w, 2, "#30271F");
  }
  const cf = L.coffee;
  rect(c, cf.x + 4, cf.y + 6, cf.w, cf.h, "#090909");
  rect(c, cf.x, cf.y, cf.w, cf.h, "#4B392A");
  rect(c, cf.x, cf.y, cf.w, cf.h * 0.65, "#76543A");
  rect(c, cf.x, cf.y + cf.h - 5, cf.w, 5, "#2D2119");
  rect(c, cf.x + 10 * s, cf.y - 10 * s, 30 * s, 34 * s, "#121110");
  rect(c, cf.x + 10 * s, cf.y - 10 * s, 30 * s, 7 * s, C.orange);
  rect(c, cf.x + 17 * s, cf.y + 10 * s, 14 * s, 12 * s, "#E9DFD0");
  for (let i = 0; i < 3; i++) {
    const xx = cf.x + 52 * s + i * 17 * s;
    if (xx < cf.x + cf.w - 10) rect(c, xx, cf.y + 7 * s, 9 * s, 11 * s, "#D8CDBD");
  }
  if (!L.mobile) {
    textAt(c, "CAF\xC9", cf.x + cf.w - 12 * s, cf.y + cf.h * 0.34, Math.max(10, L.fs - 3), "#FFF0DC", f.mono, 600, "right");
  }
  drawSofa(c, L.sofa, !!L.lounge);
  const carScale = L.mobile ? 0.43 * s : L.lounge ? Math.min(1.65 * s, L.lounge.w / 250) : Math.min(0.72 * s, L.bottom.w / 1100);
  const platform = L.lounge ? { x: L.car.x - 85 * carScale, y: L.car.y - 100 * carScale, w: 170 * carScale, h: 200 * carScale } : { x: L.car.x - 82 * carScale, y: L.car.y - 45 * carScale, w: 164 * carScale, h: 90 * carScale };
  rect(c, platform.x, platform.y, platform.w, platform.h, "#0E0E0E");
  corners(c, platform, "#6C3028", 10, 2);
  drawCar(c, L.car.x, L.car.y, carScale, !!L.lounge);
  const glass = "#8C5B36";
  rect(c, r.x, r.y, r.w, 4, glass);
  rect(c, r.x, r.y, 4, r.h, glass);
  if (L.mobile) {
    rect(c, r.x + r.w - 4, r.y, 4, r.h, glass);
    rect(c, r.x, r.y + r.h - 3, w / 2 - 28 - r.x, 4, glass);
    rect(c, w / 2 + 28, r.y + r.h - 3, r.x + r.w - (w / 2 + 28), 4, glass);
    rect(c, w / 2 - 31, r.y + r.h - 5, 5, 8, C.orange);
    rect(c, w / 2 + 27, r.y + r.h - 5, 5, 8, C.orange);
  } else {
    const x = r.x + r.w;
    const doorY = h * 0.47;
    rect(c, x - 2, r.y, 5, doorY - 48 * s - r.y, glass);
    rect(c, x - 2, doorY + 48 * s, 5, r.y + r.h - doorY - 48 * s, glass);
    rect(c, x - 4, doorY - 48 * s - 4, 9, 8, C.orange);
    rect(c, x - 4, doorY + 48 * s - 4, 9, 8, C.orange);
    rect(c, r.x, r.y + r.h - 4, r.w, 4, glass);
  }
  rect(c, r.x + 12, r.y + 10, 5, 17, C.red);
  textAt(c, "SALA DO CEO", r.x + 24, r.y + 19, L.fs - 1, C.orangeSoft, f.mono, 600, "left");
  outline(c, { x: 1, y: 1, w: w - 3, h: h - 3 }, "#493728", 4);
  corners(c, { x: 1, y: 1, w: w - 3, h: h - 3 }, C.orange, 28, 3);
}
function drawChair(c, a, s) {
  const x = a.x;
  const y = a.y;
  rect(c, x - 23 * s, y - 49 * s, 46 * s, 49 * s, "#0D0C0B");
  rect(c, x - 20 * s, y - 47 * s, 40 * s, 30 * s, "#38312B");
  rect(c, x - 17 * s, y - 44 * s, 34 * s, 5 * s, "#514238");
  rect(c, x - 27 * s, y - 22 * s, 6 * s, 22 * s, "#2B2622");
  rect(c, x + 21 * s, y - 22 * s, 6 * s, 22 * s, "#2B2622");
}
function drawDesk(c, id, a, status, t, s, idx) {
  const d = a.desk;
  const on = active(status) || status === "revisando";
  rect(c, d.x + 5 * s, d.y + 8 * s, d.w, d.h, "#0C0B0A");
  rect(c, d.x, d.y, d.w, d.h, id === "ceo" ? "#4A2A20" : "#3D2D22");
  rect(c, d.x, d.y, d.w, d.h - 12 * s, id === "ceo" ? "#79503A" : "#684A34");
  rect(c, d.x, d.y, d.w, 3 * s, id === "ceo" ? "#A16443" : "#89603F");
  rect(c, d.x, d.y + d.h - 12 * s, d.w, 3 * s, id === "ceo" ? C.red : "#2B1F18");
  rect(c, a.x - 25 * s, d.y + 5 * s, 50 * s, 13 * s, "#211E1B");
  for (let i = 0; i < 8; i++) {
    const pressed = active(status) && Math.floor(t * 11 + idx * 3) % 8 === i;
    rect(c, a.x - 23 * s + i * 5.8 * s, d.y + 7 * s, 4 * s, 3.5 * s, pressed ? C.orangeSoft : "#777066");
    rect(c, a.x - 23 * s + i * 5.8 * s, d.y + 12 * s, 4 * s, 3 * s, "#575149");
  }
  const mw = Math.min(65 * s, d.w * 0.29);
  const mh = 37 * s;
  const monitors = d.w < 140 ? [d.x + d.w - mw - 8 * s] : [d.x + 10 * s, d.x + d.w - mw - 10 * s];
  monitors.forEach((mx, j) => {
    const my = d.y + 7 * s;
    rect(c, mx + mw / 2 - 4 * s, my + mh - 2, 8 * s, 9 * s, "#171513");
    rect(c, mx - 2 * s, my - 2 * s, mw + 4 * s, mh + 4 * s, "#080808");
    rect(c, mx, my, mw, mh, "#292725");
    rect(c, mx + 3 * s, my + 3 * s, mw - 6 * s, mh - 6 * s, on ? "#14110D" : "#1D1C1A");
    if (on) {
      const tick = Math.floor(t * 4 + idx * 2 + j);
      if (id === "grok" && j === 1) {
        rect(c, mx + 7 * s, my + 7 * s, mw * 0.38, 10 * s, tick % 3 === 0 ? C.orangeSoft : C.orange);
        rect(c, mx + 7 * s, my + 20 * s, mw * 0.22, 10 * s, "#B7A28B");
        rect(c, mx + mw * 0.5, my + 7 * s, mw * 0.34, 23 * s, "#6E4A30");
        rect(c, mx + mw * 0.3, my + 20 * s, mw * 0.15, 10 * s, tick % 2 ? "#E6D9C7" : C.orange);
      } else {
        for (let k = 0; k < 4; k++) {
          const v = (tick + k * 3 + j * 2 + idx) % 7;
          const len = (mw - 14 * s) * (0.3 + v * 0.1);
          rect(c, mx + 6 * s, my + (6 + k * 6.5) * s, len, 2.5 * s, k === tick % 4 ? "#FFE0B8" : k % 2 ? "#B9662B" : C.orange);
        }
      }
    } else {
      rect(c, mx + mw - 10 * s, my + mh - 8 * s, 3 * s, 2 * s, status === "aguardando" ? "#9C7048" : "#3D3934");
    }
  });
  if (d.w >= 140) {
    rect(c, a.x - 12 * s, d.y + 27 * s, 25 * s, 15 * s, "#D8CEBC");
    rect(c, a.x - 8 * s, d.y + 31 * s, 16 * s, 1.5 * s, "#75695A");
    rect(c, a.x - 8 * s, d.y + 35 * s, 12 * s, 1.5 * s, "#75695A");
  } else {
    rect(c, d.x + 10 * s, d.y + 25 * s, 23 * s, 16 * s, "#D8CEBC");
  }
}
function drawPerson(c, id, p, status, t, s, walking, idx, seated) {
  const look = LOOKS[id] ?? LOOKS.claude;
  const bob = walking ? Math.floor(t * 9) % 2 * -2 : active(status) ? Math.sin(t * 7 + idx) * 0.6 : Math.sin(t * 1.8 + idx) * 1;
  c.save();
  c.translate(Math.round(p.x), Math.round(p.y));
  c.scale(s, s);
  const q = (x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, w, h);
  };
  q(-17, 13, 34, 8, "rgba(0,0,0,0.35)");
  c.translate(0, bob);
  const step = walking ? Math.sin(t * 12) * 4 : 0;
  if (!seated) {
    q(-11, 3 + step, 9, 15, "#262321");
    q(2, 3 - step, 9, 15, "#2D2926");
    q(-12, 16 + step, 10, 5, "#0B0A09");
    q(2, 16 - step, 10, 5, "#0B0A09");
  }
  q(-17, -19, 34, 27, "#100E0C");
  q(-15, -18, 30, 25, look.shirt);
  q(-15, -2, 30, 9, look.shade);
  if (look.style === "suit") {
    q(-6, -18, 12, 24, "#E8E0D3");
    q(-2, -17, 4, 16, C.red);
    q(-15, -18, 8, 25, "#3B3632");
    q(7, -18, 8, 25, "#3B3632");
    q(9, -10, 4, 3, C.orange);
  } else if (look.style === "phones") {
    q(-15, -7, 30, 5, C.orange);
    q(-3, -18, 6, 24, "#8D857B");
  } else if (look.style === "glasses") {
    q(-2, -18, 3, 24, "#C5A17D");
    q(6, -12, 6, 7, "#E0D5C3");
  } else if (look.style === "curly") {
    q(-7, -18, 14, 4, "#3B2A20");
  } else {
    q(-8, -18, 16, 3, "#E0B28C");
  }
  if (active(status) && !walking) {
    const a = Math.floor(t * 10 + idx) % 2;
    q(-22, -15, 9, 15, look.shirt);
    q(13, -15, 9, 15, look.shirt);
    q(-21, -3 + a * 3, 13, 7, look.shade);
    q(8, -3 + (1 - a) * 3, 13, 7, look.shade);
    q(-12, -2 + a * 3, 8, 6, look.skin);
    q(5, -2 + (1 - a) * 3, 8, 6, look.skin);
  } else if (status === "livre" && !walking) {
    const sip = (t + idx * 1.7) % 5 < 1.3;
    q(-22, -15, 8, 21, look.shirt);
    q(-22, 4, 8, 6, look.skin);
    q(13, -15, 9, 15, look.shirt);
    const cy = sip ? -31 : -12;
    q(14, cy + 5, 10, 7, look.skin);
    q(17, cy - 3, 10, 12, "#F1E9DC");
    q(27, cy, 4, 6, "#F1E9DC");
    q(18, cy - 3, 8, 3, "#6E3E20");
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.9 + i * 0.5) % 1;
      c.globalAlpha = 1 - ph;
      q(19 + i * 4 + Math.sin(t * 3 + i) * 2, cy - 8 - ph * 13, 2, 4, "#D8CCBC");
      c.globalAlpha = 1;
    }
  } else if (status === "revisando") {
    q(-22, -15, 8, 21, look.shirt);
    q(-22, 4, 8, 6, look.skin);
    q(13, -16, 10, 10, look.shirt);
    q(20, -20, 8, 8, look.skin);
    const my = -34 + Math.sin(t * 3) * 3;
    q(24, my + 10, 4, 12, "#D8CDBD");
    q(20, my - 8, 17, 19, C.orange);
    q(23, my - 5, 11, 13, "#49301E");
    q(25, my - 3, 3, 5, "#FFE0B8");
  } else {
    q(-22, -15 + step * 0.5, 8, 21, look.shirt);
    q(14, -15 - step * 0.5, 8, 21, look.shirt);
    q(-22, 4 + step * 0.5, 8, 6, look.skin);
    q(14, 4 - step * 0.5, 8, 6, look.skin);
  }
  q(-13, -46, 26, 28, "#110E0C");
  q(-11, -43, 22, 23, look.skin);
  q(-14, -34, 3, 7, look.skin);
  q(11, -34, 3, 7, look.skin);
  q(-13, -48, 26, 12, look.hair);
  q(-10, -51, 19, 5, look.hair);
  q(-13, -38, 5, 10, look.hair);
  if (look.style === "long") {
    q(-16, -45, 6, 31, look.hair);
    q(10, -45, 6, 31, look.hair);
  }
  if (look.style === "curly") {
    q(-16, -47, 7, 9, look.hair);
    q(-5, -54, 10, 6, look.hair);
    q(7, -52, 8, 7, look.hair);
    q(11, -45, 5, 10, look.hair);
  }
  if (look.style === "phones") {
    q(-15, -51, 30, 4, C.orange);
    q(-17, -48, 4, 18, C.orange);
    q(13, -48, 4, 18, C.orange);
    q(-18, -38, 6, 12, "#302F2D");
    q(12, -38, 6, 12, "#302F2D");
  }
  const blink = (t + idx * 1.3) % 4.2 < 0.13;
  q(-7, -34, 3, blink ? 1 : 4, "#17110E");
  q(4, -34, 3, blink ? 1 : 4, "#17110E");
  if (look.style === "glasses") {
    c.strokeStyle = "#E8DCC8";
    c.lineWidth = 1.5;
    c.strokeRect(-9, -36, 7, 7);
    c.strokeRect(2, -36, 7, 7);
    q(-2, -34, 4, 1.5, "#E8DCC8");
  }
  q(-3, -25, 7, 2, "#754A35");
  c.restore();
}
function findPath(L, start, end) {
  const g = L.mobile ? 8 : 16;
  const cols = Math.ceil(L.w / g);
  const rows = Math.ceil(L.h / g);
  const point = (n2) => ({ x: n2 % cols * g + g / 2, y: Math.floor(n2 / cols) * g + g / 2 });
  const blocked = new Uint8Array(cols * rows);
  for (let n2 = 0; n2 < blocked.length; n2++) {
    const p = point(n2);
    if (p.x < 12 || p.y < 12 || p.x > L.w - 12 || p.y > L.h - 12) blocked[n2] = 1;
    for (const o of L.obstacles) {
      if (p.x > o.x - 3 && p.x < o.x + o.w + 3 && p.y > o.y - 3 && p.y < o.y + o.h + 3) {
        blocked[n2] = 1;
        break;
      }
    }
  }
  const index = (p) => clamp(Math.floor(p.y / g), 0, rows - 1) * cols + clamp(Math.floor(p.x / g), 0, cols - 1);
  const a = index(start);
  const b = index(end);
  blocked[a] = 0;
  blocked[b] = 0;
  const prev = new Int32Array(cols * rows).fill(-1);
  const queue = new Int32Array(cols * rows);
  let head = 0;
  let tail = 0;
  queue[tail++] = a;
  prev[a] = a;
  while (head < tail) {
    const n2 = queue[head++];
    if (n2 === b) break;
    const x = n2 % cols;
    const y = Math.floor(n2 / cols);
    const next = [x > 0 ? n2 - 1 : -1, x < cols - 1 ? n2 + 1 : -1, y > 0 ? n2 - cols : -1, y < rows - 1 ? n2 + cols : -1];
    for (const m of next) {
      if (m >= 0 && !blocked[m] && prev[m] === -1) {
        prev[m] = n2;
        queue[tail++] = m;
      }
    }
  }
  if (prev[b] === -1) return [end];
  const path = [];
  let n = b;
  while (n !== a) {
    path.push(point(n));
    n = prev[n];
  }
  path.reverse();
  const simple = [];
  for (let i = 0; i < path.length; i++) {
    const prevP = i === 0 ? start : path[i - 1];
    const cur = path[i];
    const nxt = path[i + 1];
    if (!nxt) {
      simple.push(cur);
      break;
    }
    const sameX = Math.abs(prevP.x - cur.x) < 0.1 && Math.abs(cur.x - nxt.x) < 0.1;
    const sameY = Math.abs(prevP.y - cur.y) < 0.1 && Math.abs(cur.y - nxt.y) < 0.1;
    if (!sameX && !sameY) simple.push(cur);
  }
  simple.push(end);
  return simple;
}
function destination(L, d, a, idx, t) {
  const home = L.st[a.id];
  if (a.status === "revisando" && a.revisando_de && a.revisando_de !== a.id && L.st[a.revisando_de]) {
    const target = L.st[a.revisando_de];
    const same = d.agentes.slice(0, idx).filter((o) => o.status === "revisando" && o.revisando_de === a.revisando_de).length;
    return {
      key: "review-" + a.revisando_de,
      p: { x: clamp(target.visit.x, 20, L.w - 20), y: clamp(target.visit.y + same * 38 * L.s, 30, L.h - 20) },
      seated: false
    };
  }
  if (a.status === "livre") {
    const cycle = (t + idx * 2.1) % 24;
    if (cycle > 9 && cycle < 18) {
      const idle = d.agentes.slice(0, idx).filter((o) => o.status === "livre").length;
      return { key: "coffee", p: L.coffeeSpots[idle % L.coffeeSpots.length], seated: false };
    }
  }
  return { key: "home", p: { x: home.x, y: home.y - 8 * L.s }, seated: true };
}
function startScene() {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const L = makeLayout(cw, ch, mobile);
  const f = fonts;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(cw * dpr);
  canvas.height = Math.round(ch * dpr);
  const bg = document.createElement("canvas");
  bg.width = canvas.width;
  bg.height = canvas.height;
  const bc = bg.getContext("2d");
  if (bc) {
    bc.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBackground(bc, L, f);
  }
  const motion = {};
  let raf = 0;
  let last = performance.now();
  let t = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
    last = now;
    if (!pausedRef.current) t += dt;
    const d = dataRef.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    const agents = d.agentes.filter((a) => !!L.st[a.id]);
    const people = [];
    agents.forEach((a, idx) => {
      const dest = destination(L, d, a, idx, t);
      if (!motion[a.id]) {
        const home = L.st[a.id];
        motion[a.id] = { x: home.x, y: home.y - 8 * L.s, key: "home", path: [] };
      }
      const m = motion[a.id];
      if (m.key !== dest.key) {
        m.path = findPath(L, { x: m.x, y: m.y }, dest.p);
        m.key = dest.key;
      }
      let remaining = dt * (L.mobile ? 110 : 190) * Math.max(1, L.s);
      if (!pausedRef.current) {
        while (remaining > 0 && m.path.length) {
          const next = m.path[0];
          const dx = next.x - m.x;
          const dy = next.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= remaining) {
            m.x = next.x;
            m.y = next.y;
            m.path.shift();
            remaining -= dist;
          } else {
            m.x += dx / dist * remaining;
            m.y += dy / dist * remaining;
            remaining = 0;
          }
        }
      }
      people.push({ a, idx, x: m.x, y: m.y, walking: m.path.length > 0, seated: dest.seated && m.path.length === 0 });
    });
    for (const p of people) {
      const st = L.st[p.a.id];
      drawChair(ctx, st, L.s);
      if (p.seated) drawPerson(ctx, p.a.id, p, p.a.status, t, L.s, false, p.idx, true);
      drawDesk(ctx, p.a.id, st, p.seated ? p.a.status : "livre", t, L.s, p.idx);
      if (p.seated && active(p.a.status)) {
        const look = LOOKS[p.a.id] ?? LOOKS.claude;
        const k = Math.floor(t * 10 + p.idx) % 2;
        rect(ctx, p.x - 14 * L.s, p.y + (10 + k * 3) * L.s, 8 * L.s, 6 * L.s, look.skin);
        rect(ctx, p.x + 5 * L.s, p.y + (13 - k * 3) * L.s, 8 * L.s, 6 * L.s, look.skin);
      }
    }
    for (const p of people) {
      const st = L.st[p.a.id];
      const y = st.desk.y + st.desk.h + 15 * L.s;
      const max = L.mobile ? st.cell - 12 : Math.min(st.cell - 20, 390 * Math.max(1, L.s * 0.8));
      const nameSize = L.fs + (L.mobile ? 0.5 : 2);
      const roleSize = L.mobile ? Math.max(10.5, L.fs - 1.5) : L.fs - 1;
      ctx.font = "400 " + roleSize + "px " + f.family;
      const roles = linesOf(ctx, p.a.papel, max - 12);
      const lh = roleSize + 3;
      const boxH = nameSize + 12 + roles.length * lh;
      ctx.font = "600 " + nameSize + "px " + f.family;
      const nw = ctx.measureText(p.a.nome).width;
      ctx.font = "400 " + roleSize + "px " + f.family;
      const rw = Math.max(0, ...roles.map((r) => ctx.measureText(r).width));
      const bw = Math.min(max, Math.max(nw, rw) + 20);
      rect(ctx, st.x - bw / 2, y - nameSize / 2 - 5, bw, boxH, "rgba(12,11,10,0.88)");
      textAt(ctx, p.a.nome, st.x, y, nameSize, C.ink, f.family, 600);
      roles.forEach((r, i) => textAt(ctx, r, st.x, y + nameSize / 2 + 5 + lh / 2 + i * lh, roleSize, C.muted, f.family, 400));
    }
    const standing = people.filter((p) => !p.seated).sort((a, b) => a.y - b.y);
    for (const p of standing) {
      drawPerson(ctx, p.a.id, p, p.a.status, t, L.s, p.walking, p.idx, false);
      if (!p.seated) {
        textAt(ctx, p.a.nome, p.x, p.y + 30 * L.s, Math.max(10.5, L.fs - 2), C.ink, f.family, 600);
      }
    }
    const newHits = [];
    for (const p of people) {
      const st = L.st[p.a.id];
      if (selectedRef.current === p.a.id) {
        corners(ctx, { x: p.x - 34 * L.s, y: p.y - 59 * L.s, w: 68 * L.s, h: 83 * L.s }, C.orange, 12, 3);
      }
      newHits.push({ id: p.a.id, r: { x: st.desk.x, y: st.y - 55 * L.s, w: st.desk.w, h: st.desk.h + 115 * L.s } });
    }
    for (const p of people) {
      const a = p.a;
      const st = L.st[a.id];
      const label = a.balao || a.tarefa || (LABELS[a.status] ?? a.status);
      const size = L.mobile ? Math.max(11, L.fs - 0.5) : L.fs;
      const maxW = p.seated ? L.mobile ? st.cell - 18 : Math.min(st.cell - 28, 300 * Math.max(1, L.s * 0.85)) : L.mobile ? 170 : 260;
      ctx.font = "500 " + size + "px " + f.family;
      const ls = linesOf(ctx, label, Math.max(70, maxW - 20));
      const tw = Math.max(...ls.map((l) => ctx.measureText(l).width), 20);
      const bw = Math.min(Math.max(70, maxW), tw + 22);
      const lh = size + 4;
      const bh = ls.length * lh + 12;
      const anchorY = p.y - 54 * L.s;
      const bx = clamp(p.x - bw / 2, 8, L.w - bw - 8);
      const by = Math.max(L.mobile && a.id === "ceo" ? 34 : 8, anchorY - 10 - bh);
      const light = active(a.status);
      rect(ctx, bx + 3, by + 3, bw, bh, "#080807");
      rect(ctx, bx, by, bw, bh, light ? "#F3E8D9" : "#302A25");
      rect(ctx, bx, by, 4, bh, a.id === "ceo" ? C.red : statusColor(a.status));
      const tx = clamp(p.x, bx + 10, bx + bw - 10);
      rect(ctx, tx - 3, by + bh, 5, 4, light ? "#F3E8D9" : "#302A25");
      rect(ctx, tx - 1, by + bh + 4, 3, 3, light ? "#F3E8D9" : "#302A25");
      ls.forEach((l, i) => textAt(ctx, l, bx + bw / 2 + 1, by + 6 + lh / 2 + i * lh, size, light ? "#171310" : C.ink, f.family, 500));
      if (active(a.status) || a.status === "revisando") {
        const phase = (t + p.idx * 0.8) % 6;
        if (phase > 2.5 && !L.mobile) {
          const px0 = clamp(p.x + 32 * L.s, 8, L.w - 55);
          const py0 = p.y - 32 * L.s;
          rect(ctx, px0, py0 + 12 * L.s, 4 * L.s, 4 * L.s, C.orangeSoft);
          rect(ctx, px0 + 6 * L.s, py0 + 5 * L.s, 6 * L.s, 6 * L.s, C.orangeSoft);
          rect(ctx, px0 + 12 * L.s, py0 - 14 * L.s, 35 * L.s, 18 * L.s, "#E9DDCB");
          for (let j = 0; j < 3; j++) {
            const up = Math.floor(t * 4 + j) % 3 === 0 ? -2 : 0;
            rect(ctx, px0 + (18 + j * 8) * L.s, py0 + (-6 + up) * L.s, 4 * L.s, 4 * L.s, "#8E4215");
          }
        }
      }
      newHits.push({ id: a.id, r: { x: bx, y: by, w: bw, h: bh } });
    }
    for (const p of people) {
      newHits.push({ id: p.a.id, r: { x: p.x - 28 * L.s, y: p.y - 54 * L.s, w: 56 * L.s, h: 75 * L.s } });
    }
    hits.current = newHits;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
const onClick = (e) => {
  const rectEl = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - rectEl.left) / rectEl.width * cw;
  const y = (e.clientY - rectEl.top) / rectEl.height * ch;
  for (let i = hits.current.length - 1; i >= 0; i--) {
    const hit = hits.current[i];
    if (x >= hit.r.x && x <= hit.r.x + hit.r.w && y >= hit.r.y && y <= hit.r.y + hit.r.h) {
      setSelected(hit.id);
      if (stacked) {
        requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
      }
      return;
    }
  }
  setSelected(null);
};


const $ = (id) => document.getElementById(id);
const root = $("root"), canvas = $("office"), detail = $("detail");
const fonts = { family: "Arial, Helvetica, sans-serif", mono: '"Courier New", Courier, monospace' };
const canvasRef = { current: canvas };
const dataRef = { current: null };
const selectedRef = { current: null };
const pausedRef = { current: window.matchMedia("(prefers-reduced-motion: reduce)").matches };
const detailRef = { current: detail };
const hits = { current: [] };
let stacked = false, cw = 0, ch = 0, mobile = false, stopScene = null;
let polling = false, rerun = false, pollTimer = 0, sequence = 0, lastData = "";
const STORAGE = "escritorio-ias-status-v1";
const IDS = ["ceo", "claude", "grok", "codex", "kimi"];

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = String(text);
  return n;
}
function parseTime(v) {
  if (typeof v !== "string") return NaN;
  if (/^\d{4}-\d{2}-\d{2}T/.test(v)) return Date.parse(v);
  const m = v.match(/^(\d{2})\/(\d{2})\/(\d{4}),?\s+(\d{1,2})[h:](\d{2})?/);
  if (!m) return NaN;
  return Date.parse(m[3]+"-"+m[2]+"-"+m[1]+"T"+m[4].padStart(2,"0")+":"+(m[5]||"00")+":00-03:00");
}
function normalize(d) {
  if (!d || !Array.isArray(d.agentes) || !Number.isFinite(parseTime(d.atualizado_em))) throw new Error("Dados inválidos");
  const str = (v) => typeof v === "string" ? v : "";
  const seen = new Set();
  const agentes = d.agentes.map(a => {
    if (!a || !IDS.includes(a.id) || seen.has(a.id) || !Object.hasOwn(LABELS,a.status)) throw new Error("Agente inválido");
    seen.add(a.id);
    return {id:a.id,nome:str(a.nome)||a.id,papel:str(a.papel),status:a.status,tarefa:str(a.tarefa),balao:str(a.balao),desde:str(a.desde),
      entregas:Array.isArray(a.entregas)?a.entregas.map(str):[],revisando_de:str(a.revisando_de)};
  });
  return {atualizado_em:d.atualizado_em,agentes,
    agora:Array.isArray(d.agora)?d.agora.filter(x=>x&&seen.has(x.quem)).map(x=>({quem:x.quem,texto:str(x.texto)})):[],
    entregas:Array.isArray(d.entregas)?d.entregas.filter(Boolean).map(x=>({quando:str(x.quando),texto:str(x.texto)})):[]};
}
function dot(status) { return el("i","dot "+(Object.hasOwn(LABELS,status)?status:"livre")); }
function setSelected(id) { selectedRef.current=id; renderPanel(); }
function renderPanel() {
  const d=dataRef.current;
  if(!d)return;
  const focused=document.activeElement;
  const focusId=focused && focused.dataset ? focused.dataset.agent : null;
  const nameOf=id=>d.agentes.find(a=>a.id===id)?.nome??id;
  const sel=d.agentes.find(a=>a.id===selectedRef.current);
  detail.hidden=!sel;
  detail.replaceChildren();
  if(sel){
    const top=el("div","detail-head"), who=el("div");
    who.append(el("h2","",sel.nome),el("div","caption",sel.papel));
    const close=el("button","","Fechar");close.type="button";
    close.addEventListener("click",()=>setSelected(null));
    top.append(who,close);
    const state=el("div","state");state.append(dot(sel.status),document.createTextNode(LABELS[sel.status]));
    detail.append(top,state,el("div","detail-label","Tarefa"),el("p","",sel.tarefa));
    if(sel.status==="revisando"&&sel.revisando_de){
      const p=el("p","caption","Revisando o trabalho de "+nameOf(sel.revisando_de)+".");detail.append(p);
    }
    if(sel.desde)detail.append(el("div","detail-label","Desde quando"),el("p","",sel.desde));
    if(sel.entregas.length){
      const ul=el("ul");sel.entregas.forEach(e=>ul.append(el("li","",e)));
      detail.append(el("div","detail-label","Entregas"),ul);
    }
  }
  const team=$("team");team.replaceChildren();
  d.agentes.forEach(a=>{
    const b=el("button","member");b.type="button";b.dataset.agent=a.id;
    b.setAttribute("aria-pressed",String(selectedRef.current===a.id));
    const row=el("span","row-head"), name=el("span","member-name");
    name.append(dot(a.status),document.createTextNode(nameOf(a.id)));
    row.append(name,el("span","member-state",LABELS[a.status]));
    const now=d.agora.find(x=>x.quem===a.id);
    b.append(row,el("span","member-task",now?now.texto:a.tarefa));
    b.addEventListener("click",()=>{
      setSelected(a.id);
      if(stacked)detail.scrollIntoView({behavior:"smooth",block:"nearest"});
    });
    team.append(b);
  });
  const n=d.agentes.filter(a=>active(a.status)||a.status==="revisando").length;
  $("active-count").textContent=n+" de "+d.agentes.length+" ativos";
  const deliveries=$("deliveries");deliveries.replaceChildren();
  d.entregas.forEach(e=>{
    const row=el("div","delivery");
    if(e.quando)row.append(el("div","time",e.quando));
    row.append(el("div","delivery-text",e.texto));deliveries.append(row);
  });
  if(!d.entregas.length)deliveries.append(el("div","caption","Nenhuma entrega registrada."));
  const when=new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(parseTime(d.atualizado_em)));
  $("recorded").textContent="Situação registrada em "+when+" (horário de Brasília). Consulta automática a cada 30 segundos.";
  if(focusId)team.querySelector('[data-agent="'+focusId+'"]')?.focus({preventScroll:true});
}
function renderTime(){
  const d=dataRef.current;if(!d)return;
  const mins=Math.max(0,Math.floor((Date.now()-parseTime(d.atualizado_em))/60000));
  let ago;
  if(mins<1)ago="atualizado agora";
  else if(mins<60)ago="atualizado há "+mins+" min";
  else if(mins<1440)ago="atualizado há "+Math.floor(mins/60)+" h";
  else ago="atualizado há "+Math.floor(mins/1440)+" d";
  $("updated").textContent=ago;
}
function measure(){
  const width=root.clientWidth;
  stacked=width<960;
  const stage=document.querySelector(".stage-wrap");
  const w=Math.max(240,Math.round(stage.clientWidth-2));
  const mob=w<700;
  let h;
  if(mob)h=Math.round(clamp(w*2.35,790,1120));
  else if(!stacked){
    const top=stage.getBoundingClientRect().top+window.scrollY;
    const bar=document.querySelector(".stage-bar").offsetHeight;
    h=Math.round(clamp(window.innerHeight-top-bar-16-$("usage").offsetHeight-12,420,1240));
  }else h=Math.round(clamp(w*.75,570,1000));
  if(!dataRef.current)return;
  canvas.hidden=false;$("loading").hidden=true;
  if(stopScene&&w===cw&&h===ch&&mob===mobile)return;
  if(stopScene)stopScene();
  cw=w;ch=h;mobile=mob;
  canvas.style.height=ch+"px";
  stopScene=startScene();
}
function applyData(raw){
  const d=normalize(raw), serialized=JSON.stringify(d);
  if(serialized===lastData)return;
  lastData=serialized;dataRef.current=d;
  if(selectedRef.current&&!d.agentes.some(a=>a.id===selectedRef.current))selectedRef.current=null;
  renderPanel();renderTime();measure();
}
function connection(state,message){
  $("sync").dataset.state=state;
  $("sync-state").textContent=state==="online"?"Conectado":state==="offline"?"Sem conexão":"Falha ao atualizar";
  const note=$("connection-note");
  note.hidden=!message;note.textContent=message||"";
}

const USAGE_KEY="sb_publishable_jECr2uAxOdUmm2QQRDlX0g_7I_gyTF-";
const USAGE_URL="https://ascgsuslggagznjaeurk.supabase.co/rest/v1/uso_ias?select=fonte,dados,atualizado_em";
const usageCards=[
  {id:"claude",name:"Claude",keys:["5h","semana","semana_fable"]},
  {id:"chatgpt",name:"ChatGPT / Codex",keys:["5h","semana"]},
  {id:"kimi",name:"Kimi",keys:["5h","mes","semana"]},
  {id:"grok_cli",name:"Grok",keys:["semana"]}
];
const usagePeriods={"5h":"5 h",semana:"semana",semana_fable:"Fable/sem.",mes:"mês"};
let usagePolling=false;
function usageDate(v){
  if(!v||typeof v!=="string")return "—";
  if(!/^\d{4}-\d{2}-\d{2}/.test(v))return /^(?:[a-z]{3} )?\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/i.test(v)?v:"—";
  const d=new Date(v);
  if(!Number.isFinite(d.getTime()))return "—";
  return new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d).replace(",","");
}
function renderUsage(rows,failed=false){
  const list=Array.isArray(rows)?rows:[];
  const pc=list.find(r=>r&&r.fonte==="pc");
  const bot=list.find(r=>r&&r.fonte==="grok_bot");
  const data=pc?.dados&&typeof pc.dados==="object"?pc.dados:{};
  const cli=data.grok_cli;
  const grok=Number.isFinite(cli?.uso_semana_pct)&&cli.percentual_limite_disponivel!==false?cli:bot?.dados;
  const fragment=document.createDocumentFragment();
  for(const c of usageCards){
    const d=(!failed&&(c.id==="grok_cli"?grok:data[c.id]))||{};
    const card=el("div","usage-card");card.dataset.usage=c.id;
    card.append(el("h3","",c.name));
    if(c.id==="grok_cli")card.title="Limite compartilhado entre Grok Bot e Grok CLI";
    const available=c.id==="chatgpt"||c.id==="grok_cli"||d.percentual_limite_disponivel===true;
    const valid=failed||!available?[]:c.keys.filter(k=>Number.isFinite(d["uso_"+k+"_pct"]));
    if(!valid.length)card.append(el("div","usage-empty","sem leitura"));
    for(const k of valid){
      const pct=Math.max(0,Math.min(100,d["uso_"+k+"_pct"]));
      const text=pct.toLocaleString("pt-BR")+"%";
      const row=el("div","usage-row"+(pct>80?" usage-high":""));
      const reset=d["reset_"+k];
      row.title=(k==="semana_fable"?"Claude — semana (Fable)":c.name+" — "+usagePeriods[k])+": "+text+(reset?" · reinicia em "+usageDate(reset):"");
      const track=el("span","usage-track"),fill=el("span","usage-fill");
      fill.style.width=pct+"%";track.append(fill);
      track.setAttribute("role","meter");
      track.setAttribute("aria-label",c.name+" — "+usagePeriods[k]);
      track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");
      track.setAttribute("aria-valuenow",String(pct));
      row.append(el("span","usage-window",usagePeriods[k]),track,el("b","usage-value",text));
      card.append(row);
    }
    fragment.append(card);
  }
  $("usage-grid").replaceChildren(fragment);
  const stamp=pc?.atualizado_em||bot?.atualizado_em;
  const time=$("usage-time");
  if(failed||!stamp)time.textContent="sem leitura";
  else{
    let label="Última leitura: "+usageDate(stamp);
    const ms=Date.parse(stamp);
    if(Number.isFinite(ms)&&Date.now()-ms>45*60*1000)label+=" (leitura antiga)";
    time.textContent=label;
    time.title="Horário de Brasília. A coleta ocorre a cada 15 minutos.";
  }
  $("usage").dataset.state=failed?"error":"ok";
}
async function refreshUsage(){
  if(usagePolling)return;
  usagePolling=true;
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),10000);
  try{
    const r=await fetch(USAGE_URL,{headers:{apikey:USAGE_KEY,Authorization:"Bearer "+USAGE_KEY},cache:"no-store",credentials:"omit",signal:ctrl.signal});
    if(!r.ok)throw new Error("HTTP "+r.status);
    const rows=await r.json();
    if(!Array.isArray(rows)||!rows.some(x=>x&&(x.fonte==="pc"||x.fonte==="grok_bot")))throw new Error("Sem leitura");
    renderUsage(rows);
  }catch(e){
    renderUsage([],true);
  }finally{
    clearTimeout(timer);usagePolling=false;
  }
}

async function poll(){
  refreshUsage();
  if(polling)return;
  polling=true;
  const ctrl=new AbortController();
  const timeout=setTimeout(()=>ctrl.abort(),12000);
  try{
    const url=new URL("./status.json",location.href);
    url.searchParams.set("t",Date.now()+"-"+(++sequence));
    const r=await fetch(url,{cache:"no-store",signal:ctrl.signal});
    if(!r.ok)throw new Error("HTTP "+r.status);
    const raw=await r.json();
    applyData(raw);
    try{localStorage.setItem(STORAGE,JSON.stringify(raw));}catch(e){}
    if(r.headers.get("X-Escritorio-Offline")==="1")connection("offline","Sem conexão. Mostrando a última situação salva.");
    else connection("online","");
  }catch(e){
    const offline=!navigator.onLine;
    connection(offline?"offline":"error",(offline?"Sem conexão.":"Não foi possível buscar a situação atual.")+(dataRef.current?" Mostrando a última situação salva. ":" ")+"Nova tentativa em até 30 segundos.");
    if(!dataRef.current)$("loading").textContent="Não foi possível carregar o escritório. Tente novamente com conexão.";
  }finally{
    clearTimeout(timeout);polling=false;renderTime();
  }
}
function schedule(){
  clearTimeout(pollTimer);
  pollTimer=setInterval(()=>poll(),30000);
}
function updatePause(){
  $("pause").textContent=pausedRef.current?"Retomar animação":"Pausar animação";
  $("pause").setAttribute("aria-pressed",String(pausedRef.current));
}
$("pause").addEventListener("click",()=>{pausedRef.current=!pausedRef.current;updatePause();});
$("refresh").addEventListener("click",()=>{poll();schedule();});
canvas.addEventListener("click",onClick);
let installEvent=null;
window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();installEvent=e;$("install").hidden=false;
});
$("install").addEventListener("click",async()=>{
  if(!installEvent)return;
  const e=installEvent;installEvent=null;$("install").hidden=true;
  await e.prompt();await e.userChoice;
});
window.addEventListener("appinstalled",()=>{installEvent=null;$("install").hidden=true;});
window.addEventListener("online",()=>poll());
window.addEventListener("offline",()=>{renderUsage([],true);connection("offline","Sem conexão. Mostrando a última situação salva.");});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){poll();schedule();checkShell();}});
setInterval(renderTime,10000);

let registration=null, hadController=false, reloading=false;
function checkShell(){if(registration&&navigator.onLine)registration.update().catch(()=>{});}
if("serviceWorker" in navigator){
  hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange",()=>{
    if(hadController&&!reloading){reloading=true;location.reload();}
    hadController=true;
  });
  window.addEventListener("load",()=>{
    navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(r=>{
      registration=r;
      setInterval(checkShell,5*60*1000);
    }).catch(()=>{});
  });
}
updatePause();
try{
  const saved=localStorage.getItem(STORAGE);
  if(saved)applyData(JSON.parse(saved));
}catch(e){}
new ResizeObserver(()=>measure()).observe(root);
new ResizeObserver(()=>measure()).observe($("usage"));
window.addEventListener("resize",measure);
poll();schedule();

})();
