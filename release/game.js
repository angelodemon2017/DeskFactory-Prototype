(() => {
  // src/view/placeholders.js
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  function circ(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  function text(ctx, s, x, y, size, color, align = "center", weight = "700") {
    ctx.font = `${weight} ${size}px sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(s, x, y);
  }
  function poly(ctx, pts, fill, stroke, lw = 2) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  var SKIN = ["#f1c9a5", "#c98f66", "#8d5a3b"];
  var HAIR = ["#3b2a20", "#d8b25a", "#1c1c1c"];
  var DRAWERS = {
    bgRoom(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#2b3340");
      g.addColorStop(1, "#3d4757");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      [[40, 90], [900, 90]].forEach(([x, y]) => {
        rr(ctx, x, y, 340, 240, 6, "#1a2029", "#566175", 6);
        ctx.fillStyle = "#e9a85a22";
        ctx.fillRect(x + 6, y + 6, 328, 228);
        ctx.fillStyle = "#10151c";
        for (let i = 0; i < 5; i++) ctx.fillRect(x + 20 + i * 62, y + 120 - i % 3 * 25, 44, 114 + i % 3 * 25);
        ctx.fillRect(x + 250, y + 40, 20, 80);
        ctx.fillStyle = "#566175";
        ctx.fillRect(x + 6, y + 120, 328, 4);
      });
      rr(ctx, 440, 60, 400, 70, 8, "#222a35", "#566175", 3);
      text(ctx, "\u041E\u0422\u0414\u0415\u041B \u041A\u0410\u0414\u0420\u041E\u0412 \u0418 \u041F\u041E\u0421\u0422\u0410\u0412\u041E\u041A", 640, 95, 28, "#c9d3e0");
      ctx.fillStyle = "#ffffff0d";
      ctx.fillRect(0, 330, w, 6);
    },
    deskTop(ctx, w, h) {
      ctx.fillStyle = "#6b4a2e";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#4a3220";
      ctx.fillRect(0, 0, w, 22);
      ctx.fillStyle = "#8a6240";
      ctx.fillRect(0, 22, w, 3);
      ctx.strokeStyle = "#5a3e26";
      ctx.lineWidth = 1;
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 30 + i * 12);
        ctx.lineTo(w, 34 + i * 12 + i % 3);
        ctx.stroke();
      }
      rr(ctx, 215, 40, 830, 290, 10, "#2f3b2f", "#1f281f", 3);
      rr(ctx, 1065, 40, 190, 290, 10, "#3b2a1b", "#2a1d12", 3);
      rr(ctx, 25, 100, 160, 200, 10, "#58402a", "#2a1d12", 2);
    },
    rulebook(ctx, w, h) {
      rr(ctx, 4, 4, w - 8, h - 8, 6, "#7a2e2e", "#2a0e0e", 3);
      ctx.fillStyle = "#4e1a1a";
      ctx.fillRect(4, 4, 12, h - 8);
      rr(ctx, 26, 30, w - 44, 50, 4, "#e8d9a0");
      text(ctx, "\u041F\u0420\u0410\u0412\u0418\u041B\u0410", w / 2 + 6, 55, 13, "#4e1a1a");
      text(ctx, "\u043D\u0430\u0436\u043C\u0438", w / 2 + 6, 112, 12, "#e8d9a0", "center", "400");
    },
    bgSummary(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#1d232c");
      g.addColorStop(1, "#2d3644");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff08";
      for (let i = 0; i < 20; i++) ctx.fillRect(i * 70, 0, 2, h);
    },
    panelPaper(ctx, w, h) {
      rr(ctx, 8, 8, w - 16, h - 16, 8, "#f3ecd8", "#b7a98a", 4);
      ctx.fillStyle = "#d9cfb3";
      ctx.fillRect(28, 62, w - 56, 3);
    },
    doc(ctx, w, h, i, spec, key) {
      const t = key.replace("doc_", "");
      const band = { passport: "#5c2a20", resume: "#3a4a32", health: "#3a4030", serial: "#3a3530", order: "#5a4a28", cert: "#3a4a32", techsheet: "#5a3a20", statement: "#3a3530", timesheet: "#3a3530" }[t] || "#3a3530";
      ctx.fillStyle = "#e4d2ae";
      ctx.fillRect(0, 0, w, h);
      const img = ctx.getImageData(0, 0, w, h);
      for (let p = 0; p < img.data.length; p += 4) {
        const n = Math.random() * 16 | 0;
        img.data[p] -= n;
        img.data[p + 1] -= n;
        img.data[p + 2] -= n * 0.7;
      }
      ctx.putImageData(img, 0, 0);
      ctx.strokeStyle = "#4a3a28";
      ctx.lineWidth = 3;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
      ctx.strokeStyle = "#b89a5a";
      ctx.lineWidth = 1;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = band;
      ctx.fillRect(3, 3, w - 6, 28);
      ctx.fillStyle = "#c4b07a33";
      ctx.fillRect(3, 31, w - 6, 2);
      ctx.strokeStyle = "#cbb892";
      ctx.lineWidth = 1;
      for (let y = 70; y < h - 10; y += 28) {
        ctx.beginPath();
        ctx.moveTo(12, y);
        ctx.lineTo(w - 12, y);
        ctx.stroke();
      }
      circ(ctx, 12, 16, 3, "#d8c49a", "#4a3a28");
      circ(ctx, w - 12, 16, 3, "#d8c49a", "#4a3a28");
    },
    stamp(ctx, w, h, i, spec, key) {
      const k = key.replace("stamp_", "");
      const c = { approve: ["#2a4a2a", "#9ecb7a", "\u041E\u0414\u041E\u0411\u0420\u0418\u0422\u042C"], reject: ["#5c2a20", "#e07a6a", "\u041E\u0422\u041A\u0410\u0417\u0410\u0422\u042C"], replace: ["#5a4a20", "#e0b020", "\u0417\u0410\u041C\u0415\u041D\u0418\u0422\u042C"] }[k];
      rr(ctx, 2, 2, w - 4, h - 4, 4, "#2a261f", "#8a7a58", 2);
      rr(ctx, 7, 7, w - 14, h - 14, 3, c[0], "#1a1814", 2);
      [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]].forEach(([x, y]) => circ(ctx, x, y, 2.2, "#8a7a58"));
      ctx.font = '700 18px "Trebuchet MS", sans-serif';
      ctx.fillStyle = c[1];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c[2], w / 2, h / 2 + 1);
    },
    stampmark(ctx, w, h, i, spec, key) {
      const k = key.replace("stampmark_", "");
      const c = { approve: ["#2a4a2a", "\u041E\u0414\u041E\u0411\u0420\u0415\u041D\u041E"], reject: ["#5c2a20", "\u041E\u0422\u041A\u0410\u0417\u0410\u041D\u041E"], replace: ["#5a4a20", "\u0417\u0410\u041C\u0415\u041D\u0410"] }[k];
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.12);
      ctx.translate(-w / 2, -h / 2);
      rr(ctx, 8, 10, w - 16, h - 20, 4, "#ffffff00", c[0], 5);
      ctx.font = '700 34px "Trebuchet MS", sans-serif';
      ctx.fillStyle = c[0];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c[1], w / 2, h / 2);
      ctx.restore();
    },
    icon(ctx, w, h, i, spec, key) {
      const k = key.replace("icon_", "");
      if (k === "money") {
        circ(ctx, 16, 16, 13, "#b89a5a", "#5a4a28");
        text(ctx, "$", 16, 17, 18, "#2a2418");
      }
      if (k === "morale") {
        circ(ctx, 16, 16, 13, "#8a7a58", "#3a3530");
        circ(ctx, 11, 13, 1.8, "#1c1a16");
        circ(ctx, 21, 13, 1.8, "#1c1a16");
        ctx.beginPath();
        ctx.arc(16, 18, 6, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.strokeStyle = "#1c1a16";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      if (k === "output") {
        circ(ctx, 16, 16, 10, "#6a5a3e", "#3a3530");
        circ(ctx, 16, 16, 3.5, "#1c1a16");
        for (let a = 0; a < 8; a++) {
          const r = a * Math.PI / 4;
          ctx.fillStyle = "#b89a5a";
          ctx.fillRect(16 + Math.cos(r) * 11 - 2.5, 16 + Math.sin(r) * 11 - 2.5, 5, 5);
        }
      }
    },
    // ---------- слои персонажа ----------
    // Тело 220x300. Шея ~y=80, пол = низ кадра. Кадр 1 — лёгкое «дыхание» (сдвиг на 3 px).
    body(ctx, w, h, i, spec) {
      const b = i ? 3 : 0;
      const kind = spec.args.kind;
      if (kind === "human") {
        rr(ctx, 74, 200, 30, 100, 8, "#4a4f5a");
        rr(ctx, 116, 200, 30, 100, 8, "#4a4f5a");
        rr(ctx, 62, 80 + b, 96, 130, 16, "#8a8f98");
        rr(ctx, 38, 88 + b, 22, 110, 10, "#8a8f98");
        rr(ctx, 160, 88 + b, 22, 110, 10, "#8a8f98");
        circ(ctx, 49, 202 + b, 12, SKIN[0]);
        circ(ctx, 171, 202 + b, 12, SKIN[0]);
        rr(ctx, 100, 62 + b, 20, 24, 4, SKIN[0]);
      } else if (kind === "android") {
        rr(ctx, 78, 205, 24, 95, 10, "#cfd8e3", "#8a97a8");
        rr(ctx, 118, 205, 24, 95, 10, "#cfd8e3", "#8a97a8");
        circ(ctx, 90, 205, 9, "#9aa8ba");
        circ(ctx, 130, 205, 9, "#9aa8ba");
        rr(ctx, 66, 80 + b, 88, 128, 18, "#e8eef5", "#8a97a8");
        ctx.strokeStyle = "#b6c2d1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(110, 90 + b);
        ctx.lineTo(110, 205 + b);
        ctx.stroke();
        circ(ctx, 110, 130 + b, 8, "#4de1ff");
        rr(ctx, 46, 88 + b, 16, 110, 8, "#cfd8e3", "#8a97a8");
        rr(ctx, 158, 88 + b, 16, 110, 8, "#cfd8e3", "#8a97a8");
        circ(ctx, 54, 200 + b, 9, "#9aa8ba");
        circ(ctx, 166, 200 + b, 9, "#9aa8ba");
        rr(ctx, 102, 64 + b, 16, 24, 4, "#9aa8ba");
      } else {
        rr(ctx, 66, 205, 36, 95, 6, "#4a525c", "#2a2f36");
        rr(ctx, 118, 205, 36, 95, 6, "#4a525c", "#2a2f36");
        rr(ctx, 46, 84 + b, 128, 126, 8, "#6b7480", "#2a2f36", 3);
        [[58, 96], [162, 96], [58, 196], [162, 196]].forEach(([x, y]) => circ(ctx, x, y + b, 4, "#9aa5b3"));
        rr(ctx, 14, 92 + b, 28, 100, 6, "#59626d", "#2a2f36");
        rr(ctx, 178, 92 + b, 28, 100, 6, "#59626d", "#2a2f36");
        rr(ctx, 12, 192 + b, 32, 22, 4, "#9aa5b3");
        rr(ctx, 176, 192 + b, 32, 22, 4, "#9aa5b3");
        rr(ctx, 96, 64 + b, 28, 26, 4, "#4a525c");
      }
    },
    clothes(ctx, w, h, i, spec) {
      const b = i ? 3 : 0;
      const id = spec.args.id;
      if (id === "human_0") {
        rr(ctx, 74, 200, 30, 90, 6, "#2f5d9e");
        rr(ctx, 116, 200, 30, 90, 6, "#2f5d9e");
        rr(ctx, 70, 130 + b, 80, 82, 6, "#2f5d9e");
        rr(ctx, 76, 82 + b, 12, 56, 3, "#2f5d9e");
        rr(ctx, 132, 82 + b, 12, 56, 3, "#2f5d9e");
        rr(ctx, 90, 150 + b, 40, 26, 3, "#244a80");
      } else if (id === "human_1") {
        rr(ctx, 74, 200, 30, 90, 6, "#262833");
        rr(ctx, 116, 200, 30, 90, 6, "#262833");
        rr(ctx, 60, 80 + b, 100, 132, 14, "#2b2d38");
        rr(ctx, 36, 88 + b, 24, 112, 10, "#2b2d38");
        rr(ctx, 160, 88 + b, 24, 112, 10, "#2b2d38");
        ctx.fillStyle = "#f2f2f2";
        ctx.beginPath();
        ctx.moveTo(98, 82 + b);
        ctx.lineTo(122, 82 + b);
        ctx.lineTo(110, 140 + b);
        ctx.fill();
        ctx.fillStyle = "#b3262e";
        ctx.fillRect(106, 96 + b, 8, 50);
      } else if (id === "human_2") {
        rr(ctx, 74, 200, 30, 90, 6, "#5a6070");
        rr(ctx, 116, 200, 30, 90, 6, "#5a6070");
        rr(ctx, 58, 78 + b, 104, 130, 18, "#d9792b");
        rr(ctx, 34, 86 + b, 26, 112, 12, "#d9792b");
        rr(ctx, 160, 86 + b, 26, 112, 12, "#d9792b");
        rr(ctx, 88, 160 + b, 44, 30, 6, "#bf6620");
      } else if (id === "android_0") {
        rr(ctx, 64, 82 + b, 92, 126, 14, "#e8c21c");
        rr(ctx, 74, 100 + b, 72, 10, 2, "#ffffffcc");
        rr(ctx, 74, 160 + b, 72, 10, 2, "#ffffffcc");
        rr(ctx, 104, 82 + b, 12, 126, 2, "#8a7410");
      } else {
        rr(ctx, 46, 168 + b, 128, 26, 4, "#e8a21c");
        ctx.fillStyle = "#222";
        for (let x = 52; x < 170; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x, 194 + b);
          ctx.lineTo(x + 12, 168 + b);
          ctx.lineTo(x + 24, 168 + b);
          ctx.lineTo(x + 12, 194 + b);
          ctx.fill();
        }
        rr(ctx, 90, 110 + b, 40, 30, 3, "#d8dde3", "#2a2f36");
        text(ctx, "07", 110, 126 + b, 18, "#222");
      }
    },
    head(ctx, w, h, i, spec) {
      const id = spec.args.id;
      const [kind, vs] = id.split("_");
      const v = Number(vs);
      const talk = i === 1;
      if (kind === "human") {
        ctx.fillStyle = HAIR[v];
        if (v === 1) rr(ctx, 18, 24, 84, 78, 30, HAIR[v]);
        ctx.beginPath();
        ctx.ellipse(60, 64, 38, 46, 0, 0, Math.PI * 2);
        ctx.fillStyle = SKIN[v];
        ctx.fill();
        if (v !== 2) {
          ctx.beginPath();
          ctx.ellipse(60, 40, 40, 24, 0, Math.PI, 0);
          ctx.fillStyle = HAIR[v];
          ctx.fill();
        } else {
          ctx.fillStyle = HAIR[v];
          ctx.beginPath();
          ctx.ellipse(60, 92, 26, 14, 0, 0, Math.PI);
          ctx.fill();
        }
        circ(ctx, 46, 62, 4, "#222");
        circ(ctx, 74, 62, 4, "#222");
        ctx.strokeStyle = "#222";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, 52);
        ctx.lineTo(52, 50);
        ctx.moveTo(68, 50);
        ctx.lineTo(80, 52);
        ctx.stroke();
        if (talk) {
          ctx.beginPath();
          ctx.ellipse(60, 86, 9, 7, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#7a2a2a";
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(50, 86);
          ctx.lineTo(70, 86);
          ctx.stroke();
        }
      } else if (kind === "android") {
        ctx.beginPath();
        ctx.ellipse(60, 62, 38, 46, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#eef3f8";
        ctx.fill();
        ctx.strokeStyle = "#8a97a8";
        ctx.lineWidth = 3;
        ctx.stroke();
        rr(ctx, 30, 46, 60, 26, 13, "#111");
        const glow = v ? "#ff4dd2" : "#4de1ff";
        circ(ctx, 48, 59, 6, glow);
        circ(ctx, 72, 59, 6, glow);
        circ(ctx, 21, 64, 6, "#9aa8ba");
        circ(ctx, 99, 64, 6, "#9aa8ba");
        rr(ctx, 46, talk ? 84 : 88, 28, talk ? 10 : 4, 3, glow);
      } else {
        rr(ctx, 22, 20, 76, 84, 10, "#7c8794", "#2a2f36", 3);
        ctx.strokeStyle = "#2a2f36";
        ctx.lineWidth = 3;
        if (v === 0) {
          ctx.beginPath();
          ctx.moveTo(60, 20);
          ctx.lineTo(60, 4);
          ctx.stroke();
          circ(ctx, 60, 4, 4, "#e84a4a");
        } else {
          circ(ctx, 28, 24, 5, "#9aa5b3", "#2a2f36");
          circ(ctx, 92, 24, 5, "#9aa5b3", "#2a2f36");
        }
        rr(ctx, 32, 44, 22, 12, 3, "#ffb347");
        rr(ctx, 66, 44, 22, 12, 3, "#ffb347");
        ctx.fillStyle = "#2a2f36";
        for (let k = 0; k < 4; k++) ctx.fillRect(38 + k * 11, talk ? 78 : 72, 6, talk ? 20 : 14);
      }
    },
    bgBooth(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#6d7578";
      ctx.fillRect(0, 0, w, h);
      ctx.clearRect(456, 107, 571, 332);
      ctx.fillStyle = "#c5c0b0";
      ctx.fillRect(0, 470, w, 250);
      text(ctx, "\u0431\u0443\u0434\u043A\u0430 (\u0437\u0430\u0433\u043B\u0443\u0448\u043A\u0430)", 200, 600, 16, "#333");
    },
    bgWall(ctx, w, h) {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#3a4246");
      g.addColorStop(1, "#1e2224");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#5a6266";
      ctx.lineWidth = 3;
      for (let x = 80; x < w; x += 240) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 560);
        ctx.stroke();
      }
      ctx.fillStyle = "#c49628";
      for (let x = 0; x < w; x += 40) ctx.fillRect(x, 560, 20, 24);
      ctx.fillStyle = "#111";
      for (let x = 20; x < w; x += 40) ctx.fillRect(x, 560, 20, 24);
    },
    charBody(ctx, w, h, i, spec, key) {
      const id = String(spec.args && spec.args.id || key || "").replace(/^char_/, "");
      ctx.clearRect(0, 0, w, h);
      const draw = CHAR_PLACEHOLDERS[id] || CHAR_PLACEHOLDERS.human_man;
      draw(ctx);
    },
    generic(ctx, w, h, i, spec, key) {
      rr(ctx, 1, 1, w - 2, h - 2, 4, "#ff00ff55", "#ff00ff", 2);
      text(ctx, key, w / 2, h / 2, 14, "#fff");
    }
  };
  var CHAR_PLACEHOLDERS = {
    human_woman(ctx) {
      const skin = "#e6b594", hair = "#2a1a12", vest = "#1f6f7a", shirt = "#d8d2c8", pants = "#2c3a42";
      rr(ctx, 68, 300, 28, 260, 8, pants, "#1a2428");
      rr(ctx, 108, 300, 28, 260, 8, pants, "#1a2428");
      rr(ctx, 62, 545, 38, 30, 4, "#1a1a1a");
      rr(ctx, 104, 545, 38, 30, 4, "#1a1a1a");
      rr(ctx, 58, 145, 88, 170, 16, vest, "#14494f");
      rr(ctx, 72, 150, 60, 80, 8, shirt);
      rr(ctx, 60, 295, 84, 23, 3, "#c9a24a", "#6a5418", 1);
      rr(ctx, 28, 155, 34, 125, 10, shirt, "#b5afa6");
      rr(ctx, 142, 155, 34, 95, 10, shirt, "#b5afa6");
      circ(ctx, 42, 284, 16, skin, "#c49274");
      circ(ctx, 166, 257, 16, skin, "#c49274");
      rr(ctx, 150, 220, 46, 70, 4, "#1c1c1e", "#0a0a0a");
      rr(ctx, 155, 226, 36, 50, 2, "#7ec8e8");
      rr(ctx, 90, 128, 24, 27, 4, skin);
      circ(ctx, 102, 80, 38, skin, "#c49274");
      ctx.beginPath();
      ctx.ellipse(148, 135, 20, 65, 0, 0, Math.PI * 2);
      ctx.fillStyle = hair;
      ctx.fill();
      poly(ctx, [[70, 50], [64, 28], [100, 22], [140, 30], [138, 70], [70, 70]], hair);
      circ(ctx, 90, 74, 6, "#2a1a12");
      circ(ctx, 120, 74, 6, "#2a1a12");
      ctx.beginPath();
      ctx.arc(104, 100, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = "#8a4a40";
      ctx.lineWidth = 2;
      ctx.stroke();
      rr(ctx, 78, 150, 14, 150, 2, "#14494f");
      rr(ctx, 112, 150, 14, 150, 2, "#14494f");
    },
    human_man(ctx) {
      const skin = "#c48a5c", hair = "#1c120c", jacket = "#b4531e", pants = "#3a332c";
      rr(ctx, 66, 305, 32, 255, 8, pants, "#2a241e");
      rr(ctx, 106, 305, 32, 255, 8, pants, "#2a241e");
      rr(ctx, 58, 548, 46, 28, 4, "#2a2018");
      rr(ctx, 100, 548, 46, 28, 4, "#2a2018");
      rr(ctx, 50, 148, 104, 172, 14, jacket, "#7a3410");
      poly(ctx, [[100, 155], [118, 155], [108, 250]], "#f0e6d0");
      rr(ctx, 96, 200, 16, 60, 2, "#2a1a10");
      rr(ctx, 18, 158, 38, 142, 12, jacket, "#7a3410");
      rr(ctx, 148, 158, 38, 122, 12, jacket, "#7a3410");
      circ(ctx, 37, 309, 20, skin, "#a07048");
      circ(ctx, 169, 289, 20, skin, "#a07048");
      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 3;
      for (const r of [14, 10, 6]) {
        ctx.beginPath();
        ctx.arc(28, 300, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(20, 310);
      ctx.lineTo(10, 400);
      ctx.lineTo(16, 500);
      ctx.lineWidth = 4;
      ctx.stroke();
      rr(ctx, 88, 128, 28, 32, 4, skin);
      circ(ctx, 102, 77, 44, skin, "#a07048");
      poly(ctx, [[60, 60], [58, 30], [80, 16], [122, 16], [146, 32], [144, 62], [60, 62]], hair);
      ctx.beginPath();
      ctx.ellipse(102, 124, 31, 24, 0, 0, Math.PI * 2);
      ctx.fillStyle = hair;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(102, 90, 38, 0.05 * Math.PI, 0.95 * Math.PI);
      ctx.fillStyle = hair;
      ctx.fill();
      circ(ctx, 87, 71, 7, "#f5e6d6");
      circ(ctx, 119, 71, 7, "#f5e6d6");
      circ(ctx, 87, 71, 3, "#1c120c");
      circ(ctx, 119, 71, 3, "#1c120c");
      ctx.strokeStyle = hair;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(78, 62);
      ctx.lineTo(96, 60);
      ctx.moveTo(110, 60);
      ctx.lineTo(128, 62);
      ctx.stroke();
    },
    robot(ctx) {
      const body = "#6d747c", dark = "#2c3036", light = "#9aa3ac", visor = "#e8c04a", accent = "#c45c20";
      rr(ctx, 64, 330, 32, 190, 4, body, dark, 3);
      rr(ctx, 108, 330, 32, 190, 4, body, dark, 3);
      rr(ctx, 58, 515, 44, 40, 4, dark, "#111");
      rr(ctx, 102, 515, 44, 40, 4, dark, "#111");
      rr(ctx, 58, 300, 88, 45, 4, body, dark, 3);
      rr(ctx, 54, 150, 96, 155, 6, body, dark, 3);
      rr(ctx, 68, 168, 68, 82, 4, light, dark);
      [[74, 176], [128, 176], [74, 238], [128, 238], [102, 206]].forEach(([x, y]) => circ(ctx, x, y, 4, dark));
      circ(ctx, 95, 267, 7, "#3dca6a");
      circ(ctx, 117, 267, 7, accent);
      rr(ctx, 18, 160, 36, 120, 4, body, dark, 3);
      rr(ctx, 16, 275, 40, 35, 4, light, dark);
      rr(ctx, 150, 160, 36, 90, 4, body, dark, 3);
      rr(ctx, 148, 245, 42, 30, 4, dark);
      poly(ctx, [[150, 275], [146, 340], [158, 340], [162, 275]], light, dark);
      poly(ctx, [[176, 275], [180, 340], [192, 340], [188, 275]], light, dark);
      rr(ctx, 86, 128, 32, 27, 3, dark, "#111");
      rr(ctx, 58, 18, 88, 112, 6, body, dark, 3);
      rr(ctx, 68, 48, 68, 40, 4, "#111");
      rr(ctx, 72, 52, 60, 32, 3, visor);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(102, 18);
      ctx.lineTo(102, 2);
      ctx.stroke();
      circ(ctx, 102, 7, 8, accent);
      circ(ctx, 58, 66, 6, light, dark);
      circ(ctx, 146, 66, 6, light, dark);
    },
    cyborg(ctx) {
      const skin = "#d2a07a", hair = "#1a1a1a", coat = "#1c2230", metal = "#8a97a4", glow = "#4de1ff";
      rr(ctx, 70, 330, 28, 230, 8, "#151820");
      rr(ctx, 108, 330, 28, 230, 8, "#151820");
      rr(ctx, 64, 550, 38, 26, 4, "#0a0a0a");
      rr(ctx, 104, 550, 40, 26, 4, "#0a0a0a");
      poly(ctx, [[40, 150], [50, 145], [154, 145], [168, 150], [186, 560], [150, 560], [130, 330], [74, 330], [54, 560], [16, 560]], coat);
      ctx.strokeStyle = "#0e1218";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(102, 150);
      ctx.lineTo(90, 560);
      ctx.stroke();
      rr(ctx, 80, 150, 44, 130, 4, "#2a3344");
      rr(ctx, 24, 155, 34, 145, 10, coat);
      circ(ctx, 40, 309, 17, skin, "#b88464");
      rr(ctx, 146, 155, 34, 95, 6, metal, "#2c3036");
      rr(ctx, 150, 248, 28, 62, 4, "#5a646e", "#2c3036");
      [152, 160, 168, 174].forEach((x) => {
        ctx.fillStyle = metal;
        ctx.strokeStyle = "#2c3036";
        ctx.lineWidth = 1;
        ctx.fillRect(x, 308, 5, 30);
        ctx.strokeRect(x, 308, 5, 30);
      });
      circ(ctx, 164, 206, 6, glow);
      rr(ctx, 90, 126, 24, 29, 3, skin);
      circ(ctx, 102, 75, 40, skin, "#b88464");
      ctx.beginPath();
      ctx.ellipse(102, 40, 40, 28, 0, Math.PI, 0);
      ctx.fillStyle = hair;
      ctx.fill();
      poly(ctx, [[62, 50], [62, 24], [100, 14], [140, 24], [140, 50]], hair);
      poly(ctx, [[62, 40], [62, 24], [102, 24], [102, 110], [70, 118], [62, 100]], metal);
      circ(ctx, 88, 70, 10, "#0a0a0a");
      circ(ctx, 88, 70, 6, glow);
      circ(ctx, 119, 69, 7, "#f5e6d6", "#2a1a12");
      circ(ctx, 119, 69, 3, "#1a1a1a");
      ctx.strokeStyle = "#c0c8d0";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(88, 70, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(122, 70, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(102, 68);
      ctx.lineTo(108, 68);
      ctx.moveTo(74, 68);
      ctx.lineTo(64, 64);
      ctx.moveTo(136, 68);
      ctx.lineTo(144, 64);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(110, 101, 14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = "#8a4a40";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  function makePlaceholder(scene, key, spec) {
    const fw = spec.frameWidth || spec.width;
    const fh = spec.frameHeight || spec.height;
    const n = spec.type === "sheet" ? spec.frames || 1 : 1;
    const tex = scene.textures.createCanvas(key, fw * n, fh);
    const ctx = tex.getContext();
    const draw = DRAWERS[spec.placeholder] || DRAWERS.generic;
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.translate(i * fw, 0);
      ctx.beginPath();
      ctx.rect(0, 0, fw, fh);
      ctx.clip();
      draw(ctx, fw, fh, i, spec, key);
      ctx.restore();
    }
    if (spec.type === "sheet") for (let i = 0; i < n; i++) tex.add(i, 0, i * fw, 0, fw, fh);
    tex.refresh();
  }

  // src/scenes/BootScene.js
  var BootScene = class extends Phaser.Scene {
    constructor() {
      super("Boot");
    }
    preload() {
      this.add.text(640, 360, "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\u2026", { fontFamily: "sans-serif", fontSize: "28px", color: "#c9d3e0" }).setOrigin(0.5);
      this.load.json("manifest", "assets/manifest.json");
    }
    create() {
      const manifest = this.cache.json.get("manifest");
      this.registry.set("manifest", manifest);
      const seedParam = new URLSearchParams(location.search).get("seed");
      this.registry.set("seed", seedParam ? Number(seedParam) : Math.floor(Math.random() * 1e6));
      this.load.on("loaderror", () => {
      });
      this.load.setPath("");
      for (const [key, spec] of Object.entries(manifest.assets)) {
        const url = manifest.basePath + (spec.file || `${key}.png`);
        if (spec.type === "sheet") this.load.spritesheet(key, url, { frameWidth: spec.frameWidth, frameHeight: spec.frameHeight });
        else this.load.image(key, url);
      }
      this.load.once("complete", () => {
        const real = [], fake = [];
        for (const [key, spec] of Object.entries(manifest.assets)) {
          if (this.textures.exists(key)) {
            real.push(key);
            this.checkFrames(key, spec);
          } else {
            makePlaceholder(this, key, spec);
            fake.push(key);
          }
        }
        console.info(`[assets] \u0438\u0437 PNG: ${real.length}, \u0437\u0430\u0433\u043B\u0443\u0448\u0435\u043A: ${fake.length}`, real.length ? `PNG: ${real.join(", ")}` : "");
        this.scene.start("Menu");
      });
      this.load.start();
    }
    // Предупреждение, если размер/число кадров в PNG не совпадает с manifest.
    checkFrames(key, spec) {
      const tex = this.textures.get(key);
      const src = tex.getSourceImage();
      if (spec.type === "sheet") {
        const expected = spec.frames;
        const got = tex.frameTotal - 1;
        if (got !== expected) console.warn(`[assets] ${key}: \u0432 \u043C\u0430\u043D\u0438\u0444\u0435\u0441\u0442\u0435 ${expected} \u043A\u0430\u0434\u0440\u043E\u0432, \u0432 PNG ${got} (${src.width}x${src.height}, \u043A\u0430\u0434\u0440 ${spec.frameWidth}x${spec.frameHeight})`);
      } else if (src.width !== spec.width || src.height !== spec.height) {
        console.warn(`[assets] ${key}: \u043E\u0436\u0438\u0434\u0430\u043B\u0438 ${spec.width}x${spec.height}, \u0432 PNG ${src.width}x${src.height}`);
      }
    }
  };

  // src/view/Character.js
  var Character = class extends Phaser.GameObjects.Container {
    constructor(scene, x, y, look) {
      super(scene, x, y);
      this.look = look;
      const manifest = scene.registry.get("manifest");
      const layout = manifest.layout;
      const def = look.sprite && manifest.characters?.[look.sprite];
      const key = def?.key || (look.sprite ? `char_${look.sprite}` : null);
      const hasFull = key && scene.textures.exists(key);
      if (hasFull) {
        this.mode = "full";
        this.spriteKey = key;
        this.headRect = def.headRect || null;
        const scale = def && def.scale != null ? def.scale : layout.charScale || 1;
        this.body = scene.add.image(0, 0, key).setOrigin(0.5, 1).setScale(scale);
        this.add(this.body);
        this.startIdleBob();
      } else {
        this.mode = "layers";
        this.body = scene.add.sprite(0, 0, `body_${look.kind}`, 0).setOrigin(0.5, 1);
        this.clothes = scene.add.sprite(0, 0, `clothes_${look.clothes || `${look.kind}_0`}`, 0).setOrigin(0.5, 1);
        this.head = scene.add.sprite(layout.headOffsetX, layout.headOffsetY, `head_${look.head || `${look.kind}_0`}`, 0).setOrigin(0.5, 0.5);
        this.add([this.body, this.clothes, this.head]);
        this.idleFrame = 0;
        this.idleTimer = scene.time.addEvent({
          delay: 500,
          loop: true,
          callback: () => {
            this.idleFrame ^= 1;
            this.body.setFrame(this.idleFrame);
            this.clothes.setFrame(this.idleFrame);
          }
        });
      }
      scene.add.existing(this);
    }
    // Лёгкое дыхание на месте. TODO(animation): заменить на свои кадры простоя.
    startIdleBob() {
      this.idleTween?.stop();
      const base = 1;
      this.idleTween = this.scene.tweens.add({
        targets: this,
        scaleY: base * 1.015,
        scaleX: base * 0.995,
        yoyo: true,
        repeat: -1,
        duration: 700,
        ease: "Sine.inOut"
      });
    }
    stopIdleBob() {
      this.idleTween?.stop();
      this.setScale(1, 1);
    }
    // говорит. Для цельного спрайта — короткое подёргивание; для слоёв — кадры головы.
    // TODO(animation): своя анимация рта/реплики.
    talk(ms = 1800) {
      this.talkTimer?.remove();
      if (this.mode === "full") {
        this.scene.tweens.add({ targets: this, angle: { from: -1.2, to: 1.2 }, duration: 140, yoyo: true, repeat: Math.floor(ms / 280) });
        this.scene.time.delayedCall(ms, () => this.active && this.setAngle(0));
        return;
      }
      this.talkTimer = this.scene.time.addEvent({
        delay: 140,
        repeat: Math.floor(ms / 140),
        callback: () => this.head.setFrame(this.head.frame.name === 0 ? 1 : 0),
        callbackScope: this
      });
      this.scene.time.delayedCall(ms, () => this.head?.active && this.head.setFrame(0));
    }
    destroy(fromScene) {
      this.idleTimer?.remove();
      this.talkTimer?.remove();
      this.idleTween?.stop();
      super.destroy(fromScene);
    }
  };

  // src/game/economy.js
  var ECON = {
    startMoney: 500,
    startMorale: 70,
    startHumans: 6,
    hireHuman: 30,
    buyAndroid: 120,
    buyRobot: 200,
    raiseCost: 60,
    replaceCost: 150,
    bonusCorrect: 15,
    fineMistake: 75,
    lostOpportunity: 40,
    missedQuota: 100,
    outputHuman: 9,
    outputAndroid: 14,
    outputRobot: 22,
    upkeepHuman: 20,
    upkeepAndroid: 10,
    upkeepRobot: 8,
    revenuePerUnit: 3
  };
  var clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  var moraleFactor = (m) => clamp(0.4 + m / 100, 0.5, 1.2);
  var projectedOutput = (s) => Math.round(s.humans * ECON.outputHuman * moraleFactor(s.morale) + s.androids * ECON.outputAndroid + s.robots * ECON.outputRobot);

  // src/game/rules.js
  var TODAY = (day) => 9 + day;
  var fmtDate = (n) => {
    const d = new Date(Date.UTC(2026, 2, n));
    return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  };
  var VOWELS = "\u0430\u043E\u0435\u0438\u0443";
  function mutateName(name, rand) {
    const chars = [...name];
    const idx = chars.map((c, i2) => VOWELS.includes(c.toLowerCase()) ? i2 : -1).filter((i2) => i2 >= 0);
    const i = rand.pick(idx);
    const repl = [...VOWELS].filter((v) => v !== chars[i].toLowerCase());
    chars[i] = rand.pick(repl);
    return chars.join("");
  }
  var names = (v) => Object.values(v.docs).map((d) => d.name).filter(Boolean);
  var RULES = [
    // ---------- день 1: только люди ----------
    {
      id: "sameName",
      kinds: ["human", "request"],
      fromDay: 1,
      toDay: 3,
      text: "\u0418\u043C\u044F \u0432\u043E \u0432\u0441\u0435\u0445 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0445 \u0434\u043E\u043B\u0436\u043D\u043E \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0442\u044C \u0431\u0443\u043A\u0432\u0430 \u0432 \u0431\u0443\u043A\u0432\u0443.",
      check: (v) => {
        const n = names(v);
        const bad = n.find((x) => x !== n[0]);
        return bad ? `\u0438\u043C\u044F \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442: \xAB${n[0]}\xBB \u0438 \xAB${bad}\xBB` : null;
      },
      corrupt: (v, ctx, rand) => {
        const withName = Object.values(v.docs).filter((d2) => d2.name);
        const d = rand.pick(withName);
        d.name = mutateName(d.name, rand);
      }
    },
    {
      id: "adult",
      kinds: ["human"],
      fromDay: 1,
      toDay: 3,
      text: "\u041F\u0440\u0438\u043D\u0438\u043C\u0430\u0435\u043C \u0442\u043E\u043B\u044C\u043A\u043E \u0441\u043E\u0432\u0435\u0440\u0448\u0435\u043D\u043D\u043E\u043B\u0435\u0442\u043D\u0438\u0445: \u0432\u043E\u0437\u0440\u0430\u0441\u0442 18+.",
      check: (v) => v.docs.passport.age < 18 ? `\u0441\u043E\u0438\u0441\u043A\u0430\u0442\u0435\u043B\u044E \u0432\u0441\u0435\u0433\u043E ${v.docs.passport.age}` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.passport.age = rand.int(15, 17);
      }
    },
    {
      id: "health",
      kinds: ["human"],
      fromDay: 1,
      toDay: 3,
      text: "\u041C\u0435\u0434. \u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u0430 \u0441\u0435\u0433\u043E\u0434\u043D\u044F (\u0441\u0440\u043E\u043A \xAB\u0434\u043E\xBB \u043D\u0435 \u0440\u0430\u043D\u044C\u0448\u0435 \u0441\u0435\u0433\u043E\u0434\u043D\u044F\u0448\u043D\u0435\u0439 \u0434\u0430\u0442\u044B).",
      check: (v, ctx) => v.docs.health.until < ctx.today ? `\u0441\u043F\u0440\u0430\u0432\u043A\u0430 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u0430 (\u0434\u043E ${fmtDate(v.docs.health.until)})` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.health.until = ctx.today - rand.int(1, 3);
      }
    },
    {
      id: "absence",
      kinds: ["request"],
      fromDay: 1,
      toDay: 3,
      text: "\u041F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0435 \u2014 \u0442\u043E\u043B\u044C\u043A\u043E \u0435\u0441\u043B\u0438 \u043F\u0440\u043E\u0433\u0443\u043B\u043E\u0432 \u0437\u0430 10 \u0434\u043D\u0435\u0439 \u043D\u0435 \u0431\u043E\u043B\u044C\u0448\u0435 \u043E\u0434\u043D\u043E\u0433\u043E.",
      check: (v) => v.docs.timesheet.absent > 1 ? `\u043F\u0440\u043E\u0433\u0443\u043B\u043E\u0432: ${v.docs.timesheet.absent}` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.timesheet.absent = rand.int(2, 5);
      }
    },
    // ---------- день 2: приходят андроиды ----------
    {
      id: "serial",
      kinds: ["android"],
      fromDay: 2,
      toDay: 3,
      text: "\u0421\u0435\u0440\u0438\u0439\u043D\u044B\u0439 \u2116 \u0432 \u043F\u0430\u0441\u043F\u043E\u0440\u0442\u0435 \u0430\u043D\u0434\u0440\u043E\u0438\u0434\u0430 \u0438 \u0432 \u0437\u0430\u043A\u0430\u0437-\u043D\u0430\u0440\u044F\u0434\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442.",
      check: (v) => v.docs.serial.serial !== v.docs.order.serial ? `\u0441\u0435\u0440\u0438\u0439\u043D\u0438\u043A\u0438 \u0440\u0430\u0437\u043D\u044B\u0435: ${v.docs.serial.serial} \u0438 ${v.docs.order.serial}` : null,
      corrupt: (v, ctx, rand) => {
        const s = v.docs.order.serial;
        const pos = rand.int(s.length - 4, s.length - 1);
        const d = String((Number(s[pos]) + rand.int(1, 8)) % 10);
        v.docs.order.serial = s.slice(0, pos) + d + s.slice(pos + 1);
      }
    },
    {
      id: "cert",
      kinds: ["android", "robot"],
      fromDay: 2,
      toDay: 3,
      text: "\u0421\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0442 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438 \u043D\u0435 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D.",
      check: (v, ctx) => v.docs.cert.until < ctx.today ? `\u0441\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0442 \u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D (\u0434\u043E ${fmtDate(v.docs.cert.until)})` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.cert.until = ctx.today - rand.int(1, 2);
      }
    },
    {
      id: "fw2",
      kinds: ["android"],
      fromDay: 2,
      toDay: 2,
      text: "\u041F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 \u0430\u043D\u0434\u0440\u043E\u0438\u0434\u0430 \u2014 \u043D\u0435 \u043D\u0438\u0436\u0435 2.0.",
      check: (v) => parseFloat(v.docs.cert.firmware) < 2 ? `\u043F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 ${v.docs.cert.firmware} < 2.0` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.cert.firmware = (rand.int(10, 19) / 10).toFixed(1);
      }
    },
    // ---------- день 3: роботы, ужесточение ----------
    {
      id: "fw3",
      kinds: ["android"],
      fromDay: 3,
      toDay: 3,
      text: "\u041F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 \u0430\u043D\u0434\u0440\u043E\u0438\u0434\u0430 \u2014 \u043D\u0435 \u043D\u0438\u0436\u0435 2.5 (\u0441 \u0441\u0435\u0433\u043E\u0434\u043D\u044F\u0448\u043D\u0435\u0433\u043E \u0434\u043D\u044F!).",
      check: (v) => parseFloat(v.docs.cert.firmware) < 2.5 ? `\u043F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 ${v.docs.cert.firmware} < 2.5` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.cert.firmware = (rand.int(20, 24) / 10).toFixed(1);
      }
    },
    {
      id: "grade",
      kinds: ["human"],
      fromDay: 3,
      toDay: 3,
      text: "\u041A \u0441\u0442\u0430\u043D\u043A\u0430\u043C \u0434\u043E\u043F\u0443\u0441\u043A\u0430\u0435\u043C \u043B\u044E\u0434\u0435\u0439 \u0441 \u0440\u0430\u0437\u0440\u044F\u0434\u043E\u043C \u043D\u0435 \u043D\u0438\u0436\u0435 3.",
      check: (v) => v.docs.resume.grade < 3 ? `\u0440\u0430\u0437\u0440\u044F\u0434 ${v.docs.resume.grade}` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.resume.grade = rand.int(1, 2);
      }
    },
    {
      id: "model",
      kinds: ["robot"],
      fromDay: 3,
      toDay: 3,
      text: "\u041C\u043E\u0434\u0435\u043B\u044C \u0432 \u0442\u0435\u0445-\u043B\u0438\u0441\u0442\u0435 \u0440\u043E\u0431\u043E\u0442\u0430 \u0438 \u0432 \u0437\u0430\u043A\u0430\u0437-\u043D\u0430\u0440\u044F\u0434\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442.",
      check: (v) => v.docs.techsheet.model !== v.docs.order.model ? `\u0432 \u0442\u0435\u0445-\u043B\u0438\u0441\u0442\u0435 \xAB${v.docs.techsheet.model}\xBB, \u0432 \u0437\u0430\u043A\u0430\u0437\u0435 \xAB${v.docs.order.model}\xBB` : null,
      corrupt: (v, ctx, rand) => {
        const others = ROBOT_MODELS.filter((m) => m !== v.docs.order.model);
        v.docs.order.model = rand.pick(others);
      }
    },
    {
      id: "volts",
      kinds: ["robot"],
      fromDay: 3,
      toDay: 3,
      text: "\u041D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435 \u043F\u0438\u0442\u0430\u043D\u0438\u044F \u0440\u043E\u0431\u043E\u0442\u0430 \u2014 \u043D\u0435 \u0431\u043E\u043B\u044C\u0448\u0435 380 \u0412 (\u0441\u0435\u0442\u044C \u0446\u0435\u0445\u0430).",
      check: (v) => v.docs.techsheet.volts > 380 ? `${v.docs.techsheet.volts} \u0412 > 380 \u0412` : null,
      corrupt: (v, ctx, rand) => {
        v.docs.techsheet.volts = rand.pick([400, 440, 480]);
      }
    }
  ];
  var ROBOT_MODELS = ["R-7 \u041F\u043E\u0433\u0440\u0443\u0437\u0447\u0438\u043A", "W-2 \u0421\u0432\u0430\u0440\u0449\u0438\u043A", "S-9 \u0421\u0431\u043E\u0440\u0449\u0438\u043A", "P-4 \u0423\u043F\u0430\u043A\u043E\u0432\u0449\u0438\u043A"];
  var activeRules = (day, kind) => RULES.filter((r) => r.fromDay <= day && day <= r.toDay && (!kind || r.kinds.includes(kind)));
  var DAYS = [
    {
      day: 1,
      date: fmtDate(TODAY(1)),
      quota: 76,
      title: "\u0414\u0415\u041D\u042C 1 \xB7 \u041D\u0430\u0431\u043E\u0440",
      memo: "\u0426\u0435\u0445 \u043D\u0435\u0434\u043E\u0443\u043A\u043E\u043C\u043F\u043B\u0435\u043A\u0442\u043E\u0432\u0430\u043D. \u041D\u0443\u0436\u043D\u044B \u043B\u044E\u0434\u0438. \u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0439\u0442\u0435 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B: \u043E\u0448\u0438\u0431\u043A\u0438 \u0441\u0442\u043E\u044F\u0442 \u0434\u0435\u043D\u0435\u0433.",
      howTo: "\u041D\u0430\u0432\u043E\u0434\u0438\u0442\u0435 \u043D\u0430 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442 \u2014 \u043E\u043D \u0443\u0432\u0435\u043B\u0438\u0447\u0438\u0442\u0441\u044F. \u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B \u043C\u043E\u0436\u043D\u043E \u0434\u0432\u0438\u0433\u0430\u0442\u044C \u043C\u044B\u0448\u044C\u044E. \u0421\u0432\u0435\u0440\u044F\u0439\u0442\u0435 \u0441 \u043F\u0440\u0430\u0432\u0438\u043B\u0430\u043C\u0438 \u0438 \u0436\u043C\u0438\u0442\u0435 \u0441\u043F\u0440\u0430\u0432\u0430: \u041E\u0414\u041E\u0411\u0420\u0418\u0422\u042C \u0438\u043B\u0438 \u041E\u0422\u041A\u0410\u0417\u0410\u0422\u042C.",
      mix: { human: 5, request: 1 }
    },
    {
      day: 2,
      date: fmtDate(TODAY(2)),
      quota: 125,
      title: "\u0414\u0415\u041D\u042C 2 \xB7 \xAB\u041F\u0440\u043E\u0433\u0440\u0430\u043C\u043C\u0430 \u044D\u0444\u0444\u0435\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438\xBB",
      memo: "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u043F\u043B\u0430\u043D \u0440\u0430\u0441\u0442\u0451\u0442. \u041F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A \u043F\u0440\u0438\u0441\u044B\u043B\u0430\u0435\u0442 \u0430\u043D\u0434\u0440\u043E\u0438\u0434\u043E\u0432. \u041B\u044E\u0434\u044F\u043C, \u043F\u0440\u043E\u0441\u044F\u0449\u0438\u043C \u043F\u0440\u0438\u0431\u0430\u0432\u043A\u0443, \u0442\u0435\u043F\u0435\u0440\u044C \u043C\u043E\u0436\u043D\u043E \u043F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u0430 \u0434\u0432\u0435\u0440\u044C: \u043A\u043D\u043E\u043F\u043A\u0430 \u0417\u0410\u041C\u0415\u041D\u0418\u0422\u042C (\u0447\u0435\u043B\u043E\u0432\u0435\u043A \u2192 \u0440\u043E\u0431\u043E\u0442, \u2212150$, \u043C\u043E\u0440\u0430\u043B\u044C \u043A\u043E\u043B\u043B\u0435\u043A\u0442\u0438\u0432\u0430 \u043F\u0430\u0434\u0430\u0435\u0442).",
      mix: { human: 3, android: 3, request: 1 }
    },
    {
      day: 3,
      date: fmtDate(TODAY(3)),
      quota: 180,
      title: "\u0414\u0415\u041D\u042C 3 \xB7 \xAB\u0426\u0435\u0445 \u0431\u0443\u0434\u0443\u0449\u0435\u0433\u043E\xBB",
      memo: "\u041F\u0440\u0438\u0445\u043E\u0434\u044F\u0442 \u0440\u043E\u0431\u043E\u0442\u044B. \u0422\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u0438\u044F \u0443\u0436\u0435\u0441\u0442\u043E\u0447\u0435\u043D\u044B. \u041F\u043E \u0446\u0435\u0445\u0443 \u0445\u043E\u0434\u044F\u0442 \u0441\u043B\u0443\u0445\u0438, \u0447\u0442\u043E \xAB\u0437\u0430\u043C\u0435\u043D\u044F\u0442 \u0432\u0441\u0435\u0445\xBB.",
      mix: { human: 2, android: 2, robot: 3, request: 1 }
    }
  ];
  var LAST_DAY = DAYS.length;

  // src/config/part2.js
  var P2 = {
    // ---------- концовки (раунд 3: ответы 2, 4) ----------
    RIOT_DROP_PER_DAY: 20,
    // резкое падение морали за день ≥ этого = сильный бунт (правка Вадима: было 10, поднято ×2)
    RIOT_COUNTS_PASSIVE: false,
    // false: «резкое» = решения игрока за день (стол, увольнения, замены, ступор);
    //        фон смены (скамейка, соседи, дрейф) — это «плавно», бунта не даёт.
    // true:  считать всё падение утро → вечер (жёстче).
    PASSIVE_DROP_CAP: 6,
    // фон смены за день не опускает мораль больше чем на столько
    GAIN_CAP_PER_DAY: 3,
    // мораль за день растёт не больше чем на столько (безделье не лечит)
    ENDING_ORDER: ["riot", "bankrupt", "correct"],
    BANKRUPT_GRACE_DAYS: 1,
    // правка Вадима: после первого вечера в минусе — день на исправление, банкротство только если в минусе и следующим вечером
    // ---------- план (раунд 3: ответ 5) ----------
    PLAN_START: 10,
    // план 1-го дня (pt249u: было 76)
    // Предел плана (pt249u): потенциальный выпуск, если все 36 мест (9 комнат × 4) заняты как минимум андроидами
    // своей профессии, × 1.5. Считается по формуле игры в rooms/tally.js → planCap(); здесь — итог для справки.
    PLAN_CAP_MULT: 1.5,
    PLAN_CAP: 1154,
    // = planCap(); tools/verify_edits.mjs сверяет с формулой
    PLAN_STEP_OVER_OUTPUT: 5,
    // план выполнен → завтра: min(факт + 5, план × 1.5, предел), не ниже прежнего
    PLAN_MAX_GROWTH: 1.5,
    PLAN_TAU: 3,
    // скорость подхода, дни
    PLAN_JITTER: 0.05,
    // ±5 %, детерминированно по сиду; день 1 без разброса
    // ---------- очередь у окна ----------
    QUEUE_MIN: 4,
    QUEUE_MAX: 7,
    QUEUE_GROW_DAYS: 9,
    // длина очереди: 4 → 7 за 9 дней (правка Вадима: −2 в каждый день, было 6 → 9)
    REQUESTS_PER_DAY: 1,
    // люди из штата с просьбой о прибавке
    MIX_TARGET_DAY: 10,
    // к этому дню состав соискателей 33/33/33
    ANDROID_FROM: 1,
    // от какого дня (дробно) начинает расти доля андроидов
    ROBOT_FROM: 2,
    // и роботов
    MIX_CURVE: 0.5,
    // форма кривой: доля = 1/3 × t^MIX_CURVE (0.5 — быстрее в начале)
    BAD_SHARE_START: 0.4,
    // доля посетителей с ошибкой в документах
    BAD_SHARE_END: 0.5,
    BAD_SHARE_DAYS: 10,
    DISGUISE_FROM: 3,
    // маскировка (раунд 2, ответ 9): только вид и фото
    DISGUISE_MAX: 0.25,
    // доля замаскированных к DISGUISE_FROM + DISGUISE_DAYS
    DISGUISE_DAYS: 6,
    TYPE_RULE_FROM: 3,
    // с этого дня на CRT правило «вид = тип в документах» (= DISGUISE_FROM)
    // ---------- правила: день включения (дробно) и плавный ввод ----------
    RULE_UNLOCK: { sameName: 1, adult: 1, health: 1, absence: 1, serial: 2, cert: 2, fw: 2, grade: 3, model: 3, volts: 3, docNum: 4 },
    // docNum — случайное правило номера паспорта (pt249u)
    RULE_RAMP_DAYS: 2,
    // за сколько дней новое правило «набирает вес» среди ошибок в документах
    FW_MIN_START: 2,
    FW_MIN_PER_DAY: 0.25,
    FW_MIN_CAP: 3,
    FW_FROM: 2,
    // минимальная прошивка андроида растёт плавно
    // ---------- люди и мораль ----------
    FIRE_MORALE: -3,
    // уволить
    REPLACE_MORALE: -8,
    // заменить человека роботом (как в части 1)
    REPLACE_COST: 150,
    REPLACE_FROM_DAY: 2,
    BENCH_MOVE_MORALE: -1,
    // снять человека с места на скамейку (раз в день на человека)
    BENCH_MORALE_PER_HUMAN: 0,
    // pt249u: заменено «очками тревоги» (ниже); старое «−2 за каждого на скамейке» выключено
    ANXIETY_LIMIT: 2,
    // очков тревоги больше этого → человек роняет мораль на ANXIETY_MORALE в конце дня
    ANXIETY_LIMIT_PROCRASTINATOR: 3,
    // прокрастинатор начинает тревожиться позже (после 3 дней безделья)
    ANXIETY_MORALE: -1,
    STUPOR_SHARE: 0.5,
    // доля людей, убранных за день, после которой «ступор»
    STUPOR_MORALE: -5,
    STUPOR_OUTPUT: 0.5,
    // выработка людей на следующий день
    DRIFT_MORE_MACHINES: -2,
    // фон: машин больше, чем людей
    DRIFT_MISSED_PLAN: -2,
    // фон: план не выполнен
    START_HUMANS_PLACED: true,
    // стартовые 6 человек сразу на местах
    AUTO_PLACE_HIRES: false,
    // нанятые идут в общий список (скамейку), ставит игрок
    // ---------- профессии (правка Вадима) ----------
    PROF_MATCH: 1.5,
    // профессия = комната: навык работает на 150 % (pt249u: было 2.0)
    PROF_MISMATCH: 0.75,
    // иначе — на 75 % (и в выпуске, и в силе сервисных комнат; pt249u: было 1.0)
    PROCRASTINATOR: "\u041F\u0440\u043E\u043A\u0440\u0430\u0441\u0442\u0438\u043D\u0430\u0442\u043E\u0440",
    // только у людей, совпадения с комнатой не бывает никогда
    PROCRASTINATOR_SHARE: 0.2,
    // доля прокрастинаторов среди людей-соискателей
    START_PROF: "\u041F\u0440\u043E\u043A\u0440\u0430\u0441\u0442\u0438\u043D\u0430\u0442\u043E\u0440",
    START_GRADE: 1,
    // pt249u: стартовый штат — прокрастинаторы 1-го разряда
    ROBOT_REJECT_PENALTY: false,
    // правка Вадима: отказ роботу (даже с верными документами) — без штрафа/упущенной выгоды
    // ---------- экономика ----------
    // pt251u: премии конца дня и правки решений
    BONUS_NO_MISTAKES: 100,
    // день без единой ошибки за столом (и хотя бы одно решение принято)
    BONUS_NO_IDLE: 50,
    // никто не сидит без дела на скамейке (травмированные люди и сломанные машины не считаются; нужен хотя бы один работник на месте)
    ANDROID_REJECT_PENALTY: false,
    // отказ андроиду с идеальными документами — без штрафа и без «ошибки» (как роботу)
    RAISE_REJECT_MORALE: -5,
    // отказ в повышении при хороших документах: только −5 морали, без денег
    REVENUE_PER_UNIT: 4,
    // в части 1 — 3; в цехе работают только поставленные, поэтому выше
    QUOTA_FINE: 60,
    QUOTA_FINE_STEP: 20,
    QUOTA_FINE_MAX: 140,
    // штраф за план растёт при пропусках подряд
    REPAIR_COST: 60,
    SEAT_PRICE: 120,
    SEAT_PRICE_STEP: 40,
    SEATS_START: 2,
    SEATS_MAX: 4,
    // pt249u: цена места общая на весь цех и растёт с каждой покупкой: 120, 160, 200…
    // ---------- выработка ----------
    SPREAD: 0.2,
    // ежедневный бросок ±20 % (раунд 2, ответ 4)
    NEIGHBOR_SAME_ROOM: 1,
    NEIGHBOR_ADJ_ROOM: 0.5,
    NEIGHBOR_CLAMP: 0.25,
    BRIDGE_REDUCTION: 0.3,
    // андроид рядом снижает штраф пары человек–робот
    BASE_DEFECT: 5,
    // %, брак вычитается из выпуска
    FATIGUE_MAX: 5,
    FATIGUE_PER_DAY: 1,
    FATIGUE_REST: 2,
    FATIGUE_OUTPUT: 0.06,
    INJURY_BASE: 0.02,
    INJURY_PER_FATIGUE: 0.015,
    INJURY_DAYS: 2,
    BREAKDOWN_DAYS: 1,
    AURA_SAME: 1,
    AURA_ADJ: 0.5,
    AURA_EFFECT: 0.5,
    CANTEEN_MORALE: 1,
    // сервисные комнаты (pt249u): каждая усиливает свои две комнаты; сила = сумма вкладов / 4 места всегда
    SERVICE_TARGETS: { repair: ["line", "quality"], canteen: ["assembly", "warehouse"], medbay: ["foundry", "paint"] },
    SERVICE_SEATS_DIV: 4,
    SERVICE_OUTPUT_BOOST: 0.3,
    // выпуск комнаты-цели × (1 + 0.3 × сила)
    // ---------- последствия ошибок приёмки (id правила → эффект) ----------
    FLAWS: {
      adult: { injury: 0.3, text: "\u043D\u0435\u0441\u043E\u0432\u0435\u0440\u0448\u0435\u043D\u043D\u043E\u043B\u0435\u0442\u043D\u0438\u0439" },
      health: { injury: 0.05, text: "\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D\u0430 \u043C\u0435\u0434\u0441\u043F\u0440\u0430\u0432\u043A\u0430" },
      sameName: { output: 0.9, text: "\u0447\u0443\u0436\u0438\u0435 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B" },
      grade: { output: 0.8, text: "\u043D\u0438\u0437\u043A\u0438\u0439 \u0440\u0430\u0437\u0440\u044F\u0434" },
      fw: { output: 0.8, text: "\u0441\u0442\u0430\u0440\u0430\u044F \u043F\u0440\u043E\u0448\u0438\u0432\u043A\u0430" },
      model: { output: 0.8, text: "\u043D\u0435 \u0442\u0430 \u043C\u043E\u0434\u0435\u043B\u044C" },
      cert: { breakdown: 0.1, text: "\u043F\u0440\u043E\u0441\u0440\u043E\u0447\u0435\u043D \u0441\u0435\u0440\u0442\u0438\u0444\u0438\u043A\u0430\u0442" },
      serial: { breakdown: 0.1, text: "\u0447\u0443\u0436\u043E\u0439 \u0441\u0435\u0440\u0438\u0439\u043D\u0438\u043A" },
      volts: { breakdown: 0.1, text: "\u043F\u0435\u0440\u0435\u043D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435" },
      typeMatch: { output: 0.9, text: "\u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B \u0434\u0440\u0443\u0433\u043E\u0433\u043E \u0442\u0438\u043F\u0430" }
    }
  };
  var clamp01 = (x) => Math.max(0, Math.min(1, x));
  var lerp = (a, b, t) => a + (b - a) * clamp01(t);

  // src/game/rng.js
  function makeRng(seed) {
    let a = seed >>> 0;
    const r = () => {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = (arr) => arr[Math.floor(r() * arr.length)];
    r.chance = (p) => r() < p;
    r.shuffle = (arr) => {
      const a2 = arr.slice();
      for (let i = a2.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [a2[i], a2[j]] = [a2[j], a2[i]];
      }
      return a2;
    };
    return r;
  }

  // src/game/progression.js
  function hash01(seed, ...keys) {
    let h = (seed | 0) ^ 2654435769;
    for (const k of keys) {
      const str = String(k);
      for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
      h = Math.imul(h ^ h >>> 13, 1540483477);
    }
    return makeRng(h >>> 0)();
  }
  function planBase(day) {
    return P2.PLAN_CAP - (P2.PLAN_CAP - P2.PLAN_START) * Math.exp(-(day - 1) / P2.PLAN_TAU);
  }
  function planFor(seed, day) {
    if (day <= 1) return P2.PLAN_START;
    const j = (hash01(seed, "plan", day) * 2 - 1) * P2.PLAN_JITTER;
    return Math.min(P2.PLAN_CAP, Math.round(planBase(day) * (1 + j)));
  }
  var planOf = (state) => state.quota ?? P2.PLAN_START;
  function advancePlan(state, quotaMet, output = 0) {
    if (state.planLevel == null) state.planLevel = state.day;
    if (state.quota == null) state.quota = P2.PLAN_START;
    if (!quotaMet) return { raised: false, quota: state.quota };
    state.planLevel += 1;
    const next2 = Math.max(state.quota, Math.min(output + P2.PLAN_STEP_OVER_OUTPUT, Math.floor(state.quota * P2.PLAN_MAX_GROWTH), P2.PLAN_CAP));
    const raised = next2 > state.quota;
    state.quota = next2;
    return { raised, quota: next2 };
  }
  var queueLength = (day) => Math.round(lerp(P2.QUEUE_MIN, P2.QUEUE_MAX, (day - 1) / P2.QUEUE_GROW_DAYS));
  function mixFor(day) {
    const ta = clamp01((day - P2.ANDROID_FROM) / (P2.MIX_TARGET_DAY - P2.ANDROID_FROM));
    const tr = clamp01((day - P2.ROBOT_FROM) / (P2.MIX_TARGET_DAY - P2.ROBOT_FROM));
    const android = 1 / 3 * Math.pow(ta, P2.MIX_CURVE);
    const robot = 1 / 3 * Math.pow(tr, P2.MIX_CURVE);
    return { human: 1 - android - robot, android, robot };
  }
  var badShare = (day) => lerp(P2.BAD_SHARE_START, P2.BAD_SHARE_END, (day - 1) / P2.BAD_SHARE_DAYS);
  var disguiseShare = (day) => day < P2.DISGUISE_FROM ? 0 : P2.DISGUISE_MAX * clamp01((day - P2.DISGUISE_FROM + 1) / P2.DISGUISE_DAYS);
  var fwMin = (day) => Math.min(P2.FW_MIN_CAP, P2.FW_MIN_START + P2.FW_MIN_PER_DAY * Math.max(0, day - P2.FW_FROM));
  function fwRule(day) {
    const m = fwMin(day);
    const ms = m.toFixed(2).replace(/0$/, "");
    return {
      id: "fw",
      kinds: ["android"],
      text: `\u041F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 \u0430\u043D\u0434\u0440\u043E\u0438\u0434\u0430 \u2014 \u043D\u0435 \u043D\u0438\u0436\u0435 ${ms}.`,
      check: (v) => parseFloat(v.docs.cert.firmware) < m - 1e-9 ? `\u043F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 ${v.docs.cert.firmware} < ${ms}` : null,
      corrupt: (v, ctx, rand) => {
        const hi = Math.max(10, Math.round(m * 10) - 1);
        v.docs.cert.firmware = (rand.int(Math.max(10, hi - 6), hi) / 10).toFixed(1);
      }
    };
  }
  function ruleWeight(id, day) {
    const u = id === "typeMatch" ? P2.TYPE_RULE_FROM : P2.RULE_UNLOCK[id];
    if (u == null || day < u) return 0;
    return clamp01((day - u + 1) / P2.RULE_RAMP_DAYS);
  }
  var TYPE_RU = { human: "\u0447\u0435\u043B\u043E\u0432\u0435\u043A", android: "\u0430\u043D\u0434\u0440\u043E\u0438\u0434", robot: "\u0440\u043E\u0431\u043E\u0442" };
  var TYPE_RU_ACC = { human: "\u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430", android: "\u0430\u043D\u0434\u0440\u043E\u0438\u0434\u0430", robot: "\u0440\u043E\u0431\u043E\u0442\u0430" };
  var mismatchText = (actual, pretended) => `\u041A\u0430\u0436\u0435\u0442\u0441\u044F, \u044D\u0442\u043E \u0431\u044B\u043B ${TYPE_RU[actual]}, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u043A\u043E\u0441\u0438\u043B \u043F\u043E\u0434 ${TYPE_RU_ACC[pretended]}`;
  var TYPE_RULE = {
    id: "typeMatch",
    kinds: ["human", "android", "robot"],
    noCorrupt: true,
    text: "\u0412\u0438\u0434 \u043F\u043E\u0441\u0435\u0442\u0438\u0442\u0435\u043B\u044F \u0434\u043E\u043B\u0436\u0435\u043D \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0442\u044C \u0441 \u0442\u0438\u043F\u043E\u043C \u0432 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0445 (\u043F\u0430\u0441\u043F\u043E\u0440\u0442 \u2014 \u0447\u0435\u043B\u043E\u0432\u0435\u043A, \u0441\u0435\u0440\u0438\u0439\u043D\u044B\u0439 \u043F\u0430\u0441\u043F\u043E\u0440\u0442 \u2014 \u0430\u043D\u0434\u0440\u043E\u0438\u0434, \u0442\u0435\u0445-\u043B\u0438\u0441\u0442 \u2014 \u0440\u043E\u0431\u043E\u0442).",
    check: (v) => v.disguisedAs && v.disguisedAs !== v.kind ? mismatchText(v.kind, v.disguisedAs) : null,
    corrupt: () => {
    }
  };
  function docNumVariant(seed) {
    const t = hash01(seed ?? 1, "docnum");
    if (t < 1 / 3) return { v: "even" };
    if (t < 2 / 3) return { v: "min", k: 20 + Math.floor(hash01(seed ?? 1, "docnum-k") * 51) };
    return { v: "last", d: Math.floor(hash01(seed ?? 1, "docnum-d") * 10) };
  }
  var series = (v) => Number(String(v.docs.passport.id).slice(0, 2));
  var lastDigit = (v) => Number(String(v.docs.passport.id).slice(-1));
  var setSeries = (v, n) => {
    v.docs.passport.id = `${String(n).padStart(2, "0")}${String(v.docs.passport.id).slice(2)}`;
  };
  var setLast = (v, d) => {
    const s = String(v.docs.passport.id);
    v.docs.passport.id = s.slice(0, -1) + d;
  };
  function docNumRule(seed) {
    const p = docNumVariant(seed);
    const base = { id: "docNum", kinds: ["human"] };
    if (p.v === "even") return {
      ...base,
      text: "\u0421\u0435\u0440\u0438\u044F \u043F\u0430\u0441\u043F\u043E\u0440\u0442\u0430 (\u043F\u0435\u0440\u0432\u044B\u0435 2 \u0446\u0438\u0444\u0440\u044B) \u2014 \u0447\u0451\u0442\u043D\u043E\u0435 \u0447\u0438\u0441\u043B\u043E.",
      check: (v) => series(v) % 2 ? `\u0441\u0435\u0440\u0438\u044F ${series(v)} \u043D\u0435\u0447\u0451\u0442\u043D\u0430\u044F` : null,
      fix: (v) => {
        if (series(v) % 2) setSeries(v, series(v) === 99 ? 98 : series(v) + 1);
      },
      corrupt: (v, ctx, rand) => {
        setSeries(v, rand.int(5, 49) * 2 + 1);
      }
    };
    if (p.v === "min") return {
      ...base,
      text: `\u0421\u0435\u0440\u0438\u044F \u043F\u0430\u0441\u043F\u043E\u0440\u0442\u0430 \u2014 \u043D\u0435 \u043C\u0435\u043D\u044C\u0448\u0435 ${p.k}.`,
      check: (v) => series(v) < p.k ? `\u0441\u0435\u0440\u0438\u044F ${series(v)} < ${p.k}` : null,
      fix: (v, rand) => {
        if (series(v) < p.k) setSeries(v, rand.int(p.k, 99));
      },
      corrupt: (v, ctx, rand) => {
        setSeries(v, rand.int(10, p.k - 1));
      }
    };
    return {
      ...base,
      text: `\u041D\u043E\u043C\u0435\u0440 \u043F\u0430\u0441\u043F\u043E\u0440\u0442\u0430 \u043D\u0435 \u043E\u043A\u0430\u043D\u0447\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u043D\u0430 ${p.d}.`,
      check: (v) => lastDigit(v) === p.d ? `\u043D\u043E\u043C\u0435\u0440 \u043E\u043A\u0430\u043D\u0447\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u043D\u0430 ${p.d}` : null,
      fix: (v) => {
        if (lastDigit(v) === p.d) setLast(v, (p.d + 1) % 10);
      },
      corrupt: (v) => {
        setLast(v, p.d);
      }
    };
  }
  function rulesFor(day, kind, seed) {
    const list = RULES.filter((r) => !r.id.startsWith("fw")).map((r) => ({ ...r }));
    list.push(fwRule(day));
    list.push({ ...TYPE_RULE });
    list.push(docNumRule(seed));
    return list.map((r) => ({ ...r, weight: ruleWeight(r.id, day) })).filter((r) => r.weight > 0 && (!kind || r.kinds.includes(kind)));
  }
  var DIRECTIVES = [
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u0434\u043E\u043B\u0436\u0435\u043D \u0431\u044B\u0442\u044C \u043B\u0443\u0447\u0448\u0435, \u0447\u0435\u043C \u0432\u0447\u0435\u0440\u0430.",
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u0440\u0430\u0431\u043E\u0447\u0438\u043C \u043D\u0443\u0436\u043D\u043E \u0443\u0441\u043A\u043E\u0440\u0438\u0442\u044C\u0441\u044F.",
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u043A\u0430\u0436\u0434\u0430\u044F \u043C\u0438\u043D\u0443\u0442\u0430 \u043F\u0440\u043E\u0441\u0442\u043E\u044F \u2014 \u044D\u0442\u043E \u0443\u0431\u044B\u0442\u043E\u043A.",
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u044D\u0444\u0444\u0435\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C \u2014 \u043D\u0430\u0448 \u043E\u0431\u0449\u0438\u0439 \u0434\u043E\u043C.",
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u0441\u0435\u0433\u043E\u0434\u043D\u044F \u043C\u044B \u0436\u0434\u0451\u043C \u0440\u0435\u043A\u043E\u0440\u0434. \u041A\u0430\u043A \u0438 \u0432\u0447\u0435\u0440\u0430.",
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u043F\u0435\u0440\u0435\u0441\u0442\u0430\u043D\u044C\u0442\u0435 \u0434\u0443\u043C\u0430\u0442\u044C, \u043D\u0430\u0447\u043D\u0438\u0442\u0435 \u0432\u044B\u043F\u0443\u0441\u043A\u0430\u0442\u044C."
  ];
  var directiveFor = (seed, day) => DIRECTIVES[Math.floor(hash01(seed, "dir", day) * DIRECTIVES.length)];
  function dayConfig(state) {
    const day = state.day;
    const quota = planOf(state);
    const rules = rulesFor(day, void 0, state.seed);
    return {
      day,
      quota,
      date: fmtDate(TODAY(day)),
      title: `\u0414\u0415\u041D\u042C ${day} \xB7 \u0426\u0435\u0445`,
      memo: directiveFor(state.seed, day),
      howTo: null,
      // pt249u: подсказка «как играть» — окошком с «ОК» (tutorial.howTo), не на мониторе
      rulesText: rules.map((r) => r.text),
      rules: rules.map((r) => ({ id: r.id, text: r.text }))
    };
  }

  // src/game/morale.js
  function applyMorale(state, delta) {
    if (!delta) return 0;
    let d = delta;
    if (d > 0) {
      const room = Math.max(0, P2.GAIN_CAP_PER_DAY - (state.dayGain || 0));
      d = Math.min(d, room);
      state.dayGain = (state.dayGain || 0) + d;
    }
    const before = state.morale;
    state.morale = clamp(Math.round(state.morale + d), 0, 100);
    return state.morale - before;
  }
  function applyPassive(state, delta) {
    const d = Math.round(Math.max(-P2.PASSIVE_DROP_CAP, delta));
    return applyMorale(state, d);
  }

  // src/game/characters.js
  function pickSprite(rand, kind) {
    if (kind === "robot") return "robot";
    if (kind === "android") return rand.chance(0.4) ? "cyborg" : "android";
    return rand.chance(0.5) ? "human_woman" : "human_man";
  }
  function lookFor(rand, kind) {
    const layer = kind === "request" ? "human" : kind;
    const head = layer === "human" ? `human_${rand.int(0, 2)}` : layer === "android" ? `android_${rand.int(0, 1)}` : `robot_${rand.int(0, 1)}`;
    const clothes = layer === "human" ? `human_${rand.int(0, 2)}` : layer === "android" ? "android_0" : "robot_0";
    return { kind: layer, sprite: pickSprite(rand, kind), head, clothes };
  }
  function staffTypeOf(kind) {
    if (kind === "android" || kind === "robot") return kind;
    return "human";
  }
  var clampGrade = (g) => Math.max(1, Math.min(6, Math.round(g)));
  var gradeFromFw = (fw) => clampGrade(parseFloat(fw) * 2 - 2);
  function profOfDocs(docs = {}) {
    return docs.resume?.skill || docs.serial?.prof || docs.techsheet?.prof || docs.statement?.prof || null;
  }
  function gradeOfDocs(type, docs = {}) {
    if (type === "human") return docs.resume?.grade ?? null;
    if (type === "android") return docs.cert?.firmware ? gradeFromFw(docs.cert.firmware) : null;
    if (type === "robot") return docs.techsheet?.grade ?? null;
    return null;
  }

  // src/config/rooms.js
  var TYPE_LABEL = { human: "\u0447\u0435\u043B\u043E\u0432\u0435\u043A", android: "\u0430\u043D\u0434\u0440\u043E\u0438\u0434", robot: "\u0440\u043E\u0431\u043E\u0442" };
  var BASE_OUTPUT = { human: 9, android: 14, robot: 22 };
  var ROOMS = [
    { id: "line", name: "\u041A\u043E\u043D\u0432\u0435\u0439\u0435\u0440", prof: "\u041E\u043F\u0435\u0440\u0430\u0442\u043E\u0440 \u043B\u0438\u043D\u0438\u0438", short: "\u041E\u043F\u0435\u0440", col: 0, row: 0, kind: "prod", start: true, price: 0 },
    { id: "assembly", name: "\u0421\u0431\u043E\u0440\u043A\u0430", prof: "\u0421\u0431\u043E\u0440\u0449\u0438\u043A", short: "\u0421\u0431\u043E\u0440", col: 1, row: 0, kind: "prod", start: true, price: 0 },
    { id: "foundry", name: "\u041B\u0438\u0442\u0435\u0439\u043A\u0430", prof: "\u041B\u0438\u0442\u0435\u0439\u0449\u0438\u043A", short: "\u041B\u0438\u0442", col: 2, row: 0, kind: "prod", start: false, price: 250 },
    { id: "quality", name: "\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C", prof: "\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u0451\u0440", short: "\u041A\u043E\u043D\u0442\u0440", col: 0, row: 1, kind: "prod", start: true, price: 0 },
    { id: "warehouse", name: "\u0421\u043A\u043B\u0430\u0434", prof: "\u041A\u043B\u0430\u0434\u043E\u0432\u0449\u0438\u043A", short: "\u041A\u043B\u0430\u0434", col: 1, row: 1, kind: "prod", start: true, price: 0 },
    { id: "paint", name: "\u041F\u043E\u043A\u0440\u0430\u0441\u043A\u0430", prof: "\u041C\u0430\u043B\u044F\u0440", short: "\u041C\u0430\u043B\u044F\u0440", col: 2, row: 1, kind: "prod", start: false, price: 250 },
    { id: "repair", name: "\u0420\u0435\u043C\u043E\u043D\u0442", prof: "\u041D\u0430\u043B\u0430\u0434\u0447\u0438\u043A", short: "\u041D\u0430\u043B\u0430\u0434", col: 0, row: 2, kind: "service", start: false, price: 200 },
    { id: "canteen", name: "\u0421\u0442\u043E\u043B\u043E\u0432\u0430\u044F", prof: "\u041F\u043E\u0432\u0430\u0440", short: "\u041F\u043E\u0432\u0430\u0440", col: 1, row: 2, kind: "service", start: false, price: 200 },
    { id: "medbay", name: "\u041C\u0435\u0434\u043F\u0443\u043D\u043A\u0442", prof: "\u0424\u0435\u043B\u044C\u0434\u0448\u0435\u0440", short: "\u0424\u0435\u043B\u044C\u0434", col: 2, row: 2, kind: "service", start: false, price: 220 }
  ];
  var PROFESSIONS = ROOMS.map((r) => r.prof);
  var roomOfProf = (prof) => ROOMS.find((r) => r.prof === prof)?.id || null;
  var profOfRoom = (roomId) => ROOMS.find((r) => r.id === roomId)?.prof || null;
  var profShort = (prof) => ROOMS.find((r) => r.prof === prof)?.short || (prof ? prof.slice(0, 5) : "\u2014");
  var ROOM_COEF = {
    line: { human: 0.7, android: 1, robot: 1.4 },
    assembly: { human: 1, android: 1.3, robot: 1 },
    quality: { human: 1.3, android: 1, robot: 0.6 },
    warehouse: { human: 0.9, android: 0.8, robot: 1.1 },
    foundry: { human: 0.6, android: 1, robot: 1.5 },
    paint: { human: 0.8, android: 1.2, robot: 1.1 }
  };
  var ROOM_DEFECT = { quality: { "*": -2 }, line: { robot: 4 } };
  var ROOM_HAZARD = { foundry: 0.06, paint: 0.03, line: 0.01 };
  var ROOM_FATIGUE_EXTRA = { foundry: 1 };
  var PAIRS = {
    "human+human": { output: { human: 0 }, morale: 0.5 },
    "android+human": { output: { human: 0.03 } },
    "human+robot": { output: { human: -0.1 }, morale: -1.5 },
    "android+android": { output: { android: 0.05 } },
    "android+robot": { output: { android: 0.08, robot: 0.08 } },
    "robot+robot": { output: { robot: 0.12 }, defect: 4 }
  };
  var pairKey = (a, b) => [a, b].sort().join("+");
  var AURA = {
    repair: { human: 0.4, android: 0.7, robot: 1 },
    // режет поломки
    canteen: { human: 1, android: 0.3, robot: 0 },
    // −усталость, +мораль
    medbay: { human: 1, android: 0.5, robot: 0.2 }
    // режет травмы
  };
  var roomById = (id) => ROOMS.find((r) => r.id === id);
  function adjacent(idA, idB) {
    const a = roomById(idA), b = roomById(idB);
    return Math.abs(a.col - b.col) + Math.abs(a.row - b.row) === 1;
  }

  // src/game/visitors.js
  var FIRST_M = ["\u0418\u0432\u0430\u043D", "\u041F\u0451\u0442\u0440", "\u041E\u043B\u0435\u0433", "\u0421\u0435\u0440\u0433\u0435\u0439", "\u041F\u0430\u0432\u0435\u043B", "\u0418\u0433\u043E\u0440\u044C", "\u0413\u043B\u0435\u0431", "\u0410\u043D\u0442\u043E\u043D"];
  var FIRST_F = ["\u0410\u043D\u043D\u0430", "\u041C\u0430\u0440\u0438\u044F", "\u041E\u043B\u044C\u0433\u0430", "\u041D\u0438\u043D\u0430", "\u041B\u0435\u043D\u0430", "\u0412\u0435\u0440\u0430", "\u0418\u0440\u0438\u043D\u0430", "\u0414\u0430\u0440\u044C\u044F"];
  var LAST = ["\u0421\u043E\u043A\u043E\u043B\u043E\u0432", "\u041C\u043E\u0440\u043E\u0437\u043E\u0432", "\u041E\u0440\u043B\u043E\u0432", "\u0412\u043E\u043B\u043A\u043E\u0432", "\u0417\u0430\u0439\u0446\u0435\u0432", "\u041B\u0435\u0431\u0435\u0434\u0435\u0432", "\u041A\u043E\u0437\u043B\u043E\u0432", "\u0411\u0435\u043B\u043E\u0432", "\u0413\u0440\u043E\u043C\u043E\u0432", "\u0424\u043E\u043C\u0438\u043D"];
  var femLast = (l) => `${l}\u0430`;
  function nameFor(rand, sprite) {
    const female = sprite === "human_woman";
    const last2 = rand.pick(LAST);
    return female ? `${rand.pick(FIRST_F)} ${femLast(last2)}` : `${rand.pick(FIRST_M)} ${last2}`;
  }
  var SKILLS = PROFESSIONS;
  var ANDROID_MODELS = ["ORION-3", "ATLAS-5", "NOVA-2", "ECHO-8"];
  var LINES = {
    human: [
      "\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435, \u044F \u043F\u043E \u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u044E.",
      "\u041C\u043D\u0435 \u0441\u043A\u0430\u0437\u0430\u043B\u0438, \u0443 \u0432\u0430\u0441 \u0435\u0441\u0442\u044C \u0440\u0430\u0431\u043E\u0442\u0430?",
      "\u0412\u043E\u0442 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B. \u0412\u0441\u0451 \u043D\u0430\u0441\u0442\u043E\u044F\u0449\u0435\u0435, \u0447\u0435\u0441\u0442\u043D\u043E.",
      { from: 3, text: "\u041F\u0440\u0430\u0432\u0434\u0430, \u0447\u0442\u043E \u0432\u044B \u0432\u0441\u0435\u0445 \u0437\u0430\u043C\u0435\u043D\u044F\u0435\u0442\u0435? \u041C\u043D\u0435 \u0431\u044B \u0445\u043E\u0442\u044C \u043F\u0430\u0440\u0443 \u0441\u043C\u0435\u043D..." }
    ],
    android: [
      "\u041F\u0420\u0418\u0412\u0415\u0422\u0421\u0422\u0412\u0423\u042E. \u041C\u041E\u0414\u0415\u041B\u042C \u0413\u041E\u0422\u041E\u0412\u0410 \u041A \u0422\u0420\u0423\u0414\u0423.",
      "\u0414\u043E\u0441\u0442\u0430\u0432\u043A\u0430 \u043F\u043E \u0437\u0430\u043A\u0430\u0437\u0443. \u0420\u0430\u0441\u043F\u0438\u0448\u0438\u0442\u0435\u0441\u044C, \u043F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430.",
      "\u042F \u043C\u043E\u0433\u0443 \u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C 24/7. \u0421\u043F\u0430\u0442\u044C \u043D\u0435 \u0442\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F."
    ],
    robot: ["*\u0431\u0437\u0437\u0437* \u0413\u041E\u0422\u041E\u0412 \u041A \u0420\u0410\u0411\u041E\u0422\u0415.", "\u041A\u041E\u041D\u0412\u0415\u0419\u0415\u0420? \u042F \u041B\u042E\u0411\u041B\u042E \u041A\u041E\u041D\u0412\u0415\u0419\u0415\u0420.", "\u0412\u0417\u0412\u0415\u0428\u0415\u041D. \u041F\u0420\u041E\u0412\u0415\u0420\u0415\u041D. \u0414\u041E\u0412\u0415\u0420\u042C\u0422\u0415\u0421\u042C."],
    request: [
      "\u042F \u0442\u0443\u0442 \u0434\u0430\u0432\u043D\u043E \u0440\u0430\u0431\u043E\u0442\u0430\u044E... \u041F\u0440\u043E\u0448\u0443 \u043F\u0440\u0438\u0431\u0430\u0432\u043A\u0443.",
      "\u0414\u0435\u0442\u0438 \u0440\u0430\u0441\u0442\u0443\u0442, \u0446\u0435\u043D\u044B \u0442\u043E\u0436\u0435. \u041C\u043E\u0436\u043D\u043E \u043F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0435?",
      { from: 2, text: "\u0421\u043B\u044B\u0448\u0430\u043B, \u0443 \u0432\u0430\u0441 \u0432 \u0446\u0435\u0445\u0435 \u0442\u0435\u043F\u0435\u0440\u044C \u0440\u043E\u0431\u043E\u0442\u044B. \u041C\u043E\u0436\u0435\u0442, \u043C\u0435\u043D\u044F \u043F\u043E\u0432\u044B\u0441\u0438\u0442\u044C, \u043F\u043E\u043A\u0430 \u043D\u0435 \u043F\u043E\u0437\u0434\u043D\u043E?" }
    ]
  };
  function baseHuman(rand, day, kind) {
    const look = lookFor(rand, kind);
    const name = nameFor(rand, look.sprite);
    const today = TODAY(day);
    const docs = {};
    if (kind === "human") {
      docs.passport = { name, age: rand.int(19, 52), id: `${rand.int(10, 99)} ${rand.int(1e5, 999999)}` };
      docs.resume = { name, skill: rand.pick(SKILLS), grade: rand.int(3, 6) };
      docs.health = { name, until: today + rand.int(0, 4) };
    } else {
      docs.statement = { name, ask: "\u041F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0435 +20%" };
      docs.timesheet = { name, absent: rand.int(0, 1) };
    }
    return { docs, look };
  }
  function baseAndroid(rand, day, minFw10) {
    const today = TODAY(day);
    const model = rand.pick(ANDROID_MODELS);
    const serial = `${model.slice(0, 2)}-${rand.int(1e3, 9999)}`;
    const minFw = minFw10 ?? (day >= 3 ? 25 : 20);
    return {
      docs: {
        serial: { model, serial, type: "\u0410\u043D\u0434\u0440\u043E\u0438\u0434" },
        order: { model, serial, price: 120 },
        cert: { until: today + rand.int(0, 5), firmware: (rand.int(minFw, 34) / 10).toFixed(1) }
      },
      look: lookFor(rand, "android")
    };
  }
  function baseRobot(rand, day) {
    const today = TODAY(day);
    const model = rand.pick(ROBOT_MODELS);
    return {
      docs: {
        techsheet: { model, volts: rand.pick([220, 240, 380]), weight: rand.int(80, 400) },
        order: { model, price: 200 },
        cert: { until: today + rand.int(0, 5) }
      },
      look: lookFor(rand, "robot")
    };
  }
  function lineFor(rand, kind, day) {
    const pool = LINES[kind].filter((l) => typeof l === "string" || l.from <= day).map((l) => typeof l === "string" ? l : l.text);
    return rand.pick(pool);
  }
  function makeVisitor(rand, day, kind, forceBad) {
    const base = kind === "android" ? baseAndroid(rand, day) : kind === "robot" ? baseRobot(rand, day) : baseHuman(rand, day, kind);
    const v = { kind, look: base.look, docs: base.docs, line: lineFor(rand, kind, day) };
    const bad = forceBad ?? rand.chance(0.45);
    if (bad) {
      const rules = activeRules(day, kind);
      const ctx = { today: TODAY(day) };
      const n = rand.chance(0.25) ? 2 : 1;
      rand.shuffle(rules).slice(0, n).forEach((r) => r.corrupt(v, ctx, rand));
    }
    return v;
  }
  function makeDayQueue(seed, day) {
    const rand = makeRng(seed * 1e3 + day);
    const mix = DAYS[day - 1].mix;
    const kinds = [];
    Object.entries(mix).forEach(([k, n]) => {
      for (let i = 0; i < n; i++) kinds.push(k);
    });
    return rand.shuffle(kinds).map((k) => makeVisitor(rand, day, k));
  }

  // src/game/rooms/staff.js
  var LIFE_LINES = [
    "\u0434\u0432\u043E\u0435 \u0434\u0435\u0442\u0435\u0439",
    "\u043A\u043E\u043F\u0438\u0442 \u043D\u0430 \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u044E \u043C\u0430\u0442\u0435\u0440\u0438",
    "\u043E\u0434\u0438\u043D \u0440\u0430\u0441\u0442\u0438\u0442 \u0434\u043E\u0447\u044C",
    "\u0447\u0435\u0440\u0435\u0437 \u0433\u043E\u0434 \u043D\u0430 \u043F\u0435\u043D\u0441\u0438\u044E",
    "\u0432 \u0446\u0435\u0445\u0443 \u0441 16 \u043B\u0435\u0442",
    "\u043F\u043B\u0430\u0442\u0438\u0442 \u0438\u043F\u043E\u0442\u0435\u043A\u0443",
    "\u0443\u0445\u0430\u0436\u0438\u0432\u0430\u0435\u0442 \u0437\u0430 \u043E\u0442\u0446\u043E\u043C",
    "\u0442\u043E\u043B\u044C\u043A\u043E \u0447\u0442\u043E \u0436\u0435\u043D\u0438\u043B\u0441\u044F",
    "\u0443\u0447\u0438\u0442\u0441\u044F \u043F\u043E \u0432\u0435\u0447\u0435\u0440\u0430\u043C",
    "\u0442\u0440\u043E\u0435 \u0434\u0435\u0442\u0435\u0439, \u043C\u043B\u0430\u0434\u0448\u0435\u043C\u0443 \u0433\u043E\u0434",
    "\u043F\u0440\u0438\u043D\u043E\u0441\u0438\u0442 \u0432\u0441\u0435\u043C \u043F\u0438\u0440\u043E\u0436\u043A\u0438",
    "\u043F\u043E\u0451\u0442 \u0432 \u043E\u0431\u0435\u0434"
  ];
  function nameOf(v) {
    const d = Object.values(v.docs).find((x) => x.name);
    if (d) return d.name;
    if (v.docs.serial) return `${v.docs.serial.model} ${v.docs.serial.serial}`;
    if (v.docs.techsheet) return v.docs.techsheet.model;
    return "\u2014";
  }
  function docMod(type, docs) {
    if (type === "human" && docs.resume) return 1 + 0.05 * (Math.max(1, Math.min(6, docs.resume.grade)) - 4.5);
    if (type === "android" && docs.cert?.firmware) return Math.max(0.9, Math.min(1.1, 1 + 0.05 * (parseFloat(docs.cert.firmware) - 2.7)));
    if (type === "robot" && docs.techsheet?.grade) return 1 + 0.05 * (Math.max(1, Math.min(6, docs.techsheet.grade)) - 4.5);
    return 1;
  }
  function newStaff(state, { type, name, look, docs, flaws = [], day }) {
    const id = `w${state.nextId++}`;
    const r = makeRng(state.seed * 7919 + state.nextId * 104729 >>> 0);
    return {
      id,
      type,
      name,
      look,
      docs,
      flaws,
      mod: docMod(type, docs || {}),
      prof: profOfDocs(docs || {}),
      // профессия (= комната, config/rooms.js)
      grade: gradeOfDocs(type, docs || {}),
      // разряд
      life: type === "human" ? r.pick(LIFE_LINES) : null,
      fatigue: 0,
      injured: 0,
      broken: 0,
      lastOutput: null,
      hiredDay: day,
      anxiety: 0
      // очки тревоги (pt249u): +1 за вечер без дела на скамейке
    };
  }
  function staffFromVisitor(state, visitor, flaws) {
    return newStaff(state, {
      type: staffTypeOf(visitor.kind),
      name: nameOf(visitor),
      // вид в цехе — настоящий: маскировка подменяла только окно и фото (раунд 2, ответ 9)
      look: visitor.trueLook || visitor.look,
      docs: visitor.docs,
      flaws,
      day: state.day
    });
  }
  function startingStaff(state, n) {
    const rand = makeRng(state.seed * 31 + 7);
    const list = [];
    for (let i = 0; i < n; i++) {
      const b = baseHuman(rand, 1, "human");
      b.docs.health.until += 3;
      b.docs.resume.skill = P2.START_PROF;
      b.docs.resume.grade = P2.START_GRADE;
      list.push(newStaff(state, { type: "human", name: b.docs.passport.name, look: b.look, docs: b.docs, day: 0 }));
    }
    return list;
  }
  var profMatches = (w, roomId) => !!w?.prof && w.prof !== P2.PROCRASTINATOR && roomOfProf(w.prof) === roomId;
  var isProcrastinator = (w) => w?.prof === P2.PROCRASTINATOR;
  var anxietyLimit = (w) => isProcrastinator(w) ? P2.ANXIETY_LIMIT_PROCRASTINATOR : P2.ANXIETY_LIMIT;
  var profFactor = (w, roomId) => profMatches(w, roomId) ? P2.PROF_MATCH : P2.PROF_MISMATCH;
  function splitName(name = "") {
    const i = name.indexOf(" ");
    return i < 0 ? { first: name, last: "" } : { first: name.slice(0, i), last: name.slice(i + 1) };
  }
  var flawInfo = (id) => P2.FLAWS[id] || null;
  var flawText = (w) => w.flaws.map((f) => flawInfo(f)?.text).filter(Boolean);
  function syncCounts(state) {
    state.humans = state.roster.filter((w) => w.type === "human").length;
    state.androids = state.roster.filter((w) => w.type === "android").length;
    state.robots = state.roster.filter((w) => w.type === "robot").length;
  }
  var byId = (state, id) => state.roster.find((w) => w.id === id) || null;

  // src/game/rooms/floor.js
  function emptyFloor() {
    const rooms = {};
    for (const r of ROOMS) rooms[r.id] = { owned: r.start, seats: r.start ? P2.SEATS_START : 0, slots: r.start ? Array(P2.SEATS_START).fill(null) : [] };
    return { rooms, yesterday: null };
  }
  function locate(state, staffId) {
    for (const [roomId, r] of Object.entries(state.floor.rooms)) {
      const i = r.slots.indexOf(staffId);
      if (i >= 0) return { roomId, slot: i };
    }
    return null;
  }
  var isPlaced = (state, id) => !!locate(state, id);
  var bench = (state) => state.roster.filter((w) => !isPlaced(state, w.id));
  var placedStaff = (state) => state.roster.filter((w) => isPlaced(state, w.id));
  function occupants(state, roomId) {
    return (state.floor.rooms[roomId]?.slots || []).map((id) => id ? byId(state, id) : null).filter(Boolean);
  }
  function clearFrom(state, staffId) {
    const at = locate(state, staffId);
    if (at) state.floor.rooms[at.roomId].slots[at.slot] = null;
    return at;
  }
  function benchPenalty(state, w, wasAt) {
    if (!wasAt || w.type !== "human") return 0;
    state.benchMoved = state.benchMoved || [];
    if (!state.placedAtStart?.includes(w.id) || state.benchMoved.includes(w.id)) return 0;
    state.benchMoved.push(w.id);
    return applyMorale(state, P2.BENCH_MOVE_MORALE);
  }
  function place(state, staffId, roomId, slot) {
    const room = state.floor.rooms[roomId];
    if (!room?.owned || slot < 0 || slot >= room.slots.length) return { ok: false, why: "\u043D\u0435\u0442 \u0442\u0430\u043A\u043E\u0433\u043E \u043C\u0435\u0441\u0442\u0430" };
    const w = byId(state, staffId);
    if (!w) return { ok: false, why: "\u043D\u0435\u0442 \u0440\u0430\u0431\u043E\u0442\u043D\u0438\u043A\u0430" };
    const from = clearFrom(state, staffId);
    const prev = room.slots[slot];
    room.slots[slot] = staffId;
    if (prev && prev !== staffId) {
      if (from) state.floor.rooms[from.roomId].slots[from.slot] = prev;
      else benchPenalty(state, byId(state, prev), true);
    }
    return { ok: true };
  }
  function toBench(state, staffId) {
    const w = byId(state, staffId);
    const at = clearFrom(state, staffId);
    const dm = w ? benchPenalty(state, w, at) : 0;
    return { ok: !!at, moraleDelta: dm };
  }
  function removeFromRoster(state, staffId) {
    clearFrom(state, staffId);
    const i = state.roster.findIndex((w) => w.id === staffId);
    return i >= 0 ? state.roster.splice(i, 1)[0] : null;
  }
  function fire(state, staffId) {
    const w = byId(state, staffId);
    if (!w) return { ok: false };
    removeFromRoster(state, staffId);
    let dm = 0;
    if (w.type === "human") {
      dm = applyMorale(state, P2.FIRE_MORALE);
      state.removedToday = (state.removedToday || 0) + 1;
    }
    state.lostToday = state.lostToday || [];
    state.lostToday.push({ name: w.name, type: w.type, how: "\u0443\u0432\u043E\u043B\u0435\u043D", life: w.life });
    syncCounts(state);
    return { ok: true, moraleDelta: dm };
  }
  var canReplaceOnFloor = (state, staffId) => state.day >= P2.REPLACE_FROM_DAY && byId(state, staffId)?.type === "human";
  function replaceWithRobot(state, staffId, how = "\u0437\u0430\u043C\u0435\u043D\u0451\u043D \u0440\u043E\u0431\u043E\u0442\u043E\u043C") {
    const w = byId(state, staffId);
    if (!w || w.type !== "human") return { ok: false, why: "\u0442\u043E\u043B\u044C\u043A\u043E \u043B\u044E\u0434\u0435\u0439" };
    const at = locate(state, staffId);
    removeFromRoster(state, staffId);
    const rand = makeRng(state.seed * 131 + state.nextId * 17 >>> 0);
    const robot = newStaff(state, {
      type: "robot",
      name: `R-${rand.int(100, 999)}`,
      look: lookFor(rand, "robot"),
      // робот-замена настроен под работу того, кого заменил: профессия места (или его профессия), разряд 4
      docs: { techsheet: { model: "R-7 \u041F\u043E\u0433\u0440\u0443\u0437\u0447\u0438\u043A", volts: 380, weight: 240, prof: at && profOfRoom(at.roomId) || w.prof, grade: 4 } },
      day: state.day
    });
    state.roster.push(robot);
    if (at) state.floor.rooms[at.roomId].slots[at.slot] = robot.id;
    state.money -= P2.REPLACE_COST;
    const dm = applyMorale(state, P2.REPLACE_MORALE);
    state.removedToday = (state.removedToday || 0) + 1;
    state.lostToday = state.lostToday || [];
    state.lostToday.push({ name: w.name, type: "human", how, life: w.life });
    syncCounts(state);
    return { ok: true, robot, moraleDelta: dm, moneyDelta: -P2.REPLACE_COST };
  }
  var roomPrice = (roomId) => roomById(roomId).price;
  function seatPrice(state) {
    return P2.SEAT_PRICE + P2.SEAT_PRICE_STEP * (state.seatsBought || 0);
  }
  function buyRoom(state, roomId) {
    const r = state.floor.rooms[roomId];
    if (!r || r.owned) return { ok: false, why: "\u0443\u0436\u0435 \u0435\u0441\u0442\u044C" };
    const price = roomPrice(roomId);
    if (state.money < price) return { ok: false, why: "\u043D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u0434\u0435\u043D\u0435\u0433" };
    state.money -= price;
    r.owned = true;
    r.seats = P2.SEATS_START;
    r.slots = Array(P2.SEATS_START).fill(null);
    return { ok: true, moneyDelta: -price };
  }
  function buySeat(state, roomId) {
    const r = state.floor.rooms[roomId];
    if (!r?.owned) return { ok: false, why: "\u043A\u043E\u043C\u043D\u0430\u0442\u0430 \u043D\u0435 \u043A\u0443\u043F\u043B\u0435\u043D\u0430" };
    if (r.seats >= P2.SEATS_MAX) return { ok: false, why: "\u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u043C\u0435\u0441\u0442" };
    const price = seatPrice(state);
    if (state.money < price) return { ok: false, why: "\u043D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u0434\u0435\u043D\u0435\u0433" };
    state.money -= price;
    state.seatsBought = (state.seatsBought || 0) + 1;
    r.seats += 1;
    r.slots.push(null);
    return { ok: true, moneyDelta: -price };
  }
  function snapshot(state) {
    const s = {};
    for (const [id, r] of Object.entries(state.floor.rooms)) s[id] = r.slots.slice();
    return s;
  }
  function autoArrange(state) {
    for (const r of Object.values(state.floor.rooms)) r.slots = r.slots.map(() => null);
    const seats = [];
    for (const [id, r] of Object.entries(state.floor.rooms)) {
      if (!r.owned || !ROOM_COEF[id]) continue;
      r.slots.forEach((_, i) => seats.push({ id, i }));
    }
    const pairs = [];
    for (const w of state.roster) {
      if (w.injured || w.broken) continue;
      for (const s of seats) pairs.push({ w, s, v: ROOM_COEF[s.id][w.type] * BASE_OUTPUT[w.type] * profFactor(w, s.id) });
    }
    pairs.sort((a, b) => b.v - a.v);
    const usedW = /* @__PURE__ */ new Set(), usedS = /* @__PURE__ */ new Set();
    for (const p of pairs) {
      const sk = p.s.id + ":" + p.s.i;
      if (usedW.has(p.w.id) || usedS.has(sk)) continue;
      state.floor.rooms[p.s.id].slots[p.s.i] = p.w.id;
      usedW.add(p.w.id);
      usedS.add(sk);
    }
  }

  // src/game/hire2.js
  function hireP2(state, visitor, flaws) {
    const w = staffFromVisitor(state, visitor, flaws);
    state.roster.push(w);
    if (P2.AUTO_PLACE_HIRES) {
      for (const [id, r] of Object.entries(state.floor.rooms)) {
        const i = r.owned ? r.slots.indexOf(null) : -1;
        if (i >= 0) {
          place(state, w.id, id, i);
          break;
        }
      }
    }
    syncCounts(state);
    return w;
  }
  function replaceRequesterP2(state, visitor) {
    let target = visitor.staffId && byId(state, visitor.staffId);
    if (!target || target.type !== "human") target = state.roster.find((w) => w.type === "human");
    if (!target) return { ok: false };
    return replaceWithRobot(state, target.id);
  }

  // src/game/inspection.js
  function violations(visitor, day, p2 = false, seed) {
    const ctx = { today: TODAY(day) };
    const rules = p2 ? rulesFor(day, visitor.kind, seed) : activeRules(day, visitor.kind);
    return rules.map((r) => r.check(visitor, ctx)).filter(Boolean);
  }
  function violatedIds(visitor, day, seed) {
    const ctx = { today: TODAY(day) };
    return rulesFor(day, visitor.kind, seed).filter((r) => r.check(visitor, ctx)).map((r) => r.id);
  }
  var canReplace = (state, visitor) => visitor.kind === "request" && state.day >= 2 && state.humans > 0;
  function decide(state, visitor, decision) {
    if (state.p2) return decideP2(state, visitor, decision);
    const bad = violations(visitor, state.day);
    const valid = bad.length === 0;
    const o = { ok: true, mistake: false, text: "", moneyDelta: 0, moraleDelta: 0, fine: 0, bonus: 0 };
    const k = visitor.kind;
    if (decision === "replace") {
      state.humans = Math.max(0, state.humans - 1);
      state.robots += 1;
      o.moneyDelta = -ECON.replaceCost;
      o.moraleDelta = -8;
      o.text = "\u0420\u0430\u0431\u043E\u0442\u043D\u0438\u043A \u0437\u0430\u043C\u0435\u043D\u0451\u043D \u0440\u043E\u0431\u043E\u0442\u043E\u043C. \u0412 \u0446\u0435\u0445\u0443 \u0441\u0442\u0430\u043B\u043E \u0442\u0438\u0448\u0435.";
    } else if (decision === "approve") {
      if (valid) {
        o.bonus = ECON.bonusCorrect;
        if (k === "human") {
          state.humans++;
          o.moneyDelta = -ECON.hireHuman;
          o.text = "\u041F\u0440\u0438\u043D\u044F\u0442 \u043D\u0430 \u0440\u0430\u0431\u043E\u0442\u0443.";
        }
        if (k === "android") {
          state.androids++;
          o.moneyDelta = -ECON.buyAndroid;
          o.text = "\u0410\u043D\u0434\u0440\u043E\u0438\u0434 \u043F\u0440\u0438\u043D\u044F\u0442 \u0432 \u0448\u0442\u0430\u0442.";
        }
        if (k === "robot") {
          state.robots++;
          o.moneyDelta = -ECON.buyRobot;
          o.text = "\u0420\u043E\u0431\u043E\u0442 \u0432\u0441\u0442\u0430\u043B \u043A \u043A\u043E\u043D\u0432\u0435\u0439\u0435\u0440\u0443.";
        }
        if (k === "request") {
          o.moneyDelta = -ECON.raiseCost;
          o.moraleDelta = 6;
          o.text = "\u041F\u0440\u0438\u0431\u0430\u0432\u043A\u0430 \u043E\u0434\u043E\u0431\u0440\u0435\u043D\u0430. \u041A\u043E\u043B\u043B\u0435\u043A\u0442\u0438\u0432 \u0434\u043E\u0432\u043E\u043B\u0435\u043D.";
        }
      } else {
        o.ok = false;
        o.mistake = true;
        o.fine = ECON.fineMistake;
        o.moraleDelta = -2;
        o.text = `\u041E\u0448\u0438\u0431\u043A\u0430: ${bad[0]}. \u041F\u0440\u043E\u0432\u0435\u0440\u044F\u044E\u0449\u0438\u0435 \u0432\u044B\u043F\u0438\u0441\u0430\u043B\u0438 \u0448\u0442\u0440\u0430\u0444.`;
      }
    } else {
      if (valid) {
        o.ok = false;
        o.mistake = true;
        o.moneyDelta = -ECON.lostOpportunity;
        if (k === "request") o.moraleDelta = -6;
        o.text = "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B \u0431\u044B\u043B\u0438 \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435 \u2014 \u043E\u0442\u043A\u0430\u0437 \u0437\u0440\u044F. \u0423\u043F\u0443\u0449\u0435\u043D\u0430 \u0432\u044B\u0433\u043E\u0434\u0430.";
      } else {
        o.bonus = ECON.bonusCorrect;
        if (k === "request") o.moraleDelta = -1;
        o.text = `\u0412\u0435\u0440\u043D\u043E: ${bad[0]}.`;
      }
    }
    state.money += o.moneyDelta - o.fine + o.bonus;
    state.morale = clamp(state.morale + o.moraleDelta, 0, 100);
    state.today = state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
    state.today.fines += o.fine;
    state.today.bonus += o.bonus;
    if (o.mistake) state.today.mistakes++;
    else state.today.correct++;
    return o;
  }
  function decideP2(state, visitor, decision) {
    markSeen(state, visitor);
    const bad = violations(visitor, state.day, true, state.seed);
    const valid = bad.length === 0;
    const o = { ok: true, mistake: false, text: "", moneyDelta: 0, moraleDelta: 0, fine: 0, bonus: 0 };
    const k = visitor.kind;
    let morale = 0;
    if (decision === "replace") {
      const r = replaceRequesterP2(state, visitor);
      o.moneyDelta = 0;
      o.moraleDelta = r.moraleDelta || 0;
      o.text = "\u0420\u0430\u0431\u043E\u0442\u043D\u0438\u043A \u0437\u0430\u043C\u0435\u043D\u0451\u043D \u0440\u043E\u0431\u043E\u0442\u043E\u043C. \u0420\u043E\u0431\u043E\u0442 \u0432\u0441\u0442\u0430\u043B \u043D\u0430 \u0435\u0433\u043E \u043C\u0435\u0441\u0442\u043E.";
      o.replacedCost = r.moneyDelta || 0;
    } else if (decision === "approve") {
      if (k === "request") {
        if (valid) {
          o.bonus = ECON.bonusCorrect;
          o.moneyDelta = -ECON.raiseCost;
          morale = 6;
          o.text = "\u041F\u0440\u0438\u0431\u0430\u0432\u043A\u0430 \u043E\u0434\u043E\u0431\u0440\u0435\u043D\u0430. \u041A\u043E\u043B\u043B\u0435\u043A\u0442\u0438\u0432 \u0434\u043E\u0432\u043E\u043B\u0435\u043D.";
        } else {
          o.ok = false;
          o.mistake = true;
          o.fine = ECON.fineMistake;
          morale = -2;
          o.text = `\u041E\u0448\u0438\u0431\u043A\u0430: ${bad[0]}. \u041F\u0440\u043E\u0432\u0435\u0440\u044F\u044E\u0449\u0438\u0435 \u0432\u044B\u043F\u0438\u0441\u0430\u043B\u0438 \u0448\u0442\u0440\u0430\u0444.`;
        }
      } else {
        const cost = k === "human" ? ECON.hireHuman : k === "android" ? ECON.buyAndroid : ECON.buyRobot;
        o.moneyDelta = -cost;
        hireP2(state, visitor, valid ? [] : violatedIds(visitor, state.day, state.seed));
        if (valid) {
          o.bonus = ECON.bonusCorrect;
          o.text = "\u041F\u0440\u0438\u043D\u044F\u0442. \u0416\u0434\u0451\u0442 \u0432 \u043E\u0431\u0449\u0435\u043C \u0441\u043F\u0438\u0441\u043A\u0435 \u0446\u0435\u0445\u0430.";
        } else {
          o.ok = false;
          o.mistake = true;
          o.fine = ECON.fineMistake;
          morale = -2;
          o.text = `\u041E\u0448\u0438\u0431\u043A\u0430: ${bad[0]}. \u0428\u0442\u0440\u0430\u0444 \u2014 \u0430 \u0440\u0430\u0431\u043E\u0442\u043D\u0438\u043A \u0443\u0436\u0435 \u0432 \u0448\u0442\u0430\u0442\u0435.`;
        }
      }
    } else {
      if (valid && k === "robot" && !P2.ROBOT_REJECT_PENALTY) {
        o.text = "\u0420\u043E\u0431\u043E\u0442\u0443 \u043E\u0442\u043A\u0430\u0437\u0430\u043D\u043E. \u0411\u0435\u0437 \u0448\u0442\u0440\u0430\u0444\u0430.";
      } else if (valid && k === "android" && !P2.ANDROID_REJECT_PENALTY) {
        o.text = "\u0410\u043D\u0434\u0440\u043E\u0438\u0434\u0443 \u043E\u0442\u043A\u0430\u0437\u0430\u043D\u043E. \u0411\u0435\u0437 \u0448\u0442\u0440\u0430\u0444\u0430.";
      } else if (valid && k === "request") {
        o.ok = false;
        o.mistake = true;
        morale = P2.RAISE_REJECT_MORALE;
        o.text = `\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B \u0431\u044B\u043B\u0438 \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435 \u2014 \u0432 \u043F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0438 \u043E\u0442\u043A\u0430\u0437\u0430\u043D\u043E \u0437\u0440\u044F. \u041C\u043E\u0440\u0430\u043B\u044C ${P2.RAISE_REJECT_MORALE}, \u0431\u0435\u0437 \u0448\u0442\u0440\u0430\u0444\u0430.`;
      } else if (valid) {
        o.ok = false;
        o.mistake = true;
        o.moneyDelta = -ECON.lostOpportunity;
        o.text = "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B \u0431\u044B\u043B\u0438 \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435 \u2014 \u043E\u0442\u043A\u0430\u0437 \u0437\u0440\u044F. \u0423\u043F\u0443\u0449\u0435\u043D\u0430 \u0432\u044B\u0433\u043E\u0434\u0430.";
      } else {
        o.bonus = ECON.bonusCorrect;
        if (k === "request") morale = -1;
        o.text = `\u0412\u0435\u0440\u043D\u043E: ${bad[0]}.`;
      }
    }
    state.money += o.moneyDelta - o.fine + o.bonus;
    if (morale) o.moraleDelta = applyMorale(state, morale);
    state.today = state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
    state.today.fines += o.fine;
    state.today.bonus += o.bonus;
    if (o.mistake) state.today.mistakes++;
    else state.today.correct++;
    if (o.replacedCost) o.moneyDelta += o.replacedCost;
    return o;
  }
  function markSeen(state, visitor) {
    state.seen = state.seen || { android: false, robot: false };
    if (visitor?.kind === "android" || visitor?.kind === "robot") state.seen[visitor.kind] = true;
  }
  function showType(state, type) {
    if (!state?.p2 || type === "human") return true;
    return !!state.seen?.[type] || (type === "android" ? state.androids : state.robots) > 0;
  }

  // src/game/shift.js
  function newState(seed) {
    return {
      seed,
      day: 1,
      money: ECON.startMoney,
      morale: ECON.startMorale,
      humans: ECON.startHumans,
      androids: 0,
      robots: 0,
      history: [],
      // отчёты по дням
      over: null
      // причина досрочного конца игры (забастовка)
    };
  }
  function endDay(state) {
    const cfg = DAYS[state.day - 1];
    const t = state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
    const output = projectedOutput(state);
    const revenue = output * ECON.revenuePerUnit;
    const upkeep = state.humans * ECON.upkeepHuman + state.androids * ECON.upkeepAndroid + state.robots * ECON.upkeepRobot;
    const quotaMet = output >= cfg.quota;
    const quotaFine = quotaMet ? 0 : ECON.missedQuota;
    const moraleBefore = state.morale;
    let drift = 0;
    if (state.robots + state.androids > state.humans) drift -= 3;
    if (!quotaMet) drift -= 2;
    state.morale = clamp(state.morale + drift, 0, 100);
    const moneyBefore = state.money;
    state.money += revenue - upkeep - quotaFine;
    const report = {
      day: state.day,
      date: cfg.date,
      quota: cfg.quota,
      output,
      quotaMet,
      revenue,
      upkeep,
      quotaFine,
      fines: t.fines,
      bonus: t.bonus,
      mistakes: t.mistakes,
      correct: t.correct,
      moneyBefore,
      moneyAfter: state.money,
      moraleBefore,
      moraleAfter: state.morale,
      humans: state.humans,
      androids: state.androids,
      robots: state.robots
    };
    state.history.push(report);
    state.today = null;
    if (state.morale <= 0) state.over = "strike";
    return report;
  }

  // src/game/report.js
  function verdict(state) {
    if (state.over === "strike") {
      return { title: "\u0417\u0410\u0411\u0410\u0421\u0422\u041E\u0412\u041A\u0410", text: "\u0420\u0430\u0431\u043E\u0447\u0438\u0435 \u0432\u044B\u0448\u043B\u0438 \u0437\u0430 \u0432\u043E\u0440\u043E\u0442\u0430 \u0441 \u043F\u043B\u0430\u043A\u0430\u0442\u0430\u043C\u0438 \xAB\u041C\u042B \u041D\u0415 \u0414\u0415\u0422\u0410\u041B\u0418\xBB. \u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432 \u0438\u0449\u0435\u0442 \u0432\u0438\u043D\u043E\u0432\u0430\u0442\u043E\u0433\u043E. \u0412\u044B \u2014 \u043F\u0435\u0440\u0432\u044B\u0439 \u043A\u0430\u043D\u0434\u0438\u0434\u0430\u0442." };
    }
    if (state.money < 0) return { title: "\u0411\u0410\u041D\u041A\u0420\u041E\u0422\u0421\u0422\u0412\u041E", text: `\u0424\u0430\u0431\u0440\u0438\u043A\u0430 \u0432 \u0434\u043E\u043B\u0433\u0430\u0445 (${state.money}$). \u0428\u0442\u0440\u0430\u0444\u044B \u0438 \u0437\u0430\u043A\u0443\u043F\u043A\u0438 \u0441\u044A\u0435\u043B\u0438 \u0432\u0441\u0451. \u041A\u0440\u0435\u0434\u0438\u0442\u043E\u0440\u044B \u0443\u0436\u0435 \u0432 \u043F\u0440\u0438\u0451\u043C\u043D\u043E\u0439.` };
    const met = state.history.filter((h) => h.quotaMet).length;
    if (state.humans === 0) return { title: "\u0426\u0415\u0425 \u0411\u0415\u0417 \u041B\u042E\u0414\u0415\u0419", text: "\u0422\u0438\u0448\u0438\u043D\u0430, \u0440\u043E\u0432\u043D\u044B\u0439 \u0433\u0443\u043B \u0438 \u043D\u0438 \u043E\u0434\u043D\u043E\u0439 \u0436\u0430\u043B\u043E\u0431\u044B. \u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432 \u0432 \u0432\u043E\u0441\u0442\u043E\u0440\u0433\u0435. \u0412\u0430\u043C \u043F\u043E\u0447\u0435\u043C\u0443-\u0442\u043E \u043D\u0435 \u043F\u043E \u0441\u0435\u0431\u0435." };
    if (met === LAST_DAY && state.morale >= 55) return { title: "\u0417\u041E\u041B\u041E\u0422\u0410\u042F \u0421\u0415\u0420\u0415\u0414\u0418\u041D\u0410", text: "\u041F\u043B\u0430\u043D \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D, \u043B\u044E\u0434\u0438 \u043E\u0441\u0442\u0430\u043B\u0438\u0441\u044C, \u0436\u0435\u043B\u0435\u0437\u043E \u0442\u043E\u0436\u0435. \u0420\u0435\u0434\u043A\u0438\u0439 \u0441\u043B\u0443\u0447\u0430\u0439. \u041F\u043E\u043A\u0430 \u0447\u0442\u043E." };
    if (met === LAST_DAY) return { title: "\u042D\u0424\u0424\u0415\u041A\u0422\u0418\u0412\u041D\u042B\u0419 \u041C\u0415\u041D\u0415\u0414\u0416\u0415\u0420", text: "\u041F\u043B\u0430\u043D \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D. \u0412 \u043A\u0443\u0440\u0438\u043B\u043A\u0435 \u0441\u0442\u0430\u043B\u043E \u0442\u0438\u0448\u0435, \u0447\u0435\u043C \u0431\u044B\u043B\u043E. \u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432 \u0441\u0442\u0430\u0432\u0438\u0442 \u0432\u0430\u0441 \u0432 \u043F\u0440\u0438\u043C\u0435\u0440." };
    if (met === 0) return { title: "\u0421\u041E\u0412\u0415\u0422 \u041D\u0415\u0414\u041E\u0412\u041E\u041B\u0415\u041D", text: "\u041D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u043E\u0433\u043E \u043F\u043B\u0430\u043D\u0430. \u0421\u043A\u043E\u0440\u043E \u043D\u0430 \u0432\u0430\u0448\u0435 \u043C\u0435\u0441\u0442\u043E \u043F\u0440\u0438\u0434\u0451\u0442 \u043A\u0442\u043E-\u0442\u043E (\u0438\u043B\u0438 \u0447\u0442\u043E-\u0442\u043E) \u0431\u043E\u043B\u0435\u0435 \u043F\u043E\u0441\u043B\u0443\u0448\u043D\u043E\u0435." };
    return { title: "\u041F\u041E\u041A\u0410 \u0414\u0415\u0420\u0416\u0418\u0422\u0415\u0421\u042C", text: `\u041F\u043B\u0430\u043D \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D ${met} \u0438\u0437 ${LAST_DAY} \u0434\u043D\u0435\u0439. \u0421\u043E\u0432\u0435\u0442 \u0434\u0430\u043B \u0432\u0430\u043C \u0435\u0449\u0451 \u043E\u0434\u043D\u0443 \u0441\u043C\u0435\u043D\u0443.` };
  }

  // src/utils/fullscreen.js
  function isIPhone() {
    return typeof navigator !== "undefined" && /iPhone|iPod/i.test(navigator.userAgent || "");
  }
  function fullscreenSupported() {
    if (typeof document === "undefined") return false;
    if (isIPhone()) return false;
    const el = document.documentElement;
    return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || el.requestFullscreen || el.webkitRequestFullscreen || el.webkitRequestFullScreen);
  }
  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }
  async function enterFullscreen(scale) {
    const el = document.documentElement;
    if (scale) scale.fullscreenTarget = el;
    try {
      if (scale?.startFullscreen) scale.startFullscreen();
    } catch (_) {
    }
    if (!isFullscreen()) {
      try {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else if (el.webkitRequestFullScreen) el.webkitRequestFullScreen();
      } catch (err) {
        console.warn("[fullscreen]", err);
      }
    }
    try {
      await screen.orientation.lock("landscape");
    } catch (_) {
    }
  }
  async function exitFullscreen(scale) {
    try {
      if (scale?.stopFullscreen) scale.stopFullscreen();
    } catch (_) {
    }
    if (isFullscreen()) {
      try {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        else if (document.webkitCancelFullScreen) document.webkitCancelFullScreen();
      } catch (err) {
        console.warn("[fullscreen]", err);
      }
    }
  }

  // src/view/FullscreenButton.js
  var DEFAULTS = { x: 1244, y: 28, size: 42, depth: 2500 };
  function setIcon(label, on) {
    label.setText(on ? "\u2715" : "\u26F6");
  }
  function attachFullscreenButton(scene) {
    if (!fullscreenSupported()) return null;
    const layout = scene.registry.get("manifest")?.layout || {};
    const cfg = { ...DEFAULTS, ...layout.fullscreen || {} };
    const size = cfg.size || DEFAULTS.size;
    const depth = cfg.depth || DEFAULTS.depth;
    const root = scene.add.container(cfg.x, cfg.y).setDepth(depth).setScrollFactor(0);
    const bg = scene.add.rectangle(0, 0, size, size, 922136, 0.82).setStrokeStyle(2, 5661045).setInteractive({ useHandCursor: true });
    const label = scene.add.text(0, 0, "\u26F6", {
      fontFamily: "sans-serif",
      fontSize: `${Math.round(size * 0.52)}px`,
      color: "#ffd166",
      fontStyle: "bold"
    }).setOrigin(0.5);
    root.add([bg, label]);
    setIcon(label, isFullscreen());
    const refresh = () => setIcon(label, isFullscreen());
    const onChange = () => refresh();
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    scene.scale?.on?.("enterfullscreen", refresh);
    scene.scale?.on?.("leavefullscreen", refresh);
    scene.scale?.on?.("fullscreenchange", refresh);
    scene.events.once("shutdown", () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
      scene.scale?.off?.("enterfullscreen", refresh);
      scene.scale?.off?.("leavefullscreen", refresh);
      scene.scale?.off?.("fullscreenchange", refresh);
    });
    bg.on("pointerover", () => bg.setFillStyle(1712688, 0.95));
    bg.on("pointerout", () => bg.setFillStyle(922136, 0.82));
    bg.on("pointerdown", () => {
      if (isFullscreen()) exitFullscreen(scene.scale);
      else enterFullscreen(scene.scale);
    });
    return root;
  }

  // src/config/flags.js
  function getFlags() {
    let management = false;
    if (typeof window !== "undefined" && window.__DESK_MANAGEMENT === true) management = true;
    try {
      const q = typeof location !== "undefined" ? new URLSearchParams(location.search) : null;
      if (q && q.get("management") === "1") management = true;
    } catch (_) {
    }
    return { management };
  }

  // src/game/rooms/tally.js
  var present = (w) => !w.injured && !w.broken;
  function serviceStrength(state, s) {
    const r = state.floor.rooms[s];
    if (!r?.owned || !AURA[s]) return 0;
    const ws = occupants(state, s).filter(present);
    return Math.min(1, ws.reduce((a, w) => a + (AURA[s][w.type] || 0) * profFactor(w, s), 0) / P2.SERVICE_SEATS_DIV);
  }
  function aurasFor(state, roomId) {
    const out = { repair: 0, canteen: 0, medbay: 0 };
    for (const s of Object.keys(AURA)) {
      const k = roomId === s || (P2.SERVICE_TARGETS[s] || []).includes(roomId) ? 1 : 0;
      if (k) out[s] = serviceStrength(state, s) * k;
    }
    return out;
  }
  function serviceBoost(state, roomId) {
    const a = aurasFor(state, roomId);
    let m = 1;
    for (const [s, targets] of Object.entries(P2.SERVICE_TARGETS)) if (targets.includes(roomId)) m *= 1 + P2.SERVICE_OUTPUT_BOOST * a[s];
    return m;
  }
  function neighbors(state, roomId, w) {
    const list = [];
    for (const o of occupants(state, roomId)) if (o.id !== w.id && present(o)) list.push({ o, k: P2.NEIGHBOR_SAME_ROOM, roomId });
    for (const r of ROOMS) {
      if (r.id === roomId || !adjacent(roomId, r.id)) continue;
      for (const o of occupants(state, r.id)) if (present(o)) list.push({ o, k: P2.NEIGHBOR_ADJ_ROOM, roomId: r.id });
    }
    return list;
  }
  function pairEffect(w, o, nbList) {
    const p = PAIRS[pairKey(w.type, o.type)];
    if (!p) return { output: 0, defect: 0 };
    let output = p.output?.[w.type] || 0;
    if (pairKey(w.type, o.type) === "human+robot" && output < 0 && nbList.some((n) => n.o.type === "android")) output *= 1 - P2.BRIDGE_REDUCTION;
    return { output, defect: p.defect || 0 };
  }
  function workerFormula(state, w, roomId, { roll }) {
    const room = ROOMS.find((r) => r.id === roomId);
    const f = { id: w.id, name: w.name, type: w.type, roomId, absent: !present(w) };
    if (f.absent) return { ...f, gross: 0, net: 0, defect: 0, why: w.injured ? "\u0442\u0440\u0430\u0432\u043C\u0430" : "\u043F\u043E\u043B\u043E\u043C\u043A\u0430" };
    f.base = BASE_OUTPUT[w.type];
    f.morale = w.type === "human" ? moraleFactor(state.morale) : 1;
    f.fatigue = w.type === "human" ? 1 - P2.FATIGUE_OUTPUT * (w.fatigue || 0) : 1;
    f.stupor = w.type === "human" && state.stupor ? P2.STUPOR_OUTPUT : 1;
    f.room = room.kind === "prod" ? ROOM_COEF[roomId][w.type] : 0;
    f.prof = profFactor(w, roomId);
    f.service = room.kind === "prod" ? serviceBoost(state, roomId) : 1;
    const nb = neighbors(state, roomId, w);
    let nbSum = 0, defAdd = 0;
    for (const n of nb) {
      const e = pairEffect(w, n.o, nb);
      nbSum += e.output * n.k;
      defAdd += e.defect * n.k;
    }
    f.neighbors = Math.max(-P2.NEIGHBOR_CLAMP, Math.min(P2.NEIGHBOR_CLAMP, nbSum));
    f.doc = (w.mod || 1) * w.flaws.reduce((a, id) => a * (flawInfo(id)?.output || 1), 1);
    f.spread = roll ? 1 + (hash01(state.seed, "spread", state.day, w.id) * 2 - 1) * P2.SPREAD : 1;
    f.gross = f.base * f.morale * f.fatigue * f.stupor * f.room * f.prof * f.service * (1 + f.neighbors) * f.doc * f.spread;
    const rd = ROOM_DEFECT[roomId] || {};
    f.defect = Math.max(0, Math.min(60, P2.BASE_DEFECT + (rd["*"] || 0) + (rd[w.type] || 0) + defAdd));
    f.net = f.gross * (1 - f.defect / 100);
    return f;
  }
  function pairMorale(state) {
    const placed = [];
    for (const r of ROOMS) for (const w of occupants(state, r.id)) if (present(w)) placed.push({ w, roomId: r.id });
    let sum = 0;
    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i], b = placed[j];
        const k = a.roomId === b.roomId ? P2.NEIGHBOR_SAME_ROOM : adjacent(a.roomId, b.roomId) ? P2.NEIGHBOR_ADJ_ROOM : 0;
        if (!k) continue;
        const p = PAIRS[pairKey(a.w.type, b.w.type)];
        if (p?.morale) sum += p.morale * k;
      }
    }
    return sum;
  }
  function computeShift(state, { roll = true } = {}) {
    const workers = [];
    const rooms = [];
    for (const r of ROOMS) {
      const fr = state.floor.rooms[r.id];
      if (!fr?.owned) continue;
      const ws = occupants(state, r.id).map((w) => workerFormula(state, w, r.id, { roll }));
      workers.push(...ws);
      const out = ws.reduce((a, f) => a + f.net, 0);
      const prodWs = ws.filter((f) => !f.absent);
      const eff = prodWs.length && r.kind === "prod" ? prodWs.reduce((a, f) => a + f.room * f.prof * (1 + f.neighbors), 0) / prodWs.length : null;
      rooms.push({
        id: r.id,
        name: r.name,
        kind: r.kind,
        seats: fr.seats,
        filled: ws.length,
        output: out,
        eff,
        strength: r.kind === "service" ? serviceStrength(state, r.id) : null
      });
    }
    const output = Math.round(workers.reduce((a, f) => a + f.net, 0));
    return { output, workers, rooms, pairMorale: pairMorale(state) };
  }
  function roomTone(state, roomId) {
    const r = ROOMS.find((x) => x.id === roomId);
    if (r.kind !== "prod") return occupants(state, roomId).length ? "ok" : null;
    const ws = occupants(state, roomId).filter(present);
    if (!ws.length) return null;
    const eff = ws.map((w) => workerFormula(state, w, roomId, { roll: false })).reduce((a, f) => a + f.room * f.prof * (1 + f.neighbors), 0) / ws.length;
    return eff >= 1.1 ? "good" : eff >= 0.9 ? "ok" : "bad";
  }
  function expectedByRoom(state) {
    const sh = computeShift(state, { roll: false });
    const out = {};
    for (const r of sh.rooms) {
      const strength = r.kind === "service" ? serviceStrength(state, r.id) : null;
      out[r.id] = { output: Math.round(r.output), kind: r.kind, eff: r.eff, aura: strength };
    }
    return { rooms: out, total: sh.output };
  }

  // src/game/rooms/health.js
  function advanceHealth(state) {
    const events = [];
    let repairs = 0;
    for (const w of state.roster) {
      const at = locate(state, w.id);
      const aura = at ? aurasFor(state, at.roomId) : { repair: 0, canteen: 0, medbay: 0 };
      if (w.type === "human") {
        if (w.injured > 0) {
          w.injured -= 1;
          w.fatigue = Math.max(0, w.fatigue - P2.FATIGUE_REST);
          continue;
        }
        if (!at) {
          w.fatigue = Math.max(0, w.fatigue - P2.FATIGUE_REST);
          continue;
        }
        const extra = ROOM_FATIGUE_EXTRA[at.roomId] || 0;
        w.fatigue = Math.max(0, Math.min(P2.FATIGUE_MAX, w.fatigue + P2.FATIGUE_PER_DAY + extra - aura.canteen));
        let p = P2.INJURY_BASE + P2.INJURY_PER_FATIGUE * w.fatigue + (ROOM_HAZARD[at.roomId] || 0);
        for (const f of w.flaws) p += flawInfo(f)?.injury || 0;
        p *= 1 - P2.AURA_EFFECT * aura.medbay;
        if (hash01(state.seed, "injury", state.day, w.id) < p) {
          w.injured = P2.INJURY_DAYS;
          events.push({ kind: "injury", name: w.name, life: w.life, days: P2.INJURY_DAYS });
        }
      } else {
        if (w.broken > 0) {
          w.broken -= 1;
          continue;
        }
        if (!at) continue;
        let p = 0;
        for (const f of w.flaws) p += flawInfo(f)?.breakdown || 0;
        p *= 1 - P2.AURA_EFFECT * aura.repair;
        if (p && hash01(state.seed, "break", state.day, w.id) < p) {
          w.broken = P2.BREAKDOWN_DAYS;
          repairs += P2.REPAIR_COST;
          events.push({ kind: "breakdown", name: w.name, cost: P2.REPAIR_COST });
        }
      }
    }
    return { events, repairs };
  }

  // src/game/rooms/finale.js
  function endingChecks(state, { output = state.lastOutput ?? 0 } = {}) {
    const evening = P2.RIOT_COUNTS_PASSIVE ? state.morale : state.moraleBeforePassive ?? state.morale;
    const drop = (state.moraleDayStart ?? state.morale) - evening;
    const placed = placedStaff(state);
    const humansOnSeats = placed.filter((w) => w.type === "human").length;
    const machinesOnSeats = placed.length - humansOnSeats;
    return {
      riot: drop >= P2.RIOT_DROP_PER_DAY,
      // правка Вадима: первый вечер в минусе — предупреждение и день на исправление; конец — если в минусе снова
      bankrupt: state.money < 0 && (state.bankruptDays || 0) >= P2.BANKRUPT_GRACE_DAYS,
      inDebt: state.money < 0,
      // pt249u: финал — выпуск выше предела плана И на рабочих местах ни одного человека; тихий финал — мораль 0
      correct: output > P2.PLAN_CAP && humansOnSeats === 0 || state.morale <= 0,
      finale: output > P2.PLAN_CAP && humansOnSeats === 0,
      output,
      drop,
      humansOnSeats,
      machinesOnSeats
    };
  }
  var ENDINGS = {
    riot: {
      title: "\u0421\u0418\u041B\u042C\u041D\u042B\u0419 \u0411\u0423\u041D\u0422",
      text: "\u0422\u0435\u0440\u043F\u0435\u043D\u0438\u0435 \u043A\u043E\u043D\u0447\u0438\u043B\u043E\u0441\u044C \u0437\u0430 \u043E\u0434\u0438\u043D \u0434\u0435\u043D\u044C. \u041B\u044E\u0434\u0438 \u0432\u043E\u0448\u043B\u0438 \u0432 \u043A\u0430\u0431\u0438\u043D\u0435\u0442 \u0431\u0435\u0437 \u0441\u0442\u0443\u043A\u0430 \u0438 \u0432\u044B\u043D\u0435\u0441\u043B\u0438 \u0432\u0430\u0441 \u0437\u0430 \u0432\u043E\u0440\u043E\u0442\u0430 \u0432\u043C\u0435\u0441\u0442\u0435 \u0441\u043E \u0441\u0442\u043E\u043B\u043E\u043C."
    },
    bankrupt: {
      title: "\u0411\u0410\u041D\u041A\u0420\u041E\u0422\u0421\u0422\u0412\u041E",
      text: "\u041A\u0430\u0441\u0441\u0430 \u043F\u0443\u0441\u0442\u0430. \u041A\u0440\u0435\u0434\u0438\u0442\u043E\u0440\u044B \u043E\u043F\u0435\u0447\u0430\u0442\u0430\u043B\u0438 \u0446\u0435\u0445. \u0421\u0442\u0430\u043D\u043A\u0438, \u043B\u044E\u0434\u0438 \u0438 \u0432\u044B \u2014 \u0442\u0435\u043F\u0435\u0440\u044C \u0447\u044C\u0438-\u0442\u043E \u0430\u043A\u0442\u0438\u0432\u044B."
    },
    correct: {
      title: "\u0417\u0410\u041C\u0415\u041D\u0410",
      text: "\u0412 \u0446\u0435\u0445\u0435 \u043D\u0438 \u043E\u0434\u043D\u043E\u0433\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430. \u0423\u0442\u0440\u043E\u043C \u0443 \u0432\u0430\u0448\u0435\u0433\u043E \u0441\u0442\u043E\u043B\u0430 \u0441\u0442\u043E\u0438\u0442 \u0440\u043E\u0431\u043E\u0442 \u0441 \u0432\u0430\u0448\u0438\u043C \u043F\u0440\u043E\u043F\u0443\u0441\u043A\u043E\u043C. \xAB\u0421\u043F\u0430\u0441\u0438\u0431\u043E \u0437\u0430 \u0440\u0430\u0431\u043E\u0442\u0443. \u0414\u0430\u043B\u044C\u0448\u0435 \u044F \u0441\u0430\u043C\xBB."
    },
    correctSlow: {
      title: "\u0417\u0410\u041C\u0415\u041D\u0410",
      text: "\u041C\u043E\u0440\u0430\u043B\u044C \u043A\u043E\u043D\u0447\u0438\u043B\u0430\u0441\u044C \u0442\u0438\u0445\u043E, \u0431\u0435\u0437 \u043A\u0440\u0438\u043A\u043E\u0432. \u041B\u044E\u0434\u0438 \u043F\u0440\u043E\u0441\u0442\u043E \u043F\u0435\u0440\u0435\u0441\u0442\u0430\u043B\u0438 \u043F\u0440\u0438\u0445\u043E\u0434\u0438\u0442\u044C. \u0423\u0442\u0440\u043E\u043C \u0443 \u0432\u0430\u0448\u0435\u0433\u043E \u0441\u0442\u043E\u043B\u0430 \u0441\u0442\u043E\u0438\u0442 \u0440\u043E\u0431\u043E\u0442: \xAB\u0412\u0430\u0448 \u0443\u0447\u0430\u0441\u0442\u043E\u043A \u043E\u043F\u0442\u0438\u043C\u0438\u0437\u0438\u0440\u043E\u0432\u0430\u043D\xBB."
    }
  };
  function checkEnding(state, opts) {
    const c = endingChecks(state, opts);
    for (const id of P2.ENDING_ORDER) {
      if (!c[id]) continue;
      const key = id === "correct" && !c.finale ? "correctSlow" : id;
      return { id, ...ENDINGS[key], checks: c };
    }
    return null;
  }
  var FINALE = {
    directive: "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432: \u043F\u043E\u0437\u0434\u0440\u0430\u0432\u043B\u044F\u0435\u043C! \u0426\u0435\u0445 \u043F\u0440\u0435\u0432\u0437\u043E\u0448\u0451\u043B \u0432\u0441\u0435\u0445 \u043A\u043E\u043D\u043A\u0443\u0440\u0435\u043D\u0442\u043E\u0432. \u041E\u0441\u0442\u0430\u043B\u0441\u044F \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0448\u0442\u0440\u0438\u0445.",
    robotLine: "\u041F\u0420\u041E\u0412\u0415\u0420\u041A\u0410 \u0417\u0410\u0412\u0415\u0420\u0428\u0415\u041D\u0410. \u041D\u0410\u0419\u0414\u0415\u041D \u041F\u041E\u0421\u041B\u0415\u0414\u041D\u0418\u0419 \u041D\u0415\u042D\u0424\u0424\u0415\u041A\u0422\u0418\u0412\u041D\u042B\u0419 \u042D\u041B\u0415\u041C\u0415\u041D\u0422. \u042D\u0422\u041E \u0412\u042B. \u041F\u0420\u0418\u042F\u0422\u041D\u041E\u0413\u041E \u041E\u0422\u0414\u042B\u0425\u0410.",
    rule: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C\u0441\u044F \u0432 \u043E\u0442\u043F\u0443\u0441\u043A.",
    button: "\u041F\u0420\u0418\u041D\u042F\u0422\u042C",
    thanks: "\u0421\u041F\u0410\u0421\u0418\u0411\u041E \u0417\u0410 \u0418\u0413\u0420\u0423"
  };

  // src/game/events.js
  var LORE = [
    "\u0412 \u0441\u043E\u0441\u0435\u0434\u043D\u0435\u043C \u0433\u043E\u0440\u043E\u0434\u0435 \u043E\u0442\u043A\u0440\u044B\u043B\u0441\u044F \u0437\u0430\u0432\u043E\u0434, \u0433\u0434\u0435 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440 \u2014 \u0442\u043E\u0441\u0442\u0435\u0440. \u0410\u043A\u0446\u0438\u0438 \u0432\u044B\u0440\u043E\u0441\u043B\u0438 \u043D\u0430 4 %.",
    "\u0423\u0447\u0451\u043D\u044B\u0435: \u0440\u043E\u0431\u043E\u0442\u044B \u043D\u0435 \u0443\u0441\u0442\u0430\u044E\u0442, \u043D\u043E \u0438\u043D\u043E\u0433\u0434\u0430 \u0433\u0440\u0443\u0441\u0442\u043D\u043E \u0441\u043C\u043E\u0442\u0440\u044F\u0442 \u0432 \u043E\u043A\u043D\u043E.",
    "\u041F\u0440\u043E\u0444\u0441\u043E\u044E\u0437 \u0440\u043E\u0431\u043E\u0442\u043E\u0442\u0435\u0445\u043D\u0438\u043A\u0438 \u043F\u0440\u043E\u0432\u0451\u043B \u043F\u0435\u0440\u0432\u043E\u0435 \u0441\u043E\u0431\u0440\u0430\u043D\u0438\u0435. \u0420\u0435\u0448\u0435\u043D\u0438\u0435 \u043F\u0440\u0438\u043D\u044F\u0442\u043E \u0435\u0434\u0438\u043D\u043E\u0433\u043B\u0430\u0441\u043D\u043E \u0437\u0430 0,3 \u0441\u0435\u043A\u0443\u043D\u0434\u044B.",
    "\u0421\u0438\u043D\u043E\u043F\u0442\u0438\u043A\u0438 \u043E\u0431\u0435\u0449\u0430\u044E\u0442 \u0434\u043E\u0436\u0434\u044C \u0438\u0437 \u0433\u0430\u0435\u043A. \u041D\u0435 \u0437\u0430\u0431\u0443\u0434\u044C\u0442\u0435 \u043A\u0430\u0441\u043A\u0443.",
    "\u041C\u0438\u043D\u0438\u0441\u0442\u0435\u0440\u0441\u0442\u0432\u043E \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u0440\u0435\u043A\u043E\u043C\u0435\u043D\u0434\u0443\u0435\u0442 \u0443\u043B\u044B\u0431\u0430\u0442\u044C\u0441\u044F \u043D\u0435 \u0440\u0435\u0436\u0435 \u0440\u0430\u0437\u0430 \u0432 \u0441\u043C\u0435\u043D\u0443.",
    "\u0412 \u0441\u0442\u043E\u043B\u043E\u0432\u043E\u0439 \u0437\u0430\u043A\u043E\u043D\u0447\u0438\u043B\u0441\u044F \u043A\u043E\u043C\u043F\u043E\u0442. \u041F\u0440\u0438\u0447\u0438\u043D\u044B \u0432\u044B\u044F\u0441\u043D\u044F\u044E\u0442\u0441\u044F.",
    "\u041D\u0430\u0439\u0434\u0435\u043D\u0430 \u043A\u043E\u0448\u043A\u0430 \u0432 \u0432\u0435\u043D\u0442\u0438\u043B\u044F\u0446\u0438\u0438 \u0446\u0435\u0445\u0430. \u041D\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0430 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u0451\u0440\u043E\u043C \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0430.",
    "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432 \u043F\u0440\u0438\u043E\u0431\u0440\u0451\u043B \u043A\u0430\u0440\u0442\u0438\u043D\u0443 \xAB\u042D\u0444\u0444\u0435\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C\xBB. \u041D\u0430 \u043D\u0435\u0439 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435\u0442.",
    "\u041E\u043F\u0440\u043E\u0441: 87 % \u0441\u0442\u0430\u043D\u043A\u043E\u0432 \u0434\u043E\u0432\u043E\u043B\u044C\u043D\u044B \u0443\u0441\u043B\u043E\u0432\u0438\u044F\u043C\u0438 \u0442\u0440\u0443\u0434\u0430. \u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435 13 % \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438.",
    "\u041A\u0443\u0440\u0441 \u0443\u0441\u043B\u043E\u0432\u043D\u043E\u0439 \u0433\u0430\u0439\u043A\u0438 \u043A \u0434\u043E\u043B\u043B\u0430\u0440\u0443 \u0441\u0442\u0430\u0431\u0438\u043B\u0435\u043D."
  ];
  var FORMAL = [
    "\u0413\u041B\u041E\u0411\u0410\u041B\u042C\u041D\u041E: \u043C\u0438\u0440\u043E\u0432\u043E\u0435 \u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0441\u0442\u0432\u043E \u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0445 \u0433\u0430\u0435\u043A \u0432\u044B\u0440\u043E\u0441\u043B\u043E \u043D\u0430 2,1 %.",
    "\u0413\u041B\u041E\u0411\u0410\u041B\u042C\u041D\u041E: \u041E\u041E\u041D \u043F\u0440\u0438\u0437\u044B\u0432\u0430\u0435\u0442 \u043A \u0433\u0443\u043C\u0430\u043D\u043D\u043E\u0439 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0437\u0430\u0446\u0438\u0438. \u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432 \u0438\u0437\u0443\u0447\u0430\u0435\u0442 \u0441\u043B\u043E\u0432\u043E \xAB\u0433\u0443\u043C\u0430\u043D\u043D\u043E\u0439\xBB.",
    "\u0413\u041B\u041E\u0411\u0410\u041B\u042C\u041D\u041E: \u0431\u0438\u0440\u0436\u0438 \u0437\u0430\u043A\u0440\u044B\u043B\u0438\u0441\u044C \u0440\u043E\u0441\u0442\u043E\u043C. \u0420\u043E\u0441\u0442 \u043D\u0435 \u043F\u0440\u043E\u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u043B.",
    "\u0413\u041B\u041E\u0411\u0410\u041B\u042C\u041D\u041E: \u0412\u0441\u0435\u043C\u0438\u0440\u043D\u044B\u0439 \u0431\u0430\u043D\u043A \u043F\u0440\u0438\u0437\u043D\u0430\u043B \u043B\u044E\u0434\u0435\u0439 \xAB\u0443\u0441\u0442\u0430\u0440\u0435\u0432\u0430\u044E\u0449\u0438\u043C \u0430\u043A\u0442\u0438\u0432\u043E\u043C\xBB.",
    "\u0413\u041B\u041E\u0411\u0410\u041B\u042C\u041D\u041E: \u0432 \u0416\u0435\u043D\u0435\u0432\u0435 \u043F\u0440\u043E\u0448\u0451\u043B \u0441\u0430\u043C\u043C\u0438\u0442 \u043F\u043E \u0432\u043E\u043F\u0440\u043E\u0441\u0430\u043C \u043E\u0442\u0434\u044B\u0445\u0430. \u041E\u0442\u0434\u044B\u0445\u0430\u0442\u044C \u043D\u0438\u043A\u0442\u043E \u043D\u0435 \u0441\u0442\u0430\u043B."
  ];
  var PRODUCTS = ["\u0443\u0441\u043B\u043E\u0432\u043D\u044B\u0445 \u0433\u0430\u0435\u043A", "\u043B\u0435\u0432\u044B\u0445 \u0432\u0430\u0440\u0435\u0436\u0435\u043A \u0434\u043B\u044F \u0440\u043E\u0431\u043E\u0442\u043E\u0432", "\u0442\u0430\u0431\u043B\u0438\u0447\u0435\u043A \xAB\u041D\u0435 \u0434\u0443\u043C\u0430\u0442\u044C\xBB", "\u0437\u0430\u043F\u0430\u0441\u043D\u044B\u0445 \u0443\u043B\u044B\u0431\u043E\u043A", "\u0432\u0442\u0443\u043B\u043E\u043A \u044D\u0444\u0444\u0435\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438", "\u043F\u0443\u0441\u0442\u044B\u0445 \u043A\u043E\u0440\u043E\u0431\u043E\u043A \u043E\u0442 \u043A\u043E\u0440\u043E\u0431\u043E\u043A"];
  function newsFor(seed, day, extra = []) {
    const n = 1 + Math.floor(hash01(seed, "nn", day) * 3);
    const items = [];
    for (let i = 0; i < n; i++) items.push(LORE[Math.floor(hash01(seed, "lore", day, i) * LORE.length)]);
    return { formal: FORMAL[Math.floor(hash01(seed, "formal", day) * FORMAL.length)], items: [...extra, ...[...new Set(items)]] };
  }
  function highlightFor(seed, day, shift, ctx) {
    const product = PRODUCTS[Math.floor(hash01(seed, "prod", day) * PRODUCTS.length)];
    const cands = [];
    const best = shift.workers.filter((w) => !w.absent).sort((a, b) => b.net - a.net)[0];
    if (best) cands.push({ score: best.net / 20, title: "\u0420\u0410\u0411\u041E\u0422\u041D\u0418\u041A \u0421\u041C\u0415\u041D\u042B", value: best.name, sub: `${Math.round(best.net)} ${product} \u043B\u0438\u0447\u043D\u043E` });
    const defects = Math.round(shift.workers.reduce((a, w) => a + w.gross - w.net, 0));
    if (defects > 0) cands.push({ score: defects / 4, title: "\u0411\u0420\u0410\u041A", value: `${defects} ${product}`, sub: "\u0441 \u0432\u044B\u0440\u0430\u0436\u0435\u043D\u0438\u0435\u043C \u043B\u0438\u0446\u0430" });
    if (ctx.losses > 0) cands.push({ score: 3 + ctx.losses, title: "\u041F\u041E\u0422\u0415\u0420\u0418 \u041B\u042E\u0414\u0415\u0419", value: `${ctx.losses}`, sub: "\u0432\u044B\u0448\u043B\u0438 \u0438\u0437 \u043F\u0440\u043E\u0446\u0435\u0441\u0441\u0430 \u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0441\u0442\u0432\u0430" });
    if (ctx.bench > 0) cands.push({ score: 1.5 + ctx.bench, title: "\u0411\u0415\u0417\u0414\u0415\u041B\u042C\u0415", value: `${ctx.bench} \u0447\u0435\u043B.`, sub: `\u043F\u0440\u043E\u0441\u0442\u043E\u044F\u043B\u0438 \u0441\u043C\u0435\u043D\u0443, \u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u044F 0 ${product}` });
    cands.push({ score: 1, title: "\u0412\u042B\u041F\u0423\u0421\u041A", value: `${shift.output} ${product}`, sub: "\u0438 \u043D\u0438 \u043E\u0434\u043D\u043E\u0439 \u0436\u0430\u043B\u043E\u0431\u044B \u0432 \u043F\u0438\u0441\u044C\u043C\u0435\u043D\u043D\u043E\u043C \u0432\u0438\u0434\u0435" });
    return cands.sort((a, b) => b.score - a.score)[0];
  }

  // src/game/day2.js
  function newStateP2(seed) {
    const state = {
      seed,
      day: 1,
      p2: true,
      money: ECON.startMoney,
      morale: ECON.startMorale,
      humans: 0,
      androids: 0,
      robots: 0,
      roster: [],
      nextId: 1,
      floor: emptyFloor(),
      history: [],
      over: null,
      ending: null,
      missStreak: 0,
      planLevel: 1,
      quota: P2.PLAN_START,
      bankruptDays: 0,
      seen: { android: false, robot: false },
      seatsBought: 0,
      knownRules: []
    };
    state.roster = startingStaff(state, ECON.startHumans);
    if (P2.START_HUMANS_PLACED) {
      const seats = [];
      for (const [id, r] of Object.entries(state.floor.rooms)) if (r.owned) r.slots.forEach((_, i) => seats.push([id, i]));
      state.roster.forEach((w, i) => {
        if (seats[i]) state.floor.rooms[seats[i][0]].slots[seats[i][1]] = w.id;
      });
    }
    syncCounts(state);
    startDayP2(state);
    return state;
  }
  function startDayP2(state) {
    state.moraleDayStart = state.morale;
    state.moneyDayStart = state.money;
    state.dayGain = 0;
    state.removedToday = 0;
    state.lostToday = [];
    state.benchMoved = [];
    state.humansAtStart = state.roster.filter((w) => w.type === "human").length;
    state.placedAtStart = placedStaff(state).map((w) => w.id);
    state.today = null;
  }
  function idleOnBench(state) {
    return bench(state).filter((w) => !(w.injured > 0) && !(w.broken > 0));
  }
  function eveningMoney(state, output, streak) {
    const quota = planOf(state);
    const quotaMet = output >= quota;
    const t = state.today || { mistakes: 0, correct: 0 };
    const quotaFine = quotaMet ? 0 : Math.min(P2.QUOTA_FINE_MAX, P2.QUOTA_FINE + P2.QUOTA_FINE_STEP * (Math.max(1, streak) - 1));
    const revenue = output * P2.REVENUE_PER_UNIT;
    const upkeep = state.humans * ECON.upkeepHuman + state.androids * ECON.upkeepAndroid + state.robots * ECON.upkeepRobot;
    const noMistakes = t.mistakes === 0 && t.correct > 0;
    const noIdle = idleOnBench(state).length === 0 && placedStaff(state).length > 0;
    return {
      quota,
      quotaMet,
      quotaFine,
      revenue,
      upkeep,
      noMistakes,
      noIdle,
      bonusNoMistakes: noMistakes ? P2.BONUS_NO_MISTAKES : 0,
      bonusNoIdle: noIdle ? P2.BONUS_NO_IDLE : 0
    };
  }
  function endDayP2(state) {
    const quota = planOf(state);
    const t = state.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
    const shift = computeShift(state, { roll: true });
    for (const f of shift.workers) {
      const w = state.roster.find((x) => x.id === f.id);
      if (w) w.lastOutput = f.absent ? 0 : Math.round(f.net);
    }
    const output = shift.output;
    const quotaMet = output >= quota;
    state.missStreak = quotaMet ? 0 : (state.missStreak || 0) + 1;
    const em = eveningMoney(state, output, state.missStreak);
    const { quotaFine, revenue, upkeep, bonusNoMistakes, bonusNoIdle } = em;
    const stuporNext = state.humansAtStart > 0 && (state.removedToday || 0) / state.humansAtStart >= P2.STUPOR_SHARE;
    if (stuporNext) applyMorale(state, P2.STUPOR_MORALE);
    const benchHumans = bench(state).filter((w) => w.type === "human" && !w.injured);
    let passive = shift.pairMorale + benchHumans.length * P2.BENCH_MORALE_PER_HUMAN;
    const canteen = shift.rooms.find((r) => r.id === "canteen" && r.filled);
    if (canteen) passive += P2.CANTEEN_MORALE;
    if (state.robots + state.androids > state.humans) passive += P2.DRIFT_MORE_MACHINES;
    if (!quotaMet) passive += P2.DRIFT_MISSED_PLAN;
    const moraleBeforePassive = state.morale;
    state.moraleBeforePassive = moraleBeforePassive;
    applyPassive(state, passive);
    const anxious = anxietyTick(state);
    if (anxious.length) applyMorale(state, P2.ANXIETY_MORALE * anxious.length);
    const health = advanceHealth(state);
    const moneyBefore = state.money;
    state.money += revenue - upkeep - quotaFine - health.repairs + bonusNoMistakes + bonusNoIdle;
    const losses = state.lostToday || [];
    const extra = [
      ...losses.filter((l) => l.type === "human").map((l) => `${l.name} (${l.life || "\u0431\u0435\u0437 \u043F\u043E\u0434\u0440\u043E\u0431\u043D\u043E\u0441\u0442\u0435\u0439"}) ${l.how}.`),
      ...health.events.filter((e) => e.kind === "injury").map((e) => `${e.name} \u043F\u043E\u043B\u0443\u0447\u0438\u043B \u0442\u0440\u0430\u0432\u043C\u0443. ${e.days} \u0434\u043D\u044F \u043D\u0430 \u0431\u043E\u043B\u044C\u043D\u0438\u0447\u043D\u043E\u043C.`)
    ];
    if (benchHumans.length) extra.push(`\u0423 \u043F\u0440\u043E\u0445\u043E\u0434\u043D\u043E\u0439 \u0440\u043E\u043F\u0449\u0443\u0442: ${benchHumans.length} \u0447\u0435\u043B. \u0441\u0438\u0434\u044F\u0442 \u0431\u0435\u0437 \u0434\u0435\u043B\u0430.`);
    const news = newsFor(state.seed, state.day, extra);
    const report = {
      p2: true,
      day: state.day,
      date: fmtDate(TODAY(state.day)),
      quota,
      output,
      quotaMet,
      revenue,
      upkeep,
      quotaFine,
      repairs: health.repairs,
      bonusNoMistakes,
      bonusNoIdle,
      fines: t.fines,
      bonus: t.bonus,
      mistakes: t.mistakes,
      correct: t.correct,
      moneyBefore,
      moneyAfter: state.money,
      moneyDayStart: state.moneyDayStart ?? moneyBefore,
      moraleBefore: state.moraleDayStart,
      moraleAfter: state.morale,
      moralePassive: state.morale - moraleBeforePassive,
      sharpDrop: state.moraleDayStart - moraleBeforePassive,
      humans: state.humans,
      androids: state.androids,
      robots: state.robots,
      rooms: shift.rooms.map((r) => ({ id: r.id, name: r.name, kind: r.kind, output: Math.round(r.output), eff: r.eff, filled: r.filled, seats: r.seats, strength: r.strength })),
      workers: shift.workers.map((f) => ({ id: f.id, name: f.name, type: f.type, roomId: f.roomId, net: Math.round(f.net), absent: f.absent })),
      // раунд 3, ответ 3: всем, кто на скамейке, — плохо; это видно в отчёте
      bench: benchHumans.map((w) => ({ name: w.name, life: w.life, anxiety: w.anxiety || 0 })),
      anxious: anxious.map((w) => ({ name: w.name, anxiety: w.anxiety })),
      anxietyMorale: anxious.length ? P2.ANXIETY_MORALE * anxious.length : 0,
      losses,
      health: health.events,
      stuporNext,
      highlight: highlightFor(state.seed, state.day, shift, { losses: losses.filter((l) => l.type === "human").length, bench: benchHumans.length }),
      news,
      directive: directiveFor(state.seed, state.day + 1)
    };
    state.stupor = stuporNext;
    state.floor.yesterday = snapshot(state);
    state.lastOutput = output;
    report.ending = checkEnding(state, { output });
    if (report.ending?.checks?.finale) report.directive = FINALE.directive;
    if (report.ending) {
      state.ending = report.ending;
      state.over = report.ending.id;
    }
    if (!report.ending && state.money < 0) state.bankruptDays = (state.bankruptDays || 0) + 1;
    else if (state.money >= 0) state.bankruptDays = 0;
    report.bankruptWarning = !report.ending && state.money < 0;
    report.bankruptDaysLeft = report.bankruptWarning ? Math.max(0, P2.BANKRUPT_GRACE_DAYS - state.bankruptDays + 1) : 0;
    if (!report.ending) {
      const p = advancePlan(state, quotaMet, output);
      report.nextQuota = p.quota;
      report.quotaRaised = p.raised;
    }
    state.history.push(report);
    state.lastReport = report;
    state.today = null;
    return report;
  }
  function anxietyTick(state) {
    const onBench = new Set(bench(state).map((w) => w.id));
    const out = [];
    for (const w of state.roster) {
      if (w.type !== "human") continue;
      if (onBench.has(w.id) && !w.injured) {
        w.anxiety = (w.anxiety || 0) + 1;
        if (w.anxiety > anxietyLimit(w)) out.push(w);
      } else if (!onBench.has(w.id)) w.anxiety = 0;
    }
    return out;
  }
  function anxietyForecast(state) {
    const list = bench(state).filter((w) => w.type === "human" && !w.injured && (w.anxiety || 0) + 1 > anxietyLimit(w));
    return { count: list.length, morale: list.length ? P2.ANXIETY_MORALE * list.length : 0, ids: list.map((w) => w.id) };
  }
  function nextDayP2(state) {
    state.day += 1;
    startDayP2(state);
  }

  // src/game/save.js
  var KEY = "deskfactory.p2.save.v1";
  var store = () => typeof localStorage !== "undefined" ? localStorage : null;
  function saveGame(state) {
    try {
      store()?.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      return false;
    }
  }
  function loadGame() {
    try {
      const raw = store()?.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }
  function clearSave() {
    try {
      store()?.removeItem(KEY);
    } catch (_) {
    }
  }

  // src/scenes/MenuScene.js
  var MenuScene = class extends Phaser.Scene {
    constructor() {
      super("Menu");
    }
    create() {
      const layout = this.registry.get("manifest").layout || {};
      const D = { wall: 0, characters: 5, booth: 20, ...layout.depths || {} };
      if (this.textures.exists("bg_wall")) this.add.image(0, 0, "bg_wall").setOrigin(0).setDepth(D.wall);
      if (this.textures.exists("bg_booth")) this.add.image(0, 0, "bg_booth").setOrigin(0).setDepth(D.booth);
      else this.add.image(0, 0, "bg_room").setOrigin(0);
      const slotX = layout.charSlotX || 741;
      const slotY = layout.charBottomY || 455;
      if (this.textures.exists("char_android")) {
        new Character(this, slotX, slotY, { kind: "android", sprite: "android" }).setDepth(D.characters);
      }
      this.add.rectangle(250, 80, 420, 90, 922136, 0.72).setStrokeStyle(2, 5661045).setDepth(800);
      this.add.text(250, 80, "\u0421\u041C\u0415\u041D\u0410", { fontFamily: "sans-serif", fontSize: "56px", fontStyle: "bold", color: "#f3ecd8" }).setOrigin(0.5).setDepth(801);
      const start = this.add.text(740, 80, "[ \u041D\u0410\u0427\u0410\u0422\u042C \u0421\u041C\u0415\u041D\u0423 ]", { fontFamily: "sans-serif", fontSize: "26px", fontStyle: "bold", color: "#ffd166" }).setOrigin(0.5).setDepth(801).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: start, alpha: 0.5, yoyo: true, repeat: -1, duration: 700 });
      this.add.text(640, 700, "\u041F\u0440\u043E\u0442\u043E\u0442\u0438\u043F \xB7 \u0430\u0440\u0442 \u0412\u0430\u0434\u0438\u043C\u0430 \xB7 \u0441\u0438\u0434: " + this.registry.get("seed"), { fontFamily: "sans-serif", fontSize: "14px", color: "#c9d3e0" }).setOrigin(0.5).setDepth(801);
      const p2 = getFlags().management;
      const go = () => {
        if (p2) clearSave();
        this.scene.start("Desk", { state: p2 ? newStateP2(this.registry.get("seed")) : newState(this.registry.get("seed")) });
      };
      if (p2) {
        this.add.text(250, 140, "\u0426\u0415\u0425: \u0412\u041A\u041B (\u0447\u0430\u0441\u0442\u044C 2)", { fontFamily: "sans-serif", fontSize: "18px", fontStyle: "bold", color: "#9ecb7a" }).setOrigin(0.5).setDepth(801);
        const saved = loadGame();
        if (saved?.p2 && !saved.over) {
          const cont = this.add.text(740, 130, `[ \u041F\u0420\u041E\u0414\u041E\u041B\u0416\u0418\u0422\u042C \xB7 \u0434\u0435\u043D\u044C ${saved.day} ]`, { fontFamily: "sans-serif", fontSize: "20px", fontStyle: "bold", color: "#e6d7b0" }).setOrigin(0.5).setDepth(801).setInteractive({ useHandCursor: true });
          cont.on("pointerdown", () => this.scene.start("Desk", { state: saved }));
        }
      }
      start.on("pointerdown", go);
      this.input.keyboard.once("keydown-ENTER", go);
      this.input.keyboard.once("keydown-SPACE", go);
      attachFullscreenButton(this);
    }
  };

  // src/view/docTypes.js
  var first = (n = "") => n.indexOf(" ") < 0 ? n : n.slice(0, n.indexOf(" "));
  var last = (n = "") => n.indexOf(" ") < 0 ? "\u2014" : n.slice(n.indexOf(" ") + 1);
  var NAME_ROWS = [["\u0418\u043C\u044F", "name", first], ["\u0424\u0430\u043C\u0438\u043B\u0438\u044F", "name", last]];
  var DOC_TYPES = {
    passport: { photo: true, title: "\u041F\u0410\u0421\u041F\u041E\u0420\u0422", rows: [...NAME_ROWS, ["\u0412\u043E\u0437\u0440\u0430\u0441\u0442", "age"], ["\u041D\u043E\u043C\u0435\u0440", "id"]] },
    resume: { photo: true, title: "\u0420\u0415\u0417\u042E\u041C\u0415", rows: [...NAME_ROWS, ["\u041F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F", "skill"], ["\u0420\u0430\u0437\u0440\u044F\u0434", "grade"]] },
    health: { photo: true, title: "\u041C\u0415\u0414. \u0421\u041F\u0420\u0410\u0412\u041A\u0410", rows: [...NAME_ROWS, ["\u0413\u043E\u0434\u0435\u043D \u0434\u043E", "until", fmtDate], ["\u0412\u044B\u0432\u043E\u0434", null, () => "\u0413\u043E\u0434\u0435\u043D \u043A \u0440\u0430\u0431\u043E\u0442\u0435"]] },
    serial: { photo: true, title: "\u0421\u0415\u0420\u0418\u0419\u041D\u042B\u0419 \u041F\u0410\u0421\u041F\u041E\u0420\u0422", rows: [["\u0422\u0438\u043F", "type"], ["\u041C\u043E\u0434\u0435\u043B\u044C", "model"], ["\u0421\u0435\u0440\u0438\u0439\u043D\u044B\u0439 \u2116", "serial"], ["\u041F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F", "prof", null, { opt: true }]] },
    order: { title: "\u0417\u0410\u041A\u0410\u0417-\u041D\u0410\u0420\u042F\u0414", rows: [["\u041C\u043E\u0434\u0435\u043B\u044C", "model"], ["\u0421\u0435\u0440\u0438\u0439\u043D\u044B\u0439 \u2116", "serial"], ["\u0426\u0435\u043D\u0430", "price", (v) => `${v} $`]] },
    cert: { title: "\u0421\u0415\u0420\u0422. \u0411\u0415\u0417\u041E\u041F\u0410\u0421\u041D\u041E\u0421\u0422\u0418", rows: [["\u0414\u0435\u0439\u0441\u0442\u0432\u0443\u0435\u0442 \u0434\u043E", "until", fmtDate], ["\u041F\u0440\u043E\u0448\u0438\u0432\u043A\u0430", "firmware"], ["\u0420\u0430\u0437\u0440\u044F\u0434", "firmware", (v) => String(gradeFromFw(v)), { p2: true, opt: true }]] },
    techsheet: { photo: true, title: "\u0422\u0415\u0425-\u041B\u0418\u0421\u0422", rows: [["\u041C\u043E\u0434\u0435\u043B\u044C", "model"], ["\u041D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435", "volts", (v) => `${v} \u0412`], ["\u0412\u0435\u0441", "weight", (v) => `${v} \u043A\u0433`, { hideIf: "prof" }], ["\u041F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F", "prof", null, { opt: true }], ["\u0420\u0430\u0437\u0440\u044F\u0434", "grade", null, { opt: true }]] },
    statement: { photo: true, title: "\u0417\u0410\u042F\u0412\u041B\u0415\u041D\u0418\u0415", rows: [...NAME_ROWS, ["\u041F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F", "prof", null, { opt: true }], ["\u041F\u0440\u043E\u0441\u044C\u0431\u0430", "ask"]] },
    timesheet: { title: "\u0422\u0410\u0411\u0415\u041B\u042C", rows: [...NAME_ROWS, ["\u041F\u0440\u043E\u0433\u0443\u043B\u044B", "absent"], ["\u041E\u0442\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u043E", "absent", (v) => `${10 - v} \u0434\u043D.`]] }
  };
  function rowsFor(type, data, p2 = false) {
    return DOC_TYPES[type].rows.filter(([, field, , o]) => {
      if (!o) return true;
      if (o.p2 && !p2) return false;
      if (o.opt && (field ? data[field] == null : false)) return false;
      if (o.hideIf && data[o.hideIf] != null) return false;
      return true;
    });
  }

  // src/view/Portrait.js
  var PHOTO = 72;
  function opaqueBBox(img) {
    const w = img.width, h = img.height;
    const ctx = document.createElement("canvas").getContext("2d");
    const c = ctx.canvas;
    c.width = w;
    c.height = h;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < x0) return { x: 0, y: 0, w, h };
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }
  function resolveHeadRect(scene, spriteKey, declared) {
    if (declared && declared.w && declared.h) return declared;
    const img = scene.textures.get(spriteKey).getSourceImage();
    if (!img || !img.width) return { x: 0, y: 0, w: 64, h: 80 };
    const b = opaqueBBox(img);
    return { x: b.x + Math.round(b.w * 0.18), y: b.y, w: Math.round(b.w * 0.64), h: Math.round(b.h * 0.22) };
  }
  function portraitKey(scene, spriteKey, headRect, size = PHOTO) {
    const r = resolveHeadRect(scene, spriteKey, headRect);
    const key = `portrait_${spriteKey}_${r.x}_${r.y}_${r.w}_${r.h}_${size}`;
    if (scene.textures.exists(key)) return key;
    const img = scene.textures.get(spriteKey).getSourceImage();
    const tex = scene.textures.createCanvas(key, size, size);
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(size / 2, size / 2, size / 2 - 1, size / 2 - 1, 0, 0, Math.PI * 2);
    ctx.clip();
    if (img && img.width) ctx.drawImage(img, r.x, r.y, r.w, r.h, 0, 0, size, size);
    ctx.restore();
    ctx.beginPath();
    ctx.ellipse(size / 2, size / 2, size / 2 - 1, size / 2 - 1, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#3d3a32";
    ctx.lineWidth = 2;
    ctx.stroke();
    tex.refresh();
    return key;
  }
  function bustKey(scene, spriteKey, headRect, w = 48, h = 48) {
    const r = resolveHeadRect(scene, spriteKey, headRect);
    const key = `bust_${spriteKey}_${r.x}_${r.y}_${r.w}_${r.h}_${w}x${h}`;
    if (scene.textures.exists(key)) return key;
    const img = scene.textures.get(spriteKey).getSourceImage();
    const ch = Math.round(r.h * 2.4), cw = Math.round(ch * w / h);
    let cx = Math.round(r.x + r.w / 2 - cw / 2);
    const cy = Math.max(0, r.y - Math.round(r.h * 0.08));
    if (img && img.width) cx = Math.max(0, Math.min(img.width - cw, cx));
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.fillStyle = "#4a463e";
    ctx.fillRect(0, 0, w, h);
    if (img && img.width) ctx.drawImage(img, cx, cy, cw, ch, 0, 0, w, h);
    ctx.strokeStyle = "#3d3a32";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    tex.refresh();
    return key;
  }

  // src/view/fx.js
  var fx = {
    // Посетитель подходит к окошку. Пока один кадр — покачивание («шаги») по Y.
    // TODO(animation): заменить bob на спрайт походки, когда появятся кадры.
    visitorArrive(scene, character, toX, done, { speed = 1 } = {}) {
      character.stopIdleBob?.();
      const baseY = character.y;
      const walk = scene.tweens.add({
        targets: character,
        x: toX,
        duration: 900 / speed,
        ease: "Sine.easeOut",
        onComplete: () => {
          character.y = baseY;
          character.startIdleBob?.();
          done?.();
        }
      });
      scene.tweens.add({
        targets: character,
        y: baseY - 10,
        duration: 160 / speed,
        yoyo: true,
        repeat: 5,
        ease: "Sine.inOut"
      });
      return walk;
    },
    // Посетитель уходит. dir: -1 влево (отказ), +1 вправо (принят / решено).
    visitorLeave(scene, character, dir, done) {
      character.stopIdleBob?.();
      const baseY = character.y;
      scene.tweens.add({
        targets: character,
        x: dir > 0 ? 1500 : -300,
        duration: 800,
        ease: "Sine.easeIn",
        onComplete: done
      });
      scene.tweens.add({
        targets: character,
        y: baseY - 10,
        duration: 150,
        yoyo: true,
        repeat: 5,
        ease: "Sine.inOut"
      });
    },
    docDeal(scene, doc, tx, ty, angle, delay) {
      scene.tweens.add({ targets: doc, x: tx, y: ty, angle, scale: 1, alpha: 1, duration: 280, delay, ease: "Back.easeOut" });
    },
    docPickUp() {
    },
    docPutDown() {
    },
    docsClear(scene, docs, done) {
      scene.tweens.add({ targets: docs, alpha: 0, y: "+=40", duration: 300, onComplete: done });
    },
    stamp(scene, kind, x, y) {
      const mark = scene.add.image(x, y, `stampmark_${kind}`).setDepth(950).setScale(2.4).setAlpha(0).setAngle(Phaser.Math.Between(-14, 14));
      scene.tweens.add({ targets: mark, scale: 1, alpha: 0.92, duration: 160, ease: "Quad.easeIn", onComplete: () => scene.cameras.main.shake(90, 4e-3) });
      return mark;
    },
    decisionResult(scene, ok) {
      if (!ok) scene.cameras.main.flash(160, 140, 20, 20);
    },
    dayEnd(scene, done) {
      scene.cameras.main.fadeOut(350, 0, 0, 0);
      scene.cameras.main.once("camerafadeoutcomplete", done);
    }
  };

  // src/view/theme.js
  var THEME = {
    ink: "#221c14",
    paper: "#e4d2ae",
    paperDark: "#cbb892",
    paperStroke: "#4a3a28",
    rust: "#8a4030",
    rustDark: "#5c2a20",
    brass: "#b89a5a",
    brassDim: "#8a7a58",
    metal: "#1c1a16",
    metalHi: "#3a3630",
    hudText: "#e6d7b0",
    hudMuted: "#b3a786",
    amber: "#e0b020",
    phosphor: "#7dff9a",
    phosphorDim: "#3d8a52",
    crtBg: 463884,
    fontHud: "Trebuchet MS, Arial Narrow, sans-serif",
    fontDoc: "Georgia, Palatino, Times New Roman, serif",
    fontCrt: "Courier New, Lucida Console, monospace",
    fontStamp: "Trebuchet MS, Arial Black, sans-serif"
  };
  function wrapText(str, maxChars) {
    const words = String(str).split(/\s+/);
    const lines = [];
    let cur = "";
    for (const w of words) {
      const next2 = cur ? `${cur} ${w}` : w;
      if (next2.length > maxChars && cur) {
        lines.push(cur);
        cur = w;
      } else cur = next2;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // src/view/Document.js
  var ROW_Y0 = -34;
  var ROW_STEP = 28;
  var COL_LABEL = -112;
  var COL_VALUE = -22;
  var COL_LABEL_PHOTO = -28;
  var COL_VALUE_PHOTO = 42;
  var PHOTO_X = -88;
  var PHOTO_Y = 8;
  var PHOTO_SIZE = 64;
  var Document = class extends Phaser.GameObjects.Container {
    constructor(scene, x, y, type, data, look) {
      super(scene, x, y);
      this.docType = type;
      const def = DOC_TYPES[type];
      const hasPhoto = def.photo && look?.sprite;
      const bg = scene.add.image(0, 0, `doc_${type}`);
      const title = scene.add.text(0, -62, def.title, { fontFamily: THEME.fontDoc, fontSize: "15px", fontStyle: "bold", color: "#f3ecd8" }).setOrigin(0.5);
      this.add([bg, title]);
      const rows = rowsFor(type, data, !!scene.state?.p2);
      const step = rows.length > 4 ? Math.floor(112 / (rows.length - 1)) : ROW_STEP;
      rows.forEach(([label, field, fmt], i) => {
        const raw = field ? data[field] : void 0;
        const value = fmt ? fmt(raw) : String(raw);
        const y2 = ROW_Y0 + i * step;
        const lx = hasPhoto ? COL_LABEL_PHOTO : COL_LABEL;
        const vx = hasPhoto ? COL_VALUE_PHOTO : COL_VALUE;
        this.add(scene.add.text(lx, y2, label, { fontFamily: THEME.fontDoc, fontSize: "12px", color: "#6a5a42" }).setOrigin(0, 0.5));
        this.add(scene.add.text(vx, y2, value, { fontFamily: THEME.fontDoc, fontSize: "15px", fontStyle: "bold", color: THEME.ink }).setOrigin(0, 0.5));
      });
      if (hasPhoto) {
        const manifest = scene.registry.get("manifest");
        const cdef = manifest.characters?.[look.sprite];
        const key = cdef?.key || `char_${look.sprite}`;
        if (scene.textures.exists(key)) {
          const pkey = portraitKey(scene, key, cdef?.headRect, PHOTO_SIZE);
          const photo = scene.add.image(PHOTO_X, PHOTO_Y, pkey);
          this.add(photo);
        }
      }
      this.setSize(bg.width, bg.height);
      this.setInteractive({ draggable: true, useHandCursor: true });
      scene.input.setDraggable(this);
      this.baseDepth = 0;
      this.dragging = false;
      this.on("pointerover", () => {
        if (!this.dragging) this.lift(1.2);
      });
      this.on("pointerout", () => {
        if (!this.dragging) this.drop();
      });
      this.on("dragstart", () => {
        this.dragging = true;
        this.setScale(1.2);
        this.setDepth(1e3);
        fx.docPickUp(scene, this);
      });
      this.on("drag", (p, dx, dy) => {
        this.x = dx;
        this.y = Phaser.Math.Clamp(dy, 430, 690);
      });
      this.on("dragend", () => {
        this.dragging = false;
        this.drop();
        fx.docPutDown(scene, this);
      });
      scene.add.existing(this);
    }
    lift(scale) {
      this.scene.tweens.add({ targets: this, scale, duration: 90 });
      this.setDepth(900);
    }
    drop() {
      this.scene.tweens.add({ targets: this, scale: 1, duration: 90 });
      this.setDepth(this.baseDepth);
    }
  };

  // src/view/status.js
  var GREEN = "#7ccf6a";
  var RED = "#e0604a";
  var deltaColor = (d) => d > 0 ? GREEN : RED;
  var signed = (d) => d > 0 ? `+${d}` : d < 0 ? `\u2212${Math.abs(d)}` : "\xB10";
  function moraleDelta(state) {
    return state.morale - (state.moraleDayStart ?? state.morale);
  }
  function moraleDeltaText(state) {
    const d = moraleDelta(state);
    return { d, text: `(${signed(d)} \u0437\u0430 \u0434\u0435\u043D\u044C)`, short: signed(d), color: deltaColor(d) };
  }
  function bankruptNote(state) {
    if (!state?.p2 || !(state.bankruptDays > 0)) return null;
    const left = Math.max(0, P2.BANKRUPT_GRACE_DAYS - state.bankruptDays + 1);
    return `\u26A0 \u041A\u0410\u0421\u0421\u0410 \u0412 \u041C\u0418\u041D\u0423\u0421\u0415: ${left} \u0434\u043D. \u043D\u0430 \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435. \u0415\u0441\u043B\u0438 \u0432\u0435\u0447\u0435\u0440\u043E\u043C \u0434\u0435\u043D\u044C\u0433\u0438 < 0 \u2014 \u0431\u0430\u043D\u043A\u0440\u043E\u0442\u0441\u0442\u0432\u043E.`;
  }

  // src/view/Hud.js
  var FONT = { fontFamily: THEME.fontHud, fontSize: "17px", color: THEME.hudText, fontStyle: "bold" };
  function ensureMetalBar(scene, w, h, key = "hud_metal") {
    if (scene.textures.exists(key)) return key;
    const tex = scene.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.fillStyle = "#1c1a16";
    ctx.fillRect(0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = Math.random() * 22 | 0;
      img.data[i] += n;
      img.data[i + 1] += n * 0.9;
      img.data[i + 2] += n * 0.7;
      img.data[i + 3] = 250;
    }
    ctx.putImageData(img, 0, 0);
    ctx.fillStyle = "#8a7a58";
    ctx.fillRect(0, h - 3, w, 3);
    ctx.fillStyle = "#c4b07a";
    ctx.fillRect(0, 0, w, 2);
    ctx.fillStyle = "#0e0c0a";
    ctx.fillRect(0, h - 1, w, 1);
    for (let x = 14; x < w; x += 64) {
      ctx.beginPath();
      ctx.arc(x, h / 2, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#6a5a3e";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - 0.6, h / 2 - 0.6, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = "#c4b07a";
      ctx.fill();
    }
    tex.refresh();
    return key;
  }
  var Hud = class {
    constructor(scene, dayCfg) {
      this.scene = scene;
      this.dayCfg = dayCfg;
      const D = 1600;
      const bar = ensureMetalBar(scene, 1280, 58);
      scene.add.image(0, 0, bar).setOrigin(0).setDepth(D);
      this.day = scene.add.text(18, 28, "", { ...FONT, fontSize: "18px" }).setOrigin(0, 0.5).setDepth(D + 1);
      scene.add.image(300, 28, "icon_money").setDepth(D + 1);
      this.money = scene.add.text(324, 28, "", FONT).setOrigin(0, 0.5).setDepth(D + 1);
      scene.add.image(450, 28, "icon_morale").setDepth(D + 1);
      this.moraleBar = scene.add.graphics().setDepth(D + 1);
      this.moraleVal = scene.add.text(532, 28, "", { ...FONT, fontSize: "13px", color: "#fff" }).setOrigin(0.5).setDepth(D + 2).setShadow(1, 1, "#000", 2, true, true);
      this.moraleDelta = scene.add.text(597, 28, "", { ...FONT, fontSize: "13px" }).setOrigin(0, 0.5).setDepth(D + 2);
      this.warn = scene.add.text(640, 64, "", { fontFamily: THEME.fontHud, fontSize: "14px", fontStyle: "bold", color: "#fff", backgroundColor: "#7a1a10", padding: { x: 8, y: 4 } }).setOrigin(0.5, 0).setDepth(D + 2).setVisible(false);
      scene.add.image(640, 28, "icon_output").setDepth(D + 1);
      this.output = scene.add.text(664, 28, "", FONT).setOrigin(0, 0.5).setDepth(D + 1);
      this.staff = scene.add.text(800, 28, "", { ...FONT, fontSize: "14px", color: THEME.hudMuted }).setOrigin(0, 0.5).setDepth(D + 1);
      this.queue = scene.add.text(1196, 28, "", { ...FONT, fontSize: "14px", color: THEME.hudMuted }).setOrigin(1, 0.5).setDepth(D + 1);
    }
    update(state, queueLeft, queueTotal) {
      this.day.setText(`${this.dayCfg.title.split("\xB7")[0].trim()}  \xB7  ${this.dayCfg.date}`);
      this.money.setText(`${state.money} $`).setColor(state.money < 0 ? "#e07a6a" : THEME.hudText);
      const m = state.morale;
      this.moraleBar.clear().fillStyle(2762271).fillRoundedRect(472, 20, 120, 16, 2).lineStyle(1, 9075288, 0.8).strokeRoundedRect(472, 20, 120, 16, 2).fillStyle(m < 30 ? 9060400 : m < 55 ? 12945920 : 4025146).fillRoundedRect(474, 22, Math.max(0, 116 * (m / 100)), 12, 2);
      this.moraleVal.setText(`${m}`);
      if (state.p2) {
        const md = moraleDeltaText(state);
        const ax = anxietyForecast(state);
        this.moraleDelta.setText(ax.count ? `${md.short} (\u0432\u0435\u0447\u0435\u0440\u043E\u043C ${ax.morale})` : md.short).setColor(ax.count ? "#e07a6a" : md.color);
        const bn = bankruptNote(state);
        this.warn.setText(bn || "").setVisible(!!bn);
      }
      if (state.p2) {
        const last2 = state.lastReport ? state.lastReport.output : "\u2014";
        this.output.setText(`\u043F\u043B\u0430\u043D ${this.dayCfg.quota} \xB7 \u0432\u0447\u0435\u0440\u0430 ${last2}`).setColor(THEME.hudText);
      } else {
        const out = projectedOutput(state);
        this.output.setText(`${out} / ${this.dayCfg.quota}`).setColor(out >= this.dayCfg.quota ? "#9ecb7a" : "#e0b020");
      }
      const parts = [`\u041B\u044E\u0434\u0438 ${state.humans}`];
      if (showType(state, "android")) parts.push(`\u0410\u043D\u0434\u0440. ${state.androids}`);
      if (showType(state, "robot")) parts.push(`\u0420\u043E\u0431\u043E\u0442\u044B ${state.robots}`);
      this.staff.setText(parts.join("  \xB7  "));
      this.staff.setX(Math.max(800, this.output.x + this.output.width + 24));
      this.queue.setText(`\u0412 \u043E\u0447\u0435\u0440\u0435\u0434\u0438: ${queueLeft} \u0438\u0437 ${queueTotal}`);
    }
  };

  // src/view/Monitor.js
  var Monitor = class {
    constructor(scene, dayCfg, state, total) {
      this.scene = scene;
      this.dayCfg = dayCfg;
      this.state = state;
      this.total = total;
      this.queueLeft = total;
      this.mode = "rules";
      this.page = 0;
      const layout = scene.registry.get("manifest").layout || {};
      const mon = { x: 172, y: 236, w: 240, h: 212, depth: 25, ...layout.monitor || {} };
      this.mon = mon;
      const D = mon.depth;
      this.glass = scene.add.rectangle(mon.x, mon.y, mon.w, mon.h, THEME.crtBg, 0.98).setOrigin(0, 0).setDepth(D);
      const scan = scene.add.graphics().setDepth(D + 1);
      scan.fillStyle(13073, 0.18);
      for (let y = mon.y; y < mon.y + mon.h; y += 3) scan.fillRect(mon.x, y, mon.w, 1);
      this.scan = scan;
      this.label = scene.add.text(mon.x + 8, mon.y + 6, "", {
        fontFamily: THEME.fontCrt,
        fontSize: "10px",
        color: THEME.phosphor,
        lineSpacing: 1,
        wordWrap: { width: mon.w - 16 }
      }).setDepth(D + 2);
      this.label.setShadow(0, 0, "#145c2e", 4, true, true);
      this.hit = scene.add.rectangle(mon.x, mon.y, mon.w, mon.h, 0, 0).setOrigin(0, 0).setDepth(D + 3).setInteractive({ useHandCursor: true });
      this.hit.on("pointerdown", () => this.advance());
      scene.input.keyboard?.on("keydown-R", () => this.advance());
      this.rebuildPages();
      this.render();
    }
    rebuildPages() {
      const cfg = this.dayCfg;
      const rules = cfg.rulesText ? cfg.rulesText.map((text2) => ({ text: text2 })) : activeRules(cfg.day);
      const max = 28;
      const lines = [
        `\u0421\u041C\u0415\u041D\u0410  \xB7  \u041F\u0420\u0410\u0412\u0418\u041B\u0410`,
        `${cfg.title.split("\xB7")[0].trim()}  ${cfg.date}`,
        `\u041F\u041B\u0410\u041D \u0412\u042B\u041F\u0423\u0421\u041A\u0410: ${cfg.quota}   \u0412\u0425\u041E\u0414\u042F\u0429\u0418\u0425: ${this.total}`,
        "-------------------------"
      ];
      if (cfg.memo) wrapText(cfg.memo, max).forEach((l) => lines.push(l));
      lines.push("-------------------------");
      rules.forEach((r) => {
        const wrapped = wrapText(r.text, max - 2);
        wrapped.forEach((l, i) => lines.push(i === 0 ? `> ${l}` : `  ${l}`));
      });
      if (cfg.howTo) {
        lines.push("-------------------------");
        wrapText(cfg.howTo, max).forEach((l) => lines.push(l));
      }
      const rowsPerPage = 12;
      this.pages = [];
      for (let i = 0; i < lines.length; i += rowsPerPage) this.pages.push(lines.slice(i, i + rowsPerPage));
      if (!this.pages.length) this.pages = [["\u041D\u0415\u0422 \u041F\u0420\u0410\u0412\u0418\u041B"]];
    }
    statusLines() {
      const s = this.state, cfg = this.dayCfg;
      const out = s.p2 ? null : projectedOutput(s);
      const ok = out >= cfg.quota ? "OK" : "\u041D\u0418\u0416\u0415 \u041F\u041B\u0410\u041D\u0410";
      const outLine = s.p2 ? `\u041F\u041B\u0410\u041D     : ${cfg.quota}  \u0412\u0427\u0415\u0420\u0410: ${s.lastReport ? s.lastReport.output : "\u2014"}` : `\u0412\u042B\u041F\u0423\u0421\u041A   : ${out} / ${cfg.quota}  ${ok}`;
      return [
        "\u0421\u041C\u0415\u041D\u0410  \xB7  \u0421\u0422\u0410\u0422\u0423\u0421",
        `[SYSTEM STATUS: READY]`,
        `${cfg.title.split("\xB7")[0].trim()}  ${cfg.date}`,
        "-------------------------",
        `\u0414\u0415\u041D\u042C\u0413\u0418   : ${s.money} $`,
        `\u041C\u041E\u0420\u0410\u041B\u042C   : ${s.morale}${s.p2 ? ` (${moraleDeltaText(s).short} \u0437\u0430 \u0434\u0435\u043D\u044C)` : ""}`,
        ...s.p2 && anxietyForecast(s).count ? [`\u0422\u0420\u0415\u0412\u041E\u0413\u0410  : \u0432\u0435\u0447\u0435\u0440\u043E\u043C ${anxietyForecast(s).morale} \u043A \u043C\u043E\u0440\u0430\u043B\u0438`] : [],
        `\u041B\u042E\u0414\u0418     : ${s.humans}`,
        ...showType(s, "android") ? [`\u0410\u041D\u0414\u0420\u041E\u0418\u0414\u042B : ${s.androids}`] : [],
        ...showType(s, "robot") ? [`\u0420\u041E\u0411\u041E\u0422\u042B   : ${s.robots}`] : [],
        outLine,
        `\u041E\u0427\u0415\u0420\u0415\u0414\u042C  : ${this.queueLeft} / ${this.total}`,
        "-------------------------",
        "\u041D\u0410\u0416\u041C\u0418\u0422\u0415: \u041F\u0420\u0410\u0412\u0418\u041B\u0410  [R]"
      ];
    }
    // часть 2: схема цеха на CRT (ответ 6 — разметку видно всегда). TODO(view): мини-карта картинкой.
    floorLines() {
      const s = this.state;
      const mark = { good: "+", ok: "~", bad: "-" };
      const lines = ["\u0421\u041C\u0415\u041D\u0410  \xB7  \u0426\u0415\u0425", "[+] \u0445\u043E\u0440\u043E\u0448\u043E [~] \u0442\u0430\u043A \u0441\u0435\u0431\u0435 [-] \u043F\u043B\u043E\u0445\u043E", "-------------------------"];
      for (let row = 0; row < 3; row++) {
        const cells = ROOMS.filter((r) => r.row === row).map((r) => {
          const fr = s.floor.rooms[r.id];
          if (!fr.owned) return "  \xB7\xB7\xB7\xB7\xB7  ";
          const t = roomTone(s, r.id);
          return `${r.name.slice(0, 5).padEnd(5)}${occupants(s, r.id).length}/${fr.seats}${t ? mark[t] : " "}`;
        });
        lines.push(cells.join(" "));
      }
      lines.push("-------------------------");
      lines.push("\u0426\u0415\u0425 \u2014 \u043A\u043D\u043E\u043F\u043A\u0430 \u0432\u0432\u0435\u0440\u0445\u0443 \u0441\u043F\u0440\u0430\u0432\u0430");
      return lines;
    }
    render() {
      let body;
      let foot;
      if (this.mode === "floor") {
        body = this.floorLines();
        foot = "\u041D\u0410\u0416\u041C\u0418\u0422\u0415: \u041F\u0420\u0410\u0412\u0418\u041B\u0410  [R]";
      } else if (this.mode === "status") {
        body = this.statusLines();
        foot = "";
      } else {
        const n = this.pages.length;
        const p = Math.min(this.page, n - 1);
        body = this.pages[p].slice();
        foot = n > 1 ? `[${p + 1}/${n}]  \u041D\u0410\u0416\u041C\u0418\u0422\u0415 \u042D\u041A\u0420\u0410\u041D` : "\u041D\u0410\u0416\u041C\u0418\u0422\u0415: \u0421\u0422\u0410\u0422\u0423\u0421  [R]";
      }
      if (foot) body = body.concat(["", foot]);
      this.label.setText(body.join("\n"));
    }
    advance() {
      if (this.mode === "rules") {
        if (this.page < this.pages.length - 1) this.page += 1;
        else {
          this.mode = "status";
          this.page = 0;
        }
      } else if (this.mode === "status" && this.state.p2) {
        this.mode = "floor";
      } else {
        this.mode = "rules";
        this.page = 0;
      }
      this.render();
    }
    update(state, queueLeft, total) {
      this.state = state;
      this.queueLeft = queueLeft;
      if (total != null) this.total = total;
      if (this.mode === "status" || this.mode === "floor") this.render();
    }
  };

  // src/game/phrases.js
  var PROF_LINES = {
    line: {
      human: ["\u0414\u0432\u0430\u0434\u0446\u0430\u0442\u044C \u043B\u0435\u0442 \u0443 \u043B\u0435\u043D\u0442\u044B. \u0422\u0435\u043C\u043F \u0434\u0435\u0440\u0436\u0443 \u043B\u044E\u0431\u043E\u0439.", "\u041A\u043E\u043D\u0432\u0435\u0439\u0435\u0440 \u043D\u0435 \u0436\u0434\u0451\u0442 \u2014 \u044F \u0442\u043E\u0436\u0435 \u043D\u0435 \u043E\u043F\u0430\u0437\u0434\u044B\u0432\u0430\u044E."],
      machine: ["\u0420\u0438\u0442\u043C \u043B\u0438\u043D\u0438\u0438: 120 \u043E\u043F\u0435\u0440\u0430\u0446\u0438\u0439 \u0432 \u043C\u0438\u043D\u0443\u0442\u0443. \u0413\u043E\u0442\u043E\u0432.", "\u0421\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F \u0441 \u043A\u043E\u043D\u0432\u0435\u0439\u0435\u0440\u043E\u043C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0430."],
      request: ["\u041B\u0435\u043D\u0442\u0430 \u0432\u0441\u0451 \u0431\u044B\u0441\u0442\u0440\u0435\u0435, \u0430 \u043E\u043A\u043B\u0430\u0434 \u0442\u043E\u0442 \u0436\u0435. \u041F\u0440\u0438\u0431\u0430\u0432\u044C\u0442\u0435, \u0430?"]
    },
    assembly: {
      human: ["\u0421\u043E\u0431\u0435\u0440\u0443 \u0447\u0442\u043E \u0443\u0433\u043E\u0434\u043D\u043E, \u0431\u044B\u043B\u0438 \u0431\u044B \u0447\u0435\u0440\u0442\u0435\u0436\u0438.", "\u0420\u0443\u043A\u0438 \u0437\u043E\u043B\u043E\u0442\u044B\u0435, \u0441\u043F\u0440\u043E\u0441\u0438\u0442\u0435 \u0443 \u0431\u0440\u0438\u0433\u0430\u0434\u0438\u0440\u0430."],
      machine: ["\u041C\u043E\u0434\u0443\u043B\u044C \u0441\u0431\u043E\u0440\u043A\u0438 \u043E\u0442\u043A\u0430\u043B\u0438\u0431\u0440\u043E\u0432\u0430\u043D. \u0414\u043E\u043F\u0443\u0441\u043A 0,01 \u043C\u043C.", "\u0421\u0431\u043E\u0440\u043A\u0430 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043A\u0443\u0440\u043E\u0432. \u042D\u0442\u043E \u043C\u043E\u044F \u0444\u0443\u043D\u043A\u0446\u0438\u044F."],
      request: ["\u042F \u0437\u0430 \u0441\u043C\u0435\u043D\u0443 \u0441\u043E\u0431\u0438\u0440\u0430\u044E \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u0441\u0435\u0445. \u041C\u043E\u0436\u043D\u043E \u043F\u0440\u0438\u0431\u0430\u0432\u043A\u0443?"]
    },
    foundry: {
      human: ["\u0416\u0430\u0440 \u043C\u0435\u043D\u044F \u043D\u0435 \u043F\u0443\u0433\u0430\u0435\u0442, \u044F \u0441 \u043B\u0438\u0442\u0435\u0439\u043A\u0438.", "\u041C\u0435\u0442\u0430\u043B\u043B \u0447\u0443\u044E \u043F\u043E \u0446\u0432\u0435\u0442\u0443. \u0412\u043E\u0437\u044C\u043C\u0451\u0442\u0435?"],
      machine: ["\u0422\u0435\u0440\u043C\u043E\u0441\u0442\u043E\u0439\u043A\u043E\u0441\u0442\u044C \u043A\u043E\u0440\u043F\u0443\u0441\u0430: 1600 \xB0C.", "\u0420\u0430\u0437\u043B\u0438\u0432\u043A\u0430 \u043C\u0435\u0442\u0430\u043B\u043B\u0430 \u2014 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u0440\u044B\u0432\u043E\u0432 \u043D\u0430 \u043E\u0431\u0435\u0434."],
      request: ["\u0412 \u043B\u0438\u0442\u0435\u0439\u043A\u0435 \u043B\u0435\u0433\u043A\u0438\u0435 \u0441\u0430\u0434\u044F\u0442\u0441\u044F. \u0414\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u0437\u0430 \u0432\u0440\u0435\u0434\u043D\u043E\u0441\u0442\u044C."]
    },
    quality: {
      human: ["\u0411\u0440\u0430\u043A \u0432\u0438\u0436\u0443 \u0441 \u043F\u043E\u0440\u043E\u0433\u0430. \u0412\u043E\u0442 \u0438 \u0443 \u0432\u0430\u0441 \u0432 \u0431\u0443\u043C\u0430\u0433\u0430\u0445 \u043E\u043F\u0435\u0447\u0430\u0442\u043A\u0430.", "\u041D\u0438 \u043E\u0434\u043D\u0430 \u0434\u0435\u0442\u0430\u043B\u044C \u043C\u0438\u043C\u043E \u043C\u0435\u043D\u044F \u043D\u0435 \u043F\u0440\u043E\u0441\u043A\u043E\u0447\u0438\u0442."],
      machine: ["\u041E\u043F\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044C: \u043F\u043E\u0433\u0440\u0435\u0448\u043D\u043E\u0441\u0442\u044C 0,2 %.", "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0430 \u2014 \u043C\u043E\u044F \u0441\u043F\u0435\u0446\u0438\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u044F."],
      request: ["\u042F \u043B\u043E\u0432\u043B\u044E \u0447\u0443\u0436\u043E\u0439 \u0431\u0440\u0430\u043A, \u0430 \u043F\u043E\u043B\u0443\u0447\u0430\u044E \u043A\u0430\u043A \u043D\u043E\u0432\u0438\u0447\u043E\u043A. \u041F\u0440\u0438\u0431\u0430\u0432\u043A\u0443 \u0431\u044B."]
    },
    warehouse: {
      human: ["\u041A\u0430\u0436\u0434\u0430\u044F \u043A\u043E\u0440\u043E\u0431\u043A\u0430 \u0443 \u043C\u0435\u043D\u044F \u043D\u0430 \u0443\u0447\u0451\u0442\u0435.", "\u0421\u043A\u043B\u0430\u0434 \u0432 \u043F\u043E\u0440\u044F\u0434\u043A\u0435 \u0431\u0443\u0434\u0435\u0442, \u043E\u0431\u0435\u0449\u0430\u044E."],
      machine: ["\u0413\u0440\u0443\u0437\u043E\u043F\u043E\u0434\u044A\u0451\u043C\u043D\u043E\u0441\u0442\u044C \u2014 400 \u043A\u0433. \u0423\u0447\u0451\u0442 \u2014 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438\u0439.", "\u0418\u043D\u0432\u0435\u043D\u0442\u0430\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0441\u043A\u043B\u0430\u0434\u0430 \u0437\u0430\u0439\u043C\u0451\u0442 4 \u043C\u0438\u043D\u0443\u0442\u044B."],
      request: ["\u0422\u0430\u0441\u043A\u0430\u044E \u0437\u0430 \u0442\u0440\u043E\u0438\u0445. \u041C\u043E\u0436\u043D\u043E \u043F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0435?"]
    },
    paint: {
      human: ["\u041A\u0440\u0430\u0448\u0443 \u0440\u043E\u0432\u043D\u043E, \u0431\u0435\u0437 \u043F\u043E\u0434\u0442\u0451\u043A\u043E\u0432.", "\u041A\u0440\u0430\u0441\u043A\u043E\u0439 \u043F\u0430\u0445\u043D\u0443\u0442\u044C \u2014 \u043C\u043E\u044F \u0440\u0430\u0431\u043E\u0442\u0430."],
      machine: ["\u0420\u0430\u0441\u043F\u044B\u043B\u0438\u0442\u0435\u043B\u044C \u0438\u0441\u043F\u0440\u0430\u0432\u0435\u043D. \u0421\u043B\u043E\u0439 \u2014 40 \u043C\u0438\u043A\u0440\u043E\u043D.", "\u041F\u043E\u043A\u0440\u0430\u0441\u043A\u0430 \u0432 \u043B\u044E\u0431\u043E\u0439 \u0446\u0432\u0435\u0442 \u0438\u0437 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0430."],
      request: ["\u041D\u0430\u0434\u044B\u0448\u0430\u043B\u0441\u044F \u043A\u0440\u0430\u0441\u043A\u0438 \u0437\u0430 \u0432\u0430\u0441 \u0432\u0441\u0435\u0445. \u041F\u0440\u0438\u0431\u0430\u0432\u044C\u0442\u0435 \u043D\u0435\u043C\u043D\u043E\u0433\u043E."]
    },
    repair: {
      human: ["\u041B\u044E\u0431\u043E\u0439 \u0441\u0442\u0430\u043D\u043E\u043A \u043F\u043E\u0447\u0438\u043D\u044E, \u0445\u043E\u0442\u044C \u043D\u043E\u0447\u044C\u044E \u0440\u0430\u0437\u0431\u0443\u0434\u0438\u0442\u0435.", "\u0411\u0435\u0437 \u043D\u0430\u043B\u0430\u0434\u0447\u0438\u043A\u0430 \u0443 \u0432\u0430\u0441 \u0432\u0441\u0451 \u0432\u0441\u0442\u0430\u043D\u0435\u0442, \u0441\u0430\u043C\u0438 \u0437\u043D\u0430\u0435\u0442\u0435."],
      machine: ["\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430 \u0438 \u0440\u0435\u043C\u043E\u043D\u0442 \u043E\u0431\u043E\u0440\u0443\u0434\u043E\u0432\u0430\u043D\u0438\u044F. \u0421\u0435\u0431\u044F \u0442\u043E\u0436\u0435 \u0447\u0438\u043D\u044E.", "\u041D\u0430\u0431\u043E\u0440 \u043A\u043B\u044E\u0447\u0435\u0439 \u0432\u0441\u0442\u0440\u043E\u0435\u043D."],
      request: ["\u042F \u043E\u0434\u0438\u043D \u0447\u0438\u043D\u044E \u0432\u0435\u0441\u044C \u0446\u0435\u0445. \u041F\u043E\u0432\u044B\u0441\u044C\u0442\u0435, \u043F\u043E\u043A\u0430 \u0432\u0441\u0451 \u043D\u0435 \u0441\u043B\u043E\u043C\u0430\u043B\u043E\u0441\u044C."]
    },
    canteen: {
      human: ["\u041D\u0430\u043A\u043E\u0440\u043C\u043B\u044E \u0446\u0435\u0445 \u0442\u0430\u043A, \u0447\u0442\u043E \u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C \u0437\u0430\u0445\u043E\u0442\u044F\u0442.", "\u0411\u043E\u0440\u0449 \u0443 \u043C\u0435\u043D\u044F \u2014 \u043B\u0443\u0447\u0448\u0438\u0439 \u0432 \u0440\u0430\u0439\u043E\u043D\u0435."],
      machine: ["\u041F\u0440\u0438\u0433\u043E\u0442\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043F\u0438\u0449\u0438: 300 \u043F\u043E\u0440\u0446\u0438\u0439 \u0432 \u0447\u0430\u0441.", "\u0420\u0435\u0446\u0435\u043F\u0442\u044B \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u044B. \u0421\u043E\u043B\u044C \u2014 \u043F\u043E \u0413\u041E\u0421\u0422\u0443."],
      request: ["\u041A\u043E\u0440\u043C\u043B\u044E \u0432\u0441\u0435\u0445, \u0430 \u0441\u0430\u043C\u0430 \u043D\u0430 \u043C\u0430\u043A\u0430\u0440\u043E\u043D\u0430\u0445. \u041F\u0440\u0438\u0431\u0430\u0432\u043A\u0443 \u0431\u044B."]
    },
    medbay: {
      human: ["\u041F\u0435\u0440\u0435\u0432\u044F\u0436\u0443, \u0432\u044B\u043B\u0435\u0447\u0443, \u0432\u044B\u0441\u043B\u0443\u0448\u0430\u044E.", "\u0426\u0435\u0445\u0443 \u043D\u0443\u0436\u0435\u043D \u043C\u0435\u0434\u0438\u043A \u2014 \u0442\u0440\u0430\u0432\u043C\u044B \u0443 \u0432\u0430\u0441 \u0435\u0441\u0442\u044C."],
      machine: ["\u041C\u0435\u0434\u0438\u0446\u0438\u043D\u0441\u043A\u0438\u0439 \u043C\u043E\u0434\u0443\u043B\u044C \u0441\u0435\u0440\u0442\u0438\u0444\u0438\u0446\u0438\u0440\u043E\u0432\u0430\u043D.", "\u041F\u0435\u0440\u0432\u0430\u044F \u043F\u043E\u043C\u043E\u0449\u044C \u2014 \u0437\u0430 30 \u0441\u0435\u043A\u0443\u043D\u0434."],
      request: ["\u042F \u043B\u0435\u0447\u0443 \u0432\u0430\u0448\u0438\u0445 \u043B\u044E\u0434\u0435\u0439. \u041C\u043E\u0436\u043D\u043E \u043F\u043E\u0434\u043D\u044F\u0442\u044C \u0441\u0442\u0430\u0432\u043A\u0443?"]
    }
  };
  var PROCRASTINATOR_LINES = ["\u042F \u043F\u043E \u043E\u0431\u044A\u044F\u0432\u043B\u0435\u043D\u0438\u044E. \u041D\u043E \u043C\u043E\u0436\u043D\u043E \u044F \u043D\u0430\u0447\u043D\u0443 \u0441 \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430?", "\u0420\u0430\u0431\u043E\u0442\u0430\u0442\u044C \u043B\u044E\u0431\u043B\u044E. \u041E\u0441\u043E\u0431\u0435\u043D\u043D\u043E \u0437\u0430\u0432\u0442\u0440\u0430.", "\u041F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0435? \u0414\u0430 \u044F \u0435\u0449\u0451 \u0438 \u043D\u0435 \u043D\u0430\u0447\u0438\u043D\u0430\u043B \u0442\u043E\u043B\u043A\u043E\u043C..."];
  var PROCRASTINATOR_REQUEST_LINES = [
    "\u041F\u0440\u0438\u0431\u0430\u0432\u043A\u0443 \u0445\u043E\u0447\u0443. \u0417\u0430\u044F\u0432\u043B\u0435\u043D\u0438\u0435 \u043D\u0430\u043F\u0438\u0448\u0443 \u0437\u0430\u0432\u0442\u0440\u0430. \u0418\u043B\u0438 \u043F\u043E\u0441\u043B\u0435\u0437\u0430\u0432\u0442\u0440\u0430.",
    "\u042F \u0442\u0430\u043A \u043C\u043D\u043E\u0433\u043E \u043E\u0442\u043A\u043B\u0430\u0434\u044B\u0432\u0430\u043B, \u0447\u0442\u043E \u043D\u0430\u043A\u043E\u043F\u0438\u043B\u043E\u0441\u044C \u043D\u0430 \u043F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u0435.",
    "\u041F\u043E\u0432\u044B\u0441\u044C\u0442\u0435 \u043C\u0435\u043D\u044F \u0441\u0435\u0439\u0447\u0430\u0441, \u0430 \u0440\u0430\u0431\u043E\u0442\u0430\u0442\u044C \u044F \u043D\u0430\u0447\u043D\u0443 \u043F\u043E\u0442\u043E\u043C.",
    "\u0414\u0430\u0432\u043D\u043E \u0441\u043E\u0431\u0438\u0440\u0430\u043B\u0441\u044F \u043F\u043E\u043F\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u0440\u0438\u0431\u0430\u0432\u043A\u0443. \u0412\u043E\u0442, \u043D\u0430\u043A\u043E\u043D\u0435\u0446 \u0441\u043E\u0431\u0440\u0430\u043B\u0441\u044F.",
    "\u0417\u0430 \u0447\u0442\u043E? \u041D\u0443... \u044F \u0432\u0441\u0451 \u0441\u043E\u0431\u0438\u0440\u0430\u043B\u0441\u044F \u043F\u0440\u0438\u0434\u0443\u043C\u0430\u0442\u044C, \u0437\u0430 \u0447\u0442\u043E.",
    "\u041F\u0440\u0438\u0431\u0430\u0432\u043A\u0430 \u2014 \u044D\u0442\u043E \u0436\u0435 \u0441\u0442\u0438\u043C\u0443\u043B! \u042F \u0431\u044B \u0441\u0442\u0438\u043C\u0443\u043B\u0438\u0440\u043E\u0432\u0430\u043B\u0441\u044F. \u0421 \u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0430.",
    "\u042F \u0431\u044B \u0438 \u043F\u043E\u0432\u044B\u0448\u0435\u043D\u0438\u044F \u043D\u0435 \u043F\u0440\u043E\u0441\u0438\u043B, \u043D\u043E \u043E\u0442\u043A\u043B\u0430\u0434\u044B\u0432\u0430\u0442\u044C \u0443\u0436\u0435 \u043D\u0435\u043A\u0443\u0434\u0430."
  ];
  function profLine(rand, kind, prof) {
    if (prof === "\u041F\u0440\u043E\u043A\u0440\u0430\u0441\u0442\u0438\u043D\u0430\u0442\u043E\u0440") return rand.pick(kind === "request" ? PROCRASTINATOR_REQUEST_LINES : PROCRASTINATOR_LINES);
    const pool = PROF_LINES[roomOfProf(prof)];
    if (!pool) return null;
    const list = kind === "request" ? pool.request : kind === "human" ? pool.human : pool.machine;
    const line = rand.pick(list);
    return kind === "robot" ? line.toUpperCase() : line;
  }

  // src/game/queue2.js
  function pickKind(rand, mix) {
    const x = rand();
    if (x < mix.human) return "human";
    if (x < mix.human + mix.android) return "android";
    return "robot";
  }
  function weightedPick(rand, rules) {
    const total = rules.reduce((a, r) => a + r.weight, 0);
    let x = rand() * total;
    for (const r of rules) {
      x -= r.weight;
      if (x <= 0) return r;
    }
    return rules[rules.length - 1];
  }
  function makeVisitorP2(rand, day, kind, staff, seed) {
    const minFw10 = Math.round(fwMin(day) * 10);
    const base = kind === "android" ? baseAndroid(rand, day, minFw10) : kind === "robot" ? baseRobot(rand, day) : baseHuman(rand, day, kind);
    const v = { kind, look: base.look, docs: base.docs, line: lineFor(rand, kind, day) };
    if (kind === "human" && rand.chance(P2.PROCRASTINATOR_SHARE)) v.docs.resume.skill = P2.PROCRASTINATOR;
    if (kind === "android") v.docs.serial.prof = rand.pick(PROFESSIONS);
    if (kind === "robot") {
      v.docs.techsheet.prof = rand.pick(PROFESSIONS);
      v.docs.techsheet.grade = rand.int(2, 6);
    }
    if (kind === "request" && staff) {
      for (const d of Object.values(v.docs)) if (d.name) d.name = staff.name;
      v.staffId = staff.id;
      v.look = staff.look || v.look;
      if (staff.docs?.resume?.skill) v.docs.statement.prof = staff.docs.resume.skill;
    }
    const prof = v.docs.resume?.skill || v.docs.serial?.prof || v.docs.techsheet?.prof || v.docs.statement?.prof;
    if (rand.chance(0.7) || kind === "request" && prof === P2.PROCRASTINATOR) v.line = profLine(rand, kind, prof) || v.line;
    if (v.docs.passport && ruleWeight("docNum", day) > 0) docNumRule(seed).fix(v, rand);
    if (rand.chance(badShare(day))) {
      const ctx = { today: TODAY(day) };
      const rules = rulesFor(day, kind, seed).filter((r) => !r.noCorrupt);
      if (rules.length) {
        const first2 = weightedPick(rand, rules);
        first2.corrupt(v, ctx, rand);
        if (rand.chance(0.25)) {
          const rest = rules.filter((r) => r.id !== first2.id);
          if (rest.length) weightedPick(rand, rest).corrupt(v, ctx, rand);
        }
      }
    }
    if (kind !== "request" && rand.chance(disguiseShare(day))) {
      const other = rand.pick(["human", "android", "robot"].filter((k) => k !== kind));
      v.trueLook = v.look;
      v.look = lookFor(rand, other);
      v.disguisedAs = other;
    }
    return v;
  }
  function makeQueueP2(state) {
    const day = state.day;
    const rand = makeRng(state.seed * 1e3 + day + 5e5);
    const n = queueLength(day);
    const mix = mixFor(day);
    const humans = state.roster.filter((w) => w.type === "human");
    const kinds = [];
    for (let i = 0; i < n - P2.REQUESTS_PER_DAY; i++) kinds.push(pickKind(rand, mix));
    for (let i = 0; i < P2.REQUESTS_PER_DAY; i++) kinds.push(humans.length ? "request" : "human");
    return rand.shuffle(kinds).map((k) => makeVisitorP2(rand, day, k, k === "request" ? rand.pick(humans) : null, state.seed));
  }

  // src/config/debug.js
  var DEBUG = {
    DEBUG_BUTTON: true,
    // кнопка «DBG» в цехе и за столом, только при ?management=1
    SIM_RUNS: 60,
    // прогонов симулятора на стратегию
    SIM_DAYS: 20
  };

  // src/game/sim.js
  var truth = (s, v) => violations(v, s.day, true, s.seed).length === 0;
  var honest = (s, v) => truth(s, v) ? "approve" : "reject";
  function buySeats(s, reserve, force = false) {
    const order = ["line", "assembly", "quality", "warehouse", "foundry", "paint"];
    for (let guard = 0; guard < 4; guard++) {
      let bought = false;
      for (const id of order) {
        const r = s.floor.rooms[id];
        if (!r.owned) {
          if (s.money - r.seats > reserve + 250 && buyRoom(s, id).ok) bought = true;
          continue;
        }
        if (r.seats < P2.SEATS_MAX && s.money > reserve + 160 && (force || bench(s).length > 0) && buySeat(s, id).ok) bought = true;
      }
      if (!bought) break;
    }
  }
  var STRATEGIES = {
    "\u043B\u044E\u0434\u0438 \u043D\u0430\u0432\u0441\u0435\u0433\u0434\u0430": {
      // только люди и только на свободные места; лишних не берёт (платит упущенную выгоду)
      desk: (s, v) => {
        if (v.kind === "android" || v.kind === "robot") return "reject";
        if (v.kind === "human" && truth(s, v)) {
          buySeats(s, 150, true);
          const free = Object.values(s.floor.rooms).reduce((a, r) => a + (r.owned ? r.slots.length : 0), 0) - s.roster.length;
          return free > 0 ? "approve" : "reject";
        }
        return honest(s, v);
      },
      floor: (s) => {
        buySeats(s, 150);
        autoArrange(s);
      }
    },
    "\u043F\u043B\u0430\u0432\u043D\u0430\u044F \u0437\u0430\u043C\u0435\u043D\u0430": {
      desk: honest,
      floor: (s) => {
        buySeats(s, 200);
        autoArrange(s);
        const idle = bench(s).filter((w) => w.type === "human");
        if (idle.length) {
          idle.slice(0, 2).forEach((w) => fire(s, w.id));
          return;
        }
        const machinesIdle = bench(s).filter((w) => w.type !== "human").length;
        const h = placedStaff(s).filter((w) => w.type === "human");
        if (machinesIdle && h.length) {
          fire(s, h[0].id);
          autoArrange(s);
        }
      }
    },
    "\u0440\u0435\u0437\u043A\u0430\u044F \u0437\u0430\u043C\u0435\u043D\u0430 (\u0434\u0435\u043D\u044C 3)": {
      desk: honest,
      floor: (s) => {
        buySeats(s, 200);
        autoArrange(s);
        if (s.day === 3) s.roster.filter((w) => w.type === "human").forEach((w) => fire(s, w.id));
        autoArrange(s);
      }
    },
    "\u0432 \u0446\u0435\u0445 \u043D\u0435 \u0437\u0430\u0445\u043E\u0434\u0438\u0442": {
      desk: honest,
      floor: () => {
      }
    },
    "\u043D\u0435\u0431\u0440\u0435\u0436\u043D\u044B\u0439 (70 % \u0432\u0435\u0440\u043D\u043E)": {
      desk: (s, v) => {
        const r = makeRng(s.seed * 97 + s.day * 13 + (v.docs ? JSON.stringify(v.docs).length : 0));
        const right = truth(s, v) ? "approve" : "reject";
        return r.chance(0.7) ? right : right === "approve" ? "reject" : "approve";
      },
      floor: (s) => {
        autoArrange(s);
      }
    },
    "\u0436\u043C\u0451\u0442 \xAB\u0437\u0430\u043C\u0435\u043D\u0438\u0442\u044C\xBB \u0443 \u043E\u043A\u043D\u0430": {
      desk: (s, v) => canReplace(s, v) ? "replace" : honest(s, v),
      floor: (s) => {
        buySeats(s, 200);
        autoArrange(s);
      }
    }
  };
  function simulate(strategy, seed, days = 20) {
    const s = newStateP2(seed);
    const log = [];
    for (let d = 1; d <= days; d++) {
      for (const v of makeQueueP2(s)) decide(s, v, strategy.desk(s, v));
      strategy.floor(s);
      const r = endDayP2(s);
      log.push({ day: r.day, plan: r.quota, output: r.output, money: r.moneyAfter, morale: r.moraleAfter, humans: r.humans, androids: r.androids, robots: r.robots, drop: r.moraleBefore - r.moraleAfter, sharp: r.sharpDrop });
      if (r.ending) return { ending: r.ending.id, endDay: r.day, log, state: s };
      nextDayP2(s);
    }
    return { ending: null, endDay: null, log, state: s };
  }
  function summarize(name, runs = 60, days = 20) {
    const st = STRATEGIES[name];
    const endings = { riot: 0, bankrupt: 0, correct: 0, none: 0 };
    const endDays = [];
    let planHit = 0, planDays = 0, maxDrop = 0, maxSharp = 0;
    for (let seed = 1; seed <= runs; seed++) {
      const r = simulate(st, seed, days);
      endings[r.ending || "none"]++;
      if (r.endDay) endDays.push(r.endDay);
      for (const l of r.log) {
        planDays++;
        if (l.output >= l.plan) planHit++;
        maxDrop = Math.max(maxDrop, l.drop);
        maxSharp = Math.max(maxSharp, l.sharp);
      }
    }
    endDays.sort((a, b) => a - b);
    const med = endDays.length ? endDays[Math.floor(endDays.length / 2)] : null;
    return { name, runs, endings, medianEndDay: med, planHitPct: Math.round(100 * planHit / Math.max(1, planDays)), maxDrop, maxSharp };
  }

  // src/view/DebugLayer.js
  var ui = null;
  var getState = () => null;
  var f2 = (x) => typeof x === "number" ? x.toFixed(2) : x;
  function attachDebugLayer(scene) {
    if (!DEBUG.DEBUG_BUTTON || !getFlags().management || typeof document === "undefined") return;
    getState = () => scene.state;
    if (ui) return;
    const btn = document.createElement("button");
    btn.textContent = "DBG";
    btn.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:20;font:bold 12px monospace;background:#300;color:#fc6;border:1px solid #fc6;padding:4px 8px;opacity:.75;cursor:pointer";
    const panel = document.createElement("div");
    panel.style.cssText = "position:fixed;left:0;top:0;bottom:0;width:min(640px,96vw);z-index:19;overflow:auto;background:rgba(5,8,6,.93);color:#9f9;font:12px/1.35 monospace;padding:10px 12px 48px;display:none;white-space:pre-wrap";
    panel.innerHTML = '<div style="margin-bottom:6px"><button data-t="formula">\u0424\u043E\u0440\u043C\u0443\u043B\u0430</button> <button data-t="sim">\u0421\u0438\u043C\u0443\u043B\u044F\u0442\u043E\u0440</button> <button data-t="refresh">\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C</button></div><div id="dbg-body"></div>';
    document.body.append(panel, btn);
    ui = { btn, panel, body: panel.querySelector("#dbg-body"), tab: "formula" };
    btn.onclick = () => {
      panel.style.display = panel.style.display === "none" ? "block" : "none";
      render();
    };
    panel.querySelectorAll("button[data-t]").forEach((b) => {
      b.onclick = () => {
        if (b.dataset.t === "refresh") return render();
        ui.tab = b.dataset.t;
        render();
      };
    });
    window.__deskDebug = { render, ui, truth: (v, day) => violations(v, day, true, getState()?.seed).length === 0 };
  }
  function debugRefresh() {
    if (ui && ui.panel.style.display !== "none" && ui.tab === "formula") render();
  }
  function render() {
    if (!ui) return;
    ui.body.textContent = ui.tab === "sim" ? simText() : formulaText();
  }
  function formulaText() {
    const s = getState();
    if (!s?.p2) return "\u041D\u0435\u0442 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u044F \u0447\u0430\u0441\u0442\u0438 2.";
    const sh = computeShift(s, { roll: false });
    const c = endingChecks(s);
    const out = [];
    out.push(`\u0414\u0415\u041D\u042C ${s.day}  \u043F\u043B\u0430\u043D ${planOf(s)} (\u0441\u0442\u0443\u043F\u0435\u043D\u044C ${s.planLevel ?? s.day}, \u0440\u0430\u0441\u0442\u0451\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u0438 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u0438; \u043F\u043E\u0442\u043E\u043B\u043E\u043A ${P2.PLAN_CAP})  \u0434\u0435\u043D\u044C\u0433\u0438 ${s.money}  \u043C\u043E\u0440\u0430\u043B\u044C ${s.morale} (\u0443\u0442\u0440\u043E\u043C ${s.moraleDayStart})`);
    out.push(`\u043F\u0440\u043E\u0433\u043D\u043E\u0437 \u0431\u0435\u0437 \u0431\u0440\u043E\u0441\u043A\u0430 \xB1${P2.SPREAD * 100}%: ${sh.output}`);
    out.push("");
    out.push("\u0432\u044B\u043F\u0443\u0441\u043A = \u0431\u0430\u0437\u0430 \xD7 \u043C\u043E\u0440\u0430\u043B\u044C \xD7 \u0443\u0441\u0442\u0430\u043B\u043E\u0441\u0442\u044C \xD7 \u0441\u0442\u0443\u043F\u043E\u0440 \xD7 \u043A\u043E\u043C\u043D\u0430\u0442\u0430 \xD7 \u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F(1.5 / 0.75) \xD7 \u0441\u0435\u0440\u0432\u0438\u0441(1+0.3\xB7\u0441\u0438\u043B\u0430) \xD7 (1+\u0441\u043E\u0441\u0435\u0434\u0438) \xD7 \u0434\u043E\u043A\u0443\u043C\u0435\u043D\u0442 \xD7 \u0431\u0440\u043E\u0441\u043E\u043A, \u0437\u0430\u0442\u0435\u043C \u2212\u0431\u0440\u0430\u043A%");
    for (const room of ROOMS) {
      const ws = sh.workers.filter((w) => w.roomId === room.id);
      if (!ws.length) continue;
      out.push(`\u2014 ${room.name}`);
      for (const w of ws) {
        if (w.absent) {
          out.push(`   ${w.name} (${TYPE_LABEL[w.type]}): ${w.why}, 0`);
          continue;
        }
        out.push(`   ${w.name} (${TYPE_LABEL[w.type]}): ${w.base} \xD7 ${f2(w.morale)} \xD7 ${f2(w.fatigue)} \xD7 ${f2(w.stupor)} \xD7 ${f2(w.room)} \xD7 \u043F\u0440\u043E\u0444 ${f2(w.prof)} \xD7 ${f2(1 + w.neighbors)} \xD7 ${f2(w.doc)} = ${f2(w.gross)}  \u2212${f2(w.defect)}% = ${f2(w.net)}`);
      }
    }
    {
      const streak = sh.output >= planOf(s) ? 0 : (s.missStreak || 0) + 1;
      const em = eveningMoney(s, sh.output, streak);
      const t = s.today || { fines: 0, bonus: 0, mistakes: 0, correct: 0 };
      const idle = idleOnBench(s).length;
      const inc = em.revenue + em.bonusNoMistakes + em.bonusNoIdle;
      const exp = em.upkeep + em.quotaFine;
      out.push("");
      out.push("\u0412\u0415\u0427\u0415\u0420\u041D\u0418\u0419 \u0420\u0410\u0421\u0427\u0401\u0422 (\u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u043D\u0430 \u043A\u043E\u043D\u0435\u0446 \u0441\u043C\u0435\u043D\u044B, \u0431\u0435\u0437 \u0431\u0440\u043E\u0441\u043A\u0430)");
      out.push(`  \u0434\u043E\u0445\u043E\u0434:  \u0432\u044B\u0440\u0443\u0447\u043A\u0430 ${sh.output} \u0435\u0434. \xD7 ${P2.REVENUE_PER_UNIT} = +${em.revenue}`);
      out.push(`          \u043F\u0440\u0435\u043C\u0438\u044F \xAB\u0434\u0435\u043D\u044C \u0431\u0435\u0437 \u043E\u0448\u0438\u0431\u043E\u043A\xBB ${em.noMistakes ? "+" + em.bonusNoMistakes : "0"}  (\u043E\u0448\u0438\u0431\u043E\u043A \u0437\u0430 \u0441\u0442\u043E\u043B\u043E\u043C ${t.mistakes}, \u0432\u0435\u0440\u043D\u044B\u0445 \u0440\u0435\u0448\u0435\u043D\u0438\u0439 ${t.correct}; \u043D\u0443\u0436\u043D\u043E 0 \u043E\u0448\u0438\u0431\u043E\u043A \u0438 \u22651 \u0440\u0435\u0448\u0435\u043D\u0438\u0435 \u2192 +${P2.BONUS_NO_MISTAKES})`);
      out.push(`          \u043F\u0440\u0435\u043C\u0438\u044F \xAB\u043D\u0438\u043A\u0442\u043E \u0431\u0435\u0437 \u0434\u0435\u043B\u0430\xBB ${em.noIdle ? "+" + em.bonusNoIdle : "0"}  (\u0431\u0435\u0437\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u043E\u0432 \u043D\u0430 \u0441\u043A\u0430\u043C\u0435\u0439\u043A\u0435 ${idle}, \u0442\u0440\u0430\u0432\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435/\u0441\u043B\u043E\u043C\u0430\u043D\u043D\u044B\u0435 \u043D\u0435 \u0432 \u0441\u0447\u0451\u0442; \u043D\u0443\u0436\u0435\u043D \u22651 \u043D\u0430 \u043C\u0435\u0441\u0442\u0435 \u2192 +${P2.BONUS_NO_IDLE})`);
      out.push(`  \u0440\u0430\u0441\u0445\u043E\u0434: \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435 ${s.humans}\xD7${ECON.upkeepHuman} + ${s.androids}\xD7${ECON.upkeepAndroid} + ${s.robots}\xD7${ECON.upkeepRobot} = \u2212${em.upkeep}`);
      out.push(`          \u0448\u0442\u0440\u0430\u0444 \u0437\u0430 \u043F\u043B\u0430\u043D ${em.quotaMet ? "0 (\u043F\u043B\u0430\u043D \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D)" : "\u2212" + em.quotaFine + " (\u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D, \u043F\u043E\u0434\u0440\u044F\u0434 " + streak + ")"};  \u0440\u0435\u043C\u043E\u043D\u0442 \u043F\u043E\u043B\u043E\u043C\u043E\u043A \u2014 \u043F\u043E \u0431\u0440\u043E\u0441\u043A\u0443 (\u0432 \u043F\u0440\u043E\u0433\u043D\u043E\u0437 \u043D\u0435 \u0432\u0445\u043E\u0434\u0438\u0442, ${P2.REPAIR_COST} $ \u0437\u0430 \u043F\u043E\u043B\u043E\u043C\u043A\u0443)`);
      out.push(`  \u0438\u0442\u043E\u0433 \u0432\u0435\u0447\u0435\u0440\u0430: +${inc} \u2212 ${exp} = ${inc - exp >= 0 ? "+" : ""}${inc - exp} $`);
      out.push(`  \u0443\u0436\u0435 \u0437\u0430 \u0441\u0442\u043E\u043B\u043E\u043C \u0441\u0435\u0433\u043E\u0434\u043D\u044F: \u043F\u0440\u0435\u043C\u0438\u0438 +${t.bonus}, \u0448\u0442\u0440\u0430\u0444\u044B \u2212${t.fines}; \u0441\u0435\u0439\u0447\u0430\u0441 \u043A\u0430\u0441\u0441\u0430 ${s.money} (\u0441 \u0443\u0442\u0440\u0430 ${s.moneyDayStart ?? s.money})`);
    }
    const benchH = bench(s).filter((w) => w.type === "human" && !w.injured).length;
    out.push("");
    out.push(`\u043C\u043E\u0440\u0430\u043B\u044C: \u043F\u0430\u0440\u044B \u0441\u043E\u0441\u0435\u0434\u0435\u0439 ${f2(sh.pairMorale)}, \u0441\u043A\u0430\u043C\u0435\u0439\u043A\u0430 ${benchH} \u0447\u0435\u043B. \xD7 ${P2.BENCH_MORALE_PER_HUMAN}; \u0444\u043E\u043D \u0437\u0430 \u0441\u043C\u0435\u043D\u0443 \u043D\u0435 \u043D\u0438\u0436\u0435 \u2212${P2.PASSIVE_DROP_CAP}`);
    out.push(`\u0440\u0435\u0437\u043A\u043E\u0435 \u043F\u0430\u0434\u0435\u043D\u0438\u0435 \u0437\u0430 \u0434\u0435\u043D\u044C: ${c.drop} (\u0431\u0443\u043D\u0442 \u043F\u0440\u0438 \u2265 ${P2.RIOT_DROP_PER_DAY}); \u043B\u044E\u0434\u0435\u0439 \u043D\u0430 \u043C\u0435\u0441\u0442\u0430\u0445 ${c.humansOnSeats}, \u043C\u0430\u0448\u0438\u043D ${c.machinesOnSeats}`);
    out.push(`\u043A\u043E\u043D\u0446\u043E\u0432\u043A\u0438 \u0441\u0435\u0439\u0447\u0430\u0441: \u0431\u0443\u043D\u0442 ${c.riot ? "\u0414\u0410" : "\u043D\u0435\u0442"} \xB7 \u0431\u0430\u043D\u043A\u0440\u043E\u0442\u0441\u0442\u0432\u043E ${c.bankrupt ? "\u0414\u0410" : "\u043D\u0435\u0442"} \xB7 \u0437\u0430\u043C\u0435\u043D\u0430 ${c.correct ? "\u0414\u0410" : "\u043D\u0435\u0442"}`);
    const m = mixFor(s.day);
    out.push("");
    out.push(`\u0434\u0435\u043D\u044C ${s.day}: \u043E\u0447\u0435\u0440\u0435\u0434\u044C ${queueLength(s.day)}, \u043B\u044E\u0434\u0438/\u0430\u043D\u0434\u0440./\u0440\u043E\u0431\u043E\u0442\u044B ${Math.round(m.human * 100)}/${Math.round(m.android * 100)}/${Math.round(m.robot * 100)} %, \u043F\u0440\u043E\u0448\u0438\u0432\u043A\u0430 \u2265 ${fwMin(s.day)}`);
    out.push(`\u043F\u0440\u0430\u0432\u0438\u043B\u0430: ${rulesFor(s.day, void 0, s.seed).map((r) => `${r.id}(${f2(r.weight)})`).join(" ")}`);
    return out.join("\n");
  }
  var simCache = null;
  function simText() {
    if (!simCache) {
      const rows = Object.keys(STRATEGIES).map((n) => summarize(n, DEBUG.SIM_RUNS, DEBUG.SIM_DAYS));
      simCache = rows.map((r) => `${r.name.padEnd(26)} \u0431\u0443\u043D\u0442 ${r.endings.riot} \xB7 \u0431\u0430\u043D\u043A\u0440. ${r.endings.bankrupt} \xB7 \u0437\u0430\u043C\u0435\u043D\u0430 ${r.endings.correct} \xB7 \u043D\u0435\u0442 ${r.endings.none} | \u043C\u0435\u0434\u0438\u0430\u043D\u0430 \u0434\u043D\u044F ${r.medianEndDay ?? "\u2014"} | \u043F\u043B\u0430\u043D ${r.planHitPct}%`).join("\n");
    }
    return `\u0421\u0438\u043C\u0443\u043B\u044F\u0442\u043E\u0440: ${DEBUG.SIM_RUNS} \u0441\u0438\u0434\u043E\u0432 \xD7 \u0434\u043E ${DEBUG.SIM_DAYS} \u0434\u043D\u0435\u0439 (\u0447\u0438\u0441\u043B\u0430 \u0438\u0437 src/config/part2.js)

${simCache}

\u041F\u043B\u0430\u043D \u043F\u043E \u0441\u0442\u0443\u043F\u0435\u043D\u044F\u043C (\u0441\u0438\u0434 1, \u0435\u0441\u043B\u0438 \u043F\u043B\u0430\u043D \u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D): ${Array.from({ length: 12 }, (_, i) => planFor(1, i + 1)).join(" ")}`;
  }

  // src/game/tutorial.js
  var KEY2 = "deskfactory.p2.tips.v1";
  var TIPS = {
    floor: "\u042D\u0442\u043E \u0446\u0435\u0445. \u0422\u044F\u043D\u0438\u0442\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0443 \u0438\u0437 \u043E\u0431\u0449\u0435\u0433\u043E \u0441\u043F\u0438\u0441\u043A\u0430 \u043D\u0430 \u043C\u0435\u0441\u0442\u043E \u0432 \u043A\u043E\u043C\u043D\u0430\u0442\u0435. \u041C\u044B\u0448\u044C\u044E \u0438\u043B\u0438 \u043F\u0430\u043B\u044C\u0446\u0435\u043C; \u043C\u043E\u0436\u043D\u043E \u0438 \u0442\u0430\u043A: \u0442\u0430\u043F \u043F\u043E \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0435, \u0437\u0430\u0442\u0435\u043C \u043F\u043E \u043C\u0435\u0441\u0442\u0443.",
    bench: "\u041A\u0442\u043E \u043D\u0435 \u043D\u0430 \u043C\u0435\u0441\u0442\u0435 \u2014 \u0432 \u043E\u0431\u0449\u0435\u043C \u0441\u043F\u0438\u0441\u043A\u0435. \u041B\u044E\u0434\u044F\u043C \u0442\u0430\u043C \u043F\u043B\u043E\u0445\u043E: \u0431\u0435\u0437\u0434\u0435\u043B\u044C\u0435 \u0431\u044C\u0451\u0442 \u043F\u043E \u043C\u043E\u0440\u0430\u043B\u0438.",
    tone: "\u0426\u0432\u0435\u0442 \u043A\u043E\u043C\u043D\u0430\u0442\u044B \u2014 \u0433\u0440\u0443\u0431\u0430\u044F \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430: \u0437\u0435\u043B\u0451\u043D\u044B\u0439 \u2014 \u0445\u043E\u0440\u043E\u0448\u043E, \u0436\u0451\u043B\u0442\u044B\u0439 \u2014 \u0442\u0430\u043A \u0441\u0435\u0431\u0435, \u043A\u0440\u0430\u0441\u043D\u044B\u0439 \u2014 \u043F\u043B\u043E\u0445\u043E. \u0412\u043D\u0438\u0437\u0443 \u043A\u043E\u043C\u043D\u0430\u0442\u044B \u2014 \u043E\u0436\u0438\u0434\u0430\u0435\u043C\u044B\u0439 \u0432\u044B\u043F\u0443\u0441\u043A.",
    buy: "\u041C\u0435\u0441\u0442\u0430 \u0438 \u043A\u043E\u043C\u043D\u0430\u0442\u044B \u043F\u043E\u043A\u0443\u043F\u0430\u044E\u0442\u0441\u044F \u0437\u0430 \u0434\u0435\u043D\u044C\u0433\u0438. \u0411\u043E\u043B\u044C\u0448\u0435 \u043C\u0435\u0441\u0442 \u2014 \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u044B\u043F\u0443\u0441\u043A.",
    fire: "\u041F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0443 \u043D\u0430 \xAB\u0423\u0432\u043E\u043B\u0438\u0442\u044C\xBB \u0438\u043B\u0438 \xAB\u0417\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u0440\u043E\u0431\u043E\u0442\u043E\u043C\xBB.",
    endShift: "\u041E\u0447\u0435\u0440\u0435\u0434\u044C \u043F\u0443\u0441\u0442\u0430. \u041A\u043E\u0433\u0434\u0430 \u0440\u0430\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043A\u0430 \u0433\u043E\u0442\u043E\u0432\u0430 \u2014 \xAB\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C \u0441\u043C\u0435\u043D\u0443\xBB.",
    report: "\u0423\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043E\u0442\u0447\u0451\u0442: \u0433\u043B\u0430\u0432\u043D\u043E\u0435 \u2014 \u043A\u0440\u0443\u043F\u043D\u043E, \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u043E\u0435 \u2014 \u0444\u043E\u043D\u043E\u043C.",
    howTo: "\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u044B \u043C\u043E\u0436\u043D\u043E \u0434\u0432\u0438\u0433\u0430\u0442\u044C. \u0421\u0432\u0435\u0440\u044F\u0439\u0442\u0435 \u0441 \u043F\u0440\u0430\u0432\u0438\u043B\u0430\u043C\u0438 \u043D\u0430 \u043C\u043E\u043D\u0438\u0442\u043E\u0440\u0435 \u0438 \u0436\u043C\u0438\u0442\u0435 \u041E\u0414\u041E\u0411\u0420\u0418\u0422\u042C \u0438\u043B\u0438 \u041E\u0422\u041A\u0410\u0417\u0410\u0422\u042C. \u041F\u0440\u0438\u043D\u044F\u0442\u044B\u0435 \u0438\u0434\u0443\u0442 \u0432 \u043E\u0431\u0449\u0438\u0439 \u0441\u043F\u0438\u0441\u043E\u043A \u0446\u0435\u0445\u0430 \u2014 \u0440\u0430\u0441\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0438\u0445 \u043F\u043E \u043C\u0435\u0441\u0442\u0430\u043C (\u043A\u043D\u043E\u043F\u043A\u0430 \u0426\u0415\u0425).",
    anxiety: "\u0427\u0435\u043B\u043E\u0432\u0435\u043A \u0431\u0435\u0437 \u0434\u0435\u043B\u0430 \u043A\u043E\u043F\u0438\u0442 \u043E\u0447\u043A\u0438 \u0442\u0440\u0435\u0432\u043E\u0433\u0438. \u0411\u043E\u043B\u044C\u0448\u0435 2 (\u0443 \u043F\u0440\u043E\u043A\u0440\u0430\u0441\u0442\u0438\u043D\u0430\u0442\u043E\u0440\u0430 \u2014 \u0431\u043E\u043B\u044C\u0448\u0435 3) \u2014 \u043A\u0430\u0436\u0434\u044B\u0439 \u0432\u0435\u0447\u0435\u0440 \u22121 \u043A \u043C\u043E\u0440\u0430\u043B\u0438.",
    service: "\u0421\u0435\u0440\u0432\u0438\u0441\u043D\u044B\u0435 \u043A\u043E\u043C\u043D\u0430\u0442\u044B \u0443\u0441\u0438\u043B\u0438\u0432\u0430\u044E\u0442 \u0441\u0432\u043E\u0438 \u043F\u0430\u0440\u044B: \u0420\u0435\u043C\u043E\u043D\u0442 \u2014 \u041A\u043E\u043D\u0432\u0435\u0439\u0435\u0440 \u0438 \u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C, \u0421\u0442\u043E\u043B\u043E\u0432\u0430\u044F \u2014 \u0421\u0431\u043E\u0440\u043A\u0443 \u0438 \u0421\u043A\u043B\u0430\u0434, \u041C\u0435\u0434\u043F\u0443\u043D\u043A\u0442 \u2014 \u041B\u0438\u0442\u0435\u0439\u043A\u0443 \u0438 \u041F\u043E\u043A\u0440\u0430\u0441\u043A\u0443. \u0421\u0438\u043B\u0430 \u2014 \u0438\u0437 4 \u043C\u0435\u0441\u0442."
  };
  var MEM = /* @__PURE__ */ new Set();
  function seen() {
    let s = {};
    try {
      s = JSON.parse(localStorage.getItem(KEY2) || "{}");
    } catch (_) {
      s = {};
    }
    for (const id of MEM) s[id] = 1;
    return s;
  }
  function tip(id) {
    const s = seen();
    if (s[id] || !TIPS[id]) return null;
    s[id] = 1;
    MEM.add(id);
    try {
      localStorage.setItem(KEY2, JSON.stringify(s));
    } catch (_) {
    }
    return TIPS[id];
  }

  // src/view/Popup.js
  var Q = /* @__PURE__ */ new WeakMap();
  function queueOf(scene) {
    if (!Q.has(scene)) {
      Q.set(scene, { list: [], open: null });
      scene.events.once("shutdown", () => Q.delete(scene));
    }
    return Q.get(scene);
  }
  function popup(scene, opts) {
    const q = queueOf(scene);
    return new Promise((resolve) => {
      q.list.push({ ...opts, resolve });
      if (!q.open) next(scene);
    });
  }
  function next(scene) {
    const q = queueOf(scene);
    const o = q.list.shift();
    if (!o) {
      q.open = null;
      return;
    }
    const W2 = o.width || 300, x = o.x ?? 640, y = o.y ?? 360, D = o.depth ?? 7e3;
    const title = scene.add.text(0, 0, o.title || "\u041F\u041E\u0414\u0421\u041A\u0410\u0417\u041A\u0410", { fontFamily: THEME.fontHud, fontSize: "14px", fontStyle: "bold", color: "#ffd166" }).setOrigin(0.5, 0);
    const body = scene.add.text(0, 0, o.text, { fontFamily: THEME.fontHud, fontSize: "14px", color: "#e6d7b0", align: "center", wordWrap: { width: W2 - 24 } }).setOrigin(0.5, 0);
    const ok = scene.add.text(0, 0, "[ \u041E\u041A ]", { fontFamily: THEME.fontHud, fontSize: "16px", fontStyle: "bold", color: "#1d1a12", backgroundColor: "#ffd166", padding: { x: 14, y: 3 } }).setOrigin(0.5, 0);
    const h = 10 + title.height + 8 + body.height + 10 + ok.height + 10;
    const bg = scene.add.rectangle(0, 0, W2, h, 1841686, 0.97).setOrigin(0.5, 0).setStrokeStyle(2, 16765286);
    title.setY(10);
    body.setY(10 + title.height + 8);
    ok.setY(h - ok.height - 10);
    const c = scene.add.container(x, y, [bg, title, body, ok]).setDepth(D);
    c.setScale(0.9).setAlpha(0);
    scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 140 });
    ok.setInteractive({ useHandCursor: true }).once("pointerdown", () => {
      c.destroy();
      o.resolve();
      next(scene);
    });
    q.open = c;
  }
  function hint(scene, id, pos = {}) {
    const t = tip(id);
    return t ? popup(scene, { title: "\u041F\u041E\u0414\u0421\u041A\u0410\u0417\u041A\u0410", text: t, ...pos }) : Promise.resolve();
  }

  // src/scenes/DeskScene.js
  var FALLBACK_DEPTH = { wall: 0, characters: 5, booth: 20, desk: 20, docs: 100, buttons: 600, bubble: 700, stamp: 950, banner: 1500, hud: 1600, overlay: 2e3 };
  var DeskScene = class extends Phaser.Scene {
    constructor() {
      super("Desk");
    }
    init(data) {
      this.state = data.state;
      this.finale = !!data.finale;
    }
    create() {
      if (this.finale) return this.createFinale();
      const s = this.state;
      this.dayCfg = s.p2 ? dayConfig(s) : DAYS[s.day - 1];
      this.queue = s.p2 ? makeQueueP2(s) : makeDayQueue(s.seed, s.day);
      this.total = this.queue.length;
      this.phase = "rules";
      this.shiftClosed = false;
      this.cameras.main.fadeIn(300, 0, 0, 0);
      const layout = this.registry.get("manifest").layout;
      this.layout = layout;
      this.DEPTH = { ...FALLBACK_DEPTH, ...layout.depths || {} };
      this.slot = { x: layout.charSlotX, y: layout.charBottomY };
      const D = this.DEPTH;
      if (this.textures.exists("bg_wall")) this.add.image(0, 0, "bg_wall").setOrigin(0).setDepth(D.wall);
      if (this.textures.exists("bg_booth")) {
        this.add.image(0, 0, "bg_booth").setOrigin(0).setDepth(D.booth);
      } else {
        this.add.image(0, 0, "bg_room").setOrigin(0).setDepth(D.wall);
        this.add.image(0, 380, "desk_top").setOrigin(0).setDepth(D.desk);
      }
      this.hud = new Hud(this, this.dayCfg);
      this.hud.update(s, this.queue.length, this.total);
      this.buttons = {};
      const BUTTONS = layout.buttons || { approve: [1188, 500], reject: [1188, 575], replace: [1188, 650] };
      for (const [kind, [x, y]] of Object.entries(BUTTONS)) this.buttons[kind] = this.makeStampButton(kind, x, y);
      this.lockedNote = this.add.text(BUTTONS.replace[0], BUTTONS.replace[1] - 36, "", { fontFamily: "sans-serif", fontSize: "12px", color: "#d9c9a8" }).setOrigin(0.5).setDepth(D.buttons);
      this.monitor = new Monitor(this, this.dayCfg, s, this.total);
      this.input.keyboard.on("keydown-A", () => this.decide("approve"));
      this.input.keyboard.on("keydown-D", () => this.decide("reject"));
      this.banner = this.add.text(740, 150, "", { fontFamily: "sans-serif", fontSize: "20px", fontStyle: "bold", color: "#fff", align: "center", wordWrap: { width: 700 }, padding: { x: 16, y: 8 } }).setOrigin(0.5).setDepth(D.banner).setAlpha(0);
      this.docs = [];
      this.setButtons(false);
      attachFullscreenButton(this);
      if (s.p2) this.setupPart2();
      if (s.p2) this.announceRules();
      this.nextVisitor();
    }
    // pt249u: каждое новое для игрока правило — окошко «НОВОЕ ПРАВИЛО» над монитором до «ОК» (стартовые — так же)
    announceRules() {
      const s = this.state;
      s.knownRules = s.knownRules || [];
      const mon = { x: 172, w: 240, ...this.layout.monitor || {} };
      const fresh = (this.dayCfg.rules || []).filter((r) => !s.knownRules.includes(r.id));
      for (const r of fresh) {
        s.knownRules.push(r.id);
        popup(this, { title: "\u041D\u041E\u0412\u041E\u0415 \u041F\u0420\u0410\u0412\u0418\u041B\u041E", text: r.text, x: mon.x + mon.w / 2, y: 64, width: 280 });
      }
      if (s.day === 1) hint(this, "howTo", { x: 740, y: 150 });
    }
    // pt249u: особый финал — один робот без документов на половине скорости, одно правило, одна кнопка
    createFinale() {
      const layout = this.registry.get("manifest").layout;
      this.layout = layout;
      this.DEPTH = { ...FALLBACK_DEPTH, ...layout.depths || {} };
      this.slot = { x: layout.charSlotX, y: layout.charBottomY };
      const D = this.DEPTH;
      this.cameras.main.fadeIn(600, 0, 0, 0);
      if (this.textures.exists("bg_wall")) this.add.image(0, 0, "bg_wall").setOrigin(0).setDepth(D.wall);
      if (this.textures.exists("bg_booth")) this.add.image(0, 0, "bg_booth").setOrigin(0).setDepth(D.booth);
      else {
        this.add.image(0, 0, "bg_room").setOrigin(0).setDepth(D.wall);
        this.add.image(0, 380, "desk_top").setOrigin(0).setDepth(D.desk);
      }
      const cfg = { day: this.state.day, title: "\u041F\u041E\u0421\u041B\u0415\u0414\u041D\u0418\u0419 \u0414\u0415\u041D\u042C \xB7 ", date: "", quota: "\u2014", memo: null, rulesText: [FINALE.rule] };
      this.monitor = new Monitor(this, cfg, this.state, 0);
      this.monitor.hit.disableInteractive();
      this.character = new Character(this, -220, this.slot.y, { kind: "robot", sprite: "robot", head: "robot_0", clothes: "robot_0" }).setDepth(D.characters);
      fx.visitorArrive(this, this.character, this.slot.x, () => {
        this.say(FINALE.robotLine);
        const btn = this.add.text(1188, 560, `[ ${FINALE.button} ]`, { fontFamily: THEME.fontHud, fontSize: "26px", fontStyle: "bold", color: "#1d1a12", backgroundColor: "#9ecb7a", padding: { x: 14, y: 8 } }).setOrigin(0.5).setDepth(D.buttons).setInteractive({ useHandCursor: true });
        btn.once("pointerdown", () => {
          btn.disableInteractive();
          const black = this.add.rectangle(0, 0, 1280, 720, 0).setOrigin(0).setDepth(9e3).setAlpha(0);
          const thanks = this.add.text(640, 360, FINALE.thanks, { fontFamily: THEME.fontHud, fontSize: "48px", fontStyle: "bold", color: "#e6d7b0" }).setOrigin(0.5).setDepth(9001).setAlpha(0);
          this.tweens.add({
            targets: black,
            alpha: 1,
            duration: 4e3,
            ease: "Sine.easeIn",
            onComplete: () => this.tweens.add({ targets: thanks, alpha: 1, duration: 2500 })
          });
        });
      }, { speed: 0.5 });
    }
    // ---------- часть 2: кнопки «ЦЕХ» и «ЗАВЕРШИТЬ СМЕНУ», возврат из цеха ----------
    // TODO(view): кнопки — заглушки-текст; место и вид — сюда (layout.part2Buttons в манифесте).
    setupPart2() {
      const D = this.DEPTH;
      const pos = this.layout.part2Buttons || {};
      const [fx0, fy0] = pos.floor || [1110, 86];
      const [ex0, ey0] = pos.endShift || [740, 300];
      this.floorBtn = this.add.text(fx0, fy0, "[ \u0426\u0415\u0425 ]", { fontFamily: THEME.fontHud, fontSize: "22px", fontStyle: "bold", color: "#ffd166", backgroundColor: "#1c1a16", padding: { x: 10, y: 4 } }).setOrigin(0.5).setDepth(D.hud).setInteractive({ useHandCursor: true });
      this.floorBtn.on("pointerdown", () => this.openFloor());
      this.input.keyboard.on("keydown-F", () => this.openFloor());
      this.endBtn = this.add.text(ex0, ey0, "[ \u0417\u0410\u0412\u0415\u0420\u0428\u0418\u0422\u042C \u0421\u041C\u0415\u041D\u0423 ]", { fontFamily: THEME.fontHud, fontSize: "26px", fontStyle: "bold", color: "#ffd166", backgroundColor: "#3a2a1a", padding: { x: 14, y: 8 } }).setOrigin(0.5).setDepth(D.banner).setInteractive({ useHandCursor: true }).setVisible(false);
      this.endBtn.on("pointerdown", () => this.endShiftP2());
      const onWake = () => {
        this.hud.update(this.state, this.queueLeftNow(), this.total);
        this.monitor.update(this.state, this.queueLeftNow(), this.total);
      };
      this.events.on("wake", onWake);
      this.events.once("shutdown", () => this.events.off("wake", onWake));
      attachDebugLayer(this);
    }
    queueLeftNow() {
      return this.queue.length + (this.phase === "deciding" || this.phase === "arriving" ? 1 : 0);
    }
    openFloor() {
      if (this.phase === "resolving") return;
      const data = { state: this.state, queueDone: this.phase === "done" };
      if (this.scene.isSleeping("Floor")) {
        this.scene.wake("Floor", data);
        this.scene.sleep();
      } else {
        this.scene.launch("Floor", data);
        this.scene.sleep();
      }
    }
    endShiftP2() {
      if (this.phase !== "done" || this.shiftClosed) return;
      this.shiftClosed = true;
      const report = endDayP2(this.state);
      this.scene.stop("Floor");
      fx.dayEnd(this, () => this.scene.start("Report", { state: this.state, report }));
    }
    // ---------- кнопки-штампы ----------
    makeStampButton(kind, x, y) {
      const img = this.add.image(x, y, `stamp_${kind}`).setDepth(this.DEPTH.buttons).setScale(0.9).setInteractive({ useHandCursor: true });
      img.on("pointerover", () => img.enabled && img.setScale(0.96));
      img.on("pointerout", () => img.setScale(0.9));
      img.on("pointerdown", () => img.enabled && this.decide(kind));
      img.enabled = false;
      return img;
    }
    setButtons(on) {
      const v = this.visitor;
      for (const [kind, img] of Object.entries(this.buttons)) {
        let enabled = on;
        if (kind === "replace") enabled = on && canReplace(this.state, v);
        img.enabled = enabled;
        img.setAlpha(enabled ? 1 : 0.35);
        img.setVisible(kind !== "replace" || v?.kind === "request");
      }
      this.lockedNote.setText(on && v?.kind === "request" && !canReplace(this.state, v) ? "\u043E\u0442\u043A\u0440\u043E\u0435\u0442\u0441\u044F \u0441 \u0434\u043D\u044F 2" : "");
    }
    // ---------- очередь ----------
    nextVisitor() {
      if (!this.queue.length) return this.finishDay();
      this.visitor = this.queue.shift();
      if (this.state.p2) markSeen(this.state, this.visitor);
      this.phase = "arriving";
      this.hud.update(this.state, this.queue.length + 1, this.total);
      this.monitor.update(this.state, this.queue.length + 1, this.total);
      const fromRight = this.visitor.kind === "request";
      this.character = new Character(this, fromRight ? 1500 : -220, this.slot.y, this.visitor.look).setDepth(this.DEPTH.characters);
      fx.visitorArrive(this, this.character, this.slot.x, () => {
        this.say(this.visitor.line);
        this.dealDocs();
        this.phase = "deciding";
        this.setButtons(true);
      });
    }
    say(line) {
      const x = this.layout.bubbleX ?? this.slot.x + (this.layout.bubbleOffsetX ?? 160), y = this.layout.bubbleY ?? 145;
      const txt = this.add.text(0, 0, line, { fontFamily: THEME.fontDoc, fontSize: "16px", color: THEME.ink, wordWrap: { width: 280 } }).setOrigin(0, 0.5);
      const w = txt.width + 28, h = txt.height + 22;
      const paper = this.add.graphics();
      paper.fillStyle(14996142, 1);
      paper.lineStyle(3, 4864552, 1);
      paper.fillRoundedRect(0, -h / 2, w, h, 3);
      paper.strokeRoundedRect(0, -h / 2, w, h, 3);
      paper.lineStyle(1, 12098138, 0.7);
      paper.strokeRoundedRect(3, -h / 2 + 3, w - 6, h - 6, 2);
      paper.fillStyle(14996142, 1);
      paper.lineStyle(3, 4864552, 1);
      paper.beginPath();
      paper.moveTo(8, h / 2 - 2);
      paper.lineTo(2, h / 2 + 12);
      paper.lineTo(28, h / 2 - 2);
      paper.closePath();
      paper.fillPath();
      paper.strokePath();
      txt.setX(14);
      this.bubble = this.add.container(x, y, [paper, txt]).setDepth(this.DEPTH.bubble);
      this.character.talk(Math.min(2200, line.length * 60));
    }
    dealDocs() {
      const entries = Object.entries(this.visitor.docs);
      const slots = (this.layout.docSlots || {})[String(entries.length)] || [[540, 590], [800, 600], [900, 575]];
      this.topDepth = this.DEPTH.docs;
      this.docs = entries.map(([type, data], i) => {
        const d = new Document(this, this.slot.x, 440, type, data, this.visitor.look);
        d.setScale(0.3).setAlpha(0);
        d.baseDepth = this.topDepth++;
        d.setDepth(d.baseDepth);
        const [tx, ty] = slots[i];
        fx.docDeal(this, d, tx + Phaser.Math.Between(-12, 12), ty + Phaser.Math.Between(-8, 8), Phaser.Math.Between(-3, 3), i * 120);
        return d;
      });
    }
    // ---------- решение ----------
    decide(kind) {
      if (this.phase !== "deciding") return;
      if (!this.buttons[kind].enabled) return;
      this.phase = "resolving";
      this.setButtons(false);
      const v = this.visitor;
      const o = decide(this.state, v, kind);
      this.hud.update(this.state, this.queue.length, this.total);
      this.monitor.update(this.state, this.queue.length, this.total);
      const mark = fx.stamp(this, kind, 720, 600);
      fx.decisionResult(this, o.ok);
      this.showBanner(o);
      this.bubble?.destroy();
      this.time.delayedCall(650, () => {
        mark.destroy();
        fx.docsClear(this, this.docs, () => {
          this.docs.forEach((d) => d.destroy());
          this.docs = [];
        });
        fx.visitorLeave(this, this.character, v.kind === "request" ? 1 : kind === "reject" ? -1 : 1, () => {
          this.character.destroy();
          this.nextVisitor();
        });
      });
    }
    showBanner(o) {
      const parts = [o.text];
      const money = o.moneyDelta - o.fine + o.bonus;
      if (money) parts.push(`${money > 0 ? "+" : "\u2212"}${Math.abs(money)} $`);
      if (o.moraleDelta) parts.push(`\u043C\u043E\u0440\u0430\u043B\u044C ${o.moraleDelta > 0 ? "+" : "\u2212"}${Math.abs(o.moraleDelta)}`);
      this.banner.setText(parts.join("   \xB7   ")).setStyle({ fontFamily: THEME.fontHud, backgroundColor: o.ok ? "#2a4a2a" : "#5c2a20", color: "#e6d7b0" }).setAlpha(1);
      this.tweens.killTweensOf(this.banner);
      this.tweens.add({ targets: this.banner, alpha: 0, delay: 2600, duration: 400 });
    }
    finishDay() {
      if (this.state.p2) {
        this.phase = "done";
        this.endBtn.setVisible(true);
        hint(this, "endShift", { x: 740, y: 360 });
        this.showBanner({ ok: true, text: "\u041E\u0447\u0435\u0440\u0435\u0434\u044C \u043F\u0443\u0441\u0442\u0430. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0446\u0435\u0445 \u0438 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 \u0441\u043C\u0435\u043D\u0443.", moneyDelta: 0, fine: 0, bonus: 0, moraleDelta: 0 });
        this.hud.update(this.state, 0, this.total);
        return;
      }
      this.phase = "done";
      const report = endDay(this.state);
      fx.dayEnd(this, () => this.scene.start("Summary", { state: this.state, report }));
    }
  };

  // src/scenes/SummaryScene.js
  var SummaryScene = class extends Phaser.Scene {
    constructor() {
      super("Summary");
    }
    init(data) {
      this.state = data.state;
      this.report = data.report;
    }
    create() {
      const s = this.state, r = this.report;
      this.cameras.main.fadeIn(300, 0, 0, 0);
      this.add.image(0, 0, "bg_summary").setOrigin(0);
      this.add.image(640, 360, "panel_paper");
      const ink = "#1d1a12", dim = "#6b6250";
      const T = (x, y, str, o = {}) => this.add.text(x, y, str, { fontFamily: "sans-serif", fontSize: "20px", color: ink, ...o });
      const final = s.over || r.day >= LAST_DAY;
      T(640, 100, `\u0418\u0422\u041E\u0413\u0418 \xB7 \u0414\u0415\u041D\u042C ${r.day} \xB7 ${r.date}`, { fontSize: "30px", fontStyle: "bold" }).setOrigin(0.5);
      const rows = [
        ["\u0412\u044B\u043F\u0443\u0441\u043A", `${r.output} / \u043F\u043B\u0430\u043D ${r.quota}`, r.quotaMet ? "#2e7d32" : "#b71c1c"],
        ["\u0412\u044B\u0440\u0443\u0447\u043A\u0430", `+${r.revenue} $`],
        ["\u0421\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435 \u0448\u0442\u0430\u0442\u0430", `\u2212${r.upkeep} $`],
        ["\u041F\u0440\u0435\u043C\u0438\u0438 \u0437\u0430 \u0432\u0435\u0440\u043D\u044B\u0435 \u0440\u0435\u0448\u0435\u043D\u0438\u044F", `+${r.bonus} $`],
        ["\u0428\u0442\u0440\u0430\u0444\u044B \u0437\u0430 \u043E\u0448\u0438\u0431\u043A\u0438", `${r.fines ? "\u2212" : ""}${r.fines} $  (\u043E\u0448\u0438\u0431\u043E\u043A: ${r.mistakes})`, r.fines ? "#b71c1c" : ink],
        ["\u0428\u0442\u0440\u0430\u0444 \u0437\u0430 \u043D\u0435\u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0439 \u043F\u043B\u0430\u043D", `${r.quotaFine ? "\u2212" : ""}${r.quotaFine} $`, r.quotaFine ? "#b71c1c" : ink],
        ["\u0414\u0435\u043D\u044C\u0433\u0438", `${r.moneyBefore} \u2192 ${r.moneyAfter} $`, r.moneyAfter < 0 ? "#b71c1c" : ink],
        ["\u041C\u043E\u0440\u0430\u043B\u044C", `${r.moraleBefore} \u2192 ${r.moraleAfter}`],
        ["\u0428\u0442\u0430\u0442", `\u043B\u044E\u0434\u0438 ${r.humans} \xB7 \u0430\u043D\u0434\u0440\u043E\u0438\u0434\u044B ${r.androids} \xB7 \u0440\u043E\u0431\u043E\u0442\u044B ${r.robots}`]
      ];
      rows.forEach(([a, b, c], i) => {
        const y = 150 + i * 38;
        T(300, y, a, { color: dim });
        T(980, y, b, { fontStyle: "bold", color: c || ink }).setOrigin(1, 0);
      });
      let label = "\u0421\u041B\u0415\u0414\u0423\u042E\u0429\u0418\u0419 \u0414\u0415\u041D\u042C \u2192";
      if (final) {
        const v = verdict(s);
        T(640, 510, v.title, { fontSize: "30px", fontStyle: "bold", color: "#7a2e2e" }).setOrigin(0.5);
        T(640, 550, v.text, { fontSize: "17px", wordWrap: { width: 640 }, align: "center" }).setOrigin(0.5, 0);
        label = "\u0421\u042B\u0413\u0420\u0410\u0422\u042C \u0417\u0410\u041D\u041E\u0412\u041E";
      } else {
        T(640, 520, "\u0421\u043E\u0432\u0435\u0442 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u043E\u0432 \u0443\u0436\u0435 \u0433\u043E\u0442\u043E\u0432\u0438\u0442 \u043D\u043E\u0432\u044B\u0435 \u0442\u0440\u0435\u0431\u043E\u0432\u0430\u043D\u0438\u044F.", { fontSize: "17px", color: dim }).setOrigin(0.5);
      }
      const btn = this.add.text(640, 678, `[ ${label} ]`, { fontFamily: "sans-serif", fontSize: "26px", fontStyle: "bold", color: "#ffd166" }).setOrigin(0.5).setInteractive({ useHandCursor: true });
      const next2 = () => {
        if (final) this.scene.start("Menu");
        else {
          s.day += 1;
          this.scene.start("Desk", { state: s });
        }
      };
      btn.once("pointerdown", next2);
      this.input.keyboard.once("keydown-ENTER", next2);
      this.input.keyboard.once("keydown-SPACE", next2);
      attachFullscreenButton(this);
    }
  };

  // src/view/floor/StaffCard.js
  var CARD = { w: 148, h: 84 };
  var gradeText = (w) => w.grade != null ? `\u0440\u0430\u0437\u0440\u044F\u0434 ${w.grade}` : "\u0440\u0430\u0437\u0440\u044F\u0434 \u2014";
  function bustFor(scene, look, w = 48, h = 48) {
    const manifest = scene.registry.get("manifest");
    const def = look?.sprite && manifest.characters?.[look.sprite];
    const key = def?.key || (look?.sprite ? `char_${look.sprite}` : null);
    if (key && scene.textures.exists(key)) return bustKey(scene, key, def?.headRect, w, h);
    return null;
  }
  function portraitFor(scene, look, size = 48) {
    const manifest = scene.registry.get("manifest");
    const def = look?.sprite && manifest.characters?.[look.sprite];
    const key = def?.key || (look?.sprite ? `char_${look.sprite}` : null);
    if (key && scene.textures.exists(key)) return portraitKey(scene, key, def?.headRect, size);
    return null;
  }
  function statusLine(w) {
    if (w.injured) return `\u0442\u0440\u0430\u0432\u043C\u0430: ${w.injured} \u0434\u043D.`;
    if (w.broken) return "\u043F\u043E\u043B\u043E\u043C\u043A\u0430, \u0440\u0435\u043C\u043E\u043D\u0442";
    const parts = [];
    if (w.type === "human") parts.push(`\u0443\u0441\u0442. ${Math.round(w.fatigue)}`);
    parts.push(`\u0432\u0447\u0435\u0440\u0430 ${w.lastOutput ?? "\u2014"}`);
    return parts.join(" \xB7 ");
  }
  var CARD_BG = { human: 14996142, android: 12179920, robot: 14264186 };
  function makeStaffCard(scene, x, y, w, { onBench = false, selected = false } = {}) {
    const c = scene.add.container(x, y);
    const gloomy = onBench && w.type === "human";
    const bg = scene.add.rectangle(0, 0, CARD.w, CARD.h, gloomy ? 9410467 : CARD_BG[w.type] ?? CARD_BG.human).setOrigin(0).setStrokeStyle(selected ? 3 : 2, selected ? 16765286 : 4864552);
    c.add(bg);
    const pk = portraitFor(scene, w.look, 50);
    if (pk) {
      const img = scene.add.image(4, 4, pk).setOrigin(0).setDisplaySize(50, 50);
      if (gloomy) img.setTint(8952251);
      c.add(img);
    } else c.add(scene.add.rectangle(4, 4, 50, 50, 5591114).setOrigin(0));
    const ink = THEME.ink;
    const tx = 58, tw = CARD.w - tx - (gloomy ? 18 : 4);
    const nm = w.type === "human" ? splitName(w.name) : { first: w.name, last: "" };
    c.add(scene.add.text(tx, 3, nm.first, { fontFamily: THEME.fontDoc, fontSize: "12px", color: ink, fontStyle: "bold", fixedWidth: tw }));
    if (nm.last) c.add(scene.add.text(tx, 17, nm.last, { fontFamily: THEME.fontDoc, fontSize: "12px", color: ink, fontStyle: "bold", fixedWidth: tw }));
    c.add(scene.add.text(tx, 34, `${TYPE_LABEL[w.type]} \xB7 ${gradeText(w)}`, { fontFamily: THEME.fontHud, fontSize: "10px", color: "#5a4a34" }));
    c.add(scene.add.text(tx, 48, w.prof || "\u0431\u0435\u0437 \u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u0438", { fontFamily: THEME.fontHud, fontSize: "11px", color: "#2a3a20", fontStyle: "bold" }));
    c.add(scene.add.text(4, 66, statusLine(w), { fontFamily: THEME.fontHud, fontSize: "10px", color: "#3a3226" }));
    const flaws = flawText(w);
    if (flaws.length) c.add(scene.add.text(6, 40, "!", { fontFamily: THEME.fontHud, fontSize: "13px", color: "#ffffff", backgroundColor: "#a02a1a", fontStyle: "bold", padding: { x: 3, y: 0 } }));
    if (w.life) c.add(scene.add.text(tx, 57, w.life, { fontFamily: THEME.fontDoc, fontSize: "9px", color: "#5a4a34", fontStyle: "italic" }).setOrigin(0, 0.5).setVisible(false));
    if (gloomy) {
      c.add(scene.add.text(CARD.w - 4, 3, "\u2601", { fontSize: "16px", color: "#2a3a5a" }).setOrigin(1, 0));
      c.add(scene.add.text(CARD.w - 4, 67, "\u043C\u0430\u0435\u0442\u0441\u044F", { fontFamily: THEME.fontHud, fontSize: "9px", color: "#1a2a4a" }).setOrigin(1, 0));
    }
    if (w.type === "human" && (onBench || w.anxiety)) {
      const drops = onBench && !w.injured && (w.anxiety || 0) + 1 > anxietyLimit(w);
      c.add(scene.add.text(
        CARD.w - 4,
        22,
        `\u0442\u0440\u0435\u0432\u043E\u0433\u0430 ${w.anxiety || 0}/${anxietyLimit(w)}${drops ? " \u2192 \u22121" : ""}`,
        { fontFamily: THEME.fontHud, fontSize: "9px", fontStyle: "bold", color: drops ? "#ffffff" : "#1a2a4a", backgroundColor: drops ? "#a02a1a" : void 0, padding: { x: 2, y: 0 } }
      ).setOrigin(1, 0));
    }
    c.setSize(CARD.w, CARD.h);
    c.staff = w;
    return c;
  }

  // src/view/floor/RoomTile.js
  var TILE = { w: 254, h: 184, gap: 10, x0: 16, y0: 70 };
  var SEAT = { w: 54, h: 118 };
  var FIG = { h: 92, feetY: 94 };
  var TONE_COLOR = { good: 3104042, ok: 7035420, bad: 7023136, none: 2828580, locked: 1710358 };
  var TONE_EDGE = { good: 7323482, ok: 14266938, bad: 13654079, none: 9075288, locked: 4867126 };
  function tileOrigin(room) {
    return { x: TILE.x0 + room.col * (TILE.w + TILE.gap), y: TILE.y0 + room.row * (TILE.h + TILE.gap) };
  }
  function seatRect(room, i) {
    const o = tileOrigin(room);
    return { x: o.x + 10 + i * (SEAT.w + 6), y: o.y + 40, w: SEAT.w, h: SEAT.h };
  }
  function dashedRect(scene, x, y, w, h, color = 16777215, alpha = 0.45) {
    const g = scene.add.graphics();
    g.fillStyle(0, 0.18).fillRect(x, y, w, h);
    g.lineStyle(1, color, alpha);
    const dash = 5, gap = 4;
    const seg = (x1, y1, x2, y2) => {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const dx = (x2 - x1) / len, dy = (y2 - y1) / len;
      for (let t = 0; t < len; t += dash + gap) {
        const e = Math.min(len, t + dash);
        g.lineBetween(x1 + dx * t, y1 + dy * t, x1 + dx * e, y1 + dy * e);
      }
    };
    seg(x, y, x + w, y);
    seg(x + w, y, x + w, y + h);
    seg(x + w, y + h, x, y + h);
    seg(x, y + h, x, y);
    return g;
  }
  function drawRoomTile(scene, room, fr, tone, info) {
    const o = tileOrigin(room);
    const g = [];
    const key = `room_${room.id}`;
    const hasArt = scene.textures.exists(key) && scene.textures.get(key).key !== "__MISSING" && scene.textures.get(key).getSourceImage()?.width > 400;
    const edge = !fr.owned ? TONE_EDGE.locked : TONE_EDGE[tone || "none"];
    if (hasArt) g.push(scene.add.image(o.x, o.y, key).setOrigin(0).setDisplaySize(TILE.w, TILE.h));
    else g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h, !fr.owned ? TONE_COLOR.locked : TONE_COLOR[tone || "none"]).setOrigin(0));
    if (!fr.owned) g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h, 855050, 0.62).setOrigin(0));
    g.push(scene.add.rectangle(o.x, o.y, TILE.w, 38, 855050, 0.72).setOrigin(0));
    g.push(scene.add.text(o.x + 8, o.y + 4, room.name.toUpperCase(), { fontFamily: THEME.fontHud, fontSize: "16px", fontStyle: "bold", color: THEME.hudText }));
    g.push(scene.add.text(o.x + TILE.w - 8, o.y + 6, room.kind === "service" ? "\u0441\u0435\u0440\u0432\u0438\u0441" : "", { fontFamily: THEME.fontHud, fontSize: "11px", color: THEME.hudMuted }).setOrigin(1, 0));
    g.push(scene.add.text(o.x + 8, o.y + 22, `\u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F: ${room.prof}`, { fontFamily: THEME.fontHud, fontSize: "11px", color: "#cfc4a6" }));
    g.push(scene.add.rectangle(o.x, o.y, TILE.w, TILE.h).setOrigin(0).setStrokeStyle(fr.owned ? 3 : 2, edge));
    if (!fr.owned) {
      g.push(scene.add.text(o.x + TILE.w / 2, o.y + 104, `\u043A\u0443\u043F\u0438\u0442\u044C \xB7 ${info.price} $`, { fontFamily: THEME.fontHud, fontSize: "18px", fontStyle: "bold", color: "#ffd166", backgroundColor: "#3a2a1acc", padding: { x: 10, y: 6 } }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", info.onBuyRoom));
      return g;
    }
    for (let i = 0; i < fr.seats; i++) {
      if (fr.slots[i]) continue;
      const r = seatRect(room, i);
      g.push(dashedRect(scene, r.x, r.y, r.w, r.h));
    }
    g.push(scene.add.rectangle(o.x, o.y + TILE.h - 26, TILE.w, 26, 855050, 0.7).setOrigin(0));
    if (info.expected) {
      const e = info.expected;
      const label = e.kind === "prod" ? `\u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F: ${e.output} \u0435\u0434.` : `\u0441\u0435\u0440\u0432\u0438\u0441: \u0441\u0438\u043B\u0430 ${Math.round((e.aura || 0) * 100)} %`;
      g.push(scene.add.text(o.x + 8, o.y + TILE.h - 13, label, { fontFamily: THEME.fontHud, fontSize: "14px", fontStyle: "bold", color: "#ffe9a8" }).setOrigin(0, 0.5));
    }
    if (info.seatPrice != null) {
      const r = seatRect(room, fr.seats);
      g.push(scene.add.rectangle(r.x, r.y + 30, r.w, 40, 855050, 0.55).setOrigin(0).setStrokeStyle(1, 16765286, 0.6));
      g.push(scene.add.text(r.x + r.w / 2, r.y + 50, `+ \u043C\u0435\u0441\u0442\u043E
${info.seatPrice} $`, { fontFamily: THEME.fontHud, fontSize: "11px", fontStyle: "bold", color: "#ffd166", align: "center" }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on("pointerdown", info.onBuySeat));
    }
    return g;
  }

  // src/scenes/FloorScene.js
  var LIST = { x: 820, y: 96, cols: 3, rows: 6, gapX: 4, gapY: 6 };
  var ZONES = { fire: { x: 820, y: 640, w: 210, h: 60 }, replace: { x: 1040, y: 640, w: 226, h: 60 } };
  var FloorScene = class extends Phaser.Scene {
    constructor() {
      super("Floor");
    }
    init(data) {
      this.state = data.state;
      this.queueDone = !!data.queueDone;
      this.page = 0;
      this.selected = null;
    }
    create() {
      this.cameras.main.setBackgroundColor("#15130f");
      this.layer = [];
      const onWake = (sys, data) => {
        if (data) {
          this.state = data.state;
          this.queueDone = !!data.queueDone;
        }
        this.refresh();
      };
      this.events.on("wake", onWake);
      this.events.once("shutdown", () => this.events.off("wake", onWake));
      this.input.on("dragstart", (p, obj) => {
        obj.setDepth(5e3);
        this.dragging = obj;
        this.dragTip(obj.staffId, p.x, p.y);
      });
      this.input.on("drag", (p, obj, x, y) => {
        obj.x = x;
        obj.y = y;
        this.dragTip(obj.staffId, p.x, p.y);
      });
      this.input.on("dragend", (p, obj) => {
        this.dragging = null;
        this.dragTipObj?.destroy();
        this.dragTipObj = null;
        this.dropAt(obj.staffId, p.x, p.y);
      });
      this.events.once("shutdown", () => {
        this.input.off("dragstart");
        this.input.off("drag");
        this.input.off("dragend");
      });
      this.input.dragDistanceThreshold = 8;
      attachFullscreenButton(this);
      attachDebugLayer(this);
      this.refresh();
      hint(this, "floor");
    }
    clear() {
      this.layer.forEach((o) => o.destroy());
      this.layer = [];
    }
    add$(o) {
      this.layer.push(o);
      return o;
    }
    refresh() {
      this.clear();
      const s = this.state;
      const cfg = dayConfig(s);
      this.add$(this.add.rectangle(0, 0, 1280, 58, 1841686).setOrigin(0));
      const exp = expectedByRoom(s);
      const md = moraleDeltaText(s);
      const top = this.add$(this.add.text(
        16,
        29,
        `\u0426\u0415\u0425 \xB7 \u0434\u0435\u043D\u044C ${s.day} \xB7 ${cfg.date}   ${s.money} $   \u043C\u043E\u0440\u0430\u043B\u044C ${s.morale} `,
        { fontFamily: THEME.fontHud, fontSize: "16px", fontStyle: "bold", color: s.money < 0 ? "#e07a6a" : THEME.hudText }
      ).setOrigin(0, 0.5));
      const mdT = this.add$(this.add.text(top.x + top.width, 29, md.text, { fontFamily: THEME.fontHud, fontSize: "16px", fontStyle: "bold", color: md.color }).setOrigin(0, 0.5));
      const ax = anxietyForecast(s);
      const axT = this.add$(this.add.text(mdT.x + mdT.width + (ax.count ? 8 : 0), 29, ax.count ? `(\u0432\u0435\u0447\u0435\u0440\u043E\u043C ${ax.morale} \u043E\u0442 \u0442\u0440\u0435\u0432\u043E\u0433\u0438)` : "", { fontFamily: THEME.fontHud, fontSize: "13px", fontStyle: "bold", color: "#e07a6a" }).setOrigin(0, 0.5));
      this.add$(this.add.text(
        axT.x + axT.width + 12,
        29,
        `\u043F\u043B\u0430\u043D ${cfg.quota} \xB7 \u043E\u0436\u0438\u0434\u0430\u0435\u0442\u0441\u044F ${exp.total}`,
        { fontFamily: THEME.fontHud, fontSize: "16px", fontStyle: "bold", color: exp.total >= cfg.quota ? "#9ecb7a" : "#e0b020" }
      ).setOrigin(0, 0.5));
      const bn = bankruptNote(s);
      if (bn) this.add$(this.add.text(400, 646, bn, { fontFamily: THEME.fontHud, fontSize: "14px", fontStyle: "bold", color: "#fff", backgroundColor: "#7a1a10", padding: { x: 8, y: 4 } }).setOrigin(0.5, 0));
      this.button(1190, 29, "[ \u041A \u041E\u041A\u041D\u0423 ]", () => this.back(), 16);
      if (this.queueDone) this.button(1040, 29, "[ \u0417\u0410\u0412\u0415\u0420\u0428\u0418\u0422\u042C \u0421\u041C\u0415\u041D\u0423 ]", () => this.endShift(), 15);
      for (const room of ROOMS) {
        const fr = s.floor.rooms[room.id];
        const tone = fr.owned ? roomTone(s, room.id) : null;
        const info = {
          price: roomPrice(room.id),
          onBuyRoom: () => this.act(buyRoom(s, room.id), "buy"),
          seatPrice: fr.owned && fr.seats < P2.SEATS_MAX ? seatPrice(s) : null,
          onBuySeat: () => this.act(buySeat(s, room.id), "buy"),
          expected: fr.owned ? exp.rooms[room.id] : null
        };
        drawRoomTile(this, room, fr, tone, info).forEach((o) => this.add$(o));
        if (!fr.owned) continue;
        fr.slots.forEach((id, i) => {
          const r = seatRect(room, i);
          const hit = this.add$(this.add.rectangle(r.x, r.y, r.w, r.h, 0, 0).setOrigin(0).setInteractive());
          hit.seat = { roomId: room.id, slot: i };
          hit.on("pointerdown", () => this.onSeatTap(room.id, i));
          if (id) this.seatFigure(byId(s, id), r);
        });
      }
      this.add$(this.add.text(LIST.x, 66, "\u041E\u0411\u0429\u0418\u0419 \u0421\u041F\u0418\u0421\u041E\u041A", { fontFamily: THEME.fontHud, fontSize: "16px", fontStyle: "bold", color: THEME.hudText }));
      const list = bench(s);
      const per = LIST.cols * LIST.rows;
      const pages = Math.max(1, Math.ceil(list.length / per));
      this.page = Math.min(this.page, pages - 1);
      list.slice(this.page * per, this.page * per + per).forEach((w, i) => {
        const x = LIST.x + i % LIST.cols * (CARD.w + LIST.gapX);
        const y = LIST.y + Math.floor(i / LIST.cols) * (CARD.h + LIST.gapY);
        const c = this.add$(makeStaffCard(this, x, y, w, { onBench: true, selected: this.selected === w.id }));
        this.draggable(c, w.id, x, y);
      });
      if (pages > 1) {
        this.button(1150, 66 + 8, `\u25C0 ${this.page + 1}/${pages} \u25B6`, () => {
          this.page = (this.page + 1) % pages;
          this.refresh();
        }, 13);
      }
      this.zone(ZONES.fire, "\u0423\u0412\u041E\u041B\u0418\u0422\u042C", 6040096);
      this.zone(ZONES.replace, s.day >= P2.REPLACE_FROM_DAY ? `\u0417\u0410\u041C\u0415\u041D\u0418\u0422\u042C \u0420\u041E\u0411\u041E\u0422\u041E\u041C \xB7 ${P2.REPLACE_COST} $` : "\u0417\u0410\u041C\u0415\u041D\u0410 \u2014 \u0421\u041E 2-\u0413\u041E \u0414\u041D\u042F", 3816006);
      debugRefresh();
      if (list.some((w) => w.type === "human")) hint(this, "bench");
      if (anxietyForecast(s).count || list.some((w) => w.anxiety)) hint(this, "anxiety");
    }
    button(x, y, label, fn, size = 18, disabled = false) {
      const t = this.add$(this.add.text(x, y, label, { fontFamily: THEME.fontHud, fontSize: `${size}px`, fontStyle: "bold", color: disabled ? "#6a6250" : "#ffd166", backgroundColor: "#2a241c", padding: { x: 8, y: 3 } }).setOrigin(0.5));
      if (!disabled) t.setInteractive({ useHandCursor: true }).on("pointerdown", fn);
      return t;
    }
    zone(z, label, color) {
      this.add$(this.add.rectangle(z.x, z.y, z.w, z.h, color, 0.9).setOrigin(0).setStrokeStyle(2, 9075288).setInteractive().on("pointerdown", () => this.onZoneTap(z === ZONES.fire ? "fire" : "replace")));
      this.add$(this.add.text(z.x + z.w / 2, z.y + z.h / 2, label, { fontFamily: THEME.fontHud, fontSize: "14px", fontStyle: "bold", color: THEME.hudText, align: "center", wordWrap: { width: z.w - 10 } }).setOrigin(0.5));
    }
    seatFigure(w, r) {
      const c = this.add$(this.add.container(r.x, r.y));
      const absent = w.injured || w.broken;
      const manifest = this.registry.get("manifest");
      const def = w.look?.sprite && manifest.characters?.[w.look.sprite];
      const key = def?.key || (w.look?.sprite ? `char_${w.look.sprite}` : null);
      let fig;
      if (key && this.textures.exists(key)) {
        const src = this.textures.get(key).getSourceImage();
        const sc = FIG.h / src.height;
        fig = this.add.image(SEAT.w / 2, FIG.feetY, key).setOrigin(0.5, 1).setScale(sc).setAlpha(absent ? 0.35 : 1);
        c.add(this.add.ellipse(SEAT.w / 2, FIG.feetY - 1, Math.min(48, src.width * sc * 0.9), 7, 0, 0.35));
      } else {
        const pk = bustFor(this, w.look, 48, 46);
        fig = pk ? this.add.image(3, 40, pk).setOrigin(0).setDisplaySize(48, 46) : this.add.rectangle(3, 40, 48, 46, 5591114).setOrigin(0);
      }
      c.add(fig);
      const first2 = w.type === "human" ? splitName(w.name).first : w.name;
      const at = this.seatRoomOf(w.id);
      const match = at && profMatches(w, at);
      const line1 = w.injured ? "\u0442\u0440\u0430\u0432\u043C\u0430" : w.broken ? "\u043F\u043E\u043B\u043E\u043C\u043A\u0430" : first2;
      const line2 = `${profShort(w.prof)}\xB7${w.grade ?? "\u2014"}${at ? match ? " \xD71.5" : " 75%" : ""}`;
      c.add(this.add.rectangle(SEAT.w / 2, FIG.feetY + 1, SEAT.w + 4, 22, 855050, 0.72).setOrigin(0.5, 0));
      c.add(this.add.text(SEAT.w / 2, FIG.feetY + 2, line1, { fontFamily: THEME.fontHud, fontSize: "9px", color: absent ? "#e07a6a" : "#f1e6c8" }).setOrigin(0.5, 0));
      c.add(this.add.text(SEAT.w / 2, FIG.feetY + 12, line2, { fontFamily: THEME.fontHud, fontSize: "9px", fontStyle: "bold", color: match ? "#9ecb7a" : "#d8d0c0" }).setOrigin(0.5, 0));
      if (this.selected === w.id) c.add(this.add.rectangle(0, 0, SEAT.w, SEAT.h).setOrigin(0).setStrokeStyle(2, 16765286));
      c.setSize(SEAT.w, SEAT.h);
      if (!absent) this.tweens.add({ targets: fig, y: fig.y - 2, duration: 600 + Math.random() * 300, yoyo: true, repeat: -1, ease: "Sine.inOut" });
      this.draggable(c, w.id, r.x, r.y);
    }
    seatRoomOf(staffId) {
      for (const [id, r] of Object.entries(this.state.floor.rooms)) if (r.slots.includes(staffId)) return id;
      return null;
    }
    // подсказка при перетаскивании: кто это (профессия, разряд) и сколько даст навык в комнате под пальцем
    // TODO(view): вид плашки
    dragTip(staffId, x, y) {
      const w = byId(this.state, staffId);
      if (!w) return;
      const t = this.targetAt(x, y);
      let line = `${w.name} \xB7 ${w.prof || "\u0431\u0435\u0437 \u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u0438"} \xB7 ${gradeText(w)}`;
      if (t?.kind === "seat") {
        const room = roomById(t.roomId);
        line += profMatches(w, t.roomId) ? `
\u2192 ${room.name}: \u0441\u0432\u043E\u044F \u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F, \u043D\u0430\u0432\u044B\u043A ${Math.round(P2.PROF_MATCH * 100)} %` : `
\u2192 ${room.name}: \u043D\u0435 \u0441\u0432\u043E\u044F \u043F\u0440\u043E\u0444\u0435\u0441\u0441\u0438\u044F, \u043D\u0430\u0432\u044B\u043A ${Math.round(P2.PROF_MISMATCH * 100)} %`;
      }
      if (!this.dragTipObj) this.dragTipObj = this.add.text(0, 0, "", { fontFamily: THEME.fontHud, fontSize: "13px", fontStyle: "bold", color: "#1d1a12", backgroundColor: "#ffe9a8", padding: { x: 6, y: 4 } }).setDepth(6500);
      this.dragTipObj.setText(line).setPosition(Math.min(x + 18, 1280 - this.dragTipObj.width - 4), Math.max(4, y - 52));
    }
    draggable(obj, staffId, x, y) {
      obj.staffId = staffId;
      obj.homeX = x;
      obj.homeY = y;
      obj.setInteractive(new Phaser.Geom.Rectangle(obj.width / 2, obj.height / 2, obj.width, obj.height), Phaser.Geom.Rectangle.Contains);
      this.input.setDraggable(obj);
      obj.on("pointerup", (p) => {
        if (p.getDistance() >= 8) return;
        if (this.selected && this.selected !== staffId) {
          const t = this.targetAt(p.x, p.y);
          if (t?.kind === "seat") return this.applyTarget(this.selected, t);
        }
        this.selected = this.selected === staffId ? null : staffId;
        this.refresh();
      });
    }
    // ---------- куда бросили ----------
    targetAt(x, y) {
      const s = this.state;
      for (const room of ROOMS) {
        const fr = s.floor.rooms[room.id];
        if (!fr.owned) continue;
        for (let i = 0; i < fr.seats; i++) {
          const r = seatRect(room, i);
          if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { kind: "seat", roomId: room.id, slot: i };
        }
      }
      const inZ = (z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
      if (inZ(ZONES.fire)) return { kind: "fire" };
      if (inZ(ZONES.replace)) return { kind: "replace" };
      if (x >= LIST.x - 4 && y >= 60 && y < ZONES.fire.y) return { kind: "bench" };
      return null;
    }
    dropAt(staffId, x, y) {
      const t = this.targetAt(x, y);
      this.applyTarget(staffId, t);
    }
    applyTarget(staffId, t) {
      const s = this.state;
      this.selected = null;
      if (!t) return this.refresh();
      if (t.kind === "seat") {
        this.act(place(s, staffId, t.roomId, t.slot), "tone");
        return;
      }
      if (t.kind === "bench") {
        this.act(toBench(s, staffId));
        return;
      }
      if (t.kind === "fire") {
        this.act(fire(s, staffId));
        return;
      }
      if (t.kind === "replace") {
        if (!canReplaceOnFloor(s, staffId)) {
          this.toast(s.day < P2.REPLACE_FROM_DAY ? "\u0417\u0430\u043C\u0435\u043D\u0430 \u043E\u0442\u043A\u0440\u043E\u0435\u0442\u0441\u044F \u0441\u043E 2-\u0433\u043E \u0434\u043D\u044F." : "\u0417\u0430\u043C\u0435\u043D\u0438\u0442\u044C \u043C\u043E\u0436\u043D\u043E \u0442\u043E\u043B\u044C\u043A\u043E \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430.");
          return this.refresh();
        }
        if (s.money < P2.REPLACE_COST) {
          this.toast("\u041D\u0435 \u0445\u0432\u0430\u0442\u0430\u0435\u0442 \u0434\u0435\u043D\u0435\u0433 \u043D\u0430 \u0440\u043E\u0431\u043E\u0442\u0430.");
          return this.refresh();
        }
        this.act(replaceWithRobot(s, staffId));
      }
    }
    onSeatTap(roomId, slot) {
      if (this.selected && !this.dragging) this.applyTarget(this.selected, { kind: "seat", roomId, slot });
    }
    onZoneTap(kind) {
      if (this.selected) this.applyTarget(this.selected, { kind });
    }
    act(res, tipId) {
      if (res && res.ok === false && res.why) this.toast(res.why);
      if (res?.moraleDelta) this.toast(`\u043C\u043E\u0440\u0430\u043B\u044C ${res.moraleDelta > 0 ? "+" : "\u2212"}${Math.abs(res.moraleDelta)}`);
      this.refresh();
      if (tipId) hint(this, tipId);
    }
    toast(text2) {
      if (!text2) return;
      this.toastObj?.destroy();
      this.toastObj = this.add.text(400, 690, text2, { fontFamily: THEME.fontHud, fontSize: "15px", color: "#1d1a12", backgroundColor: "#e4d2ae", padding: { x: 10, y: 6 }, wordWrap: { width: 760 } }).setOrigin(0.5, 1).setDepth(6e3);
      this.tweens.add({ targets: this.toastObj, alpha: 0, delay: 3800, duration: 500 });
    }
    back() {
      this.scene.wake("Desk");
      this.scene.sleep();
    }
    peekReport() {
      this.scene.launch("Report", { state: this.state, report: this.state.lastReport, peek: true });
      this.scene.sleep();
    }
    endShift() {
      const desk = this.scene.get("Desk");
      this.scene.wake("Desk");
      this.scene.sleep();
      desk.endShiftP2();
    }
  };

  // src/scenes/ReportScene.js
  var roomName = (id) => ROOMS.find((x) => x.id === id)?.name || id;
  var ReportScene = class extends Phaser.Scene {
    constructor() {
      super("Report");
    }
    init(data) {
      this.state = data.state;
      this.report = data.report;
      this.peek = !!data.peek;
    }
    create() {
      const s = this.state, r = this.report;
      this.cameras.main.setBackgroundColor("#15130f");
      if (this.textures.exists("bg_summary")) this.add.image(0, 0, "bg_summary").setOrigin(0);
      this.add.rectangle(640, 360, 1180, 680, 14996142).setStrokeStyle(3, 4864552);
      const ink = "#1d1a12", dim = "#6b6250", red = "#8a2a1a";
      const T = (x, y2, str, o = {}) => this.add.text(x, y2, str, { fontFamily: THEME.fontDoc, fontSize: "16px", color: ink, ...o });
      T(640, 34, `\u041E\u0422\u0427\u0401\u0422 \u041E \u0426\u0415\u0425\u041E\u0412\u041E\u0419 \u0414\u0415\u042F\u0422\u0415\u041B\u042C\u041D\u041E\u0421\u0422\u0418 \u2116 ${r.day} \xB7 ${r.date}`, { fontSize: "24px", fontStyle: "bold" }).setOrigin(0.5);
      const h = r.highlight;
      T(640, 74, h.title, { fontFamily: THEME.fontStamp, fontSize: "20px", color: red, fontStyle: "bold" }).setOrigin(0.5);
      T(640, 104, h.value, { fontFamily: THEME.fontStamp, fontSize: "44px", fontStyle: "bold", color: red }).setOrigin(0.5);
      T(640, 152, h.sub, { fontSize: "16px", fontStyle: "italic", color: dim }).setOrigin(0.5);
      const bg = [
        `\u043F\u043B\u0430\u043D ${r.quota} \xB7 \u0444\u0430\u043A\u0442 ${r.output} ${r.quotaMet ? "(\u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D)" : "(\u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D)"}`,
        `\u0432\u044B\u0440\u0443\u0447\u043A\u0430 +${r.revenue} \xB7 \u0441\u043E\u0434\u0435\u0440\u0436\u0430\u043D\u0438\u0435 \u2212${r.upkeep} \xB7 \u0448\u0442\u0440\u0430\u0444 \u0437\u0430 \u043F\u043B\u0430\u043D \u2212${r.quotaFine} \xB7 \u0440\u0435\u043C\u043E\u043D\u0442 \u2212${r.repairs}`,
        `\u043F\u0440\u0438\u0451\u043C\u043A\u0430: \u043F\u0440\u0435\u043C\u0438\u0438 +${r.bonus} \xB7 \u0448\u0442\u0440\u0430\u0444\u044B \u2212${r.fines} (\u043E\u0448\u0438\u0431\u043E\u043A ${r.mistakes})`,
        `\u043F\u0440\u0435\u043C\u0438\u0438 \u0434\u043D\u044F: \u0431\u0435\u0437 \u043E\u0448\u0438\u0431\u043E\u043A ${r.bonusNoMistakes ? "+" + r.bonusNoMistakes : "\u2014 (\u0431\u044B\u043B\u0438 \u043E\u0448\u0438\u0431\u043A\u0438)"} \xB7 \u0431\u0435\u0437 \u043F\u0440\u043E\u0441\u0442\u043E\u044F ${r.bonusNoIdle ? "+" + r.bonusNoIdle : "\u2014 (\u0435\u0441\u0442\u044C \u0431\u0435\u0437\u0434\u0435\u043B\u044C\u043D\u0438\u043A\u0438)"}`,
        null,
        // деньги и мораль — отдельной строкой с цветным изменением (ниже)
        ["\u0448\u0442\u0430\u0442: \u043B\u044E\u0434\u0438 " + r.humans, showType(s, "android") || r.androids ? `\u0430\u043D\u0434\u0440\u043E\u0438\u0434\u044B ${r.androids}` : null, showType(s, "robot") || r.robots ? `\u0440\u043E\u0431\u043E\u0442\u044B ${r.robots}` : null].filter(Boolean).join(" \xB7 ")
      ];
      bg.forEach((l, i) => {
        if (l) T(80, 184 + i * 20, l, { fontSize: "13px", color: dim });
      });
      {
        const money0 = r.moneyDayStart ?? r.moneyBefore;
        const parts = [
          [`\u0434\u0435\u043D\u044C\u0433\u0438 ${money0} \u2192 ${r.moneyAfter} `, dim],
          [signed(r.moneyAfter - money0), deltaColor(r.moneyAfter - money0)],
          [`   \xB7   \u043C\u043E\u0440\u0430\u043B\u044C ${r.moraleBefore} \u2192 ${r.moraleAfter} `, dim],
          [signed(r.moraleAfter - r.moraleBefore), deltaColor(r.moraleAfter - r.moraleBefore)]
        ];
        let x = 80;
        for (const [str, color] of parts) {
          const t = T(x, 184 + 3 * 20, str, { fontSize: "13px", color, fontStyle: color === dim ? "normal" : "bold" });
          x += t.width;
        }
      }
      if (!r.ending && r.nextQuota != null) {
        T(80, 184 + 5 * 20, r.quotaMet ? `\u043F\u043B\u0430\u043D \u0437\u0430\u0432\u0442\u0440\u0430: ${r.nextQuota}${r.quotaRaised ? " (\u043F\u043E\u0432\u044B\u0448\u0435\u043D \u2014 \u0432\u0447\u0435\u0440\u0430\u0448\u043D\u0438\u0439 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D)" : ""}` : `\u043F\u043B\u0430\u043D \u0437\u0430\u0432\u0442\u0440\u0430: ${r.nextQuota} (\u043D\u0435 \u043F\u043E\u0432\u044B\u0448\u0435\u043D \u2014 \u043F\u043B\u0430\u043D \u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D)`, { fontSize: "13px", color: dim });
      }
      if (r.bankruptWarning) {
        T(
          640,
          612,
          `\u26A0 \u041A\u0410\u0421\u0421\u0410 \u0412 \u041C\u0418\u041D\u0423\u0421\u0415 (${r.moneyAfter} $). ${r.bankruptDaysLeft} \u0434\u043D. \u043D\u0430 \u0438\u0441\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435: \u0435\u0441\u043B\u0438 \u0437\u0430\u0432\u0442\u0440\u0430 \u0432\u0435\u0447\u0435\u0440\u043E\u043C \u0434\u0435\u043D\u044C\u0433\u0438 < 0 \u2014 \u0431\u0430\u043D\u043A\u0440\u043E\u0442\u0441\u0442\u0432\u043E.`,
          { fontSize: "14px", fontStyle: "bold", color: "#fff", backgroundColor: "#7a1a10", padding: { x: 8, y: 3 } }
        ).setOrigin(0.5, 0.5).setDepth(5);
      }
      T(80, 306, "\u041A\u041E\u041C\u041D\u0410\u0422\u042B", { fontSize: "13px", fontStyle: "bold", color: dim });
      const maxOut = Math.max(1, ...r.rooms.map((x) => x.output));
      r.rooms.forEach((room, i) => {
        const y2 = 326 + i * 20;
        T(80, y2, room.name, { fontSize: "13px" });
        const w = room.kind === "prod" ? Math.round(260 * room.output / maxOut) : 0;
        if (room.kind === "prod") this.add.rectangle(180, y2 + 3, Math.max(2, w), 12, room.eff == null ? 9076848 : room.eff >= 1.1 ? 3104042 : room.eff >= 0.9 ? 11569692 : 9054746).setOrigin(0);
        if (room.kind === "prod") T(450, y2, `${room.output}`, { fontSize: "12px", color: dim });
        else {
          const pct = Math.round(100 * (room.strength || 0));
          this.add.rectangle(180, y2 + 3, Math.max(2, Math.round(260 * (room.strength || 0))), 12, 3955322).setOrigin(0);
          T(450, y2, `\u0441\u0438\u043B\u0430 ${pct} % \u2192 ${(P2.SERVICE_TARGETS[room.id] || []).map(roomName).join(", ")}`, { fontSize: "12px", color: dim });
        }
      });
      let y = 184;
      const col2 = 640;
      const losses = [
        ...r.losses.filter((l) => l.type === "human").map((l) => `${l.name} \u2014 ${l.how}. ${l.life ? `(${l.life})` : ""}`),
        ...r.health.filter((e) => e.kind === "injury").map((e) => `${e.name} \u2014 \u0442\u0440\u0430\u0432\u043C\u0430, ${e.days} \u0434\u043D\u044F.`)
      ];
      if (losses.length) {
        T(col2, y, "\u0412\u042B\u0411\u042B\u041B\u0418 \u0418\u0417 \u041F\u0420\u041E\u0426\u0415\u0421\u0421\u0410", { fontSize: "13px", fontStyle: "bold", color: red });
        y += 20;
        losses.slice(0, 5).forEach((l) => {
          T(col2, y, l, { fontSize: "13px", wordWrap: { width: 560 } });
          y += 20;
        });
      }
      if (r.bench.length) {
        y += 6;
        T(col2, y, `\u2601 \u041D\u0410 \u0421\u041A\u0410\u041C\u0415\u0419\u041A\u0415 \u041C\u0410\u042E\u0422\u0421\u042F (${r.bench.length}) \u2014 \u043B\u044E\u0434\u044F\u043C \u0431\u0435\u0437 \u0434\u0435\u043B\u0430 \u043F\u043B\u043E\u0445\u043E`, { fontSize: "13px", fontStyle: "bold", color: "#2a3a5a" });
        y += 20;
        T(col2, y, r.bench.slice(0, 6).map((b) => `${b.name}${b.anxiety ? ` (\u0442\u0440\u0435\u0432\u043E\u0433\u0430 ${b.anxiety})` : ""}`).join(", ") + (r.bench.length > 6 ? "\u2026" : ""), { fontSize: "13px", color: "#2a3a5a", wordWrap: { width: 560 } });
        y += 34;
        if (r.anxious?.length) {
          T(col2, y, `\u0422\u0440\u0435\u0432\u043E\u0433\u0430 \u0441\u0432\u0435\u0440\u0445 \u043C\u0435\u0440\u044B \u0443 ${r.anxious.length} \u2014 \u043C\u043E\u0440\u0430\u043B\u044C ${r.anxietyMorale}`, { fontSize: "13px", fontStyle: "bold", color: red });
          y += 22;
        }
      }
      if (r.stuporNext) {
        T(col2, y, "\u0412 \u0446\u0435\u0445\u0435 \u0441\u0442\u0443\u043F\u043E\u0440: \u043B\u044E\u0434\u0435\u0439 \u0443\u0431\u0440\u0430\u043B\u0438 \u0441\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u0437\u0430 \u0440\u0430\u0437.", { fontSize: "13px", color: red });
        y += 22;
      }
      let ny = Math.max(y + 10, 440);
      T(col2, ny, r.news.formal, { fontSize: "13px", fontStyle: "bold", wordWrap: { width: 560 } });
      ny += 36;
      r.news.items.slice(0, 4).forEach((n) => {
        T(col2, ny, `\xB7 ${n}`, { fontSize: "12px", color: dim, wordWrap: { width: 560 } });
        ny += 30;
      });
      T(80, 520, r.directive, { fontSize: "14px", fontStyle: "italic", wordWrap: { width: 520 } });
      let label = r.ending?.checks?.finale ? "\u0414\u0410\u041B\u0415\u0415 \u2192" : `\u041D\u0410\u0427\u0410\u0422\u042C \u0414\u0415\u041D\u042C ${r.day + 1} \u2192`;
      const finale = r.ending?.checks?.finale;
      if (finale && !this.peek) clearSave();
      if (r.ending && !finale && !this.peek) {
        this.add.rectangle(640, 360, 1180, 680, 920586, 0.82);
        T(640, 250, r.ending.title, { fontFamily: THEME.fontStamp, fontSize: "56px", fontStyle: "bold", color: "#e0b020" }).setOrigin(0.5);
        T(640, 330, r.ending.text, { fontSize: "20px", color: "#e6d7b0", wordWrap: { width: 820 }, align: "center" }).setOrigin(0.5, 0);
        T(640, 450, `\u0414\u0435\u043D\u044C ${r.day} \xB7 \u0434\u0435\u043D\u044C\u0433\u0438 ${r.moneyAfter} $ \xB7 \u043C\u043E\u0440\u0430\u043B\u044C ${r.moraleAfter} \xB7 \u043B\u044E\u0434\u0435\u0439 ${r.humans}${r.ending.id === "riot" ? ` \xB7 \u043F\u0430\u0434\u0435\u043D\u0438\u0435 \u0437\u0430 \u0434\u0435\u043D\u044C ${r.sharpDrop} (\u043F\u043E\u0440\u043E\u0433 ${P2.RIOT_DROP_PER_DAY})` : ""}`, { fontSize: "15px", color: "#b3a786" }).setOrigin(0.5);
        label = "\u0421\u042B\u0413\u0420\u0410\u0422\u042C \u0417\u0410\u041D\u041E\u0412\u041E";
        clearSave();
      }
      if (this.peek) label = "\u2190 \u041D\u0410\u0417\u0410\u0414 \u0412 \u0426\u0415\u0425";
      const btn = this.add.text(640, 690, `[ ${label} ]`, { fontFamily: THEME.fontHud, fontSize: "24px", fontStyle: "bold", color: "#7a4a10", backgroundColor: "#f0e2c0", padding: { x: 12, y: 4 } }).setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).setDepth(10);
      const go = () => {
        if (this.peek) {
          this.scene.wake("Floor");
          this.scene.stop();
          return;
        }
        if (finale) {
          this.scene.start("Desk", { state: s, finale: true });
          return;
        }
        if (r.ending) {
          this.scene.start("Menu");
          return;
        }
        nextDayP2(s);
        saveGame(s);
        this.scene.start("Desk", { state: s });
      };
      btn.once("pointerdown", go);
      this.input.keyboard.once("keydown-ENTER", go);
      attachFullscreenButton(this);
      if (!this.peek) {
        hint(this, "report", { x: 640, y: 560 });
        if (r.rooms.some((x) => x.kind === "service")) hint(this, "service", { x: 640, y: 560 });
      }
    }
  };

  // src/config/constants.js
  var W = 1280;
  var H = 720;

  // src/main.js
  var game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: "game",
    width: W,
    height: H,
    backgroundColor: "#12161c",
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      fullscreenTarget: document.documentElement
    },
    scene: [BootScene, MenuScene, DeskScene, SummaryScene, FloorScene, ReportScene]
    // Floor/Report — только часть 2
  });
  window.__game = game;
})();
