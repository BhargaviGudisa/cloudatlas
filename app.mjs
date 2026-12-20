import {
  geoOrthographic,
  geoPath,
  geoGraticule10,
  geoInterpolate,
} from "d3-geo";
import { feature } from "topojson-client";
import land from "world-atlas/land-110m.json";
import { regions, plan } from "./logic.mjs";
const $ = (s) => document.querySelector(s);
const canvas = $("canvas"),
  ctx = canvas.getContext("2d"),
  world = feature(land, land.objects.land);
const projection = geoOrthographic().translate([400, 400]).scale(340);
const path = geoPath(projection, ctx);
let lon = 10,
  lat = -22,
  route,
  drag,
  scale = 340,
  phase = 0,
  last = 0;
const coords = (r) => r.slice(2, 4);
function draw() {
  ctx.clearRect(0, 0, 800, 800);
  projection.scale(scale).rotate([lon, lat]);
  const layer = (shape, color, fill = false, width = 1) => {
    ctx.beginPath();
    path(shape);
    ctx.lineWidth = width;
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.stroke();
    }
  };
  const gradient = ctx.createRadialGradient(300, 220, 30, 400, 400, scale);
  gradient.addColorStop(0, "#122c54");
  gradient.addColorStop(1, "#030d22");
  layer({ type: "Sphere" }, gradient, true);
  layer(world, "#214b80", true);
  layer(world, "#4988d8");
  layer(geoGraticule10(), "#76a5ff35");
  layer({ type: "Sphere" }, "#5997ff", false, 2);
  const dot = (point, color, r) => {
    if (!point) return;
    const [x, y] = projection(point);
    const center = projection.invert([400, 400]);
    if (geoDistance(point, center) > Math.PI / 2) return;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  };
  for (const r of regions) dot(coords(r), "#83a8ef", 4);
  const [a, b] = route;
  layer({ type: "LineString", coordinates: [a, b] }, "#66ffdc", false, 4);
  for (const point of [a, b]) {
    dot(point, "#64ffdb55", 18);
    dot(point, "#67ffe2", 8);
  }
  dot(geoInterpolate(a, b)(phase), "white", 6);
}
import { geoDistance } from "d3-geo";
for (const select of document.querySelectorAll("select"))
  regions.forEach(([city, provider], i) =>
    select.add(new Option(city + " · " + provider, i)),
  );
$("#backup").value = "2";
function update() {
  const a = regions[$("#primary").value],
    b = regions[$("#backup").value];
  const units = +$("#units").value;
  $("#count").textContent = units;
  const down = $("#outage").checked;
  if (a === b) {
    $("#report").textContent = "Choose another backup region.";
    route = [coords(a), coords(a)];
    draw();
    return;
  }
  const result = plan(a, b, units, down);
  route = [coords(a), coords(b)];
  const center = geoInterpolate(...route)(0.5);
  lon = -center[0];
  lat = -center[1];
  $("#status").textContent = down ? "Failover · " + b[0] : "Primary · " + a[0];
  $("#report").innerHTML =
    "<div>Route length<b>" +
    Math.round(result.km).toLocaleString() +
    " km</b></div><div>Modeled RTT<b>" +
    result.ms +
    " ms</b></div><div>Monthly estimate<b>$" +
    result.cost.toFixed(2) +
    "</b></div>";
  $("#architecture").textContent =
    "Client → " +
    result.active[0] +
    " → " +
    (down ? "primary offline" : b[0] + " standby");
  draw();
}
$("form").oninput = update;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, lon, lat];
};
canvas.onpointermove = (e) => {
  if (drag) {
    lon = drag[2] + (e.clientX - drag[0]) * 0.35;
    lat = Math.max(-85, Math.min(85, drag[3] - (e.clientY - drag[1]) * 0.35));
    draw();
  }
};
canvas.onlostpointercapture = () => (drag = null);
$("#center").onclick = update;
let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
function sync() {
  $("#play").textContent = moving ? "Pause" : "Play";
}
$("#play").onclick = () => {
  moving = !moving;
  sync();
};
function animate(now) {
  if (moving && now - last > 48) {
    phase = (phase + 0.012) % 1;
    last = now;
    draw();
  }
  requestAnimationFrame(animate);
}
update();
sync();
requestAnimationFrame(animate);
