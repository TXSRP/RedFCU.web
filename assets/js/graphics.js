/*
 * RedFCU website - graphics guide random color picker.
 *
 * Picks a random base color, shows HEX, RGB, and HSL values, suggests a
 * five-color palette, and copies CSS variables. Runs entirely in the browser.
 */
(function () {
  "use strict";

  var picker = document.querySelector("[data-color-picker]");
  if (!picker) {
    return;
  }

  var swatch = picker.querySelector("[data-color-swatch]");
  var swatchLabel = picker.querySelector("[data-color-swatch-label]");
  var hexNode = picker.querySelector("[data-color-hex]");
  var rgbNode = picker.querySelector("[data-color-rgb]");
  var hslNode = picker.querySelector("[data-color-hsl]");
  var paletteNode = picker.querySelector("[data-color-palette]");
  var newButton = picker.querySelector("[data-color-new]");
  var copyButton = picker.querySelector("[data-color-copy]");
  var statusNode = picker.querySelector("[data-color-status]");
  var statusTimer = 0;

  function randomInt(max) {
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      var buffer = new Uint32Array(1);
      var limit = Math.floor(4294967296 / max) * max;
      var value = 0;
      do {
        window.crypto.getRandomValues(buffer);
        value = buffer[0];
      } while (value >= limit);
      return value % max;
    }
    return Math.floor(Math.random() * max);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pad2(value) {
    return (value < 16 ? "0" : "") + value.toString(16);
  }

  function hslToRgb(h, s, l) {
    var hue = ((h % 360) + 360) % 360;
    var sat = clamp(s, 0, 100) / 100;
    var light = clamp(l, 0, 100) / 100;
    var chroma = (1 - Math.abs(2 * light - 1)) * sat;
    var segment = hue / 60;
    var x = chroma * (1 - Math.abs((segment % 2) - 1));
    var r = 0;
    var g = 0;
    var b = 0;

    if (segment < 1) {
      r = chroma;
      g = x;
    } else if (segment < 2) {
      r = x;
      g = chroma;
    } else if (segment < 3) {
      g = chroma;
      b = x;
    } else if (segment < 4) {
      g = x;
      b = chroma;
    } else if (segment < 5) {
      r = x;
      b = chroma;
    } else {
      r = chroma;
      b = x;
    }

    var match = light - chroma / 2;
    return {
      r: Math.round((r + match) * 255),
      g: Math.round((g + match) * 255),
      b: Math.round((b + match) * 255)
    };
  }

  function makeColor(h, s, l) {
    var roundedH = Math.round(((h % 360) + 360) % 360);
    var roundedS = Math.round(clamp(s, 0, 100));
    var roundedL = Math.round(clamp(l, 0, 100));
    var rgb = hslToRgb(roundedH, roundedS, roundedL);
    var hex =
      "#" + pad2(rgb.r) + pad2(rgb.g) + pad2(rgb.b);

    return {
      hex: hex.toUpperCase(),
      rgb: "rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")",
      hsl: "hsl(" + roundedH + ", " + roundedS + "%, " + roundedL + "%)",
      channels: [rgb.r, rgb.g, rgb.b],
      h: roundedH,
      s: roundedS,
      l: roundedL
    };
  }

  function paletteFor(base) {
    return [
      { role: "Base", color: base },
      { role: "Light tint", color: makeColor(base.h, base.s, clamp(base.l + 18, 78, 90)) },
      { role: "Accent", color: makeColor(base.h + 35, clamp(base.s - 8, 45, 95), clamp(base.l, 48, 66)) },
      { role: "Complement", color: makeColor(base.h + 180, clamp(base.s - 18, 35, 85), clamp(base.l, 42, 62)) },
      { role: "Deep shade", color: makeColor(base.h + 210, clamp(base.s - 10, 35, 85), clamp(base.l - 22, 22, 38)) }
    ];
  }

  function showStatus(message, isError) {
    if (!statusNode) {
      return;
    }

    window.clearTimeout(statusTimer);
    statusNode.textContent = message;
    statusNode.classList.toggle("is-error", Boolean(isError));
    statusNode.style.color = isError ? "var(--danger-ink)" : "";

    if (message) {
      statusTimer = window.setTimeout(function () {
        statusNode.textContent = "";
        statusNode.classList.remove("is-error");
        statusNode.style.color = "";
      }, 7000);
    }
  }

  function renderPalette(base, palette) {
    if (!paletteNode) {
      return;
    }

    paletteNode.textContent = "";

    palette.forEach(function (item, index) {
      var li = document.createElement("li");
      var chip = document.createElement("span");
      chip.className = "palette-chip";
      chip.setAttribute("aria-hidden", "true");
      chip.style.background = item.color.hex;

      var meta = document.createElement("div");
      meta.className = "palette-meta";

      var hex = document.createElement("code");
      hex.textContent = item.color.hex;
      meta.appendChild(hex);

      var detail = document.createElement("span");
      detail.textContent = item.role + " · " + item.color.rgb;
      meta.appendChild(detail);

      li.appendChild(chip);
      li.appendChild(meta);
      li.setAttribute(
        "aria-label",
        "Palette color " + (index + 1) + ", " + item.role + ": " + item.color.hex + ", " + item.color.rgb
      );
      paletteNode.appendChild(li);
    });
  }

  var current = null;
  var currentPalette = [];
  var currentHsl = null;

  function showColor(h, s, l, announce) {
    currentHsl = { h: ((h % 360) + 360) % 360, s: clamp(s, 0, 100), l: clamp(l, 0, 100) };
    var base = makeColor(currentHsl.h, currentHsl.s, currentHsl.l);
    current = base;
    currentPalette = paletteFor(base);

    if (swatch) {
      swatch.style.background = current.hex;
      swatch.setAttribute("aria-label", "Random color preview: " + current.hex);
    }
    if (swatchLabel) {
      swatchLabel.textContent = current.hex;
    }
    if (hexNode) {
      hexNode.textContent = current.hex;
    }
    if (rgbNode) {
      rgbNode.textContent = current.rgb;
    }
    if (hslNode) {
      hslNode.textContent = current.hsl;
    }

    renderPalette(current, currentPalette);

    if (announce) {
      showStatus("Picked " + current.hex + " (" + current.rgb + ").", false);
    }
  }

  function pickRandom(announce) {
    var hue = randomInt(360);
    var saturation = 55 + randomInt(41);
    var lightness = 46 + randomInt(25);
    showColor(hue, saturation, lightness, announce);
  }

  function cssVariables() {
    var lines = [":root {", "  --color-base: " + current.hex + ";"];
    currentPalette.slice(1).forEach(function (item, index) {
      lines.push("  --color-" + (index + 1) + ": " + item.color.hex + ";");
    });
    lines.push("}");
    return lines.join("\n");
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(area);
    area.select();

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    area.remove();
    return copied;
  }

  function copyVariables() {
    if (!current) {
      return;
    }

    var text = cssVariables();

    function done(copied) {
      if (copied) {
        showStatus("Copied CSS variables for " + currentPalette.length + " colors to the clipboard.", false);
      } else {
        showStatus("Copying was blocked in this browser. Select the HEX values on the page instead.", true);
      }
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () {
          done(true);
        },
        function () {
          done(legacyCopy(text));
        }
      );
      return;
    }

    done(legacyCopy(text));
  }

  if (newButton) {
    newButton.addEventListener("click", function () {
      pickRandom(true);
    });
  }

  if (copyButton) {
    copyButton.addEventListener("click", copyVariables);
  }

  /* Match the static placeholder already written into the HTML. */
  showColor(223, 100, 83.1, false);
})();
