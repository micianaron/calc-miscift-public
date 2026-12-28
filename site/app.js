"use strict";
const $ = (id) => document.getElementById(id),
  all = (q) => [...document.querySelectorAll(q)],
  val = (id) => $(id).value,
  num = (id) => Number(val(id)),
  on = (id, f) => $(id).addEventListener("click", f),
  put = (id, v) => ($(id).textContent = v);
const clock = (s) =>
  Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
function download(name, data, type = "text/plain;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
async function copy(s) {
  try {
    await navigator.clipboard.writeText(s);
    notice("Copied");
  } catch {
    prompt("Copy this text", s);
  }
}
function notice(s) {
  let t = document.createElement("div");
  t.setAttribute("role", "status");
  t.style =
    "position:fixed;bottom:20px;left:5%;max-width:90%;background:#17242b;color:white;padding:12px 18px;border-radius:8px;z-index:10";
  t.textContent = s;
  document.body.append(t);
  setTimeout(() => t.remove(), 3200);
}
function tabs(cb = () => {}) {
  all("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        all("[data-tab]").forEach((x) =>
          x.setAttribute("aria-pressed", x === b),
        );
        all("[data-panel]").forEach(
          (x) =>
            (x.hidden = !x.dataset.panel.split(" ").includes(b.dataset.tab)),
        );
        cb(b.dataset.tab);
      }),
  );
  all("[data-tab]")[0].click();
}
function read(id, fn) {
  $(id).onchange = async () => {
    let f = $(id).files[0];
    if (!f) return;
    $(id).value = "";
    if (f.size > 500000)
      return notice("Choose a text file smaller than 500 KB.");
    try {
      fn(await f.text());
    } catch {
      notice("Could not read the file.");
    }
  };
}
let mode,
  photo,
  rows,
  link,
  init = true;
const params = new URLSearchParams(location.hash.slice(1)),
  methods = [
    ["Percentage", "Number"],
    ["Part", "Whole"],
    ["Starting number", "Ending number"],
    ...Array(4).fill(["Amount", "Percentage"]),
    ["First number", "Second number"],
  ];
