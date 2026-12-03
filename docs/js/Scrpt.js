document.documentElement.classList.add("js");
(function () {
  var $ = function (s, c) {
      return (c || document).querySelector(s);
    },
    $$ = function (s, c) {
      return Array.prototype.slice.call((c || document).querySelectorAll(s));
    };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function save(k, v) {
    try {
      var a = JSON.parse(localStorage.getItem(k) || "[]");
      a.push(v);
      localStorage.setItem(k, JSON.stringify(a));
    } catch (e) {}
  }
  var raf =
    window.requestAnimationFrame ||
    function (f) {
      return setTimeout(f, 16);
    };

  // ============ NAV ============
  var mb = $("#menuBtn"),
    nl = $("#navList");
  mb.addEventListener("click", function () {
    var o = nl.classList.toggle("open");
    mb.setAttribute("aria-expanded", o);
  });
  $$("#navList a").forEach(function (a) {
    a.addEventListener("click", function () {
      nl.classList.remove("open");
      mb.setAttribute("aria-expanded", "false");
    });
  });
  var secs = $$("main section[id]"),
    links = $$("a.l");
  function spy() {
    var y = window.scrollY + 140,
      cur = "inicio";
    secs.forEach(function (s) {
      if (s.offsetTop <= y && s.id !== "proceso" && s.id !== "versalles") cur = s.id;
    });
    if (cur === "cotizacion" && false) cur = "cotizacion";
    links.forEach(function (a) {
      a.classList.toggle("on", a.getAttribute("href") === "#" + cur);
    });
  }

  // ============ REVEAL ============
  var rvs = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    rvs.forEach(function (x) {
      io.observe(x);
    });
  } else {
    rvs.forEach(function (x) {
      x.classList.add("in");
    });
  }

  // ============ COUNT UP ============
  var cus = $$(".cu");
  function countUp(el) {
    var to = +el.dataset.to,
      t0 = null;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / 1600),
        e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString("es-PA");
      if (p < 1) raf(step);
    }
    raf(step);
  }
  if ("IntersectionObserver" in window && !reduce) {
    var io2 = new IntersectionObserver(
      function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            countUp(e.target);
            io2.unobserve(e.target);
          }
        });
      },
      { threshold: 0.6 },
    );
    cus.forEach(function (x) {
      io2.observe(x);
    });
  } else {
    cus.forEach(function (x) {
      x.textContent = (+x.dataset.to).toLocaleString("es-PA");
    });
  }

  // ============ STATEMENT WORDS ============
  var st = $("#stmt"),
    words = [];
  st.innerHTML = st.textContent
    .split(" ")
    .map(function (w) {
      return '<span class="w">' + esc(w) + "</span>";
    })
    .join(" ");
  words = $$(".w", st);

  // ============ STORY ============
  var story = $("#proceso"),
    steps = $$(".step", story),
    icons = $$("#dev svg"),
    pf = $("#pfill"),
    lastK = 0;
  function onScroll() {
    var vh = window.innerHeight,
      y = window.scrollY;
    // hero parallax
    var hi = $("#heroIn");
    if (!reduce && y < vh * 1.2) {
      hi.style.transform =
        "translateY(" + y * 0.22 + "px) scale(" + (1 - Math.min(y, 800) / 5000) + ")";
      hi.style.opacity = Math.max(0, 1 - y / (vh * 0.7));
    }
    // statement
    var r = st.getBoundingClientRect(),
      p = (vh * 0.85 - r.top) / (r.height + vh * 0.45);
    p = Math.max(0, Math.min(1, p));
    var n = Math.round(p * words.length * 1.08);
    words.forEach(function (w, i) {
      w.classList.toggle("on", i < n || reduce);
    });
    // story
    if (!reduce) {
      var sr = story.getBoundingClientRect(),
        tot = sr.height - vh,
        pp = Math.max(0, Math.min(1, -sr.top / tot)),
        k = Math.min(3, Math.floor(pp * 4));
      if (pf) pf.style.width = pp * 100 + "%";
      if (k !== lastK || !story.dataset.init) {
        lastK = k;
        story.dataset.init = 1;
        steps.forEach(function (s, i) {
          s.classList.toggle("on", i === k);
        });
        icons.forEach(function (s, i) {
          s.classList.toggle("on", i === k);
        });
      }
    }
    spy();
  }
  var tick = false;
  window.addEventListener(
    "scroll",
    function () {
      if (!tick) {
        tick = true;
        raf(function () {
          tick = false;
          onScroll();
        });
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", onScroll);
  onScroll();

  // ============ FIBER CANVAS ============
  (function () {
    var cv = $("#fiber"),
      ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) return;
    var W = 0,
      H = 0,
      dpr = Math.min(2, window.devicePixelRatio || 1),
      vis = true;
    var COL = ["41,151,255", "90,200,250", "191,90,242", "48,209,88", "255,159,10"];
    var L = [];
    for (var i = 0; i < 11; i++)
      L.push({
        y: 0.18 + i * 0.075,
        a: 0.05 + ((i * 7) % 5) * 0.018,
        ph: i * 0.9,
        sp: 0.00018 + (i % 4) * 0.00005,
        c: COL[i % COL.length],
        pu: [(i * 0.37) % 1, (i * 0.37 + 0.5) % 1],
        ps: 0.00006 + (i % 3) * 0.00003,
      });
    function size() {
      var r = cv.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function pt(l, u, t) {
      var y0 = l.y * H,
        a = l.a * H,
        x = -0.1 * W + u * 1.2 * W;
      var y =
        y0 +
        Math.sin(u * 5 + t * l.sp * 6 + l.ph) * a +
        Math.sin(u * 2.3 - t * l.sp * 3) * a * 0.6 +
        (u - 0.5) * H * 0.18;
      return [x, y];
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1;
      L.forEach(function (l) {
        ctx.beginPath();
        for (var k = 0; k <= 60; k++) {
          var p = pt(l, k / 60, t);
          k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
        }
        ctx.strokeStyle = "rgba(" + l.c + ",.16)";
        ctx.stroke();
        l.pu.forEach(function (u0) {
          var u = (u0 + t * l.ps) % 1;
          for (var k = 0; k < 14; k++) {
            var uu = u - k * 0.006;
            if (uu < 0) break;
            var p = pt(l, uu, t),
              al = (1 - k / 14) * 0.5;
            ctx.fillStyle = "rgba(" + l.c + "," + al + ")";
            ctx.beginPath();
            ctx.arc(p[0], p[1], 2.4 * (1 - k / 20), 0, 6.283);
            ctx.fill();
          }
          var p = pt(l, u, t),
            g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 16);
          g.addColorStop(0, "rgba(" + l.c + ",.9)");
          g.addColorStop(1, "rgba(" + l.c + ",0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p[0], p[1], 16, 0, 6.283);
          ctx.fill();
        });
      });
    }
    function loop(t) {
      if (vis) draw(t);
      raf(loop);
    }
    size();
    window.addEventListener("resize", function () {
      size();
      draw(performance.now());
    });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(function (e) {
        vis = e[0].isIntersecting;
      }).observe(cv);
    if (reduce) draw(4000);
    else raf(loop);
  })();

  // ============ ISOMETRIC PROJECT ART ============
  function rng(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function iso(cfg, seed) {
    var s = cfg.s || 14,
      c = 0.866,
      sn = 0.5,
      R = rng(seed || 1),
      H = cfg.hue;
    var P = function (x, y, z) {
      return [(x - y) * c * s, (x + y) * sn * s - z * s];
    };
    var x0 = 1e9,
      x1 = -1e9,
      y0 = 1e9,
      y1 = -1e9;
    function B(p) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
    }
    function poly(f, fill, st) {
      f.forEach(B);
      return (
        '<polygon points="' +
        f
          .map(function (p) {
            return p[0].toFixed(1) + "," + p[1].toFixed(1);
          })
          .join(" ") +
        '" fill="' +
        fill +
        '"' +
        (st ? ' stroke="' + st + '" stroke-width=".7"' : "") +
        "/>"
      );
    }
    var gx = cfg.gx,
      gy = cfg.gy,
      o = "";
    o += poly(
      [P(-2, -2, 0), P(gx + 2, -2, 0), P(gx + 2, gy + 2, 0), P(-2, gy + 2, 0)],
      "hsla(" + H + ",60%,55%,.12)",
      "hsla(" + H + ",70%,70%,.35)",
    );
    var nx = gx + 1.5,
      ny = gy + 1.5,
      net = [P(-1, ny, 0.02), P(nx, ny, 0.02), P(nx, -1, 0.02)];
    o +=
      '<polyline class="net" points="' +
      net
        .map(function (p) {
          B(p);
          return p[0].toFixed(1) + "," + p[1].toFixed(1);
        })
        .join(" ") +
      '"/>';
    var bx = cfg.boxes.slice().sort(function (a, b) {
      return a.x + a.y - (b.x + b.y) || (a.z || 0) - (b.z || 0);
    });
    bx.forEach(function (b) {
      var z = b.z || 0,
        hh = b.hue != null ? b.hue : H,
        l = function (v) {
          return "hsl(" + hh + ",42%," + v + "%)";
        };
      var T = [
        P(b.x, b.y, z + b.h),
        P(b.x + b.w, b.y, z + b.h),
        P(b.x + b.w, b.y + b.d, z + b.h),
        P(b.x, b.y + b.d, z + b.h),
      ];
      var Lf = [
        P(b.x, b.y + b.d, z),
        P(b.x + b.w, b.y + b.d, z),
        P(b.x + b.w, b.y + b.d, z + b.h),
        P(b.x, b.y + b.d, z + b.h),
      ];
      var Rt = [
        P(b.x + b.w, b.y, z),
        P(b.x + b.w, b.y + b.d, z),
        P(b.x + b.w, b.y + b.d, z + b.h),
        P(b.x + b.w, b.y, z + b.h),
      ];
      o += poly(Lf, l(36)) + poly(Rt, l(24)) + poly(T, l(52), "hsla(" + hh + ",60%,80%,.7)");
      var wp = b.wp || 1,
        fh = b.fh || 1,
        cols = Math.max(1, Math.floor(b.w / wp)),
        rows = Math.max(1, Math.floor(b.h / fh)),
        colsR = Math.max(1, Math.floor(b.d / wp));
      function wins(nc, al) {
        var q = "";
        for (var j = 0; j < rows; j++)
          for (var i = 0; i < nc; i++) {
            var on = R() < (b.lit || 0.55);
            q +=
              '<rect x="' +
              (i * wp + wp * 0.2).toFixed(2) +
              '" y="' +
              (j * fh + fh * 0.25).toFixed(2) +
              '" width="' +
              (wp * 0.6).toFixed(2) +
              '" height="' +
              (fh * 0.5).toFixed(2) +
              '" fill="' +
              (on ? "rgba(200,240,255," + al + ")" : "rgba(0,0,0,.3)") +
              '"/>';
          }
        return q;
      }
      var a = P(b.x, b.y + b.d, z),
        d = P(b.x + b.w, b.y, z);
      o +=
        '<g transform="matrix(' +
        c * s +
        " " +
        sn * s +
        " 0 " +
        -s +
        " " +
        a[0].toFixed(1) +
        " " +
        a[1].toFixed(1) +
        ')">' +
        wins(cols, 0.9) +
        "</g>";
      o +=
        '<g transform="matrix(' +
        -c * s +
        " " +
        sn * s +
        " 0 " +
        -s +
        " " +
        d[0].toFixed(1) +
        " " +
        d[1].toFixed(1) +
        ')">' +
        wins(colsR, 0.55) +
        "</g>";
    });
    if (cfg.ant) {
      var t = cfg.ant,
        p0 = P(t[0], t[1], t[2]),
        p1 = P(t[0], t[1], t[2] + 5);
      B(p1);
      o +=
        '<line x1="' +
        p0[0] +
        '" y1="' +
        p0[1] +
        '" x2="' +
        p1[0] +
        '" y2="' +
        p1[1] +
        '" stroke="#e5e5ea" stroke-width="1.4"/><circle cx="' +
        p1[0] +
        '" cy="' +
        p1[1] +
        '" r="2.6" fill="#ff453a"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>';
    }
    var pad = 12;
    return (
      '<svg class="iso" viewBox="' +
      (x0 - pad).toFixed(0) +
      " " +
      (y0 - pad).toFixed(0) +
      " " +
      (x1 - x0 + pad * 2).toFixed(0) +
      " " +
      (y1 - y0 + pad * 2).toFixed(0) +
      '" role="img" aria-label="' +
      esc(cfg.label) +
      '" preserveAspectRatio="xMidYMid meet">' +
      o +
      "</svg>"
    );
  }

  var PROJ = [
    {
      n: "Torre Meridiano",
      tag: "Oficinas corporativas · 2024",
      loc: "Ciudad de Panamá",
      pts: "1,240",
      niv: "18 pisos",
      dur: "14 semanas",
      bg: "#0b1d3f",
      d: "Torre de oficinas con un cuarto principal y seis cuartos de telecomunicaciones, unidos por fibra OM3.",
      sc: [
        "Cableado horizontal Cat 6A en todos los pisos",
        "Backbone de fibra OM3 entre cuartos",
        "Certificación del 100% de los enlaces",
        "Planos finales y rotulación completa",
      ],
      cfg: {
        hue: 215,
        gx: 10,
        gy: 10,
        label: "Ilustración de una torre de oficinas",
        boxes: [
          { x: 0, y: 0, w: 10, d: 10, h: 3, wp: 1 },
          { x: 2, y: 2, w: 6, d: 6, h: 16, z: 3, hue: 210 },
        ],
        ant: [5, 5, 19],
      },
    },
    {
      n: "Hospital Santa Aurora",
      tag: "Salud · 2024",
      loc: "Panamá Oeste",
      pts: "860",
      niv: "6 niveles",
      dur: "11 semanas",
      bg: "#06303a",
      d: "Red de datos, voz y cámaras instalada por fases dentro de un hospital en operación, sin afectar la atención.",
      sc: [
        "Trabajo por turnos en áreas activas",
        "Puntos de datos, voz y CCTV",
        "Rotulación para áreas críticas",
        "Pruebas y reportes por punto",
      ],
      cfg: {
        hue: 180,
        gx: 12,
        gy: 11,
        label: "Ilustración de un hospital",
        boxes: [
          { x: 0, y: 0, w: 12, d: 4, h: 6 },
          { x: 0, y: 4, w: 4, d: 7, h: 5, hue: 178 },
          { x: 8, y: 4, w: 4, d: 5, h: 4, hue: 182 },
        ],
      },
    },
    {
      n: "Hotel Marea Azul",
      tag: "Hospitalidad · 2023",
      loc: "Colón",
      pts: "710",
      niv: "10 niveles",
      dur: "9 semanas",
      bg: "#2a1450",
      d: "Cableado para 220 habitaciones, áreas comunes, WiFi y televisión por IP.",
      sc: [
        "Un punto doble por habitación",
        "Fibra OM3 entre cuartos de cada nivel",
        "Canalización oculta en pasillos",
        "Documentación para el equipo de TI",
      ],
      cfg: {
        hue: 265,
        gx: 14,
        gy: 7,
        label: "Ilustración de un hotel",
        boxes: [
          { x: 0, y: 0, w: 14, d: 4, h: 10 },
          { x: 0, y: 4, w: 8, d: 3, h: 2, hue: 262, wp: 2 },
        ],
      },
    },
    {
      n: "Colegio Alba Nueva",
      tag: "Educación · 2023",
      loc: "David, Chiriquí",
      pts: "520",
      niv: "3 edificios",
      dur: "8 semanas",
      bg: "#0f3a1f",
      d: "Tres edificios conectados por fibra, con aulas, laboratorio y administración.",
      sc: [
        "Fibra OM3 entre edificios",
        "Puntos de red en cada aula",
        "Laboratorio de informática",
        "Capacitación al personal de TI",
      ],
      cfg: {
        hue: 150,
        gx: 12,
        gy: 11,
        label: "Ilustración de un colegio",
        boxes: [
          { x: 0, y: 0, w: 5, d: 5, h: 3 },
          { x: 7, y: 0, w: 5, d: 5, h: 3 },
          { x: 3.5, y: 7, w: 6, d: 4, h: 4, hue: 145 },
        ],
      },
    },
    {
      n: "Centro Logístico Istmo",
      tag: "Logística · 2025",
      loc: "Panamá Norte",
      pts: "340",
      niv: "12,000 m²",
      dur: "7 semanas",
      bg: "#3d1d05",
      d: "Nave industrial con oficinas, muelles y cámaras, conectada por fibra a un edificio administrativo.",
      sc: [
        "Fibra entre nave y oficinas",
        "Puntos para escáneres y cámaras",
        "Canalización industrial",
        "Certificación de enlaces",
      ],
      cfg: {
        hue: 28,
        gx: 14,
        gy: 9,
        label: "Ilustración de un centro de distribución",
        boxes: [
          { x: 0, y: 0, w: 14, d: 9, h: 4, wp: 2, lit: 0.2 },
          { x: 9, y: 9.5, w: 4, d: 3, h: 2.5, hue: 30, wp: 1 },
        ],
      },
    },
    {
      n: "Residencial Altos del Mar",
      tag: "Residencial · 2025",
      loc: "Ciudad de Panamá",
      pts: "600",
      niv: "24 pisos",
      dur: "10 semanas",
      bg: "#3a0f25",
      d: "Torre residencial con cuarto técnico, áreas sociales y puntos de red para cada apartamento.",
      sc: [
        "Cableado en cada apartamento",
        "Fibra OM3 vertical",
        "Control de acceso y cámaras",
        "Planos finales y manual",
      ],
      cfg: {
        hue: 335,
        gx: 8,
        gy: 8,
        label: "Ilustración de una torre residencial",
        boxes: [
          { x: 0, y: 0, w: 8, d: 8, h: 2 },
          { x: 1.5, y: 1.5, w: 5, d: 5, h: 22, z: 2, hue: 332 },
        ],
        ant: [4, 4, 24],
      },
    },
  ];
  var track = $("#track");
  track.innerHTML = PROJ.map(function (p, i) {
    return (
      '<button class="pc rv" style="background:' +
      p.bg +
      ";--d:" +
      i * 0.06 +
      's" data-i="' +
      i +
      '" aria-label="Ver proyecto ' +
      esc(p.n) +
      '"><span class="art">' +
      iso(p.cfg, i + 3) +
      '</span><span class="plus" aria-hidden="true">+</span><span class="txt"><span class="tg">' +
      esc(p.tag) +
      "</span><h3>" +
      esc(p.n) +
      '</h3><span class="mt">' +
      p.pts +
      " puntos · " +
      esc(p.niv) +
      "</span></span></button>"
    );
  }).join("");
  $$(".pc", track).forEach(function (b) {
    if (!("IntersectionObserver" in window) || reduce) b.classList.add("in");
    else io.observe(b);
    b.addEventListener("click", function () {
      openP(+b.dataset.i);
    });
  });
  var prev = $("#prev"),
    next = $("#next");
  function upd() {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
  }
  function by(d) {
    var w = ($(".pc", track).offsetWidth + 20) * d;
    track.scrollBy({ left: w, behavior: reduce ? "auto" : "smooth" });
  }
  prev.addEventListener("click", function () {
    by(-1);
  });
  next.addEventListener("click", function () {
    by(1);
  });
  track.addEventListener("scroll", upd, { passive: true });
  upd();
  track.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      by(1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      by(-1);
    }
  });

  // ============ PROJECT MODAL ============
  var modal = $("#modal"),
    lastM = null;
  function openP(i) {
    var p = PROJ[i];
    lastM = document.activeElement;
    $("#sheet").innerHTML =
      '<button class="x" id="mx" type="button" aria-label="Cerrar">×</button><div class="art" style="background:' +
      p.bg +
      '">' +
      iso(p.cfg, i + 3) +
      '</div><div class="body"><span class="eye" style="color:#2997ff">' +
      esc(p.tag) +
      '</span><h3 id="mtitle">' +
      esc(p.n) +
      "</h3><p>" +
      esc(p.d) +
      '</p><div class="facts"><div><b>' +
      p.pts +
      "</b><span>puntos de red</span></div><div><b>" +
      esc(p.niv) +
      "</b><span>tamaño</span></div><div><b>" +
      esc(p.dur) +
      "</b><span>de ejecución</span></div><div><b>" +
      esc(p.loc) +
      "</b><span>ubicación</span></div></div><b>Qué incluyó</b><ul>" +
      p.sc
        .map(function (x) {
          return "<li>" + esc(x) + "</li>";
        })
        .join("") +
      '</ul><a class="pill" href="#cotizacion" id="mcta">Pedir algo similar</a></div>';
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    $("#mx").focus();
    $("#mx").addEventListener("click", closeM);
    $("#mcta").addEventListener("click", closeM);
  }
  function closeM() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    if (lastM && lastM.focus) lastM.focus();
  }
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeM();
  });

  // ============ VERSALLES: PESTAÑAS E IMÁGENES ============
  // Las imágenes se ponen directo en el HTML, dentro de cada div.gal
  var PL = {
    pb: {
      t: "Planta baja",
      d: "40 locales y el cuarto del IDF PB.",
      f: [
        ["Locales", "40"],
        ["Puertos de red", "210"],
        ["Rack", "IDF PB, 42U"],
        ["Cámaras", "10"],
      ],
    },
    n1: {
      t: "Primer nivel",
      d: "30 locales y el cuarto del IDF N1.",
      f: [
        ["Locales", "30"],
        ["Puertos de red", "158"],
        ["Rack", "IDF N1, 24U"],
        ["Cámaras", "8"],
      ],
    },
    n2: {
      t: "Segundo nivel",
      d: "10 locales, patio de comidas, oficinas y el cuarto principal.",
      f: [
        ["Locales", "10"],
        ["Patio de comidas", "20 puntos POS"],
        ["Puertos de red", "92"],
        ["Racks", "MDF 42U, IDF N2 24U"],
        ["Cámaras", "6"],
      ],
    },
    log: {
      t: "Diagrama lógico",
      d: "Cómo se conecta toda la red del centro comercial.",
      f: [
        ["Internet", "300 Mbps + respaldo de 100 Mbps"],
        ["Núcleo", "Switch capa 3"],
        ["Backbone", "Fibra OM3 a 3 IDF"],
        ["Segmentación", "6 VLAN"],
      ],
    },
  };
  var tabs = $$("#tabs button"),
    cur = "pb";
  function gimgs(k) {
    return $$("#g-" + k + " img");
  }
  function show(k, focus) {
    cur = k;
    tabs.forEach(function (b) {
      var on = b.dataset.k === k;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    $$(".gal").forEach(function (g) {
      g.hidden = g.id !== "g-" + k;
    });
    $("#viewer").setAttribute("aria-labelledby", "t-" + k);
    var p = PL[k];
    $("#facts").innerHTML =
      "<h3>" +
      p.t +
      "</h3><p>" +
      p.d +
      "</p><dl>" +
      p.f
        .map(function (r) {
          return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>";
        })
        .join("") +
      "</dl>";
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () {
      show(b.dataset.k);
    });
    b.addEventListener("keydown", function (e) {
      var n = -1;
      if (e.key === "ArrowRight") n = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") n = (i + tabs.length - 1) % tabs.length;
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = tabs.length - 1;
      if (n > -1) {
        e.preventDefault();
        show(tabs[n].dataset.k, true);
      }
    });
  });
  show("pb");

  // ============ VERSALLES: VISOR AMPLIADO ============
  $$(".gal img").forEach(function (im) {
    var w = document.createElement("span");
    w.className = "shot";
    w.tabIndex = 0;
    w.setAttribute("role", "button");
    w.setAttribute("aria-label", "Ampliar: " + (im.alt || "imagen"));
    im.loading = "lazy";
    im.decoding = "async";
    im.parentNode.insertBefore(w, im);
    w.appendChild(im);
    var z = document.createElement("span");
    z.className = "zoom";
    z.setAttribute("aria-hidden", "true");
    z.textContent = "Ampliar";
    w.appendChild(z);
  });
  var lb = $("#lb"),
    lastF = null,
    lbI = 0;
  function lbShow(j) {
    var im = gimgs(cur),
      n = im.length;
    if (!n) return;
    lbI = (j + n) % n;
    var m = im[lbI];
    $("#lbimg").src = m.currentSrc || m.src;
    $("#lbimg").alt = m.alt;
    $("#lbcap").textContent =
      PL[cur].t + (n > 1 ? " · " + (lbI + 1) + " / " + n : "") + (m.alt ? ". " + m.alt : "");
    $("#lbp").hidden = $("#lbn").hidden = n < 2;
  }
  function openLb(w) {
    lastF = w;
    lbShow(gimgs(cur).indexOf($("img", w)));
    lb.classList.add("open");
    $("#lbx").focus();
  }
  $("#viewer").addEventListener("click", function (e) {
    var w = e.target.closest(".shot");
    if (w) openLb(w);
  });
  $("#viewer").addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("shot")) {
      e.preventDefault();
      openLb(e.target);
    }
  });
  function closeLb() {
    lb.classList.remove("open");
    if (lastF) lastF.focus();
  }
  $("#lbx").addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) {
    if (e.target === lb) closeLb();
  });
  $("#lbp").addEventListener("click", function () {
    lbShow(lbI - 1);
  });
  $("#lbn").addEventListener("click", function () {
    lbShow(lbI + 1);
  });
  document.addEventListener("keydown", function (e) {
    var o = lb.classList.contains("open");
    if (e.key === "Escape") {
      if (o) closeLb();
      else if (modal.classList.contains("open")) closeM();
    } else if (o && e.key === "ArrowRight") {
      e.preventDefault();
      lbShow(lbI + 1);
    } else if (o && e.key === "ArrowLeft") {
      e.preventDefault();
      lbShow(lbI - 1);
    }
  });

  // ============ FORMS ============
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function setErr(el, msg) {
    el.classList.toggle("bad", !!msg);
    var s = el.parentNode.querySelector(".err");
    if (s) s.textContent = msg || "";
    el.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function req(el, msg) {
    if (!el.value.trim()) {
      setErr(el, msg);
      return false;
    }
    setErr(el, "");
    return true;
  }
  function mail(el) {
    if (!el.value.trim()) {
      setErr(el, "Escribe tu correo.");
      return false;
    }
    if (!emailRe.test(el.value.trim())) {
      setErr(el, "Revisa el correo. Debe verse así: nombre@empresa.com.");
      return false;
    }
    setErr(el, "");
    return true;
  }
  ["qn", "qe", "cn", "ce", "cm"].forEach(function (id) {
    var el = $("#" + id);
    el.addEventListener("input", function () {
      setErr(el, "");
    });
  });
  var PRICE = 115,
    MULT = {
      "Centro comercial": 1,
      Oficinas: 1,
      "Hospital o clínica": 1.12,
      Hotel: 1.05,
      "Edificio residencial": 0.97,
      "Industria o bodega": 0.95,
    };
  var fmt = function (n) {
    return "B/. " + Math.round(n).toLocaleString("es-PA");
  };
  var S = 1,
    shownC = null;
  var qpts = $("#qpts"),
    qr = $("#qr"),
    qn2 = $("#qn2");
  function tipoV() {
    var r = $("input[name=tipo]:checked");
    return r ? r.value : "";
  }
  function calc() {
    var pts = Math.max(0, parseInt(qpts.value, 10) || 0),
      fl = Math.max(1, parseInt(qn2.value, 10) || 1),
      t = tipoV(),
      m = MULT[t] || 1;
    var base = pts * PRICE * m,
      sv = $$("input[name=sv]:checked").map(function (x) {
        return x.value;
      });
    var fibra = pts ? 1200 * fl + 6 * pts : 0,
      gar = base * 0.03,
      man = base * 0.04;
    var has = function (k) {
      return sv.indexOf(k) > -1;
    };
    var rows = [["Instalación base", base]];
    if (has("Fibra OM3 entre cuartos")) rows.push(["Fibra OM3", fibra]);
    if (has("Garantía de 25 años")) rows.push(["Garantía de 25 años", gar]);
    var one = rows.reduce(function (s, r) {
      return s + r[1];
    }, 0);
    return {
      pts: pts,
      fl: fl,
      t: t,
      sv: sv,
      rows: rows,
      one: one,
      fibra: fibra,
      gar: gar,
      man: man,
      hasMan: has("Mantenimiento anual"),
      weeks: Math.max(2, Math.round(pts / 51)),
      g25: has("Garantía de 25 años"),
    };
  }
  function range(c) {
    return fmt(c * 0.9) + " – " + Math.round(c * 1.15).toLocaleString("es-PA");
  }
  function setTotal(c) {
    var s = c > 0 ? range(c) : "—";
    $("#test").textContent = s;
    $("#mini").textContent = s;
  }
  function render() {
    var d = calc();
    $("#a-fibra").textContent = d.pts ? "+ " + fmt(d.fibra) : "+ B/. 0";
    $("#a-gar").textContent = d.pts ? "+ " + fmt(d.gar) : "+ B/. 0";
    $("#a-man").textContent = fmt(d.man) + " al año";
    $("#tw").textContent = d.pts ? d.weeks + " semanas" : "—";
    $("#tg").textContent = d.g25 ? "25 años" : "15 años";
    var h = d.rows.map(function (r) {
      return "<div><dt>" + r[0] + "</dt><dd>" + (d.pts ? fmt(r[1]) : "—") + "</dd></div>";
    });
    if (d.hasMan)
      h.push("<div><dt>Mantenimiento (aparte)</dt><dd>" + fmt(d.man) + " al año</dd></div>");
    $("#brk").innerHTML =
      "<div><dt>Tipo</dt><dd>" +
      (d.t || "Sin elegir") +
      "</dd></div><div><dt>Puntos de red</dt><dd>" +
      d.pts.toLocaleString("es-PA") +
      "</dd></div>" +
      h.join("");
    // animate total
    var from = shownC == null ? d.one : shownC,
      to = d.one;
    shownC = to;
    if (reduce || from === to || !to) {
      setTotal(to);
      return;
    }
    var t0 = null;
    (function st(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 450),
        e = 1 - Math.pow(1 - p, 3);
      setTotal(from + (to - from) * e);
      if (p < 1 && shownC === to) raf(st);
    })(performance.now ? performance.now() : 0);
  }
  function syncOpts() {
    $$(".opt").forEach(function (o) {
      var i = $("input", o);
      if (i && !i.disabled) o.classList.toggle("sel", i.checked);
    });
  }
  $("#qf").addEventListener("change", function () {
    syncOpts();
    render();
    if ($("input[name=tipo]:checked")) $("#etipo").textContent = "";
  });
  function setPts(v) {
    v = Math.max(0, Math.min(5000, +v || 0));
    qpts.value = v || "";
    qr.value = Math.min(2000, Math.max(10, v || 10));
    $("#qout").textContent = v ? v.toLocaleString("es-PA") : "0";
    $$("#presets button").forEach(function (b) {
      b.classList.toggle("on", +b.dataset.v === v);
    });
    setErr(qpts, "");
    render();
  }
  qr.addEventListener("input", function () {
    setPts(+qr.value);
  });
  qpts.addEventListener("input", function () {
    setPts(qpts.value);
  });
  qn2.addEventListener("input", render);
  $$("#presets button").forEach(function (b) {
    b.addEventListener("click", function () {
      setPts(+b.dataset.v);
    });
  });
  setPts(100);

  function valid(n, focus) {
    if (n === 1) {
      if (!tipoV()) {
        $("#etipo").textContent = "Elige el tipo de proyecto para continuar.";
        if (focus) $("input[name=tipo]").focus();
        return false;
      }
      $("#etipo").textContent = "";
      return true;
    }
    if (n === 2) {
      var v = parseInt(qpts.value, 10);
      if (!v) {
        setErr(qpts, "Escribe cuántos puntos de red necesitas.");
        if (focus) qpts.focus();
        return false;
      }
      if (v < 1 || v > 5000) {
        setErr(qpts, "Escribe un número entre 1 y 5000.");
        if (focus) qpts.focus();
        return false;
      }
      setErr(qpts, "");
      return true;
    }
    if (n === 4) {
      var n1 = $("#qn"),
        m1 = $("#qe"),
        a = req(n1, "Escribe tu nombre."),
        b = mail(m1);
      if (!(a && b) && focus) (a ? m1 : n1).focus();
      return a && b;
    }
    return true;
  }
  function go(n, focus) {
    S = n;
    $$(".panel").forEach(function (p) {
      p.classList.toggle("on", +p.dataset.s === n);
    });
    $$("#stepper li").forEach(function (li, i) {
      li.classList.toggle("cur", i + 1 === n);
      li.classList.toggle("ok", i + 1 < n);
      var b = $("button", li);
      if (i + 1 === n) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    $("#back").hidden = n === 1;
    $("#nextBtn").hidden = n === 4;
    $("#sendBtn").hidden = n !== 4;
    if (focus) {
      var h = $(".panel.on h3");
      if (h) h.focus({ preventScroll: true });
      var card = $("#qf");
      var top = card.getBoundingClientRect().top;
      if (top < 60 || top > window.innerHeight * 0.5)
        card.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }
  }
  $("#nextBtn").addEventListener("click", function () {
    if (valid(S, true)) go(S + 1, true);
  });
  $("#back").addEventListener("click", function () {
    go(S - 1, true);
  });
  $$("#stepper button").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = +b.dataset.s;
      if (n <= S) {
        go(n, true);
        return;
      }
      for (var k = S; k < n; k++) {
        if (!valid(k, true)) {
          go(k, true);
          return;
        }
      }
      go(n, true);
    });
  });
  $("#qf").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "submit" && S < 4) {
      e.preventDefault();
      if (valid(S, true)) go(S + 1, true);
    }
  });

  $("#qf").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!valid(1)) {
      go(1, true);
      valid(1, true);
      return;
    }
    if (!valid(2)) {
      go(2, true);
      valid(2, true);
      return;
    }
    if (!valid(4, true)) {
      go(4);
      return;
    }
    var d = calc(),
      n = $("#qn"),
      m = $("#qe");
    var folio = "FL-" + new Date().getFullYear() + "-" + Math.floor(1000 + Math.random() * 9000),
      est = range(d.one);
    save("fl_cotizaciones", {
      folio: folio,
      nombre: n.value.trim(),
      correo: m.value.trim(),
      tipo: d.t,
      puntos: d.pts,
      niveles: d.fl,
      extras: d.sv,
      estimado: est,
      fecha: new Date().toISOString(),
    });
    var d2 = $("#qdone");
    d2.innerHTML =
      "<h3>Solicitud enviada</h3><p>Folio <b>" +
      folio +
      "</b>. Gracias, " +
      esc(n.value.trim()) +
      ". Te respondemos en " +
      esc(m.value.trim()) +
      " con una propuesta formal.</p><p>" +
      esc(d.t) +
      " · " +
      d.pts.toLocaleString("es-PA") +
      " puntos · " +
      d.fl +
      " nivel(es)<br>" +
      (d.sv.length ? esc(d.sv.join(", ")) : "Solo instalación base") +
      "<br>Estimado referencial: <b>" +
      est +
      "</b> · " +
      d.weeks +
      ' semanas</p><button class="pill" type="button" id="cp">Copiar resumen</button><button class="lnk" type="button" id="again">Hacer otra solicitud</button>';
    $("#qf").hidden = true;
    d2.hidden = false;
    d2.focus();
    $("#cp").addEventListener("click", function () {
      var txt = "Folio " + folio + " | " + d.t + " | " + d.pts + " puntos | " + est,
        bt = $("#cp");
      try {
        navigator.clipboard.writeText(txt).then(
          function () {
            bt.textContent = "Resumen copiado";
          },
          function () {
            bt.textContent = "No se pudo copiar";
          },
        );
      } catch (x) {
        bt.textContent = "No se pudo copiar";
      }
    });
    $("#again").addEventListener("click", function () {
      $("#qf").reset();
      $$("#qf .bad").forEach(function (x) {
        setErr(x, "");
      });
      syncOpts();
      setPts(100);
      go(1);
      d2.hidden = true;
      $("#qf").hidden = false;
      $("#qf").scrollIntoView({ block: "start" });
    });
  });
  $("#cf").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("#cn"),
      m = $("#ce"),
      t = $("#cm"),
      a = req(n, "Escribe tu nombre."),
      b = mail(m),
      c = req(t, "Escribe tu mensaje.");
    if (!(a && b && c)) {
      var f = $("#cf .bad");
      if (f) f.focus();
      return;
    }
    save("fl_contacto", {
      nombre: n.value.trim(),
      correo: m.value.trim(),
      mensaje: t.value.trim(),
      fecha: new Date().toISOString(),
    });
    var d = $("#cdone");
    d.innerHTML =
      "<h3>Mensaje enviado</h3><p>Gracias, " +
      esc(n.value.trim()) +
      ". Te respondemos en " +
      esc(m.value.trim()) +
      ' en un día hábil.</p><button class="lnk" type="button" id="cagain">Enviar otro mensaje</button>';
    $("#cf").hidden = true;
    d.hidden = false;
    d.focus();
    $("#cagain").addEventListener("click", function () {
      $("#cf").reset();
      d.hidden = true;
      $("#cf").hidden = false;
      $("#cn").focus();
    });
  });
  if (reduce && window.SVGSVGElement)
    $$("svg").forEach(function (s) {
      try {
        s.pauseAnimations();
      } catch (e) {}
    });
})();