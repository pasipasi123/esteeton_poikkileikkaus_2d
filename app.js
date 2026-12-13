"use strict";

const { curbs, epsilon, rampLimit, slope, solve } = StreetGeometry;
const byId = (id) => document.getElementById(id);
const form = byId("settings");
const number = new Intl.NumberFormat("fi-FI", { maximumFractionDigits: 2 });
const format = (value) => number.format(Math.abs(value) < epsilon ? 0 : value);
const metres = (value) => format(value) + " m";
const centimetres = (value) => format(value * 100) + " cm";

const fields = {
  street: [
    ["width", "Katu yhteensä (m)", 0.1, 100, 0.01],
    ["road", "Ajorata (m)", 0.1, 60, 0.01],
  ],
  side: [
    ["walk", "Jalkakäytävä (m)", 0, 20, 0.01],
    ["bike", "Pyörätie (m)", 0, 20, 0.01],
    ["separator", "Erottelualue (m)", 0, 20, 0.01],
    ["height", "Tasoero (cm)", 0, 100, 0.1],
  ],
  buffer: [
    ["buffer-width", "Leveys (m)", 0.01, 20, 0.01],
    ["buffer-height", "Korkeus (cm)", 0.1, 100, 0.1],
  ],
};

const presets = {
  narrow: { width: 14, road: 6, walk: 1.8, bike: 1.5, separator: 0.7, height: 12 },
  wide: { width: 17, road: 6, walk: 1.8, bike: 1.5, separator: 2.2, height: 12 },
};

function addFields(container, definitions, prefix = "") {
  for (const [name, title, min, max, step] of definitions) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.id = input.name = prefix + name;
    input.type = "number";
    input.inputMode = "decimal";
    input.min = min;
    input.max = max;
    input.step = step;
    input.required = true;
    label.textContent = title;
    label.append(input);
    container.append(label);
  }
}

function setPreset(name) {
  const preset = presets[name];
  for (const [key] of fields.street) byId(key).value = preset[key];
  for (const side of ["left", "right"]) {
    for (const [key] of fields.side) byId(side + "-" + key).value = preset[key];
    byId(side + "-bike-use").value = "shared";
  }
  byId("crossing").value = "walk";
  byId("curb").value = "bevel";
  byId("buffer").checked = true;
  byId("buffer-width").value = 0.5;
  byId("buffer-height").value = 12;
  update();
}

function readSide(id, name) {
  const walk = byId(id + "-walk").valueAsNumber;
  const bike = byId(id + "-bike").valueAsNumber;
  const hasBikeUse = walk === 0 && bike > 0;
  byId(id + "-shared-setting").hidden = !hasBikeUse;
  return {
    name,
    walk,
    bike,
    shared: hasBikeUse && byId(id + "-bike-use").value === "shared",
    separator: byId(id + "-separator").valueAsNumber,
    height: byId(id + "-height").valueAsNumber / 100,
  };
}

function validate(inputs) {
  let valid = true;
  for (const input of inputs) {
    const acceptable = Number.isFinite(input.valueAsNumber)
      && !input.validity.rangeUnderflow && !input.validity.rangeOverflow;
    if (acceptable) input.removeAttribute("aria-invalid");
    else input.setAttribute("aria-invalid", "true");
    valid &&= acceptable;
  }
  return valid;
}

function showSummary(state, title, detail, lift = null) {
  byId("summary").dataset.state = state;
  byId("metric").replaceChildren(lift === null ? "–" : (lift > epsilon ? "+" : "") + format(lift * 100));
  if (lift !== null) {
    const unit = document.createElement("small");
    unit.textContent = " cm";
    byId("metric").append(unit);
  }
  byId("summary-title").textContent = title;
  byId("summary-detail").textContent = detail;
}

function renderSummary(street, result) {
  const { remainingWidth, issue, lift, sides, curb } = result;
  if (issue?.kind === "width") {
    showSummary("invalid", "Kadunosat ylittävät kokonaisleveyden",
      "Leveyttä tarvitaan " + metres(-remainingWidth) + " lisää. Säädä kokonaisleveyttä tai kadunosia.");
  } else if (issue?.kind === "route") {
    const route = street.crossing === "walk" ? "jalkakäytävän tai yhdistetyn väylän" : "pyörätien";
    showSummary("invalid", "Ylityksen toiselta puolelta puuttuu kulkuväylä",
      issue.side + " puoli tarvitsee " + route + ".");
  } else if (issue?.kind === "curb") {
    showSummary("invalid", "Reunatuki tarvitsee lisää tilaa",
      issue.side + " puoli tarvitsee " + metres(curb.run) + " erottelualuetta luiskareunatukea varten.");
  } else if (issue?.kind === "height") {
    showSummary("invalid", "Yhteistä korotuskorkoa ei löydy",
      "Muuta erottelualueiden leveyksiä tai tasoeroja, jotta molemmille puolille mahtuu enintään 5 %:n luiska.");
  } else if (lift > epsilon) {
    const limiting = sides.filter((side) => Math.abs(side.minRoad - lift) < epsilon);
    const description = limiting.length === 2 ? "Molemmat puolet määräävät korotuksen."
      : limiting[0].name + " puoli määrää korotuksen.";
    showSummary("raise", "Nosta ajorataa ylityskohdassa",
      description + " Kulkuväylät pysyvät vaakasuorina.", lift);
  } else {
    showSummary("fit", "Nykyinen ajoradan korko riittää",
      "Luiskat mahtuvat erottelualueille enintään 5 %:n kaltevuudella.", lift);
  }
}

