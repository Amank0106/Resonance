"use strict";

// Set this to your production API URL, or "" for same-origin FastAPI routes.
const API_BASE_URL = "";
const RESULT_LIMIT = 10;
const $ = selector => document.querySelector(selector);
function openSpotify(title, artist) {
  const query = encodeURIComponent(`${title} ${artist}`.trim());
  window.open(`https://open.spotify.com/search/${query}`, "_blank", "noopener,noreferrer");
}

// ---------- Original sleeve illustrations ----------

// A string seed makes "0007" and "7" independent records. No IDs are printed.
function seededRandom(seed) {
  let state = 2166136261;
  for (const character of seed) {
    state = Math.imul(state ^ character.codePointAt(0), 16777619);
  }
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function repeat(count, draw) {
  return Array.from({ length: count }, (_, i) => draw(i)).join("");
}

// Only illustration geometry and our own colours go into SVG markup.
// All song metadata is assigned to text nodes separately.
function svgArt(size, artwork) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" aria-hidden="true">${artwork}</svg>`;
}

// Build a craggy ridge from a few height samples with finer and finer detail.
function ridge(heights, roughness, random, width) {
  let points = heights;
  while (points.length < width) {
    const next = [];
    for (let i = 1; i < points.length; i++) {
      next.push(points[i - 1], (points[i - 1] + points[i]) / 2 + (random() - .5) * roughness);
    }
    next.push(points[points.length - 1]);
    points = next;
    roughness *= .63;
  }
  return points.map((height, i) => `${(i * width / (points.length - 1)).toFixed(1)},${height.toFixed(1)}`).join(" ");
}

function drawLandingSleeve() {
  const random = seededRandom("Resonance • dusk");
  const n = max => Math.floor(random() * max);
  const layers = [
    ["#c89765", [291, 348, 376, 407, 430, 398, 353, 326, 266], 38],
    ["#988872", [335, 350, 412, 434, 472, 418, 406, 361, 312], 52],
    ["#6b7e7b", [271, 362, 382, 463, 496, 458, 428, 389, 325], 37],
    ["#42676b", [326, 383, 443, 470, 512, 473, 458, 392, 364], 39],
    ["#254d54", [384, 409, 461, 500, 520, 499, 470, 419, 391], 33],
    ["#132f35", [373, 450, 488, 511, 535, 519, 490, 448, 423], 25]
  ];
  const mountains = layers.map(([color, heights, amount]) =>
    `<polygon points="0,552 ${ridge(heights, amount, random, 800)} 800,552" fill="${color}"/>`
  ).join("");

  // Horizontal fragments of light give the lake a broken, printed reflection.
  const water = repeat(1700, () => {
    const depth = random();
    const x = n(800);
    const light = Math.abs(x - 414) < 29 + depth * 90 * random();
    const ink = light ? ["#fae6b8", "#ffc67e", "#f0713d"] : ["#133238", "#28555b", "#95a69a"];
    return `<path d="M${x} ${535 + Math.round(depth * 266)}h${3 + n(29 + 64 * depth)}" stroke="${ink[n(3)]}" stroke-width="${1 + n(2 + depth * 4)}" opacity=".${2 + n(7)}"/>`;
  });
  const haze = repeat(13, i => {
    const y = 240 + n(155);
    const x = i % 2 ? n(210) - 135 : 512 + n(220);
    return `<path d="M${x} ${y}l${n(124)} -${n(6)}h${n(120)}l${n(95)} 3z" fill="#f9e1b5" opacity=".${3 + n(5)}"/>`;
  });
  const birds = [[132, 214, 1], [182, 229, .72], [205, 194, .86], [226, 216, .53], [250, 183, .48]];
  const flock = birds.map(([x,y,s]) =>
    `<path transform="translate(${x} ${y}) scale(${s}) rotate(${n(27)-17})" d="M-17-6Q-6-7 0 0Q6-8 18-6Q7-4 0 5Q-8-3-17-6" fill="#212621"/>`
  ).join("");
  const wear = repeat(1100, () => {
    const edge = n(4);
    const inset = n(9 * random());
    const x = edge < 2 ? n(800) : (edge === 2 ? inset : 800 - inset);
    const y = edge > 1 ? n(800) : (edge === 0 ? inset : 800 - inset);
    return `M${x} ${y}h${n(5)+1}v${n(3)+1}h-4Z`;
  });

  const artwork = svgArt(800, `
    <defs>
      <linearGradient id="sky" x2="0" y2="1">
        <stop stop-color="#eadcbd"/><stop offset="1" stop-color="#f5c88c"/>
      </linearGradient>
      <linearGradient id="water" x2="0" y2="1">
        <stop stop-color="#f4cd91"/><stop offset=".25" stop-color="#688281"/>
        <stop offset="1" stop-color="#163d43"/>
      </linearGradient>
      <filter id="fibre" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".41" numOctaves="3" stitchTiles="stitch"/>
        <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0.68 0"/>
      </filter>
    </defs>
    <path fill="url(#sky)" d="M0 0h800v800H0z"/>
    <circle cx="444" cy="337" r="231" fill="#e95325"/>
    ${haze}${mountains}
    <path fill="url(#water)" d="M0 534h800v266H0z"/>
    <path fill="#ec733c" d="M418 534h46l74 266H303z" opacity=".32"/>
    ${water}
    <polygon fill="#122e34" points="0,522 378,534 0,596"/>
    <polygon fill="#15343a" points="800,524 511,534 800,580"/>
    <polygon fill="#112b2c" points="0,800 ${ridge([546,567,622,652,691,768,850,900,900], 23, random, 800)} 800,800"/>
    <polygon fill="#0d2023" points="0,800 ${ridge([840,827,803,786,735,672,652,571,501], 33, random, 800)} 800,800"/>
    <polygon fill="#091b1d" points="0,800 ${ridge([604,641,671,759,780,813,802,813,820], 32, random, 800)} 800,800"/>
    ${flock}
    <g transform="translate(669 38)" fill="#2e322d">
      <circle cx="0" cy="0" r="9" fill="none" stroke="#2e322d" stroke-width="2"/>
      <circle cx="10" cy="0" r="9" fill="none" stroke="#2e322d" stroke-width="2"/>
      <text x="29" y="5" font-family="Arial,sans-serif" font-size="14" font-weight="bold" letter-spacing="2">STEREO</text>
    </g>
    <path fill="#f6e8ce" opacity=".48" d="${wear}"/>
    <path filter="url(#fibre)" opacity=".48" d="M0 0h800v800H0z" style="mix-blend-mode:multiply"/>
  `);
  const cover = new Image();
  cover.alt = "";
  cover.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(artwork);
  $("#hero-cover").append(cover);
}

