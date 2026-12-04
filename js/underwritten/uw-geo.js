/**
 * Location rules for underwritten.html (Teton Valley, ID), the same as the Python
 * pipeline (../notebooks/market_common.py and scripts/build_underwritten.py):
 *  - distance to town: straight line to the nearer main-street centre (Driggs or
 *    Victor) on market_common's local km projection (kept in the field the shared
 *    code calls beachKm);
 *  - setting: In town inside the Driggs, Victor or Tetonia city limits (US Census
 *    TIGER/Line rings, even-odd rule: holes are county islands), else Edge of town
 *    within 1.5 km of those limits, else Countryside. A setting chosen on the card wins;
 *  - distance to Grand Targhee: nearest point of the ski area's OSM outline;
 *  - area: the nearest Airbnb listing's (one of the five clusters; checked
 *    leave-one-out by the build); the "zone" Match by location keeps to is the area;
 *  - Zillow address from the URL slug.
 * Runs in the browser (window.UWGeo) and in Node; tests/test_underwritten.mjs checks it
 * against the build on every point of tests/fixtures/place_check.json.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.UWGeo = factory();
})(typeof self !== "undefined" ? self : this, function () {
  const COS = Math.cos((43.72 * Math.PI) / 180);
  const xy = (lat, lng) => [(lng + 111.12) * 111 * COS, (lat - 43.72) * 111];  // market_common._xy
  const EDGE_LOC = "Edge of town";
  const CITIES = ["Driggs", "Victor", "Tetonia", "Felt", "Alta", "Swan Valley", "Irwin"];
  // The settings a card can set, and the setting each one means (the key the shared code calls "waterfront").
  const WATERFRONT_LOC = { Town: "In town", Edge: EDGE_LOC, Country: "Countryside" };
  const LOC_KEY = { "In town": "Town", [EDGE_LOC]: "Edge", Countryside: "Country" };

  let rings = null, ringsXY = null, towns = null, edgeKm = 1.5, ski = null, pts = null;
  function init(geo, listings) {
    rings = geo.city.rings;
    ringsXY = rings.map((r) => r.map((p) => xy(p[0], p[1])));
    towns = geo.towns.map((t) => xy(t.lat, t.lng));
    edgeKm = geo.edge.km;
    ski = geo.ski.ring.map((p) => xy(p[0], p[1]));
    pts = listings.map((l) => ({ xy: xy(l.lat, l.lng), area: l.area }));
  }

  // Even-odd over every ring, the same arithmetic as market_common.in_city.
  function inCity(lat, lng) {
    let inside = false;
    for (const r of rings) {
      for (let i = 0; i < r.length; i++) {
        const a = r[i][0], b = r[i][1], j = (i + 1) % r.length, c = r[j][0], d = r[j][1];
        if ((a > lat) !== (c > lat) && lng < ((d - b) * (lat - a)) / (c - a + 1e-300) + b) inside = !inside;
      }
    }
    return inside;
  }
  // km to the nearer main-street centre (Driggs or Victor), as market_common.downtown_km.
  function downtownKm(lat, lng) { const [x, y] = xy(lat, lng); return Math.min(...towns.map((t) => Math.hypot(x - t[0], y - t[1]))); }
  // km to the nearest edge of any town's limits (segment distance, consecutive ring points), as market_common.limits_km.
  function limitsKm(lat, lng) {
    const [x, y] = xy(lat, lng);
    let best = Infinity;
    for (const r of ringsXY) {
      for (let i = 0; i + 1 < r.length; i++) {
        const ax = r[i][0], ay = r[i][1], bx = r[i + 1][0] - ax, by = r[i + 1][1] - ay;
        const t = Math.min(1, Math.max(0, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by + 1e-12)));
        const d = Math.hypot(x - (ax + t * bx), y - (ay + t * by));
        if (d < best) best = d;
      }
    }
    return best;
  }
  function snowKm(lat, lng) {
    const [x, y] = xy(lat, lng);
    let best = Infinity;
    for (const q of ski) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) best = d; }
    return Math.sqrt(best);
  }

  function areaOf(lat, lng) {
    const [x, y] = xy(lat, lng);
    let best = null, bestD = Infinity;
    pts.forEach((p) => {
      const d = (p.xy[0] - x) ** 2 + (p.xy[1] - y) ** 2;
      if (d < bestD) { bestD = d; best = p.area; }
    });
    return best;
  }

  /** waterfront (= setting key): "Town" | "Edge" | "Country" | null (null = from the pin). */
  function classify(lat, lng, notesText, waterfront) {
    const km = downtownKm(lat, lng), city = inCity(lat, lng), area = areaOf(lat, lng);
    const auto = city ? "In town" : limitsKm(lat, lng) <= edgeKm ? EDGE_LOC : "Countryside";
    const loc = waterfront && WATERFRONT_LOC[waterfront] ? WATERFRONT_LOC[waterfront] : auto;
    return { beachKm: Math.round(km * 1000) / 1000, snowKm: Math.round(snowKm(lat, lng) * 100) / 100, inCity: city, area, town: false, zone: area, loc,
      waterfrontDefault: LOC_KEY[auto] };
  }

  // Great-circle miles, for the nearest-comp list.
  function miles(lat1, lng1, lat2, lng2) {
    const R = 3958.8, rad = Math.PI / 180;
    const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function zillowAddress(url) {
    let path = "";
    try { path = new URL(url).pathname; } catch (e) { return null; }
    const m = path.match(/\/homedetails\/([^/]+)\/(\d+)_zpid/);
    if (!m) return null;
    let tok = m[1].split("-");
    let state = "ID", zip = null;
    if (tok.length >= 4 && /^[A-Z]{2}$/.test(tok[tok.length - 2]) && /^\d{5}$/.test(tok[tok.length - 1])) {
      state = tok[tok.length - 2]; zip = tok[tok.length - 1]; tok = tok.slice(0, -2);
    }
    let city = null;
    for (const c of CITIES) {
      const ct = c.split(" ");
      if (tok.slice(-ct.length).map((t) => t.toLowerCase()).join(" ") === c.toLowerCase()) { city = c; tok = tok.slice(0, -ct.length); break; }
    }
    if (!city && tok.length > 1) { city = tok[tok.length - 1]; tok = tok.slice(0, -1); }
    const st = [];
    tok.forEach((t) => { if (st.length && t === "2" && st[st.length - 1] === "1") st[st.length - 1] = "1/2"; else st.push(t); });
    const street = st.join(" ");
    return { zpid: m[2], street, city, state, zip, address: street + ", " + city + ", " + state + (zip ? " " + zip : "") };
  }

  function zillowKey(url) {
    try {
      const u = new URL(url);
      return (u.host.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "")).toLowerCase();
    } catch (e) { return null; }
  }

  return { xy, init, beachKm: downtownKm, downtownKm, limitsKm, snowKm, inCity, areaOf, classify, miles, zillowAddress, zillowKey, WATERFRONT_LOC };
});