function drawing(target, street, result, roadHeight, isProposal) {
  const { curb, sides, remainingWidth } = result;
  const [left, right] = sides;
  const margin = Math.max(0, remainingWidth) / 2;
  const x = (distance) => 22 + 756 * distance / street.width;
  const maxHeight = Math.max(0.24, left.height, right.height, (result.lift ?? 0) + curb.rise);
  const y = (height) => 90 - height * (57 / maxHeight);
  const leftEdge = margin + left.walk + left.bike + left.separator;
  const rightEdge = leftEdge + street.road;
  const bottom = 111;
  const colors = {
    walk: "#a9d8bd", bike: "#9dc9e1", separator: "#f3cf86", road: "#364f61", vacant: "#e5ecee",
  };
  const markup = [];
  function surface(points, kind, label = "") {
    const coords = points.map(([distance, height]) => [x(distance), y(height)]);
    const [start, end] = [coords[0][0], coords.at(-1)[0]];
    const profile = coords.map((point) => point.join(",")).join(" ");
    const fill = colors[kind];
    markup.push(`<polygon points="${profile} ${end},${bottom} ${start},${bottom}" fill="${fill}"/>`);
    markup.push(`<polyline points="${profile}" fill="none" stroke="#304753" stroke-width="1.5"/>`);
    if (label && end - start > 64) {
      const location = (start + end) / 2;
      const color = kind === "road" ? "#fff" : "#213641";
      markup.push(`<text x="${location}" y="104" text-anchor="middle" fill="${color}" font-size="12">${label}</text>`);
    }
  }
  function flat(start, end, height, kind, label) {
    if (end - start > epsilon) surface([[start, height], [end, height]], kind, label);
  }
  function approach(side, edge, direction) {
    const curbRun = Math.min(curb.run, side.separator);
    const points = [
      [edge, roadHeight],
      [edge + direction * curbRun, roadHeight + (side.curbFits ? curb.rise : 0)],
      [edge + direction * side.separator, side.height],
    ];
    if (direction === -1) points.reverse();
    surface(points, "separator", metres(side.separator));
  }
  function roadLevelLine(height, color, dashed = false) {
    markup.push(`<line x1="${x(leftEdge)}" x2="${x(rightEdge)}" y1="${y(height)}" y2="${y(height)}"
      stroke="${color}" stroke-width="1.6" ${dashed ? 'stroke-dasharray="5 4"' : ""}/>`);
  }
  flat(0, margin, left.height, "vacant");
  flat(margin, margin + left.walk, left.height, "walk", metres(left.walk));
  flat(margin + left.walk, leftEdge - left.separator, left.height, "bike", metres(left.bike));
  flat(leftEdge, rightEdge, roadHeight, "road", metres(street.road));
  flat(rightEdge + right.separator, rightEdge + right.separator + right.bike, right.height, "bike", metres(right.bike));
  flat(rightEdge + right.separator + right.bike, street.width - margin, right.height, "walk", metres(right.walk));
  flat(street.width - margin, street.width, right.height, "vacant");
  approach(left, leftEdge, -1);
  approach(right, rightEdge, 1);
  if (isProposal && roadHeight > epsilon) roadLevelLine(0, "#e1ecf2", true);
  const roadText = roadHeight > epsilon ? "+" + centimetres(roadHeight) : "±0 cm";
  markup.push(`<text x="${x((leftEdge + rightEdge) / 2)}" y="${y(roadHeight) - 8}"
    text-anchor="middle" fill="#172936" font-size="14" font-weight="700">${roadText}</text>`);
  markup.push(`<path d="M22 116v9m0-4h756m0-5v9" fill="none" stroke="#728791"/>
    <rect x="362" y="112" width="76" height="19" fill="#fbfcfc"/>
    <text x="400" y="126" text-anchor="middle" fill="#374c57" font-size="12">${metres(street.width)}</text>`);
  target.innerHTML = `<svg viewBox="0 0 800 134" role="img" aria-labelledby="${target.id}-title">
    <title id="${target.id}-title">Poikkileikkaus. Kadun leveys ${metres(street.width)}. Ajoradan korko ${roadText}.</title>
    ${markup.join("")}</svg>`;
}

function emptyDrawing(id, message) {
  const text = document.createElement("p");
  text.className = "empty";
  text.textContent = message;
  byId(id).replaceChildren(text);
}

