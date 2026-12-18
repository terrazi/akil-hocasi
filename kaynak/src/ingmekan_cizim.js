/* ============================================================================================================
   İNGİLİZCE KEŞİF — nesne çizim kütüphanesi. Her nesne 100x100'lük kendi kutusunda çizilir; mekanlar bu
   nesneleri ölçekleyip yerleştirerek kurulur. Gradyan kimlikleri nesne adıyla benzersizleştirilir.
   ============================================================================================================ */
/* MANTIK-BAS */
function imG(id, a, b, c) {                                           /* dikey gradyan tanımı */
  return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/>' +
    (c ? '<stop offset="55%" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/>' : '<stop offset="1" stop-color="' + b + '"/>') + '</linearGradient>';
}
function imR(id, a, b, c) {                                           /* küresel gradyan tanımı */
  return '<radialGradient id="' + id + '" cx="36%" cy="30%" r="76%"><stop offset="0" stop-color="' + a + '"/>' +
    (c ? '<stop offset="55%" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/>' : '<stop offset="1" stop-color="' + b + '"/>') + '</radialGradient>';
}
function imGolge(cx, cy, rx, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#2b2a1a" opacity=".2"/>'; }

const IM_CIZ = {
  /* ---------- sınıf ---------- */
  desk: function (u) { return '<defs>' + imG(u + 'a', '#f3d9a8', '#d9ab63', '#a9762f') + imG(u + 'b', '#c9c9d2', '#8c8c99') + '</defs>' +
    imGolge(50, 92, 36, 6) +
    '<path d="M10 40h80l-6 10H16z" fill="url(#' + u + 'a)"/><rect x="14" y="50" width="72" height="6" rx="2" fill="#a9762f"/>' +
    '<rect x="20" y="56" width="6" height="34" rx="3" fill="url(#' + u + 'b)"/><rect x="74" y="56" width="6" height="34" rx="3" fill="url(#' + u + 'b)"/>' +
    '<rect x="24" y="66" width="52" height="5" rx="2" fill="#8c8c99"/><path d="M14 40h72l-4 6H18z" fill="#fff" opacity=".35"/>'; },
  chair: function (u) { return '<defs>' + imG(u + 'a', '#7fc4ff', '#2f7bd6', '#1a4f90') + '</defs>' + imGolge(50, 94, 26, 5) +
    '<rect x="26" y="16" width="48" height="30" rx="7" fill="url(#' + u + 'a)"/><rect x="30" y="20" width="40" height="8" rx="4" fill="#fff" opacity=".3"/>' +
    '<rect x="22" y="52" width="56" height="10" rx="5" fill="url(#' + u + 'a)"/>' +
    '<rect x="26" y="62" width="6" height="30" rx="3" fill="#6c7585"/><rect x="68" y="62" width="6" height="30" rx="3" fill="#6c7585"/>' +
    '<rect x="30" y="46" width="5" height="10" fill="#6c7585"/><rect x="65" y="46" width="5" height="10" fill="#6c7585"/>'; },
  board: function (u) { return '<defs>' + imG(u + 'a', '#2f6b4f', '#17452f') + imG(u + 'b', '#c58b46', '#8a5a2b') + '</defs>' +
    '<rect x="6" y="12" width="88" height="62" rx="5" fill="url(#' + u + 'b)"/><rect x="11" y="17" width="78" height="46" rx="3" fill="url(#' + u + 'a)"/>' +
    '<path d="M18 26h30M18 34h44M18 42h24" stroke="#eaf5ee" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
    '<rect x="11" y="64" width="78" height="7" rx="3" fill="#a9762f"/><rect x="40" y="65" width="18" height="4" rx="2" fill="#f5f3ea"/>'; },
  book: function (u) { return '<defs>' + imG(u + 'a', '#e2604f', '#9c2d20') + '</defs>' + imGolge(50, 86, 30, 5) +
    '<path d="M18 30c12-6 28-6 32 2v44c-4-8-20-8-32-2z" fill="url(#' + u + 'a)"/><path d="M82 30c-12-6-28-6-32 2v44c4-8 20-8 32-2z" fill="url(#' + u + 'a)"/>' +
    '<path d="M24 36c10-4 20-4 24 2v34c-4-6-14-6-24-2z" fill="#fff"/><path d="M76 36c-10-4-20-4-24 2v34c4-6 14-6 24-2z" fill="#f2f4f7"/>' +
    '<path d="M30 44h14M30 52h14M56 44h14M56 52h14" stroke="#9fb0c2" stroke-width="2.6" stroke-linecap="round"/>'; },
  pencil: function (u) { return '<defs>' + imG(u + 'a', '#ffd95e', '#e0a21a') + '</defs>' +
    '<path d="M22 78 70 30l12 12-48 48-18 6z" fill="url(#' + u + 'a)"/><path d="M22 78 34 90l-18 6z" fill="#3b2a18"/>' +
    '<path d="M70 30 82 42l8-8a8.5 8.5 0 0 0-12-12z" fill="#e2604f"/><path d="M28 72 72 28l4 4-44 44z" fill="#fff" opacity=".35"/>'; },
  bag: function (u) { return '<defs>' + imG(u + 'a', '#5b8df0', '#24479c') + '</defs>' + imGolge(50, 92, 30, 5) +
    '<path d="M24 40c0-12 10-20 26-20s26 8 26 20v46a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6z" fill="url(#' + u + 'a)"/>' +
    '<path d="M36 40c0-8 6-12 14-12s14 4 14 12" fill="none" stroke="#17336f" stroke-width="4"/>' +
    '<rect x="24" y="56" width="52" height="18" rx="4" fill="#f0a800"/><rect x="42" y="60" width="16" height="10" rx="3" fill="#8a5a2b"/>'; },
  clock: function (u) { return '<defs>' + imR(u + 'a', '#ffffff', '#e7ecf3') + '</defs>' +
    '<circle cx="50" cy="50" r="40" fill="#2f3f66"/><circle cx="50" cy="50" r="34" fill="url(#' + u + 'a)"/>' +
    '<path d="M50 50V28M50 50l16 10" stroke="#22305A" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#E0392B"/>' +
    '<g fill="#22305A"><circle cx="50" cy="22" r="2.4"/><circle cx="78" cy="50" r="2.4"/><circle cx="50" cy="78" r="2.4"/><circle cx="22" cy="50" r="2.4"/></g>'; },
  globe: function (u) { return '<defs>' + imR(u + 'a', '#9ad7ff', '#2f8ed6', '#15568c') + '</defs>' + imGolge(50, 94, 22, 5) +
    '<rect x="44" y="78" width="12" height="12" fill="#8a5a2b"/><rect x="32" y="88" width="36" height="6" rx="3" fill="#6b4320"/>' +
    '<circle cx="50" cy="46" r="34" fill="url(#' + u + 'a)"/>' +
    '<path d="M26 36c10 6 24 8 36 4 8-3 14-8 16-14M24 56c12 4 26 2 36-4M40 16c-6 12-8 30-2 44M62 14c6 14 6 32 0 46" fill="none" stroke="#2bb673" stroke-width="5" stroke-linecap="round" opacity=".9"/>' +
    '<ellipse cx="38" cy="32" rx="10" ry="7" fill="#fff" opacity=".3"/>'; },
  window: function (u) { return '<defs>' + imG(u + 'a', '#cdeaff', '#7fb8e0') + imG(u + 'b', '#f3f6fa', '#cbd5e2') + '</defs>' +
    '<rect x="8" y="10" width="84" height="74" rx="6" fill="url(#' + u + 'b)"/><rect x="14" y="16" width="72" height="62" rx="4" fill="url(#' + u + 'a)"/>' +
    '<path d="M18 70 44 20h8L26 70zM52 70 76 24h7L59 70z" fill="#fff" opacity=".45"/>' +
    '<path d="M50 16v62M14 47h72" stroke="#f3f6fa" stroke-width="6"/>'; },
  /* ---------- mutfak ---------- */
  fridge: function (u) { return '<defs>' + imG(u + 'a', '#ffffff', '#dfe6ee', '#b9c4d1') + '</defs>' + imGolge(50, 96, 30, 5) +
    '<rect x="22" y="8" width="56" height="88" rx="8" fill="url(#' + u + 'a)" stroke="#9fb0c2" stroke-width="2"/>' +
    '<path d="M22 40h56" stroke="#9fb0c2" stroke-width="3"/><rect x="66" y="18" width="5" height="16" rx="2.5" fill="#8794a6"/><rect x="66" y="48" width="5" height="18" rx="2.5" fill="#8794a6"/>' +
    '<rect x="30" y="14" width="10" height="20" rx="3" fill="#e2604f" opacity=".5"/><rect x="30" y="50" width="12" height="8" rx="2" fill="#2bb673" opacity=".45"/>'; },
  pot: function (u) { return '<defs>' + imG(u + 'a', '#e3e9f0', '#9aa7b6', '#6b7788') + '</defs>' + imGolge(50, 90, 28, 5) +
    '<path d="M24 44h52l-5 42a6 6 0 0 1-6 6H35a6 6 0 0 1-6-6z" fill="url(#' + u + 'a)"/>' +
    '<rect x="18" y="36" width="64" height="10" rx="5" fill="#8794a6"/><rect x="42" y="26" width="16" height="10" rx="5" fill="#5b6675"/>' +
    '<path d="M14 54c-6 0-6 12 0 12h8M86 54c6 0 6 12 0 12h-8" stroke="#5b6675" stroke-width="5" fill="none"/>' +
    '<path d="M32 52c4 20 4 30 2 38" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  cup: function (u) { return '<defs>' + imG(u + 'a', '#ffffff', '#dde5ee') + '</defs>' + imGolge(50, 88, 22, 4) +
    '<path d="M28 36h40v38a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" fill="url(#' + u + 'a)" stroke="#b9c4d1" stroke-width="2"/>' +
    '<path d="M68 44h8a10 10 0 0 1 0 20h-8" fill="none" stroke="#b9c4d1" stroke-width="5"/>' +
    '<rect x="28" y="36" width="40" height="8" rx="3" fill="#8a5a2b" opacity=".75"/><path d="M34 48c2 18 2 26 1 32" stroke="#fff" stroke-width="4" opacity=".6" fill="none"/>'; },
  plate: function (u) { return '<defs>' + imR(u + 'a', '#ffffff', '#e4eaf2') + '</defs>' + imGolge(50, 76, 34, 6) +
    '<ellipse cx="50" cy="56" rx="40" ry="18" fill="url(#' + u + 'a)" stroke="#c3ccd8" stroke-width="2"/>' +
    '<ellipse cx="50" cy="54" rx="26" ry="11" fill="#f5f8fb" stroke="#d6dde6" stroke-width="2"/>' +
    '<ellipse cx="38" cy="50" rx="10" ry="4" fill="#fff" opacity=".8"/>'; },
  spoon: function (u) { return '<defs>' + imG(u + 'a', '#f0f4f8', '#9aa7b6') + '</defs>' +
    '<ellipse cx="50" cy="26" rx="14" ry="18" fill="url(#' + u + 'a)" stroke="#8794a6" stroke-width="2"/>' +
    '<rect x="46" y="42" width="8" height="46" rx="4" fill="url(#' + u + 'a)" stroke="#8794a6" stroke-width="2"/>' +
    '<ellipse cx="46" cy="22" rx="5" ry="8" fill="#fff" opacity=".7"/>'; },
  bread: function (u) { return '<defs>' + imR(u + 'b', '#f5d79c', '#c88f3e', '#8a5a1e') + '</defs>' + imGolge(50, 82, 34, 6) +
    '<path d="M16 60c0-20 14-32 34-32s34 12 34 32c0 10-6 16-16 16H32c-10 0-16-6-16-16z" fill="url(#' + u + 'b)"/>' +
    '<path d="M30 44c6-6 14-9 22-8M44 38c8-2 16 0 22 6" stroke="#8a5a1e" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>' +
    '<path d="M24 56c10-12 32-16 50-6" stroke="#fff" stroke-width="5" opacity=".3" fill="none" stroke-linecap="round"/>'; },
  /* ---------- park / doğa ---------- */
  tree: function (u) { return '<defs>' + imR(u + 'a', '#8fd455', '#4ea32c', '#256b19') + imG(u + 'b', '#b07c42', '#6b4320') + '</defs>' + imGolge(50, 94, 28, 6) +
    '<rect x="44" y="56" width="12" height="38" fill="url(#' + u + 'b)"/><path d="M50 70 38 60M50 78l14-10" stroke="#6b4320" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="50" cy="36" r="26" fill="url(#' + u + 'a)"/><circle cx="30" cy="48" r="16" fill="url(#' + u + 'a)"/><circle cx="70" cy="48" r="16" fill="url(#' + u + 'a)"/>' +
    '<circle cx="40" cy="26" r="12" fill="#7cc93f" opacity=".5"/>'; },
  flower: function (u) { return '<defs>' + imR(u + 'a', '#ff9ec2', '#e0417f') + '</defs>' +
    '<path d="M50 56v38" stroke="#3f8f28" stroke-width="5" stroke-linecap="round"/><path d="M50 74c-10-2-16-8-16-16 10 0 16 6 16 16z" fill="#4ea32c"/>' +
    '<g fill="url(#' + u + 'a)"><ellipse cx="50" cy="26" rx="11" ry="15"/><ellipse cx="50" cy="52" rx="11" ry="15"/><ellipse cx="36" cy="39" rx="15" ry="11"/><ellipse cx="64" cy="39" rx="15" ry="11"/></g>' +
    '<circle cx="50" cy="39" r="9" fill="#ffd23f"/><circle cx="46" cy="36" r="3" fill="#fff" opacity=".7"/>'; },
  slide: function (u) { return '<defs>' + imG(u + 'a', '#ffd23f', '#e08a00') + imG(u + 'b', '#9fb0c2', '#5b6675') + '</defs>' + imGolge(50, 94, 36, 5) +
    '<rect x="72" y="22" width="7" height="68" rx="3" fill="url(#' + u + 'b)"/><rect x="88" y="22" width="7" height="68" rx="3" fill="url(#' + u + 'b)"/>' +
    '<g stroke="#5b6675" stroke-width="5" stroke-linecap="round"><path d="M74 36h19M74 50h19M74 64h19M74 78h19"/></g>' +
    '<path d="M76 24c-30 6-56 32-62 66h16c6-26 26-46 46-52z" fill="url(#' + u + 'a)"/>' +
    '<path d="M72 30c-26 8-48 32-54 60" stroke="#fff" stroke-width="4" opacity=".45" fill="none"/>' +
    '<rect x="8" y="84" width="24" height="8" rx="4" fill="#e08a00"/>'; },
  swing: function (u) { return '<defs>' + imG(u + 'a', '#e2604f', '#9c2d20') + '</defs>' + imGolge(50, 94, 36, 5) +
    '<path d="M16 92 50 18l34 74" stroke="#8794a6" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M38 24h24" stroke="#5b6675" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M40 26v38M60 26v38" stroke="#5b6675" stroke-width="4"/><rect x="34" y="62" width="32" height="9" rx="4" fill="url(#' + u + 'a)"/>'; },
  bench: function (u) { return '<defs>' + imG(u + 'a', '#c58b46', '#8a5a2b') + '</defs>' + imGolge(50, 92, 34, 5) +
    '<rect x="16" y="46" width="68" height="8" rx="3" fill="url(#' + u + 'a)"/><rect x="16" y="58" width="68" height="8" rx="3" fill="url(#' + u + 'a)"/>' +
    '<rect x="16" y="30" width="68" height="8" rx="3" fill="url(#' + u + 'a)"/>' +
    '<rect x="20" y="30" width="7" height="60" rx="3" fill="#5b6675"/><rect x="73" y="30" width="7" height="60" rx="3" fill="#5b6675"/>'; },
  ball: function (u) { return '<defs>' + imR(u + 'a', '#ffffff', '#eef2f6', '#c3ccd8') + '</defs>' + imGolge(50, 90, 26, 5) +
    '<circle cx="50" cy="52" r="34" fill="url(#' + u + 'a)" stroke="#9fb0c2" stroke-width="2"/>' +
    '<path d="M50 32l13 9.5-5 15.5H42l-5-15.5z" fill="#22305A"/>' +
    '<path d="M50 18v14M24 40l13 2M76 40l-13 2M36 82l6-11M64 82l-6-11" stroke="#22305A" stroke-width="3.4" stroke-linecap="round"/>' +
    '<path d="M22 56l14 4M78 56l-14 4M50 86v-8" stroke="#22305A" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
    '<ellipse cx="38" cy="38" rx="9" ry="6" fill="#fff" opacity=".7"/>'; },
  sun: function (u) { return '<defs>' + imR(u + 'a', '#fff6c9', '#ffd23f', '#f0a800') + '</defs>' +
    '<circle cx="50" cy="50" r="26" fill="url(#' + u + 'a)"/>' +
    '<g stroke="#ffc400" stroke-width="6" stroke-linecap="round"><path d="M50 10v12M50 78v12M10 50h12M78 50h12M22 22l9 9M69 69l9 9M78 22l-9 9M31 69l-9 9"/></g>'; },
  cloud: function (u) { return '<defs>' + imG(u + 'a', '#ffffff', '#dbe6f2') + '</defs>' +
    '<path d="M26 70a16 16 0 0 1 2-32 22 22 0 0 1 42-4 15 15 0 0 1 4 36z" fill="url(#' + u + 'a)"/>' +
    '<path d="M32 44a14 14 0 0 1 16-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'; },
  bird: function (u) { return '<defs>' + imR(u + 'a', '#7fc4ff', '#2f7bd6', '#1a4f90') + '</defs>' +
    '<ellipse cx="48" cy="56" rx="26" ry="20" fill="url(#' + u + 'a)"/><circle cx="72" cy="44" r="13" fill="url(#' + u + 'a)"/>' +
    '<path d="M84 44l12 4-12 5z" fill="#f0a800"/><circle cx="76" cy="41" r="3" fill="#20160c"/><circle cx="77" cy="40" r="1.2" fill="#fff"/>' +
    '<path d="M34 50c10-10 24-8 28 2-10 8-22 6-28-2z" fill="#fff" opacity=".5"/><path d="M22 60 8 70l16 2z" fill="#2f7bd6"/>'; }
};
/* MANTIK-SON */

/* ---------- ev: odalar ve eşyalar ---------- */
IM_CIZ.sofa = function (u) { return '<defs>' + imG(u + 'a', '#8fb6e8', '#3f6fb5', '#27497a') + '</defs>' + imGolge(50, 92, 40, 5) +
  '<rect x="10" y="44" width="80" height="26" rx="10" fill="url(#' + u + 'a)"/>' +
  '<rect x="14" y="28" width="72" height="24" rx="10" fill="#4f7fc4"/>' +
  '<rect x="8" y="38" width="14" height="34" rx="7" fill="#365f9e"/><rect x="78" y="38" width="14" height="34" rx="7" fill="#365f9e"/>' +
  '<rect x="26" y="32" width="22" height="16" rx="6" fill="#fff" opacity=".25"/><rect x="54" y="32" width="22" height="16" rx="6" fill="#fff" opacity=".25"/>' +
  '<rect x="18" y="70" width="8" height="16" rx="3" fill="#6b4320"/><rect x="74" y="70" width="8" height="16" rx="3" fill="#6b4320"/>'; };
IM_CIZ.television = function (u) { return '<defs>' + imG(u + 'a', '#2a3550', '#121a2c') + '</defs>' + imGolge(50, 92, 26, 4) +
  '<rect x="8" y="18" width="84" height="54" rx="6" fill="#39445c"/><rect x="13" y="23" width="74" height="44" rx="3" fill="url(#' + u + 'a)"/>' +
  '<path d="M18 62 44 26h10L28 62zM56 62 78 30h8L66 62z" fill="#7fb8e0" opacity=".35"/>' +
  '<rect x="44" y="72" width="12" height="10" fill="#5b6675"/><rect x="30" y="82" width="40" height="7" rx="3" fill="#5b6675"/>'; };
IM_CIZ.bed = function (u) { return '<defs>' + imG(u + 'a', '#ffffff', '#dde5ee') + imG(u + 'b', '#e2604f', '#9c2d20') + '</defs>' + imGolge(50, 94, 40, 5) +
  '<rect x="8" y="34" width="12" height="56" rx="4" fill="#8a5a2b"/><rect x="82" y="52" width="10" height="38" rx="4" fill="#8a5a2b"/>' +
  '<rect x="12" y="56" width="78" height="20" rx="6" fill="url(#' + u + 'b)"/>' +
  '<rect x="16" y="46" width="30" height="16" rx="6" fill="url(#' + u + 'a)" stroke="#c3ccd8" stroke-width="2"/>' +
  '<rect x="12" y="74" width="78" height="8" rx="4" fill="#c9d3df"/>'; };
IM_CIZ.wardrobe = function (u) { return '<defs>' + imG(u + 'a', '#d9ab63', '#a9762f') + '</defs>' + imGolge(50, 96, 30, 4) +
  '<rect x="20" y="8" width="60" height="86" rx="5" fill="url(#' + u + 'a)" stroke="#8a5a2b" stroke-width="2"/>' +
  '<path d="M50 10v82" stroke="#8a5a2b" stroke-width="3"/>' +
  '<circle cx="45" cy="52" r="3.4" fill="#f5f3ea"/><circle cx="55" cy="52" r="3.4" fill="#f5f3ea"/>' +
  '<rect x="24" y="14" width="22" height="34" rx="3" fill="#fff" opacity=".18"/>'; };
IM_CIZ.lamp = function (u) { return '<defs>' + imG(u + 'a', '#ffe9a6', '#f0a800') + '</defs>' + imGolge(50, 94, 20, 4) +
  '<path d="M30 40h40l-8-22H38z" fill="url(#' + u + 'a)"/><rect x="47" y="40" width="6" height="46" fill="#8794a6"/>' +
  '<rect x="34" y="86" width="32" height="8" rx="4" fill="#5b6675"/>' +
  '<path d="M36 40h28l-4 10H40z" fill="#fff6c9" opacity=".85"/>'; };
IM_CIZ.carpet = function (u) { return '<defs>' + imG(u + 'a', '#e2604f', '#9c2d20') + '</defs>' +
  '<ellipse cx="50" cy="56" rx="44" ry="22" fill="url(#' + u + 'a)"/>' +
  '<ellipse cx="50" cy="56" rx="34" ry="16" fill="none" stroke="#ffd23f" stroke-width="3"/>' +
  '<ellipse cx="50" cy="56" rx="22" ry="10" fill="#f0a800" opacity=".5"/>'; };
IM_CIZ.mirror = function (u) { return '<defs>' + imG(u + 'a', '#eaf6ff', '#a9c8dd') + '</defs>' + imGolge(50, 94, 20, 4) +
  '<rect x="26" y="10" width="48" height="76" rx="24" fill="#d9ab63"/><rect x="31" y="15" width="38" height="66" rx="19" fill="url(#' + u + 'a)"/>' +
  '<path d="M36 64 58 20h8L44 64z" fill="#fff" opacity=".5"/>'; };
IM_CIZ.bathtub = function (u) { return '<defs>' + imG(u + 'a', '#ffffff', '#dfe8f2') + '</defs>' + imGolge(50, 92, 38, 5) +
  '<path d="M12 44h76v28a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12z" fill="url(#' + u + 'a)" stroke="#b9c4d1" stroke-width="2"/>' +
  '<path d="M16 52h68v8c-18 8-50 8-68 0z" fill="#9ed3ef" opacity=".8"/>' +
  '<path d="M80 30v14" stroke="#8794a6" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="28" r="5" fill="#9aa7b6"/>' +
  '<circle cx="34" cy="58" r="6" fill="#fff" opacity=".8"/><circle cx="48" cy="54" r="4" fill="#fff" opacity=".7"/>'; };
IM_CIZ.sink = function (u) { return '<defs>' + imG(u + 'a', '#ffffff', '#dfe8f2') + '</defs>' + imGolge(50, 94, 26, 4) +
  '<path d="M18 40h64v16a14 14 0 0 1-14 14H32a14 14 0 0 1-14-14z" fill="url(#' + u + 'a)" stroke="#b9c4d1" stroke-width="2"/>' +
  '<rect x="46" y="70" width="8" height="20" fill="#c3ccd8"/>' +
  '<path d="M50 26c0-6 6-8 10-4v14" stroke="#8794a6" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  '<ellipse cx="50" cy="42" rx="28" ry="5" fill="#9ed3ef" opacity=".6"/>'; };
IM_CIZ.towel = function (u) { return '<defs>' + imG(u + 'a', '#9ee6c8', '#2bb673') + '</defs>' +
  '<rect x="14" y="20" width="72" height="6" rx="3" fill="#9aa7b6"/>' +
  '<path d="M24 26h52v56a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" fill="url(#' + u + 'a)"/>' +
  '<path d="M24 46h52M24 56h52" stroke="#fff" stroke-width="4" opacity=".6"/>'; };
IM_CIZ.toothbrush = function (u) { return '<defs>' + imG(u + 'a', '#7fc4ff', '#2f7bd6') + '</defs>' +
  '<rect x="44" y="24" width="12" height="56" rx="6" fill="url(#' + u + 'a)"/>' +
  '<rect x="42" y="12" width="16" height="16" rx="5" fill="#eaf2fb"/>' +
  '<g stroke="#fff" stroke-width="3"><path d="M45 12v-5M50 12v-6M55 12v-5"/></g>'; };
IM_CIZ.door = function (u) { return '<defs>' + imG(u + 'a', '#c58b46', '#8a5a2b') + '</defs>' +
  '<rect x="22" y="8" width="56" height="86" rx="4" fill="#a9762f"/><rect x="27" y="13" width="46" height="76" rx="3" fill="url(#' + u + 'a)"/>' +
  '<rect x="33" y="20" width="34" height="26" rx="3" fill="#8a5a2b" opacity=".45"/><rect x="33" y="54" width="34" height="26" rx="3" fill="#8a5a2b" opacity=".45"/>' +
  '<circle cx="66" cy="52" r="4" fill="#ffd23f"/>'; };
IM_CIZ.table = function (u) { return '<defs>' + imG(u + 'a', '#e6c08a', '#a9762f') + '</defs>' + imGolge(50, 92, 36, 5) +
  '<ellipse cx="50" cy="38" rx="40" ry="12" fill="url(#' + u + 'a)"/><rect x="10" y="38" width="80" height="7" fill="#a9762f"/>' +
  '<rect x="46" y="45" width="8" height="40" fill="#8a5a2b"/><path d="M30 88h40" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>' +
  '<ellipse cx="38" cy="34" rx="16" ry="5" fill="#fff" opacity=".3"/>'; };
IM_CIZ.plant = function (u) { return '<defs>' + imG(u + 'a', '#e2834f', '#a3552a') + '</defs>' + imGolge(50, 94, 20, 4) +
  '<path d="M34 62h32l-5 28a4 4 0 0 1-4 4H43a4 4 0 0 1-4-4z" fill="url(#' + u + 'a)"/><rect x="30" y="56" width="40" height="8" rx="3" fill="#b9653a"/>' +
  '<g fill="#4ea32c"><ellipse cx="50" cy="30" rx="8" ry="18"/><ellipse cx="34" cy="40" rx="16" ry="8" transform="rotate(-25 34 40)"/><ellipse cx="66" cy="40" rx="16" ry="8" transform="rotate(25 66 40)"/></g>' +
  '<ellipse cx="46" cy="26" rx="4" ry="9" fill="#7cc93f" opacity=".7"/>'; };

/* ---------- insanlar: aile, akraba ve meslekler ----------
   imKisi: ortak gövde. o = { ten, sac, sacTip:'kisa|uzun|topuz|kel|ak', ust, alt, ek } */
function imKisi(u, o) {
  const ten = o.ten || '#f2c79a', sac = o.sac || '#3b2a18', ust = o.ust || '#4f7fc4', alt = o.alt || '#2f3f66';
  const st = o.sacTip || 'kisa', akSac = st === 'ak' ? '#d7dce2' : sac;
  let h = '<defs>' + imG(u + 'u', imAcik(ust), ust, imKoyu(ust)) + imG(u + 'a', alt, imKoyu(alt)) + imR(u + 't', imAcik(ten), ten) + '</defs>' + imGolge(50, 96, 22, 4);
  /* bacaklar ve ayakkabılar */
  h += '<rect x="42" y="62" width="7" height="32" rx="3.5" fill="url(#' + u + 'a)"/><rect x="51" y="62" width="7" height="32" rx="3.5" fill="url(#' + u + 'a)"/>';
  h += '<ellipse cx="45" cy="95" rx="7.5" ry="4" fill="#3b2a18"/><ellipse cx="55" cy="95" rx="7.5" ry="4" fill="#3b2a18"/>';
  if (o.etek) h += '<path d="M34 62h32l7 21H27z" fill="url(#' + u + 'a)"/><path d="M36 64h8l-5 19h-9z" fill="#fff" opacity=".12"/>';
  /* arka saç (başın arkasında kalır) */
  if (st === 'uzun') h += '<path d="M31 28c0-14 8-21 19-21s19 7 19 21c0 16 4 22 4 30h-9c1-10 1-22-14-24s-15 14-14 24h-9c0-8 4-14 4-30z" fill="' + akSac + '"/>';
  else if (st === 'topuz') h += '<circle cx="50" cy="7" r="8" fill="' + akSac + '"/>';
  /* gövde ve kollar */
  h += '<path d="M36 40h28a6 6 0 0 1 6 6v18a4 4 0 0 1-4 4H34a4 4 0 0 1-4-4V46a6 6 0 0 1 6-6z" fill="url(#' + u + 'u)"/>';
  h += '<path d="M38 41h6l-3 27h-6z" fill="#fff" opacity=".16"/>';
  h += '<rect x="26" y="42" width="7.5" height="24" rx="3.7" fill="url(#' + u + 'u)"/><rect x="66.5" y="42" width="7.5" height="24" rx="3.7" fill="url(#' + u + 'u)"/>';
  h += '<circle cx="29.7" cy="68" r="4.6" fill="url(#' + u + 't)"/><circle cx="70.3" cy="68" r="4.6" fill="url(#' + u + 't)"/>';
  /* boyun ve baş */
  h += '<rect x="46" y="36" width="8" height="8" fill="' + imKoyu(ten) + '"/>';
  h += '<ellipse cx="50" cy="26" rx="16" ry="17.5" fill="url(#' + u + 't)"/>';
  h += '<ellipse cx="34.5" cy="27" rx="3.4" ry="4.6" fill="' + ten + '"/><ellipse cx="65.5" cy="27" rx="3.4" ry="4.6" fill="' + ten + '"/>';
  /* ön saç */
  if (st === 'kel') h += '<path d="M35 21c2-9 8-13 15-13s13 4 15 13c-9-5-21-5-30 0z" fill="' + akSac + '"/>';
  else h += '<path d="M34 25c0-12 7-18 16-18s16 6 16 18c0 2-1 4-2 4-1-7-5-11-10-11-7 0-9 5-17 5-2 0-3-2-3 2z" fill="' + akSac + '"/>';
  if (st === 'uzun') h += '<path d="M33 24c2-10 8-16 17-16s15 6 17 16c-2-4-7-7-10-5-6 4-16 3-24 5z" fill="' + akSac + '"/>';
  /* yüz */
  h += '<ellipse cx="44" cy="28" rx="2.5" ry="2.9" fill="#2b2016"/><ellipse cx="56" cy="28" rx="2.5" ry="2.9" fill="#2b2016"/>';
  h += '<circle cx="43.1" cy="27" r="1" fill="#fff"/><circle cx="55.1" cy="27" r="1" fill="#fff"/>';
  h += '<path d="M41 22.5c2-1.6 4.6-1.6 6.4 0M52.6 22.5c1.8-1.6 4.4-1.6 6.4 0" fill="none" stroke="' + imKoyu(akSac) + '" stroke-width="1.8" stroke-linecap="round"/>';
  h += '<circle cx="39" cy="32" r="3.6" fill="#f4a9a0" opacity=".45"/><circle cx="61" cy="32" r="3.6" fill="#f4a9a0" opacity=".45"/>';
  h += '<path d="M45 34.5c3 2.8 7 2.8 10 0" fill="none" stroke="#b9704f" stroke-width="2.2" stroke-linecap="round"/>';
  h += '<ellipse cx="42" cy="18" rx="7" ry="4" fill="#fff" opacity=".18"/>';
  if (o.gozluk) h += '<g fill="none" stroke="#45506b" stroke-width="2"><circle cx="44" cy="28" r="6.2"/><circle cx="56" cy="28" r="6.2"/><path d="M50.2 28h-.4M37.8 27h-3.4M62.2 27h3.4"/></g>';
  if (o.ek) h += o.ek;
  return h;
}
function imKoyu(c) { return imTon(c, -40); }
function imAcik(c) { return imTon(c, 26); }
function imTon(c, d) {
  const n = parseInt(c.slice(1), 16), f = function (v) { return Math.max(0, Math.min(255, v + d)); };
  return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
}
IM_CIZ.mother = function (u) { return imKisi(u, { sacTip: 'uzun', sac: '#5a3b1e', ust: '#e0417f', alt: '#7a2d52', etek: true }); };
IM_CIZ.father = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#2e2116', ust: '#3f6fb5', alt: '#2a3550' }); };
IM_CIZ.sister = function (u) { return imKisi(u, { sacTip: 'topuz', sac: '#6b4320', ust: '#ffd23f', alt: '#2bb673', etek: true }); };
IM_CIZ.brother = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#3b2a18', ust: '#2bb673', alt: '#3f6fb5' }); };
IM_CIZ.grandmother = function (u) { return imKisi(u, { sacTip: 'ak', ust: '#9b6fc4', alt: '#4b3368', etek: true, gozluk: true }); };
IM_CIZ.grandfather = function (u) { return imKisi(u, { sacTip: 'kel', sac: '#d7dce2', ust: '#8a9bb5', alt: '#4a5568', gozluk: true }); };
IM_CIZ.baby = function (u) { return '<defs>' + imR(u + 't', '#ffe0bd', '#f2c79a') + imG(u + 'u', '#9ee6c8', '#2bb673') + '</defs>' + imGolge(50, 92, 18, 4) +
  '<path d="M36 56h28a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8V64a8 8 0 0 1 8-8z" fill="url(#' + u + 'u)"/>' +
  '<circle cx="50" cy="36" r="22" fill="url(#' + u + 't)"/>' +
  '<path d="M32 28c4-12 32-12 36 0c-6-4-30-4-36 0z" fill="#c58b46"/>' +
  '<circle cx="42" cy="38" r="3" fill="#2b2016"/><circle cx="58" cy="38" r="3" fill="#2b2016"/>' +
  '<circle cx="41" cy="37" r="1.1" fill="#fff"/><circle cx="57" cy="37" r="1.1" fill="#fff"/>' +
  '<path d="M44 46c3 3 9 3 12 0" fill="none" stroke="#b9704f" stroke-width="2.4" stroke-linecap="round"/>' +
  '<circle cx="34" cy="44" r="4" fill="#f4a9a0" opacity=".6"/><circle cx="66" cy="44" r="4" fill="#f4a9a0" opacity=".6"/>'; };
IM_CIZ.teacher = function (u) { return imKisi(u, { sacTip: 'topuz', sac: '#3b2a18', ust: '#9b6fc4', alt: '#3a2a52', etek: true, gozluk: true,
  ek: '<rect x="68" y="56" width="18" height="13" rx="2" fill="#e2604f" transform="rotate(12 77 62)"/>' }); };
IM_CIZ.doctor = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#2e2116', ust: '#ffffff', alt: '#8a9bb5',
  ek: '<path d="M50 44v16M42 52h16" stroke="#e2604f" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M40 42c-2 12 8 18 10 18s12-6 10-18" fill="none" stroke="#45506b" stroke-width="2.4"/><circle cx="60" cy="62" r="3.4" fill="#45506b"/>' }); };