function drawSoundLines() {
  $("#sound-lines").innerHTML = repeat(28, i => `<path d="M-12 ${44 + i*3.9}
    C230 ${55 + i*6.5} 285 ${245-i*2.9} 566 ${158+i*1.5}
    S915 ${53+i*5} 1120 ${135-i*1.3} S1380 ${69-i*2} 1470 ${16+i*5}"/>`);
}

drawLandingSleeve();
drawSoundLines();

// Paper, dark ink, highlight, midtone, light shade.
const palettes = [
  ["#eadcc1", "#142b32", "#e55a31", "#3f7176", "#f4bd6c"],
  ["#efdfba", "#26271f", "#c9492f", "#6a7541", "#df9736"],
  ["#d7dfd4", "#112f37", "#fab74c", "#477a91", "#91b5ae"],
  ["#ecceaa", "#3a1d25", "#e6794c", "#963544", "#e8aa91"],
  ["#f2d99e", "#28291e", "#cf6336", "#60755e", "#b7b363"],
  ["#dfdad0", "#232727", "#cf4935", "#636a70", "#a1a196"],
  ["#f2e2c7", "#143434", "#df9952", "#28756a", "#95bca1"],
  ["#f1d8c3", "#181f2d", "#cf694b", "#375471", "#a4b8c0"],
  ["#eee6d4", "#3a2220", "#d9992e", "#a53e2f", "#df9365"],
  ["#e4d7bb", "#1d2421", "#db9e60", "#677665", "#b7c2a1"]
];