function renderFit(result) {
  const body = byId("fit-rows");
  body.replaceChildren();
  for (const side of result.sides) {
    const row = body.insertRow();
    const title = document.createElement("th");
    title.scope = "row";
    title.textContent = side.name;
    row.append(title);
    row.insertCell().textContent = metres(side.separator);
    const required = row.insertCell();
    required.textContent = metres(side.currentRequired);
    if (side.currentRequired > side.separator + epsilon) required.className = "shortfall";
    const grade = result.lift === null ? null : slope(side, result.curb, result.lift);
    row.insertCell().textContent = grade === null ? "–" : format(Math.abs(grade) * 100) + " %"
      + (grade < -epsilon ? " (laskee väylälle)" : "");
  }
  const remaining = result.remainingWidth;
  const note = remaining > epsilon
    ? "Käyttämätöntä leveyttä on " + metres(remaining) + ". Se näkyy piirroksissa kadun ulkoreunoilla."
    : "Tarve nykykorolla sisältää reunatuen ja 5 %:n luiskan vaakapituudet.";
  byId("fit-help").textContent = note;
}

function renderBuffer(sides) {
  const enabled = byId("buffer").checked;
  const inputs = [byId("buffer-width"), byId("buffer-height")];
  for (const input of inputs) input.disabled = !enabled;
  const valid = !enabled || validate(inputs);
  byId("buffer-preview").hidden = !enabled || !sides;
  if (!enabled || !sides) return;
  const width = inputs[0].valueAsNumber;
  const height = inputs[1].valueAsNumber / 100;
  const fits = sides.map((side) => valid && width <= side.separator + epsilon);
  const plan = byId("buffer-preview").querySelector(".plan");
  plan.querySelectorAll(".plan-buffer").forEach((band, index) => {
    band.classList.toggle("unavailable", !fits[index]);
  });
  let note = "Syötä suoja-alueen leveys ja korkeus.";
  if (valid) {
    const fitText = fits.every(Boolean) ? "mahtuu molemmille puolille"
      : fits.some(Boolean) ? "mahtuu " + (fits[0] ? "vasemmalle" : "oikealle") + " puolelle"
        : "ei mahdu kummallekaan puolelle";
    note = centimetres(height) + " korkea ja " + metres(width) + " leveä suoja-alue " + fitText + ".";
  }
  byId("buffer-note").textContent = note;
}

function update() {
  const crossing = byId("crossing").value;
  const curb = byId("curb").value;
  byId("curb-help").textContent = curb === "bevel"
    ? "Reunatuki nousee 4 cm ja vie 15 cm erottelualueesta."
    : "Reunatuki on ajoradan tasossa. Nousu tapahtuu erottelualueella.";
  const sides = [readSide("left", "Vasen"), readSide("right", "Oikea")];
  const inputs = form.querySelectorAll('fieldset input[type="number"]');
  if (!validate(inputs) || !curbs[curb]) {
    showSummary("invalid", "Tarkista mitat", "Täydennä korostetut kentät sallitulla mitalla.");
    emptyDrawing("current", "Piirros päivittyy, kun mitat ovat kelvolliset.");
    emptyDrawing("proposal", "Korotus lasketaan kelvollisilla mitoilla.");
    byId("fit-rows").replaceChildren();
    byId("fit-help").textContent = "";
    byId("diagram-note").textContent = "";
    renderBuffer(null);
    return;
  }
  const street = {
    width: byId("width").valueAsNumber,
    road: byId("road").valueAsNumber,
    crossing, curb,
    sides,
  };
  const result = solve(street);
  renderSummary(street, result);
  renderFit(result);
  renderBuffer(result.sides);
  if (result.issue?.kind === "width") {
    emptyDrawing("current", "Kadunosat eivät mahdu annettuun kokonaisleveyteen.");
  } else {
    drawing(byId("current"), street, result, 0, false);
  }
  if (result.lift === null) emptyDrawing("proposal", "Syötetyillä mitoilla ei saada korotusehdotusta.");
  else drawing(byId("proposal"), street, result, result.lift, true);
  byId("diagram-note").textContent = result.lift > epsilon
    ? "Katkoviiva näyttää ajoradan alkuperäisen koron. Erottelualueen luiskan raja on " + format(rampLimit * 100) + " %."
    : "";
}

addFields(byId("street-fields"), fields.street);
addFields(byId("left-fields"), fields.side, "left-");
addFields(byId("right-fields"), fields.side, "right-");
addFields(byId("buffer-fields"), fields.buffer);
form.addEventListener("input", (event) => {
  if (event.target.id === "crossing") byId("curb").value = event.target.value === "bike" ? "flush" : "bevel";
  update();
});
form.addEventListener("submit", (event) => event.preventDefault());
byId("reset").addEventListener("click", () => setPreset("narrow"));
for (const button of form.querySelectorAll("[data-preset]")) {
  button.addEventListener("click", () => setPreset(button.dataset.preset));
}
setPreset("narrow");