IM_CIZ.nurse = function (u) { return imKisi(u, { sacTip: 'topuz', sac: '#5a3b1e', ust: '#9ee6c8', alt: '#2f7f5f', etek: true,
  ek: '<rect x="42" y="8" width="16" height="10" rx="2" fill="#fff"/><path d="M50 10v6M47 13h6" stroke="#e2604f" stroke-width="2.4"/>' }); };
IM_CIZ.baker = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#3b2a18', ust: '#ffffff', alt: '#8a9bb5',
  ek: '<path d="M36 12c0-8 28-8 28 0 4 0 6 10-2 10H38c-8 0-6-10-2-10z" fill="#fff" stroke="#c3ccd8" stroke-width="1.6"/>' +
      '<ellipse cx="74" cy="60" rx="12" ry="7" fill="#c88f3e" transform="rotate(-18 74 60)"/>' }); };
IM_CIZ.firefighter = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#2e2116', ust: '#e0392b', alt: '#2a3550',
  ek: '<path d="M32 16c0-10 36-10 36 0 4 1 4 8-2 8H34c-6 0-6-7-2-8z" fill="#e0392b"/><rect x="44" y="6" width="12" height="8" rx="2" fill="#ffd23f"/>' +
      '<rect x="34" y="50" width="32" height="5" rx="2" fill="#ffd23f"/>' }); };
IM_CIZ.driver = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#3b2a18', ust: '#3f6fb5', alt: '#2a3550',
  ek: '<path d="M34 16h32c2 0 2 6 0 6H34c-2 0-2-6 0-6z" fill="#2a3550"/><path d="M30 22h40l-4 4H34z" fill="#1c2438"/>' }); };
IM_CIZ.farmer = function (u) { return imKisi(u, { sacTip: 'kisa', sac: '#6b4320', ust: '#2bb673', alt: '#8a5a2b',
  ek: '<path d="M26 20h48c0 4-10 6-24 6s-24-2-24-6z" fill="#d9ab63"/><path d="M38 20c0-10 24-10 24 0z" fill="#c58b46"/>' }); };
IM_CIZ.vet = function (u) { return imKisi(u, { sacTip: 'uzun', sac: '#2e2116', ust: '#ffffff', alt: '#2f7f5f',
  ek: '<circle cx="70" cy="60" r="8" fill="#e8903a"/><circle cx="66" cy="56" r="2.6" fill="#c07522"/><circle cx="74" cy="56" r="2.6" fill="#c07522"/>' }); };