const format = (x) => {
  if (!Number.isFinite(x)) throw Error("This result is out of range.");
  return Number(x.toFixed(num("digits"))).toString();
};
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
function nums(...ids) {
  return ids.map((id) => {
    let x = num(id);
    check(
      val(id) !== "" && Number.isFinite(x) && Math.abs(x) <= 1e12,
      "Enter a number up to one trillion in each field.",
    );
    return x;
  });
}
function result(v, s, h = "", bar = null) {
  put("answer", v);
  put("steps", s);
  put("hint", h);
  $("graphic").hidden = bar === null;
  $("graphic").firstChild.style.width = Math.max(0, Math.min(bar, 100)) + "%";
}
function table(data) {
  rows = data;
  $("table").replaceChildren();
  data.forEach((r, i) => {
    const tr = $("table").insertRow();
    for (let v of r) {
      let cell = document.createElement(i ? "td" : "th");
      cell.textContent = v;
      tr.append(cell);
    }
  });
}
function update() {
  const i = $("method").selectedIndex,
    [aLabel, bLabel] =
      mode === "ratio" ? ["First quantity", "Second quantity"] : methods[i];
  put("la", aLabel);
  put("lb", bLabel);
  put("heading", "Result");
  const list = ["average", "batch"].includes(mode);
  $("link").hidden = list || mode === "fraction";
  $("crop").hidden = true;
  for (const id of ["copy", "link", "csv"]) $(id).disabled = true;
  table([]);
  try {
    if (mode === "percent") {
      const [a, b] = nums("a", "b"),
        f = format;
      let pct = false,
        form,
        x,
        bar = null,
        note = "";
      if (i === 0) {
        x = (a * b) / 100;
        form = a + " ÷ 100 × " + b;
        bar = a;
      }
      if (i === 1) {
        check(b !== 0, "The whole cannot be zero.");
        x = (100 * a) / b;
        form = a + " ÷ " + b + " × 100";
        pct = true;
        bar = x;
      }
      if (i === 2) {
        check(a > 0, "Use a positive starting value for relative change.");
        x = ((b - a) / a) * 100;
        form = "(" + b + " − " + a + ") ÷ " + a + " × 100";
        pct = true;
        note = "Absolute change in units: " + f(b - a);
      }
      if (i >= 3 && i <= 6) {
        const sign = i % 2 === 1 ? 1 : -1,
          scale = 1 + (sign * b) / 100;
        check(
          b >= 0 && scale >= 0,
          "Use a nonnegative rate and a reduction of at most 100%.",
        );
        check(i < 5 || scale !== 0, "A 100% reduction cannot be reversed.");
        x = i < 5 ? a * scale : a / scale;
        form =
          a +
          (i < 5 ? " × " : " ÷ ") +
          "(1 " +
          (sign > 0 ? "+" : "−") +
          " " +
          b +
          " ÷ 100)";
        note = "Difference in units: " + f(Math.abs(x - a));
      }
      if (i === 7) {
        check(
          a >= 0 && b >= 0 && a + b > 0,
          "Use nonnegative values with a positive average.",
        );
        x = (Math.abs(a - b) * 200) / (a + b);
        pct = true;
        form = "|" + a + " − " + b + "| ÷ ((" + a + " + " + b + ") ÷ 2) × 100";
      }
      let ans = f(x) + (pct ? "%" : "");
      result(
        ans,
        form + " = " + ans,
        note,
        bar >= 0 && bar <= 100 ? bar : null,
      );
    } else if (mode === "ratio") {
      const [a, b, c] = nums("a", "b", "first");
      check(
        a > 0 && b >= 0 && c >= 0,
        "Use a positive first quantity and nonnegative remaining quantities.",
      );
      function gcd(a, b) {
        return b ? gcd(b, a % b) : a;
      }
      let d = Number.isInteger(a) && Number.isInteger(b) ? gcd(a, b) : 1;
      put("heading", "Matching second quantity");
      result(
        format((c * b) / a),
        a / d +
          " : " +
          b / d +
          " = " +
          c +
          " : " +
          format((c * b) / a) +
          "\n" +
          c +
          " × " +
          b +
          " ÷ " +
          a,
        "The bar shows the first share of the total.",
        (100 * a) / (a + b),
      );
    } else if (mode === "fraction") {
      let vals = nums("p1", "q1", "p2", "q2");
      check(
        vals.every(Number.isInteger),
        "Use whole-number numerators and denominators.",
      );
      let [a, b, c, d] = vals.map(BigInt),
        op = $("op").selectedIndex;
      check(b && d, "A denominator cannot be zero.");
      check(op !== 3 || c, "Cannot divide by zero.");
      let n = [a * d + c * b, a * d - c * b, a * c, a * d][op],
        den = [b * d, b * d, b * d, b * c][op];
      if (den < 0n) {
        den = -den;
        n = -n;
      }
      function reduce(x, y) {
        return y ? reduce(y, x % y) : x;
      }
      let factor = reduce(n < 0n ? -n : n, den),
        r = n / factor,
        t = den / factor;
      put("heading", "Reduced fraction");
      result(
        t === 1n ? String(r) : r + " / " + t,
        a +
          "/" +
          b +
          " " +
          ["+", "−", "×", "÷"][op] +
          " " +
          c +
          "/" +
          d +
          " = " +
          n +
          "/" +
          den +
          "\nDivide both by " +
          factor +
          ".",
        "Decimal ≈ " + format(Number(r) / Number(t)),
      );
    } else if (mode === "aspect") {
      const [x, y, w, h] = nums("x", "y", "w", "h");
      check(Math.min(x, y, w, h) > 0, "All dimensions must be positive.");
      const ppi = Math.min(x / w, y / h),
        cw = w * ppi,
        ch = h * ppi,
        s = Math.min(540 / x, 240 / y),
        left = (540 - s * x) / 2,
        top = (240 - s * y) / 2,
        r = num("offset") / 100,
        g = $("crop").getContext("2d");
      $("crop").hidden = false;
      g.clearRect(0, 0, 540, 240);
      g.fillStyle = "#b4d6ff";
      g.fillRect(left, top, s * x, s * y);
      if (photo) g.drawImage(photo, left, top, s * x, s * y);
      g.fillStyle = "#0c1838aa";
      g.beginPath();
      g.rect(left, top, x * s, y * s);
      g.rect(left + (x - cw) * r * s, top + (y - ch) * r * s, cw * s, ch * s);
      g.fill("evenodd");
      put("heading", "Print resolution");
      result(
        format(ppi) + " ppi",
        "Smaller of " +
          x +
          " ÷ " +
          w +
          " and " +
          y +
          " ÷ " +
          h +
          "\nKeep " +
          format(cw) +
          " × " +
          format(ch) +
          " px\nCrop " +
          format(100 * (1 - (cw * ch) / x / y)) +
          "% of the area.",
        "The shaded area falls outside the print.",
      );
    } else {
      const a = val("values")
          .trim()
          .split(/[,\s]+/)
          .filter(Boolean)
          .map(Number),
        n = a.length;
      check(
        n &&
          n <= 1000 &&
          a.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e12),
        "Enter 1–1,000 numbers up to one trillion in magnitude.",
      );
      if (mode === "batch") {
        const [b] = nums("start");
        table([
          ["Value", "Change", "Relative"],
          ...a.map((v) => [
            v,
            format(v - b),
            b > 0 ? format(((v - b) * 100) / b) + "%" : "Undefined",
          ]),
        ]);
        result(
          n + " values",
          "Each change equals the row value minus " + b + ".",
          "Relative change requires a positive starting value.",
        );
      } else {
        a.sort((x, y) => x - y);
        let sum = a.reduce((x, y) => x + y),
          mean = sum / n,
          sd = Math.sqrt(a.reduce((s, v) => s + (v - mean) ** 2, 0) / n);
        table(
          [
            ["Measure", "Result"],
            ["Count", n],
            ["Sum", sum],
            ["Mean", mean],
            ["Median", (a[Math.floor(n / 2)] + a[Math.floor((n - 1) / 2)]) / 2],
            ["Minimum", a[0]],
            ["Maximum", a[n - 1]],
            ["Range", a[n - 1] - a[0]],
            ["Population SD", sd],
          ].map(([k, v]) => [k, typeof v === "number" ? format(v) : v]),
        );
        put("heading", "Arithmetic mean");
        result(
          format(mean),
          format(sum) + " ÷ " + n + " = " + format(mean),
          "Every value contributes equally.",
        );
      }
    }
    for (const id of ["copy", "link", "csv"]) $(id).disabled = false;
  } catch (e) {
    result("—", e.message);
  }
}
$("tool").oninput = update;
$("photo").onchange = async () => {
  let f = $("photo").files[0];
  if (!f) return;
  try {
    photo = await createImageBitmap(f);
    $("x").value = photo.width;
    $("y").value = photo.height;
    update();
  } catch {
    notice("Could not read that image.");
  }
};
for (let id of ["x", "y"])
  $(id).oninput = () => {
    photo = null;
    $("photo").value = "";
  };