function generateAlbumArtwork(id) {
  const random = seededRandom(id);
  const n = max => Math.floor(random() * max);
  const choose = list => list[n(list.length)];
  const [paper, ink, hot, mid, soft] = choose(palettes);
  const family = n(10);
  const x = 90 + n(120);
  const y = 75 + n(75);
  const angle = choose([-35, -20, 0, 15, 30, 45]);
  const circle = (cx, cy, r, color) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`;
  const rect = (a, b, w, h, c) => `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="${c}"/>`;
  let design;

  switch (family) {
    case 0: { // Modular Bauhaus stamp tiles
      const side = 2 + n(3);
      design = repeat(side * side, i => {
        const a = choose([hot, ink, mid, soft]);
        const b = choose([ink, paper, mid].filter(c => c !== a));
        const shape = choose([circle(50,50,50,b), `<path d="M0 0h100A100 100 0 0 1 0 100Z" fill="${b}"/>`,
          `<path d="M0 0L100 100H0Z" fill="${b}"/>`]);
        return `<g transform="translate(15 15) scale(${2.7/side}) translate(${(i%side)*100} ${Math.floor(i/side)*100}) rotate(${n(4)*90} 50 50)">${rect(0,0,100,100,a)}${shape}</g>`;
      });
      break;
    }
    case 1: { // Off-centre circular op art
      design = rect(0,0,300,300,ink) + repeat(23, i =>
        circle(x, y+36, 235-i*10, i%2 ? ink : (i < 12 ? soft : hot))
      ) + circle(x, y+36, 15, paper);
      break;
    }
    case 2: { // Layered screen-printed mountains
      design = rect(0,0,300,300,soft) + circle(x,y-5,46+n(47),hot);
      for (const [i, color] of [paper, mid, ink].entries()) {
        const peaks = Array.from({length: 7}, () => 96 + n(68) + i*44);
        design += `<polygon points="0,300 ${ridge(peaks,42,random,300)} 300,300" fill="${color}"/>`;
      }
      break;
    }
    case 3: { // Intersecting sound waves
      const pitch = 36 + n(60);
      design = rect(0,0,300,300,ink) + circle(x,y,60,hot) + repeat(42, i =>
        `<path d="M-5 ${125+i*3} C80 ${i*pitch/14-60} 210 ${310+i} 306 ${65+4*i}" stroke="${i<26?paper:soft}" stroke-width="1.1" fill="none"/>`
      );
      break;
    }
    case 4: { // Overprinted floating shapes
      design = rect(0,0,300,300,soft) + circle(x,y,84,hot) +
        `<g transform="rotate(${angle} 150 150)">
          <path d="M-30 250Q68 40 137 130T330 30V330H0Z" fill="${mid}"/>
          <path d="M-50 80Q130 350 235 158T400 240V400H-50Z" fill="${ink}"/>
          ${repeat(14, i => `<ellipse cx="${x-28}" cy="150" rx="${10+i*5}" ry="${35+i*5}" fill="none" stroke="${paper}" stroke-width="1.6"/>`)}
        </g>`;
      break;
    }
    case 5: { // A typographic study of record sides
      const letter = choose(["a", "b", "r"]);
      design = rect(0,0,300,300,hot) + rect(0,0,300,21,ink) + rect(0,23,300,3,ink) +
        `<g font-family="Arial,sans-serif" font-size="325" font-weight="bold" text-anchor="middle" transform="rotate(${angle} 150 150)">
          ${repeat(4, i => `<text x="${164-i*11}" y="${273-i*11}" fill="${[paper,mid,soft,ink][i]}">${letter}</text>`)}
        </g>`;
      break;
    }
    case 6: { // Halftone over a cut-paper portrait in profile
      design = rect(0,0,300,300,mid) + circle(x,y,95,soft) +
        `<defs><pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">${circle(2,2,1.4,ink)}</pattern></defs>
        <g transform="translate(${n(60)-30} 0)">
          <path d="M0 310Q110 238 81 194C-42 3 251-34 237 114L258 150 237 156Q242 210 184 201L232 310Z" fill="${ink}"/>
          <path d="M0 310Q210 198 164 134C86 11 224-30 237 114L258 150 237 156Q242 210 184 201L232 310Z" fill="url(#dots)" stroke="${paper}" stroke-width="2"/>
          ${circle(110,170,52,hot)}${circle(110,170,39,"url(#dots)")}
        </g>`;
      break;
    }
    case 7: { // Grainy monochrome night skyline
      design = rect(0,0,300,300,ink) + circle(x,y,60+n(42),paper);
      for (const [i, color] of [mid,ink].entries()) {
        design += repeat(35, j => {
          const top = 70 + n(126) + i * 72;
          return rect(j*9,top,13,300,color) + rect(j*9+3,top+4,3,5,paper);
        });
      }
      design = `<g style="filter:grayscale(1)">${design}</g>`;
      break;
    }
    case 8: { // Sunset over a striped horizon
      design = rect(0,0,300,300,mid) + circle(x,139,98,hot) + rect(0,150,300,150,ink) +
        repeat(17, i => rect(0,150+i*9,300,7-i*.35,mid) +
          rect(x-90+i*4,150+i*9,180-i*8,7-i*.35,i<7 ? hot : soft));
      break;
    }
    default: { // Bent bands of colour
      const bands = [hot, soft, ink, mid];
      design = `<g transform="rotate(${angle} 150 150) translate(${n(62)-31} 0)">
        ${repeat(9, i => `<path d="M${18+i*14} 380V140a${132-14*i} ${132-14*i} 0 0 1 ${264-28*i} 0v240" fill="none" stroke="${bands[i%4]}" stroke-width="13"/>`)}
      </g>`;
    }
  }
  // Vary the print registration a little, even for two similar designs.
  const scale = (1 + random() * .064).toFixed(4);
  const shift = (150 * (1 - scale)).toFixed(2);
  return svgArt(300, rect(0,0,300,300,paper) +
    `<g transform="translate(${shift} ${shift}) scale(${scale})">${design}</g>`);
}

// A real artwork URL can be supplied here later without changing any view.
function createSleeve(song, artworkURL = "") {
  const sleeve = document.createElement("span");
  sleeve.className = "sleeve";
  sleeve.setAttribute("aria-hidden", "true");
  const image = new Image();
  image.alt = "";
  const illustration = () => {
    image.onerror = null;
    image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(generateAlbumArtwork(song.id));
  };
  if (artworkURL) {
    image.onerror = illustration;
    image.src = artworkURL;
  } else {
    illustration();
  }
  sleeve.append(image);
  return sleeve;
}

// ---------- FastAPI ----------

function normalizeSong(item) {
  if (!item || (typeof item.id !== "string" && !Number.isSafeInteger(item.id))) return null;
  const id = String(item.id).trim();
  if (!id) return null;
  return {
    id,
    title: typeof item.title === "string" && item.title.trim() || "Untitled song",
    artists: typeof item.artists === "string" && item.artists.trim() || "Unknown artist"
  };
}

function apiURL(path, parameters) {
  const base = API_BASE_URL.replace(/\/+$/, "");
  return `${base}${path}?${new URLSearchParams(parameters)}`;
}

async function requestSongs(path, parameters, controller) {
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(apiURL(path, parameters), { signal: controller.signal });
    if (!response.ok) {
      const error = new Error("Request failed");
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("Unexpected response");
    const songs = data.map(normalizeSong).filter(Boolean);
    if (data.length && !songs.length) throw new Error("Missing song IDs");
    return songs;
  } catch (error) {
    if (timedOut) throw new Error("Timeout");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function errorMessage(error, picking = false) {
  if (error.message === "Timeout") return "That took too long. Please try again.";
  if (error instanceof TypeError) return "Can’t reach the music server.";
  if (picking && [400, 404, 422].includes(error.status)) {
    return "This song isn’t available. Try another song.";
  }
  if (error.status === 429) return "Too many requests. Try again in a moment.";
  return picking ? "Couldn’t load recommendations." : "Couldn’t search for songs.";
}

function showNotice(container, message, onRetry) {
  container.textContent = message;
  if (onRetry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "retry";
    button.textContent = "Try again";
    button.addEventListener("click", onRetry);
    container.append(button);
  }
  container.hidden = false;
  $("#announcer").textContent = message;
}

function fillMetadata(element, song) {
  element.querySelector(".title").textContent = song.title;
  element.querySelector(".artist").textContent = song.artists;
  element.title = `${song.title} — ${song.artists}`;
}

function songRow(song, tag) {
  const row = document.createElement(tag);
  row.className = "song-row";
  row.append(createSleeve(song), $("#row").content.cloneNode(true));
  fillMetadata(row, song);
  row.addEventListener("click", () => selectSong(song));
  return row;
}

// ---------- Song search ----------

const searchBox = $("#search");
const input = $("#query");
const panel = $("#search-panel");
const matches = $("#matches");
const searchNotice = $("#search-notice");
const clearButton = $("#clear");
let searchTimer;
let searchRequest = null;
let results = [];
let activeIndex = -1;

function setSearchLoading(loading) {
  $("#spinner").hidden = !loading;
  matches.setAttribute("aria-busy", String(loading));
}

function closeSearch(keepSpace = false) {
  clearTimeout(searchTimer);
  searchRequest?.abort();
  searchRequest = null;
  setSearchLoading(false);
  results = [];
  activeIndex = -1;
  panel.hidden = true;
  if (!keepSpace) searchBox.style.removeProperty("--reserve");
  matches.replaceChildren();
  searchNotice.hidden = true;
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  $("#announcer").textContent = "";
}

// VisualViewport accounts for a phone's on-screen keyboard.
function fitSearchPanel(allowScroll = false) {
  if (panel.hidden) return;
  const viewport = window.visualViewport;
  const bottom = viewport ? viewport.height + viewport.offsetTop : window.innerHeight;
  const field = searchBox.getBoundingClientRect();
  let room = bottom - field.bottom - 16;
  if (allowScroll && room < Math.min(175, panel.scrollHeight)) {
    const height = viewport?.height ?? window.innerHeight;
    const needed = Math.min(panel.scrollHeight + 2, 325, height - field.height - 32);
    if (room < needed) {
      searchBox.style.setProperty("--reserve", `${needed + 20}px`);
      window.scrollBy({ top: Math.ceil(needed - room), behavior: "instant" });
      room = bottom - searchBox.getBoundingClientRect().bottom - 16;
    }
  }
  panel.style.setProperty("--space", `${Math.max(0, Math.floor(room))}px`);
}

function openSearchPanel() {
  panel.hidden = false;
  panel.scrollTop = 0;
  input.setAttribute("aria-expanded", String(results.length > 0));
  fitSearchPanel(true);
}

function renderSearchResults(songs) {
  results = songs.slice(0, 5);
  matches.replaceChildren();
  activeIndex = -1;
  input.removeAttribute("aria-activedescendant");
  searchNotice.hidden = true;
  if (!results.length) {
    showNotice(searchNotice, "No matching records found. Try another song.");
  } else {
    results.forEach((song, index) => {
      const row = songRow(song, "li");
      row.id = `match-${index}`;
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", "false");
      // Keep focus on the combobox while the pointer selects an option.
      row.addEventListener("mousedown", event => event.preventDefault());
      matches.append(row);
    });
    $("#announcer").textContent = `${results.length} ${results.length === 1 ? "match" : "matches"}. Use arrow keys to choose a song.`;
  }
  openSearchPanel();
}

async function searchSongs(query) {
  const request = new AbortController();
  searchRequest = request;
  setSearchLoading(true);
  try {
    const songs = await requestSongs("/search", { query }, request);
    if (request === searchRequest) renderSearchResults(songs);
  } catch (error) {
    if (request !== searchRequest) return;
    showNotice(searchNotice, errorMessage(error), () => {
      input.focus();
      scheduleSearch(0);
    });
    openSearchPanel();
  } finally {
    if (request === searchRequest) {
      searchRequest = null;
      setSearchLoading(false);
    }
  }
}

function scheduleSearch(delay = 400) {
  const query = input.value.trim();
  const canSearch = Array.from(query).length >= 2;
  closeSearch(canSearch);
  clearButton.hidden = !input.value;
  if (!canSearch) return;
  searchTimer = setTimeout(() => searchSongs(query), delay);
}

function clearSearch() {
  input.value = "";
  clearButton.hidden = true;
  closeSearch();
}

function highlight(index) {
  const options = matches.children;
  if (activeIndex >= 0) options[activeIndex].setAttribute("aria-selected", "false");
  activeIndex = index;
  const option = options[index];
  option.setAttribute("aria-selected", "true");
  input.setAttribute("aria-activedescendant", option.id);
  const top = option.offsetTop;
  const bottom = top + option.offsetHeight;
  if (top < panel.scrollTop) panel.scrollTop = top;
  if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
}

input.addEventListener("input", event => {
  if (event.isComposing) closeSearch();
  else scheduleSearch();
});
input.addEventListener("compositionend", () => scheduleSearch());
input.addEventListener("click", () => {
  if (panel.hidden && !searchRequest && input.value) scheduleSearch();
});
input.addEventListener("keydown", event => {
  if (event.isComposing) return;
  const { key } = event;
  if (key === "ArrowDown" || key === "ArrowUp") {
    if (!input.value) return;
    event.preventDefault();
    if (!results.length) {
      if (!searchRequest && panel.hidden) scheduleSearch(0);
      return;
    }
    const down = key === "ArrowDown";
    if (activeIndex < 0) highlight(down ? 0 : results.length - 1);
    else highlight((activeIndex + (down ? 1 : -1) + results.length) % results.length);
  } else if (key === "Enter") {
    event.preventDefault();
    if (activeIndex >= 0) selectSong(results[activeIndex]);
    else if (results.length === 1) selectSong(results[0]);
    else if (!results.length && !searchRequest) scheduleSearch(0);
  }
});

clearButton.addEventListener("click", () => {
  clearSearch();
  input.focus();
});
$(".search-field").addEventListener("click", event => {
  if (!input.contains(event.target)) input.focus();
});
window.addEventListener("resize", () => fitSearchPanel(true));
window.addEventListener("scroll", () => fitSearchPanel(), { passive: true });
window.visualViewport?.addEventListener("resize", () => fitSearchPanel(true));
window.visualViewport?.addEventListener("scroll", () => fitSearchPanel());

// ---------- Discovery history ----------

const historyButton = $("#history-button");
const recentPanel = $("#recent-panel");
const historyKey = "resonance.recent.v1";
const previousSongs = [];
let currentSong = null;
let recent = loadRecent();

function loadRecent() {
  try {
    const saved = JSON.parse(localStorage.getItem(historyKey) || "[]");
    return saved.map(normalizeSong).filter(Boolean).slice(0, 5);
  } catch {
    return []; // Storage may be restricted in a private tab.
  }
}

function rememberSong(song, goingBack, fromLink) {
  if (!goingBack && currentSong && currentSong.id !== song.id) {
    previousSongs.push(currentSong);
    if (previousSongs.length > 20) previousSongs.shift();
  }
  currentSong = song;
  $("#previous").hidden = previousSongs.length === 0;
  // Wait for the API to accept a shared ID before saving it to recent picks.
  if (!fromLink) saveRecentSong(song);
}

function saveRecentSong(song) {
  if (!song.title || !song.artists) return;
  recent = [song, ...recent.filter(item => item.id !== song.id)].slice(0, 5);
  try {
    localStorage.setItem(historyKey, JSON.stringify(recent));
  } catch {
    // In-memory history remains available for the rest of the session.
  }
}

function closeHistory() {
  historyButton.setAttribute("aria-expanded", "false");
  recentPanel.hidden = true;
}

historyButton.addEventListener("click", () => {
  if (!recentPanel.hidden) return closeHistory();
  closeSearch();
  recentPanel.replaceChildren();
  if (recent.length) {
    for (const song of recent) {
      const row = songRow(song, "button");
      row.type = "button";
      recentPanel.append(row);
    }
  } else {
    const hint = document.createElement("p");
    hint.textContent = "Your last five picks will appear here.";
    recentPanel.append(hint);
  }
  historyButton.setAttribute("aria-expanded", "true");
  recentPanel.hidden = false;
});

$("#previous").addEventListener("click", () => {
  if (previousSongs.length) selectSong(previousSongs.pop(), true);
});

// ---------- Share the current record ----------

const shareButton = $("#share");
const shareLabel = $("#share-label");
const copyDialog = $("#copy-dialog");
const copyURL = $("#copy-url");
let shareTimer;
let shareAttempt = 0;

function setShareFeedback(copied = false) {
  clearTimeout(shareTimer);
  shareButton.classList.toggle("copied", copied);
  shareLabel.textContent = copied ? "Link copied!" : "Share";
  if (copied) shareTimer = setTimeout(() => setShareFeedback(), 2000);
}

function resetShare() {
  shareAttempt++;
  setShareFeedback();
  if (copyDialog.open) copyDialog.close();
}

// The recommendation endpoint returns the neighbours, not the pick's metadata.
// Use the existing home link so shared URLs follow the deployed origin and path.
function songURL(song) {
  const url = new URL($("#home").href);
  url.searchParams.set("song", song.id);
  if (song.title) url.searchParams.set("title", song.title);
  if (song.artists) url.searchParams.set("artist", song.artists);
  return url;
}

function syncSongURL(song) {
  const url = new URL(location.href);
  for (const key of ["song", "title", "artist", "artists"]) url.searchParams.delete(key);
  if (song) {
    for (const [key, value] of songURL(song).searchParams) url.searchParams.set(key, value);
  }
  if (url.href !== location.href) history.replaceState(history.state, "", url.href);
}

async function shareSong() {
  const song = currentSong;
  if (!song) return;
  const attempt = ++shareAttempt;
  const link = songURL(song).href;
  const description = song.title
    ? song.title + (song.artists ? " by " + song.artists : "")
    : "this song";
  const data = {
    title: "Resonance",
    text: `Discover songs like ${description} on Resonance.`,
    url: link
  };

  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return;
    } catch (error) {
      // Cancelling the system share sheet should never change the clipboard.
      if (error.name === "AbortError" || attempt !== shareAttempt) return;
    }
  }

  try {
    await navigator.clipboard.writeText(link);
    if (attempt === shareAttempt) setShareFeedback(true);
  } catch {
    if (attempt !== shareAttempt) return;
    if (typeof copyDialog.showModal !== "function") {
      window.prompt("Copy this song link", link);
      return;
    }
    copyURL.value = link;
    copyDialog.showModal();
    copyURL.select();
  }
}

shareButton.addEventListener("click", shareSong);
copyURL.addEventListener("click", () => copyURL.select());
$("#pick-spotify").addEventListener("click", () => {
  if (currentSong?.title) openSpotify(currentSong.title, currentSong.artists);
});

function invalidSharedSong() {
  returnHome();
  focusSearch();
  showNotice(searchNotice, "This song link isn’t available. Search for another song.");
  openSearchPanel();
}

function openSharedSong() {
  const params = new URLSearchParams(location.search);
  if (!params.has("song")) return;
  const id = params.get("song").trim();
  // Keep leading zeros. FastAPI checks that the ID exists in the catalogue.
  if (params.getAll("song").length !== 1 || !id || /[\s\u0000-\u001f\u007f]/u.test(id)) {
    invalidSharedSong();
    return;
  }
  const known = recent.find(song => song.id === id);
  const title = known?.title || params.get("title")?.trim() || "";
  const artists = known?.artists || params.get("artist")?.trim() || params.get("artists")?.trim() || "";
  selectSong({ id, title, artists }, false, true);
}

// ---------- Selection and recommendations ----------

const gallery = $("#gallery");
const summary = $("#summary");
const feedback = $("#feedback");
let recommendationRequest = null;

function animateIn(element) {
  element.classList.remove("enter");
  // Restart the transition even on consecutive selections.
  void element.offsetWidth;
  element.classList.add("enter");
}

function setRecommendationsLoading() {
  gallery.setAttribute("aria-busy", "true");
  summary.textContent = "Finding similar songs…";
  feedback.hidden = true;
  gallery.replaceChildren();
  for (let i = 0; i < RESULT_LIMIT; i++) {
    const skeleton = document.createElement("li");
    skeleton.className = "skeleton";
    skeleton.setAttribute("aria-hidden", "true");
    gallery.append(skeleton);
  }
}

function renderRecommendations(songs) {
  gallery.replaceChildren();
  feedback.hidden = true;
  const picks = songs.slice(0, RESULT_LIMIT);
  summary.textContent = picks.length
    ? `${picks.length} ${picks.length === 1 ? "song" : "songs"} inspired by your pick.`
    : "No similar songs found. Try another song.";

  for (const song of picks) {
    const card = $("#record").content.cloneNode(true);
    const button = card.querySelector(".album");
    fillMetadata(button, song);
    button.setAttribute("aria-label", `Find similar songs to ${song.title} by ${song.artists}`);
    button.querySelector(".jacket").append(createSleeve(song));
    button.addEventListener("click", () => selectSong(song));
    const spotifyBtn = card.querySelector(".spotify-btn");
    spotifyBtn?.addEventListener("click", () => {
      openSpotify(song.title, song.artists);
    });
    gallery.append(card);
  }
  gallery.setAttribute("aria-busy", "false");
  animateIn(gallery);
}

async function fetchRecommendations(song, fromLink = false) {
  recommendationRequest?.abort();
  const request = new AbortController();
  recommendationRequest = request;
  setRecommendationsLoading();

  try {
    const songs = await requestSongs("/recommendation", { song_id: song.id, k: RESULT_LIMIT }, request);
    if (request !== recommendationRequest) return;
    if (fromLink) saveRecentSong(song);
    renderRecommendations(songs);
  } catch (error) {
    if (request !== recommendationRequest) return;
    gallery.replaceChildren();
    gallery.setAttribute("aria-busy", "false");
    if (fromLink && [400, 404, 422].includes(error.status)) {
      invalidSharedSong();
      return;
    }
    summary.textContent = "";
    const retry = () => {
      $("#picked-title").focus({preventScroll: true});
      fetchRecommendations(song, fromLink);
    };
    showNotice(feedback, errorMessage(error, true), retry);
  } finally {
    if (request === recommendationRequest) recommendationRequest = null;
  }
}

function showPick(song) {
  $("#start").hidden = true;
  $("#discovery").hidden = false;
  document.body.classList.add("exploring");
  $("#compact-search").append(searchBox);
  $("#pick-cover").replaceChildren(createSleeve(song));
  $("#picked-title").textContent = song.title || "Shared song";
  $("#picked-artist").textContent = song.artists;
  $("#pick-spotify").hidden = !song.title;
  const heading = [song.title || "Shared song", song.artists].filter(Boolean).join(" — ");
  document.title = `${heading} · Resonance`;
  animateIn($(".pick"));
  $("#picked-title").focus({preventScroll: true});
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
}

function selectSong(song, goingBack = false, fromLink = false) {
  closeHistory();
  clearSearch();
  resetShare();
  rememberSong(song, goingBack, fromLink);
  syncSongURL(song);
  const firstPick = !$("#start").hidden;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (firstPick && !fromLink && document.startViewTransition && !reduce) {
    document.startViewTransition(() => {
      if (currentSong === song) showPick(song);
    });
  } else {
    showPick(song);
  }
  fetchRecommendations(song, fromLink);
}

function focusSearch() {
  closeHistory();
  input.focus();
  input.select();
  if (input.value && panel.hidden && !searchRequest) scheduleSearch();
}

$("#change").addEventListener("click", focusSearch);
$("#home").addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  returnHome();
});

function returnHome() {
  resetShare();
  syncSongURL(null);
  closeHistory();
  clearSearch();
  recommendationRequest?.abort();
  recommendationRequest = null;
  currentSong = null;
  previousSongs.length = 0;
  document.body.classList.remove("exploring");
  $("#landing-search").append(searchBox);
  $("#discovery").hidden = true;
  $("#start").hidden = false;
  document.title = "Resonance — Music Discovery";
  window.scrollTo(0, 0);
  animateIn($(".hero"));
}

function closeOutside(event) {
  if (!searchBox.contains(event.target)) closeSearch();
  if (!$("#history").contains(event.target)) closeHistory();
}

document.addEventListener("pointerdown", closeOutside);
document.addEventListener("focusin", closeOutside);
document.addEventListener("keydown", event => {
  if (event.isComposing || copyDialog.open) return;
  if (event.key === "Escape") {
    if (!recentPanel.hidden) {
      closeHistory();
      historyButton.focus();
    } else if (searchBox.contains(event.target)) {
      closeSearch();
      input.focus();
    }
  }
  if (event.key === "/" && event.target !== input && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    focusSearch();
  }
});

openSharedSong();