on("copy", () =>
  copy(
    $("steps").textContent +
      (rows.length ? "\n" + rows.map((x) => x.join("\t")).join("\n") : ""),
  ),
);
on("csv", () =>
  download(
    "calculations.csv",
    rows.map((x) => x.join(",")).join("\n"),
    "text/csv",
  ),
);
on("print", () => window.print());
on("link", () => {
  let data = new URLSearchParams({ mode, digits: val("digits") });
  for (let id of mode === "percent"
    ? ["a", "b"]
    : mode === "ratio"
      ? ["a", "b", "first"]
      : ["x", "y", "w", "h", "offset"])
    data.set(id, val(id));
  if (mode === "percent") data.set("i", $("method").selectedIndex);
  copy(location.href.split("#")[0] + "#" + data);
});
on("reset", () => {
  all("#tool input,#tool textarea").forEach(
    (el) => (el.value = el.defaultValue),
  );
  $("op").selectedIndex = $("method").selectedIndex = 0;
  photo = null;
  update();
});
tabs((t) => {
  mode = t;
  update();
});
if (["ratio", "aspect", "percent"].includes(params.get("mode"))) {
  document.querySelector('[data-tab="' + params.get("mode") + '"]').click();
  for (let id of ["a", "b", "first", "x", "y", "w", "h", "offset", "digits"])
    if (params.has(id) && Number.isFinite(+params.get(id)))
      $(id).value = params.get(id);
  if (!val("digits")) $("digits").selectedIndex = 0;
  if (/^[0-7]$/.test(params.get("i")))
    $("method").selectedIndex = +params.get("i");
  update();
}
