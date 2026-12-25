/*
 * RedFCU website - release and link data and the hidden staff panel.
 *
 * Two jobs:
 *   1. Load assets/data/release.json and assets/data/links.json and fill
 *      every [data-release] element and [data-yapin-link] anchor, so the
 *      current version and active Yapin invite live in data files.
 *   2. Provide the staff panel behind Left Alt + F2: release preview,
 *      Yapin invite link switch, application review, verification
 *      withdrawal, blacklist management, appeal review, and hiring.
 *
 * The panel is a local tool, not an authentication system. The
 * account list in assets/data/staff.json is a public file, and anything
 * edited here is stored in this browser only until the data files are
 * published. Nothing is sent anywhere; every request is same-origin.
 */
(function () {
  "use strict";

  var RELEASE_PATH = "assets/data/release.json";
  var LINKS_PATH = "assets/data/links.json";
  var STAFF_PATH = "assets/data/staff.json";
  var BLACKLIST_PATH = "assets/data/blacklist.json";
  var STORAGE_SESSION = "redfcu-staff";
  var STORAGE_DRAFT = "redfcu-release-draft";
  var STORAGE_LINKS_DRAFT = "redfcu-links-draft";
  var STORAGE_BLACKLIST_DRAFT = "redfcu-blacklist-draft";
  var SESSION_HOURS = 12;

  var YAPIN_NEW_INVITE = "https://yapin.gg/invite/CKgjRGCWEQ";
  var YAPIN_OLD_INVITE = "https://yapin.gg/invite/RedFCU";
  var YAPIN_INVITE_RE = /^https:\/\/yapin\.gg\/invite\/[A-Za-z0-9_-]+$/;

  var VERSION_RE = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
  var DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  /* Staff ranks, weakest first. Each step adds exactly one power:
       viewer      read the panel only
       editor      preview release changes and the Yapin invite link
       maintainer  also replace their own staff code
       admin       also replace other people's codes (not the owner's),
                   review applications, and manage the public blacklist
       owner       also hire, and replace the owner code
     An unknown or missing role falls back to viewer. */
  var RANKS = {
    owner: { label: "Owner", level: 5, edit: true, rotate: "all", hire: true, review: true, blacklist: true },
    admin: { label: "Admin", level: 4, edit: true, rotate: "team", hire: false, review: true, blacklist: true },
    maintainer: { label: "Maintainer", level: 3, edit: true, rotate: "self", hire: false, review: false, blacklist: false },
    editor: { label: "Editor", level: 2, edit: true, rotate: "none", hire: false, review: false, blacklist: false },
    viewer: { label: "Viewer", level: 1, edit: false, rotate: "none", hire: false, review: false, blacklist: false }
  };

  var RANK_ORDER = ["viewer", "editor", "maintainer", "admin", "owner"];

  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  /* Used only if release.json cannot be fetched (for example when the page
     is opened straight from disk). The HTML already carries the same values. */
  var FALLBACK_RELEASE = {
    version: "4.5.0",
    released: "2026-12-06",
    package: "RedFCU-AI.unitypackage",
    sizeKB: 385,
    sha256: "ed3e8d31fc37a453163e718c297c4beae04d93822895595045aa50d0baedbbb9"
  };

  var FALLBACK_LINKS = {
    yapin: {
      newInvite: YAPIN_NEW_INVITE,
      oldInvite: YAPIN_OLD_INVITE,
      useNewInvite: true
    }
  };

  var root = document.documentElement;
  var body = document.body;

  /* 404.html is served at arbitrary addresses, so it declares a base path. */
  var basePath = body ? body.getAttribute("data-site-base") || "" : "";

  var storage = null;

  try {
    storage = window.localStorage;
    storage.getItem(STORAGE_SESSION);
  } catch (error) {
    storage = null;
  }

  var session = null;
  var baseRelease = FALLBACK_RELEASE;
  var draft = null;
  var baseLinks = FALLBACK_LINKS;
  var linksDraft = null;
  var roster = null;
  var ui = {};
  var badge = null;
  var review = null;
  var appealReview = null;
  var publishedBlacklist = [];
  var blacklistEntries = [];
  var blacklistReady = false;
  var blacklistLoadStarted = false;
  var blacklistLoadFailed = false;
  var blacklistGeneration = 0;
  var lastFocused = null;
  var altSide = "AltLeft";

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */

  function sitePath(path) {
    return basePath + path;
  }

  function readJSON(key) {
    if (!storage) {
      return null;
    }

    try {
      var raw = storage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function writeJSON(key, value) {
    if (!storage) {
      return false;
    }

    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      return false;
    }
  }

  function removeKey(key) {
    if (!storage) {
      return;
    }

    try {
      storage.removeItem(key);
    } catch (error) {
      /* Ignore blocked storage. */
    }
  }

  function formatDate(iso) {
    var match = DATE_RE.exec(String(iso));

    if (!match) {
      return String(iso);
    }

    var month = MONTHS[parseInt(match[2], 10) - 1];

    if (!month) {
      return String(iso);
    }

    return parseInt(match[3], 10) + " " + month + " " + match[1];
  }

  function isRealDate(iso) {
    if (!DATE_RE.test(iso)) {
      return false;
    }

    var parts = iso.split("-");
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);
    var date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  function sanitiseRelease(data) {
    if (!data || typeof data !== "object") {
      return null;
    }

    var version = String(data.version || "").trim().replace(/^v/i, "");
    var released = String(data.released || "").trim();
    var pkg = String(data.package || "").trim();
    var size = parseInt(data.sizeKB, 10);
    var digest = String(data.sha256 || "")
      .trim()
      .replace(/^sha256:/i, "")
      .toLowerCase();

    if (!VERSION_RE.test(version) || !isRealDate(released) || !pkg) {
      return null;
    }

    if (!isFinite(size) || size <= 0) {
      return null;
    }

    if (digest && !/^[a-f0-9]{64}$/.test(digest)) {
      return null;
    }

    return {
      version: version,
      released: released,
      package: pkg,
      sizeKB: size,
      sha256: digest
    };
  }

  function isYapinInvite(url) {
    return YAPIN_INVITE_RE.test(String(url || "").trim());
  }

  function sanitiseLinks(data) {
    if (!data || typeof data !== "object") {
      return null;
    }

    var yapin = data.yapin && typeof data.yapin === "object" ? data.yapin : null;

    if (!yapin) {
      return null;
    }

    var newInvite = String(yapin.newInvite || "").trim();
    var oldInvite = String(yapin.oldInvite || "").trim();

    if (!isYapinInvite(newInvite) || !isYapinInvite(oldInvite)) {
      return null;
    }

    if (newInvite === oldInvite || typeof yapin.useNewInvite !== "boolean") {
      return null;
    }

    return {
      yapin: {
        newInvite: newInvite,
        oldInvite: oldInvite,
        useNewInvite: yapin.useNewInvite
      }
    };
  }

  function cloneLinks(links) {
    return {
      yapin: {
        newInvite: links.yapin.newInvite,
        oldInvite: links.yapin.oldInvite,
        useNewInvite: links.yapin.useNewInvite
      }
    };
  }

  function linksPayload(links) {
    var yapin = links.yapin;

    return {
      yapin: {
        newInvite: yapin.newInvite,
        oldInvite: yapin.oldInvite,
        useNewInvite: Boolean(yapin.useNewInvite)
      }
    };
  }

  function linksSignature(links) {
    var yapin = links.yapin;
    return (
      yapin.newInvite +
      "|" +
      yapin.oldInvite +
      "|" +
      (yapin.useNewInvite ? "true" : "false")
    );
  }

  function activeYapinInvite(links) {
    var yapin = links.yapin;
    return yapin.useNewInvite ? yapin.newInvite : yapin.oldInvite;
  }

  var LINKS_HELP =
    "This file controls the Yapin invite link shown across the site. Both the new and old invite " +
    "links stay listed here so staff can switch between them. Set \"useNewInvite\" to true to show " +
    "the new invite link, or false to show the old link again. Edit it, commit it, and GitHub Pages " +
    "publishes the change. The staff panel (Left Alt + F2) previews the switch and writes a copy of " +
    "this file for you.";

  function linksFileText(links) {
    var payload = linksPayload(links);

    return (
      JSON.stringify(
        {
          _help: LINKS_HELP,
          yapin: payload.yapin
        },
        null,
        2
      ) + "\n"
    );
  }

  var KDF = {
    id: "pbkdf2-sha256",
    iterations: 600000,
    saltBytes: 16,
    keyBytes: 32
  };

  function sha256(text) {
    if (
      !window.crypto ||
      !window.crypto.subtle ||
      typeof window.TextEncoder !== "function"
    ) {
      return Promise.reject(new Error("unsupported"));
    }

    var bytes = new window.TextEncoder().encode(text);

    return window.crypto.subtle.digest("SHA-256", bytes).then(function (buffer) {
      var view = new Uint8Array(buffer);
      var out = "";

      for (var i = 0; i < view.length; i += 1) {
        out += (view[i] < 16 ? "0" : "") + view[i].toString(16);
      }

      return out;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Staff codes                                                         */
  /*                                                                     */
  /* Codes are derived with PBKDF2-HMAC-SHA256, a per-account random     */
  /* salt, and a high iteration count, then stored as one string:        */
  /*   pbkdf2-sha256$<iterations>$<salt base64>$<key base64>             */
  /* A bare 64-hex value from an older staff.json is still accepted so   */
  /* nobody is locked out mid-upgrade; the panel asks for a rotation.    */
  /* ------------------------------------------------------------------ */

  function kdfAvailable() {
    return Boolean(
      window.crypto &&
        window.crypto.subtle &&
        typeof window.crypto.getRandomValues === "function" &&
        typeof window.TextEncoder === "function" &&
        typeof window.btoa === "function" &&
        typeof window.atob === "function"
    );
  }

  function toBase64(bytes) {
    var binary = "";

    for (var i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }

    return window.btoa(binary);
  }

  function fromBase64(text) {
    var binary = window.atob(text);
    var bytes = new Uint8Array(binary.length);

    for (var i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
  }

  function randomBytes(length) {
    var bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    return bytes;
  }

  function deriveCode(code, salt, iterations) {
    return window.crypto.subtle
      .importKey("raw", new window.TextEncoder().encode(code), "PBKDF2", false, [
        "deriveBits"
      ])
      .then(function (key) {
        return window.crypto.subtle.deriveBits(
          {
            name: "PBKDF2",
            salt: salt,
            iterations: iterations,
            hash: "SHA-256"
          },
          key,
          KDF.keyBytes * 8
        );
      })
      .then(function (buffer) {
        return new Uint8Array(buffer);
      });
  }

  function createCodeHash(code) {
    if (!kdfAvailable()) {
      return Promise.reject(new Error("unsupported"));
    }

    var salt = randomBytes(KDF.saltBytes);

    return deriveCode(code, salt, KDF.iterations).then(function (key) {
      return (
        KDF.id +
        "$" +
        KDF.iterations +
        "$" +
        toBase64(salt) +
        "$" +
        toBase64(key)
      );
    });
  }

  function sameText(left, right) {
    var a = String(left || "");
    var b = String(right || "");

    if (a.length !== b.length) {
      return false;
    }

    var diff = 0;

    for (var i = 0; i < a.length; i += 1) {
      diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
    }

    return diff === 0;
  }

  function verifyCode(code, stored) {
    var value = String(stored || "").trim();

    if (!value) {
      return Promise.resolve({ ok: true, legacy: false });
    }

    if (/^pbkdf2-sha256\$/i.test(value)) {
      var parts = value.split("$");
      var iterations = parseInt(parts[1], 10);

      if (
        parts.length !== 4 ||
        !(iterations >= 1) ||
        iterations > 5000000 ||
        !parts[2] ||
        !parts[3]
      ) {
        return Promise.resolve({ ok: false, legacy: false });
      }

      var salt;

      try {
        salt = fromBase64(parts[2]);
      } catch (error) {
        return Promise.resolve({ ok: false, legacy: false });
      }

      return deriveCode(code, salt, iterations).then(function (key) {
        return { ok: sameText(toBase64(key), parts[3].trim()), legacy: false };
      });
    }

    return sha256(code).then(function (hash) {
      return { ok: sameText(hash, normaliseHash(value)), legacy: true };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Release data                                                        */
  /* ------------------------------------------------------------------ */

  var TOKENS = {
    version: function (data) {
      return data.version;
    },
    "v-version": function (data) {
      return "v" + data.version;
    },
    date: function (data) {
      return formatDate(data.released);
    },
    package: function (data) {
      return data.package;
    },
    size: function (data) {
      return data.sizeKB + "\u00a0KB";
    },
    sha256: function (data) {
      return data.sha256 || "Not published";
    }
  };

  function applyRelease(data, editable) {
    var nodes = document.querySelectorAll("[data-release]");

    for (var i = 0; i < nodes.length; i += 1) {
      var key = nodes[i].getAttribute("data-release");
      var format = TOKENS[key];

      if (!format) {
        continue;
      }

      nodes[i].textContent = format(data);

      if (editable) {
        nodes[i].setAttribute("title", "Staff preview - Left Alt + F2 to edit");
      } else {
        nodes[i].removeAttribute("title");
      }
    }
  }

  function activeRelease() {
    return session && draft ? draft : baseRelease;
  }

  function activeLinks() {
    return session && linksDraft ? linksDraft : baseLinks;
  }

  function linksIsPreviewing() {
    return Boolean(
      session &&
        linksDraft &&
        linksSignature(linksDraft) !== linksSignature(baseLinks)
    );
  }

  function applyYapinLinks(links) {
    var url = activeYapinInvite(links);
    var nodes = document.querySelectorAll("[data-yapin-link]");

    for (var i = 0; i < nodes.length; i += 1) {
      nodes[i].setAttribute("href", url);
    }
  }

  function syncLinksUI() {
    if (!ui.linksUseNew) {
      return;
    }

    var active = activeLinks();
    var previewing = linksIsPreviewing();

    ui.linksUseNew.value = active.yapin.useNewInvite ? "true" : "false";

    if (ui.linksActive) {
      ui.linksActive.textContent = activeYapinInvite(active);
    }

    if (ui.linksPublished) {
      ui.linksPublished.textContent = baseLinks.yapin.useNewInvite
        ? "true (new link)"
        : "false (old link)";
    }

    if (ui.linksSummary) {
      ui.linksSummary.hidden = !previewing;
    }

    if (ui.linksReset) {
      ui.linksReset.disabled = !previewing;
    }
  }

  function refreshLinks() {
    applyYapinLinks(activeLinks());
    syncLinksUI();
    refreshStaffBadge();
  }

  function setStaffOn(on) {
    if (on) {
      root.classList.add("staff-on");
    } else {
      root.classList.remove("staff-on");
    }
  }

  function ensureBadge() {
    if (!badge) {
      badge = document.createElement("button");
      badge.type = "button";
      badge.className = "staff-badge";
      badge.addEventListener("click", function () {
        openPanel();
      });
      document.body.appendChild(badge);
    }

    return badge;
  }

  function showBadge(data) {
    var node = ensureBadge();

    node.textContent = "Staff preview: v" + data.version;
    node.setAttribute(
      "aria-label",
      "Open the staff panel. This browser is previewing version " +
        data.version +
        "."
    );
  }

  function showLinksBadge() {
    var node = ensureBadge();

    node.textContent = "Staff preview: Yapin link";
    node.setAttribute(
      "aria-label",
      "Open the staff panel. This browser is previewing a Yapin invite link."
    );
  }

  function hideBadge() {
    if (badge && badge.parentNode) {
      badge.parentNode.removeChild(badge);
    }

    badge = null;
  }

  function refreshStaffBadge() {
    if (session && draft) {
      showBadge(activeRelease());
    } else if (linksIsPreviewing()) {
      showLinksBadge();
    } else {
      hideBadge();
    }
  }

  function refreshPreview() {
    var data = activeRelease();

    applyRelease(data, Boolean(session && draft));
    setStaffOn(Boolean(session && draft));
    refreshStaffBadge();
  }

  function restoreSession() {
    var saved = readJSON(STORAGE_SESSION);

    if (!saved || typeof saved.username !== "string") {
      return;
    }

    if (typeof saved.expires !== "number" || saved.expires < Date.now()) {
      removeKey(STORAGE_SESSION);
      return;
    }

    session = saved;
    draft = sanitiseRelease(readJSON(STORAGE_DRAFT));
    linksDraft = sanitiseLinks(readJSON(STORAGE_LINKS_DRAFT));
  }

  function loadRelease() {
    if (typeof window.fetch !== "function") {
      return;
    }

    window
      .fetch(sitePath(RELEASE_PATH), { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })
      .then(function (data) {
        var clean = sanitiseRelease(data);

        if (!clean) {
          return;
        }

        baseRelease = clean;

        if (!(session && draft)) {
          applyRelease(baseRelease, false);
        } else if (ui.json) {
          renderJSON(activeRelease());
        }
      })
      .catch(function () {
        /* Keep the values already written into the HTML. */
      });
  }

  function loadLinks() {
    if (typeof window.fetch !== "function") {
      refreshLinks();
      return;
    }

    window
      .fetch(sitePath(LINKS_PATH), { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })
      .then(function (data) {
        var clean = sanitiseLinks(data);

        if (!clean) {
          return;
        }

        baseLinks = clean;

        if (
          linksDraft &&
          linksSignature(linksDraft) === linksSignature(baseLinks)
        ) {
          linksDraft = null;
          removeKey(STORAGE_LINKS_DRAFT);
        }

        refreshLinks();
      })
      .catch(function () {
        /* Keep the new Yapin link already written into the HTML. */
      });
  }

  /* ------------------------------------------------------------------ */
  /* Panel markup                                                        */
  /* ------------------------------------------------------------------ */

  var PANEL_HTML = [
    '<div class="staff-scrim" data-staff-close></div>',
    '<section class="staff-panel" role="dialog" aria-modal="true" aria-labelledby="staff-title" tabindex="-1" data-staff-panel>',
    '  <div class="staff-head">',
    "    <div>",
    '      <p class="kicker">Staff tools</p>',
    '      <h2 id="staff-title">Staff panel</h2>',
    "    </div>",
    '    <button class="staff-close" type="button" data-staff-close aria-label="Close staff tools">',
    '      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"></path></svg>',
    "    </button>",
    "  </div>",

    '  <div class="staff-view" data-staff-view="signin">',
    '    <p class="staff-note">This panel is a local staff tool, not a Discord sign-in. No request leaves this page and nothing you type is sent anywhere. The account list is the public file <code>assets/data/staff.json</code>. Enter your username, user ID, or display name.</p>',
    '    <form class="staff-form" data-staff-signin novalidate>',
    '      <div class="staff-field">',
    '        <label for="staff-user">Discord username, user ID, or display name</label>',
    '        <input id="staff-user" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="username or user ID" required>',
    "      </div>",
    '      <div class="staff-field" data-staff-code-wrap>',
    '        <label for="staff-code">Staff code</label>',
    '        <input id="staff-code" type="password" autocomplete="off" spellcheck="false">',
    '        <p class="staff-field-note">Only accounts with a staff code need this. Leave it blank if your account has none.</p>',
    "      </div>",
    '      <p class="staff-msg" data-staff-msg role="status"></p>',
    '      <div class="staff-actions">',
    '        <button class="btn btn-primary" type="submit">Unlock staff panel</button>',
    '        <button class="staff-linkbtn" type="button" data-staff-pick>Load staff.json from disk</button>',
    '        <input type="file" accept="application/json,.json" data-staff-file hidden>',
    "      </div>",
    "    </form>",
    '    <p class="staff-hint">Left Alt + F2 opens this panel. Escape closes it.</p>',
    "  </div>",

    '  <div class="staff-view" data-staff-view="editor" hidden>',
    '    <p class="staff-who" data-staff-who></p>',
    '    <form class="staff-form" data-staff-editor novalidate>',
    '      <div class="staff-grid">',
    '        <div class="staff-field">',
    '          <label for="staff-version">Version</label>',
    '          <input id="staff-version" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" placeholder="3.0.1">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-date">Release date</label>',
    '          <input id="staff-date" type="date">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-package">Package file</label>',
    '          <input id="staff-package" type="text" autocomplete="off" spellcheck="false" placeholder="RedFCU-AI.unitypackage">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-size">Size in KB</label>',
    '          <input id="staff-size" type="number" min="1" step="1" inputmode="numeric" placeholder="360">',
    "        </div>",
    '        <div class="staff-field staff-field-wide">',
    '          <label for="staff-sha256">SHA-256 checksum of the package</label>',
    '          <input id="staff-sha256" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="64 hexadecimal characters">',
    '          <p class="staff-field-note">Required. Use the SHA-256 of the published package file, with or without a leading "sha256:".</p>',
    "        </div>",
    "      </div>",
    '      <p class="staff-msg" data-staff-edit-msg role="status"></p>',
    '      <div class="staff-actions">',
    '        <button class="btn btn-primary" type="submit" data-staff-apply>Preview on this page</button>',
    '        <button class="btn btn-secondary" type="button" data-staff-save>Download release.json</button>',
    '        <button class="btn btn-secondary" type="button" data-staff-copy>Copy JSON</button>',
    '        <button class="btn btn-secondary" type="button" data-staff-reset>Reset</button>',
    '        <button class="staff-linkbtn" type="button" data-staff-signout>Sign out</button>',
    "      </div>",
    "    </form>",

    '    <details class="staff-details">',
    "      <summary>How these changes reach visitors</summary>",
    "      <p>A preview only changes this browser. Visitors keep seeing the published file until you commit a new one.</p>",
    "      <ol>",
    "        <li>Press <strong>Download release.json</strong>.</li>",
    "        <li>Replace <code>assets/data/release.json</code> in your copy of the site with the downloaded file.</li>",
    "        <li>Upload it to the repository at the same path and commit. GitHub Pages republishes within a minute or two.</li>",
    "      </ol>",
    '      <pre class="staff-code" data-staff-json></pre>',
    "    </details>",

    '    <details class="staff-details" data-staff-links>',
    '      <summary>Yapin invite link <span class="staff-summary-badge" data-links-summary hidden>Previewing</span></summary>',
    "      <p>Editor and above. Switch the invite link used by every Yapin link on the site. Both the new and old links stay in <code>assets/data/links.json</code>, so the old link can be turned back on later. Changes preview in this browser only until <code>links.json</code> is published.</p>",
    '      <div class="staff-field">',
    '        <label for="staff-yapin-use-new">Use new Yapin invite (true / false)</label>',
    '        <select id="staff-yapin-use-new" data-links-use-new>',
    '          <option value="true">true - show new invite (CKgjRGCWEQ)</option>',
    '          <option value="false">false - show old invite (RedFCU)</option>',
    "        </select>",
    '        <p class="staff-field-note">true uses <code>https://yapin.gg/invite/CKgjRGCWEQ</code>. false uses the old <code>https://yapin.gg/invite/RedFCU</code> link again.</p>',
    "      </div>",
    '      <p class="staff-field-note">Active link: <code data-links-active></code></p>',
    '      <p class="staff-field-note">Published in <code>assets/data/links.json</code>: <span data-links-published></span></p>',
    '      <p class="staff-msg" data-links-msg role="status"></p>',
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-links-download>Download links.json</button>',
    '        <button class="btn btn-secondary" type="button" data-links-copy>Copy JSON</button>',
    '        <button class="btn btn-secondary" type="button" data-links-reset disabled>Reset to published link</button>',
    '        <button class="staff-linkbtn" type="button" data-links-pick>Load links.json from disk</button>',
    '        <input type="file" accept="application/json,.json" data-links-file hidden>',
    "      </div>",
    '      <p class="staff-field-note">After downloading, replace <code>assets/data/links.json</code> in the repository with the file and commit it. GitHub Pages then shows the chosen link to visitors.</p>',
    "    </details>",

    '    <details class="staff-details" data-staff-review>',
    "      <summary>Review a creator, community, project, or bot application</summary>",
    "      <p>Admin and owner only. Choose the <code>.json</code> file an applicant downloaded. It is read in this browser and is never uploaded. The file is unsigned and self-reported, so confirm who sent it and check the evidence yourself.</p>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-review-pick>Choose application file</button>',
    '        <input type="file" accept="application/json,.json" data-review-file hidden>',
    "      </div>",
    '      <p class="staff-msg" data-review-msg role="status"></p>',

    '      <div class="staff-review" data-review-body hidden tabindex="-1">',
    '        <div class="review-top">',
    "          <div>",
    '            <p class="staff-gen-label">Applicant</p>',
    '            <h3 class="review-name" data-review-name></h3>',
    '            <p class="review-sub" data-review-sub></p>',
    "          </div>",
    '          <span class="program-status program-status-open" data-review-state>In review</span>',
    "        </div>",

    '        <dl class="review-facts">',
    '          <div><dt data-review-dt-project>Project</dt><dd data-review-project></dd></div>',
    '          <div><dt data-review-dt-url>Project URL</dt><dd data-review-url></dd></div>',
    '          <div><dt>Role claimed</dt><dd data-review-role></dd></div>',
    '          <div><dt data-review-dt-platforms>Platforms</dt><dd data-review-platforms></dd></div>',
    '          <div data-review-purpose-wrap hidden><dt>What the bot does</dt><dd data-review-purpose></dd></div>',
    '          <div><dt>Discord</dt><dd data-review-discord></dd></div>',
    '          <div><dt>Discord or Yapin ID</dt><dd data-review-discord-id></dd></div>',
    '          <div><dt>File created</dt><dd data-review-created></dd></div>',
    '          <div data-review-creator-wrap hidden><dt>Verified Creator ID</dt><dd data-review-creator></dd></div>',
    '          <div data-review-member-wrap hidden><dt>Approximate members</dt><dd data-review-member></dd></div>',
    "        </dl>",

    '        <p class="staff-gen-label">Evidence</p>',
    '        <div class="review-evidence" data-review-evidence></div>',

    '        <div data-review-notes-wrap hidden>',
    '          <p class="staff-gen-label">Notes</p>',
    '          <div class="review-evidence" data-review-notes></div>',
    "        </div>",

    '        <p class="staff-gen-label">Confirmations made by the applicant</p>',
    '        <ul class="review-confirm" data-review-confirm></ul>',

    '        <fieldset class="review-checks">',
    "          <legend>Review checklist</legend>",
    "          <p>All five must be checked before a decision. Accept only when you have opened the evidence links and are satisfied that the applicant speaks for the project.</p>",
    '          <label><input type="checkbox" data-review-check> I confirmed the applicant&rsquo;s Discord identity with them.</label>',
    '          <label><input type="checkbox" data-review-check> I opened the URL and the evidence links.</label>',
    '          <label><input type="checkbox" data-review-check> I checked that the evidence supports ownership or authorization.</label>',
    '          <label><input type="checkbox" data-review-check> I found no conflicting claim or unresolved concern.</label>',
    '          <label><input type="checkbox" data-review-check> I understand a decision is final for this file and must be sent to the applicant myself.</label>',
    "        </fieldset>",

    '        <div class="staff-field">',
    '          <label for="staff-review-reason">Decline reason <span class="optional">Optional</span></label>',
    '          <textarea id="staff-review-reason" data-review-reason rows="2" placeholder="Included in the decline message if you fill it in"></textarea>',
    "        </div>",

    '        <div class="staff-actions">',
    '          <button class="btn btn-primary" type="button" data-review-accept disabled>Accept application</button>',
    '          <button class="btn btn-danger" type="button" data-review-decline disabled>Decline application</button>',
    '          <button class="staff-linkbtn" type="button" data-review-clear>Close review</button>',
    "        </div>",
    '        <p class="staff-msg" data-review-decision-msg role="status"></p>',

    '        <div class="staff-decision" data-review-accepted hidden tabindex="-1">',
    '          <p class="staff-gen-label">Verification ID</p>',
    '          <p class="staff-hash staff-gen-code" data-review-id></p>',
    '          <p class="staff-gen-label">Message to send to the applicant</p>',
    '          <pre class="staff-code staff-message" data-review-accept-message></pre>',
    '          <div class="staff-actions">',
    '            <button class="staff-linkbtn" type="button" data-review-copy-accept>Copy message</button>',
    "          </div>",
    '          <p class="staff-gen-label">Badge to send</p>',
    '          <a class="review-badge-link" data-review-badge-image href="assets/img/redfcu-verified-creator-badge.png" download="redfcu-verified-creator-badge.png" aria-label="Download the RedFCU Verified Creator badge as a PNG">',
    '            <img class="review-badge" data-review-badge-preview src="assets/img/redfcu-verified-creator-badge.png" alt="" width="512" height="512" decoding="async">',
    "          </a>",
    '          <p class="form-hint" data-review-badge-hint>This is the Verified Creator badge supplied by RedFCU. The review tool does not generate or alter badges. Click the badge or press Download badge PNG to save it, then send the file with the message above. If your browser opens the image instead of saving it, right-click or long-press it and choose Save image as&hellip;</p>',
    '          <div class="staff-actions">',
    '            <a class="btn btn-secondary" data-review-badge href="assets/img/redfcu-verified-creator-badge.png" download="redfcu-verified-creator-badge.png">Download badge PNG</a>',
    "          </div>",
    '          <p class="staff-msg" data-review-badge-missing hidden></p>',
    '          <p class="staff-msg" data-review-badge-msg role="status"></p>',
    "        </div>",

    '        <div class="staff-decision" data-review-declined hidden tabindex="-1">',
    '          <p class="staff-gen-label">Message to send to the applicant</p>',
    '          <pre class="staff-code staff-message" data-review-decline-message></pre>',
    '          <div class="staff-actions">',
    '            <button class="staff-linkbtn" type="button" data-review-copy-decline>Copy message</button>',
    "          </div>",
    "        </div>",

    '        <div class="staff-actions" data-review-restart hidden>',
    '          <button class="btn btn-secondary" type="button" data-review-another>Start another review</button>',
    "        </div>",
    "      </div>",
    "    </details>",

    '    <details class="staff-details" data-staff-withdraw>',
    "      <summary>Withdraw a verification</summary>",
    "      <p>Admin and owner only. A badge that has already been sent cannot be deleted or recalled. Withdrawing a verification ends the permission to use it and makes the verification ID invalid. It does not remove copies that already exist, so the message tells the recipient to take the badge down. Keep a private record of every withdrawal; this page stores nothing.</p>",
    '      <div class="staff-grid">',
    '        <div class="staff-field">',
    '          <label for="staff-withdraw-id">Verification ID</label>',
    '          <input id="staff-withdraw-id" data-withdraw-id type="text" autocomplete="off" spellcheck="false" placeholder="RFCU-VC-2026-XXXXXX">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-withdraw-kind">Program</label>',
    '          <select id="staff-withdraw-kind" data-withdraw-kind>',
    '            <option value="creator">Verified Creator</option>',
    '            <option value="project">Verified Project</option>',
    '            <option value="community">Verified Community</option>',
    '            <option value="bot">Verified Bot</option>',
    "          </select>",
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-withdraw-name">Recipient name</label>',
    '          <input id="staff-withdraw-name" data-withdraw-name type="text" autocomplete="off" maxlength="120" placeholder="Name used in the message">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-withdraw-subject">Project, community, or bot name</label>',
    '          <input id="staff-withdraw-subject" data-withdraw-subject type="text" autocomplete="off" maxlength="120">',
    "        </div>",
    "      </div>",
    '      <div class="staff-field">',
    '        <label for="staff-withdraw-reason">Reason <span class="optional">Optional</span></label>',
    '        <textarea id="staff-withdraw-reason" data-withdraw-reason rows="2" maxlength="500" placeholder="Included in the withdrawal message if you fill it in"></textarea>',
    "      </div>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-withdraw-generate>Generate withdrawal message</button>',
    "      </div>",
    '      <p class="staff-msg" data-withdraw-msg role="status"></p>',
    '      <div class="staff-decision" data-withdraw-result hidden tabindex="-1">',
    '        <p class="staff-gen-label">Message to send</p>',
    '        <pre class="staff-code staff-message" data-withdraw-message></pre>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-withdraw-copy>Copy message</button>',
    "        </div>",
    "      </div>",
    "    </details>",

    '    <details class="staff-details" data-staff-blacklist>',
    '      <summary>Blacklisted users and companies <span class="staff-summary-badge" data-blacklist-summary hidden>Unpublished</span></summary>',
    "      <p>Admin and owner only. Add a user or company to the public list at <code>assets/data/blacklist.json</code>. Each entry shows only a public username or company name, its status (Blacklisted, Pending, or Blacklist Revoked), a reason, and the date it was listed. Blacklisted means the restriction is in effect. Pending means the listing is under staff review and the restriction remains in effect until changed. Blacklist Revoked means the listing is kept on the public page with revoked status and the restriction is lifted. A Blacklisted or Pending listing limits the person or company from every program RedFCU operates and from RedFCU-owned Discord, Yapin, and other support servers only. It is not a legal finding. Never add private information such as legal names, addresses, phone numbers, IP addresses, ID numbers, or other personal details.</p>",
    '      <div class="staff-grid">',
    '        <div class="staff-field">',
    '          <label for="staff-blacklist-type">Type</label>',
    '          <select id="staff-blacklist-type" data-blacklist-type>',
    '            <option value="user">User</option>',
    '            <option value="company">Company</option>',
    "          </select>",
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-blacklist-entry-status">Status</label>',
    '          <select id="staff-blacklist-entry-status" data-blacklist-entry-status>',
    '            <option value="Blacklisted">Blacklisted</option>',
    '            <option value="Pending">Pending</option>',
    '            <option value="Blacklist Revoked">Blacklist Revoked</option>',
    "          </select>",
    "        </div>",
    "      </div>",
    '      <div class="staff-grid">',
    '        <div class="staff-field">',
    '          <label for="staff-blacklist-date">Date listed</label>',
    '          <input id="staff-blacklist-date" data-blacklist-date type="date">',
    "        </div>",
    "      </div>",
    '      <p class="staff-field-note">Status is published with the listing. Change an existing entry by removing it from the working list and adding it again with the new status, reason, or date. A status-only change counts as unpublished until you download and publish blacklist.json.</p>',
    '      <div class="staff-field">',
    '        <div class="staff-field-head">',
    '          <label for="staff-blacklist-name" data-blacklist-name-label>Public username</label>',
    '          <span class="staff-char-count" data-blacklist-name-count>0 / 80</span>',
    "        </div>",
    '        <input id="staff-blacklist-name" data-blacklist-name type="text" maxlength="80" autocomplete="off" spellcheck="false" placeholder="public username">',
    "      </div>",
    '      <div class="staff-field">',
    '        <label for="staff-blacklist-preset">Preset reason <span class="optional">Optional</span></label>',
    '        <select id="staff-blacklist-preset" data-blacklist-preset>',
    '          <option value="">Choose a preset to fill the reason</option>',
    "        </select>",
    '        <p class="staff-field-note">Picking a preset replaces the reason below with editable, public-safe wording. Change it as needed before adding the entry.</p>',
    "      </div>",
    '      <div class="staff-field">',
    '        <div class="staff-field-head">',
    '          <label for="staff-blacklist-reason">Reason</label>',
    '          <span class="staff-char-count" data-blacklist-reason-count>0 / 1000</span>',
    "        </div>",
    '        <textarea id="staff-blacklist-reason" data-blacklist-reason rows="3" maxlength="1000" placeholder="Short, factual reason shown on the public page"></textarea>',
    '        <p class="staff-field-note">Write a short, factual reason. Do not include private or personal information.</p>',
    "      </div>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-blacklist-add>Add to list</button>',
    '        <button class="staff-linkbtn" type="button" data-blacklist-pick>Load blacklist.json from disk</button>',
    '        <input type="file" accept="application/json,.json" data-blacklist-file hidden>',
    "      </div>",
    '      <p class="staff-msg" data-blacklist-msg role="status"></p>',
    '      <div class="staff-blacklist-heading">',
    '        <p class="staff-gen-label">Working list (<span data-blacklist-count>0</span>)</p>',
    '        <p class="staff-blacklist-status" data-blacklist-status>Waiting for the published list to load.</p>',
    "      </div>",
    '      <p class="staff-field-note" data-blacklist-empty>Load the published blacklist to see its entries, or add one above.</p>',
    '      <ul class="staff-blacklist-list" data-blacklist-list hidden></ul>',
    '      <div class="staff-actions">',
    '        <button class="btn btn-primary" type="button" data-blacklist-download>Download blacklist.json</button>',
    '        <button class="btn btn-secondary" type="button" data-blacklist-copy>Copy JSON</button>',
    '        <button class="btn btn-secondary" type="button" data-blacklist-reset>Reset to published list</button>',
    "      </div>",
    '      <details class="staff-details">',
    "        <summary>How this list reaches visitors</summary>",
    "        <p>Add or remove entries here, then press <strong>Download blacklist.json</strong>. Replace <code>assets/data/blacklist.json</code> in your copy of the site with the downloaded file, upload it to the repository at the same path, and commit. Visitors see the change after GitHub Pages republishes. Nothing is sent anywhere from this panel.</p>",
    '        <pre class="staff-code" data-blacklist-json></pre>',
    "      </details>",
    "    </details>",

    '    <details class="staff-details" data-staff-appeal>',
    "      <summary>Review a blacklist appeal</summary>",
    "      <p>Admin and owner only. Choose the <code>.json</code> appeal file a listed person emailed to <code>appeals-programs@red-federal-code-union.com</code>. It is read in this browser and is never uploaded. The file is unsigned and self-reported, so confirm who sent the email and check the public evidence yourself. Appeals do not require a RedFCU Discord or Yapin account; deny an appeal emailed after the person opened a Discord or Yapin ticket, and deny more than one appeal email. Never ask for or accept passwords, private messages, another person's private information, physical addresses, phone numbers, IP addresses, identification numbers, last names, or middle names.</p>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-appeal-review-pick>Choose appeal file</button>',
    '        <input type="file" accept="application/json,.json" data-appeal-review-file hidden>',
    "      </div>",
    '      <p class="staff-msg" data-appeal-review-msg role="status"></p>',
    '      <div class="staff-review" data-appeal-review-body hidden tabindex="-1">',
    '        <div class="review-top">',
    "          <div>",
    '            <p class="staff-gen-label">Appellant</p>',
    '            <h3 class="review-name" data-appeal-review-name></h3>',
    '            <p class="review-sub" data-appeal-review-sub></p>',
    "          </div>",
    '          <span class="program-status program-status-closed" data-appeal-review-state>No match</span>',
    "        </div>",
    '        <dl class="review-facts">',
    '          <div><dt>Listing type</dt><dd data-appeal-review-type></dd></div>',
    '          <div><dt>Listed public name</dt><dd data-appeal-review-listed></dd></div>',
    '          <div><dt>Current public name</dt><dd data-appeal-review-current></dd></div>',
    '          <div><dt>Reply email</dt><dd data-appeal-review-email></dd></div>',
    '          <div><dt>File created</dt><dd data-appeal-review-created></dd></div>',
    "        </dl>",
    '        <p class="staff-gen-label">Reason</p>',
    '        <div class="review-evidence" data-appeal-review-reason></div>',
    '        <p class="staff-gen-label">Public evidence links</p>',
    '        <div class="review-evidence" data-appeal-review-evidence></div>',
    '        <p class="staff-gen-label">Confirmations made by the appellant</p>',
    '        <ul class="review-confirm" data-appeal-review-confirm></ul>',
    '        <div class="staff-decision" data-appeal-review-match hidden>',
    '          <p class="staff-gen-label">Matching working list entry</p>',
    '          <p class="staff-field-note" data-appeal-review-match-text></p>',
    '          <div class="staff-actions">',
    '            <button class="btn btn-danger" type="button" data-appeal-review-remove>Remove listing from working list</button>',
    "          </div>",
    "        </div>",
    '        <p class="staff-field-note" data-appeal-review-nomatch hidden></p>',
    "        <p class=\"staff-field-note\">Removing an entry changes only the working list in this browser. To keep the public record with the restriction lifted, remove the entry and add it again with status <strong>Blacklist Revoked</strong> in the blacklist section; use <strong>Pending</strong> while a listing is under review. Download <code>blacklist.json</code> from the blacklist section and publish it to update visitors. An appeal does not guarantee removal, change, or revocation.</p>",
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-appeal-review-clear>Close appeal</button>',
    "        </div>",
    '        <p class="staff-msg" data-appeal-review-action-msg role="status"></p>',
    "      </div>",
    "    </details>",

    '    <details class="staff-details" data-staff-hire>',
    "      <summary>New staff account</summary>",
    "      <p>Owner only. Fill this in once and copy the account entry into <code>staff.json</code>. A six-word staff code is generated for you and shown a single time. Only its PBKDF2 hash is written to the file. Give the code to the person privately; the file is public, so a short code can be attacked offline.</p>",
    '      <div class="staff-grid">',
    '        <div class="staff-field">',
    '          <label for="staff-new-username">Discord username</label>',
    '          <input id="staff-new-username" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="username">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-new-display">Display name</label>',
    '          <input id="staff-new-display" type="text" autocomplete="off" spellcheck="false" placeholder="Name shown in the panel">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-new-intro">Name for introduction <span class="optional">Optional</span></label>',
    '          <input id="staff-new-intro" type="text" autocomplete="off" spellcheck="false" placeholder="Defaults to the Discord username">',
    '          <p class="form-hint">Use a first or public name only. Never ask for a last or middle name.</p>',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-new-pronouns">Pronouns <span class="optional">Optional</span></label>',
    '          <input id="staff-new-pronouns" type="text" autocomplete="off" spellcheck="false" placeholder="For example: He/Him">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-new-id">Discord or Yapin user ID</label>',
    '          <input id="staff-new-id" type="text" autocomplete="off" spellcheck="false" maxlength="36" placeholder="000000000000000000 or 8a2c94c1-de91-4e73-a425-dfd178c390dc">',
    "        </div>",
    '        <div class="staff-field">',
    '          <label for="staff-new-role">Rank</label>',
    '          <select id="staff-new-role">',
    '            <option value="viewer">Viewer - read only</option>',
    '            <option value="editor" selected>Editor - preview release changes</option>',
    '            <option value="maintainer">Maintainer - also replace own code</option>',
    '            <option value="admin">Admin - review applications, replace codes</option>',
    '            <option value="owner">Owner - also hire</option>',
    "          </select>",
    "        </div>",
    "      </div>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-staff-generate>Hire staff account</button>',
    "      </div>",
    '      <p class="staff-msg" data-staff-generate-msg role="status"></p>',
    '      <div class="staff-confirm" data-staff-confirm hidden>',
    '        <p class="staff-gen-label">Confirm it is you</p>',
    "        <p>Hiring takes the owner account and its staff code again. A different account is refused.</p>",
    '        <form class="staff-form" data-staff-confirm-form novalidate>',
    '          <div class="staff-field">',
    '            <label for="staff-confirm-user">Owner username or user ID</label>',
    '            <input id="staff-confirm-user" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">',
    "          </div>",
    '          <div class="staff-field">',
    '            <label for="staff-confirm-code">Owner staff code</label>',
    '            <input id="staff-confirm-code" type="password" autocomplete="off" spellcheck="false">',
    "          </div>",
    '          <div class="staff-actions">',
    '            <button class="btn btn-primary" type="submit">Confirm and generate</button>',
    '            <button class="staff-linkbtn" type="button" data-staff-confirm-cancel>Cancel</button>',
    "          </div>",
    "        </form>",
    "      </div>",
    '      <div class="staff-gen" data-staff-generate-result hidden>',
    '        <p class="staff-gen-label">Staff code - give this to the person, once</p>',
    '        <p class="staff-hash staff-gen-code" data-staff-generate-code></p>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-copy-code>Copy staff code</button>',
    "        </div>",
    '        <p class="staff-gen-label">codeHash - public, goes in staff.json</p>',
    '        <p class="staff-hash" data-staff-generate-hash></p>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-copy-hash>Copy codeHash</button>',
    "        </div>",
    '        <p class="staff-gen-label">Account entry</p>',
    '        <pre class="staff-code" data-staff-generate-json></pre>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-copy-account>Copy account JSON</button>',
    "        </div>",
    '        <p class="staff-gen-label">Introduction - send this to the person</p>',
    '        <pre class="staff-code staff-message" data-staff-generate-intro></pre>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-copy-intro>Copy introduction</button>',
    "        </div>",
    "      </div>",
    "    </details>",

    '    <details class="staff-details" data-staff-replace>',
    "      <summary>Replace a staff code</summary>",
    "      <p>For a forgotten or leaked code. Nothing can be decoded from a stored hash, so the only way back is a new code: this generates one, derives it with PBKDF2-SHA256 (600,000 iterations and a random salt), and prints the entry to paste into <code>staff.json</code>. The old code stops working as soon as the new hash is published.</p>",
    '      <div class="staff-field">',
    '        <label for="staff-reset-user">Username or user ID</label>',
    '        <input id="staff-reset-user" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="username">',
    "      </div>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-staff-replace-code>Generate new code</button>',
    "      </div>",
    '      <p class="staff-msg" data-staff-replace-msg role="status"></p>',
    '      <div class="staff-gen" data-staff-replace-result hidden>',
    '        <p class="staff-gen-label">New staff code - give it to the person, once</p>',
    '        <p class="staff-hash staff-gen-code" data-staff-replace-code-out></p>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-replace-copy-code>Copy staff code</button>',
    "        </div>",
    '        <p class="staff-gen-label">New codeHash - replaces the old value</p>',
    '        <p class="staff-hash" data-staff-replace-hash></p>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-replace-copy-hash>Copy codeHash</button>',
    "        </div>",
    '        <p class="staff-gen-label">Account entry, ready to paste</p>',
    '        <pre class="staff-code" data-staff-replace-json></pre>',
    '        <div class="staff-actions">',
    '          <button class="staff-linkbtn" type="button" data-staff-replace-copy-account>Copy account JSON</button>',
    "        </div>",
    "      </div>",
    "    </details>",

    '    <details class="staff-details">',
    "      <summary>Derive a codeHash from a code</summary>",
    "      <p>Runs PBKDF2-SHA256 with 600,000 iterations and a fresh random salt, then prints the whole value to paste into an account's <code>codeHash</code> field in <code>staff.json</code>. The file is public, so this only slows an offline guessing attack: choose a long, unique code.</p>",
    '      <div class="staff-field">',
    '        <label for="staff-code-source">Code to hash</label>',
    '        <input id="staff-code-source" type="text" autocomplete="off" spellcheck="false">',
    "      </div>",
    '      <div class="staff-actions">',
    '        <button class="btn btn-secondary" type="button" data-staff-hash>Derive codeHash</button>',
    "      </div>",
    '      <p class="staff-hash" data-staff-hash-out role="status"></p>',
    "    </details>",
    "  </div>",
    "</section>"
  ].join("");

  function buildPanel() {
    var layer = document.createElement("div");

    layer.className = "staff-layer";
    layer.setAttribute("data-staff-layer", "");
    layer.hidden = true;
    layer.innerHTML = PANEL_HTML;
    document.body.appendChild(layer);

    ui = {
      layer: layer,
      panel: layer.querySelector("[data-staff-panel]"),
      signin: layer.querySelector('[data-staff-view="signin"]'),
      editor: layer.querySelector('[data-staff-view="editor"]'),
      signinForm: layer.querySelector("[data-staff-signin]"),
      editorForm: layer.querySelector("[data-staff-editor]"),
      user: layer.querySelector("#staff-user"),
      code: layer.querySelector("#staff-code"),
      codeWrap: layer.querySelector("[data-staff-code-wrap]"),
      msg: layer.querySelector("[data-staff-msg]"),
      editMsg: layer.querySelector("[data-staff-edit-msg]"),
      pick: layer.querySelector("[data-staff-pick]"),
      file: layer.querySelector("[data-staff-file]"),
      who: layer.querySelector("[data-staff-who]"),
      version: layer.querySelector("#staff-version"),
      date: layer.querySelector("#staff-date"),
      package: layer.querySelector("#staff-package"),
      size: layer.querySelector("#staff-size"),
      sha: layer.querySelector("#staff-sha256"),
      json: layer.querySelector("[data-staff-json]"),
      save: layer.querySelector("[data-staff-save]"),
      copy: layer.querySelector("[data-staff-copy]"),
      reset: layer.querySelector("[data-staff-reset]"),
      signout: layer.querySelector("[data-staff-signout]"),
      codeSource: layer.querySelector("#staff-code-source"),
      hash: layer.querySelector("[data-staff-hash]"),
      hashOut: layer.querySelector("[data-staff-hash-out]"),
      genUser: layer.querySelector("#staff-new-username"),
      genDisplay: layer.querySelector("#staff-new-display"),
      genIntroName: layer.querySelector("#staff-new-intro"),
      genPronouns: layer.querySelector("#staff-new-pronouns"),
      genId: layer.querySelector("#staff-new-id"),
      genRole: layer.querySelector("#staff-new-role"),
      genBtn: layer.querySelector("[data-staff-generate]"),
      genMsg: layer.querySelector("[data-staff-generate-msg]"),
      genConfirm: layer.querySelector("[data-staff-confirm]"),
      genConfirmForm: layer.querySelector("[data-staff-confirm-form]"),
      genConfirmUser: layer.querySelector("#staff-confirm-user"),
      genConfirmCode: layer.querySelector("#staff-confirm-code"),
      genConfirmCancel: layer.querySelector("[data-staff-confirm-cancel]"),
      genResult: layer.querySelector("[data-staff-generate-result]"),
      genCode: layer.querySelector("[data-staff-generate-code]"),
      genHash: layer.querySelector("[data-staff-generate-hash]"),
      genJSON: layer.querySelector("[data-staff-generate-json]"),
      genIntro: layer.querySelector("[data-staff-generate-intro]"),
      genCopyCode: layer.querySelector("[data-staff-copy-code]"),
      genCopyHash: layer.querySelector("[data-staff-copy-hash]"),
      genCopyAccount: layer.querySelector("[data-staff-copy-account]"),
      genCopyIntro: layer.querySelector("[data-staff-copy-intro]"),
      replaceUser: layer.querySelector("#staff-reset-user"),
      replaceBtn: layer.querySelector("[data-staff-replace-code]"),
      replaceMsg: layer.querySelector("[data-staff-replace-msg]"),
      replaceResult: layer.querySelector("[data-staff-replace-result]"),
      replaceCode: layer.querySelector("[data-staff-replace-code-out]"),
      replaceHash: layer.querySelector("[data-staff-replace-hash]"),
      replaceJSON: layer.querySelector("[data-staff-replace-json]"),
      replaceCopyCode: layer.querySelector("[data-staff-replace-copy-code]"),
      replaceCopyHash: layer.querySelector("[data-staff-replace-copy-hash]"),
      replaceCopyAccount: layer.querySelector("[data-staff-replace-copy-account]"),
      apply: layer.querySelector("[data-staff-apply]"),
      hireSection: layer.querySelector("[data-staff-hire]"),
      replaceSection: layer.querySelector("[data-staff-replace]"),
      reviewSection: layer.querySelector("[data-staff-review]"),
      withdrawSection: layer.querySelector("[data-staff-withdraw]"),
      blacklistSection: layer.querySelector("[data-staff-blacklist]"),
      appealSection: layer.querySelector("[data-staff-appeal]"),
      linksSection: layer.querySelector("[data-staff-links]"),
      linksUseNew: layer.querySelector("[data-links-use-new]"),
      linksActive: layer.querySelector("[data-links-active]"),
      linksPublished: layer.querySelector("[data-links-published]"),
      linksSummary: layer.querySelector("[data-links-summary]"),
      linksMsg: layer.querySelector("[data-links-msg]"),
      linksDownload: layer.querySelector("[data-links-download]"),
      linksCopy: layer.querySelector("[data-links-copy]"),
      linksReset: layer.querySelector("[data-links-reset]"),
      linksPick: layer.querySelector("[data-links-pick]"),
      linksFile: layer.querySelector("[data-links-file]"),
      blacklistType: layer.querySelector("[data-blacklist-type]"),
      blacklistEntryStatus: layer.querySelector("[data-blacklist-entry-status]"),
      blacklistDate: layer.querySelector("[data-blacklist-date]"),
      blacklistName: layer.querySelector("[data-blacklist-name]"),
      blacklistNameLabel: layer.querySelector("[data-blacklist-name-label]"),
      blacklistNameCount: layer.querySelector("[data-blacklist-name-count]"),
      blacklistReason: layer.querySelector("[data-blacklist-reason]"),
      blacklistReasonCount: layer.querySelector("[data-blacklist-reason-count]"),
      blacklistPreset: layer.querySelector("[data-blacklist-preset]"),
      blacklistAdd: layer.querySelector("[data-blacklist-add]"),
      blacklistPick: layer.querySelector("[data-blacklist-pick]"),
      blacklistFile: layer.querySelector("[data-blacklist-file]"),
      blacklistMsg: layer.querySelector("[data-blacklist-msg]"),
      blacklistSummary: layer.querySelector("[data-blacklist-summary]"),
      blacklistStatus: layer.querySelector("[data-blacklist-status]"),
      blacklistCount: layer.querySelector("[data-blacklist-count]"),
      blacklistEmpty: layer.querySelector("[data-blacklist-empty]"),
      blacklistList: layer.querySelector("[data-blacklist-list]"),
      blacklistDownload: layer.querySelector("[data-blacklist-download]"),
      blacklistCopy: layer.querySelector("[data-blacklist-copy]"),
      blacklistReset: layer.querySelector("[data-blacklist-reset]"),
      blacklistJSON: layer.querySelector("[data-blacklist-json]"),
      appealReviewPick: layer.querySelector("[data-appeal-review-pick]"),
      appealReviewFile: layer.querySelector("[data-appeal-review-file]"),
      appealReviewMsg: layer.querySelector("[data-appeal-review-msg]"),
      appealReviewBody: layer.querySelector("[data-appeal-review-body]"),
      appealReviewName: layer.querySelector("[data-appeal-review-name]"),
      appealReviewSub: layer.querySelector("[data-appeal-review-sub]"),
      appealReviewState: layer.querySelector("[data-appeal-review-state]"),
      appealReviewType: layer.querySelector("[data-appeal-review-type]"),
      appealReviewListed: layer.querySelector("[data-appeal-review-listed]"),
      appealReviewCurrent: layer.querySelector("[data-appeal-review-current]"),
      appealReviewEmail: layer.querySelector("[data-appeal-review-email]"),
      appealReviewCreated: layer.querySelector("[data-appeal-review-created]"),
      appealReviewReason: layer.querySelector("[data-appeal-review-reason]"),
      appealReviewEvidence: layer.querySelector("[data-appeal-review-evidence]"),
      appealReviewConfirm: layer.querySelector("[data-appeal-review-confirm]"),
      appealReviewMatch: layer.querySelector("[data-appeal-review-match]"),
      appealReviewMatchText: layer.querySelector("[data-appeal-review-match-text]"),
      appealReviewRemove: layer.querySelector("[data-appeal-review-remove]"),
      appealReviewNoMatch: layer.querySelector("[data-appeal-review-nomatch]"),
      appealReviewClear: layer.querySelector("[data-appeal-review-clear]"),
      appealReviewActionMsg: layer.querySelector("[data-appeal-review-action-msg]"),
      reviewPick: layer.querySelector("[data-review-pick]"),
      reviewFile: layer.querySelector("[data-review-file]"),
      reviewMsg: layer.querySelector("[data-review-msg]"),
      reviewBody: layer.querySelector("[data-review-body]"),
      reviewName: layer.querySelector("[data-review-name]"),
      reviewSub: layer.querySelector("[data-review-sub]"),
      reviewState: layer.querySelector("[data-review-state]"),
      reviewProject: layer.querySelector("[data-review-project]"),
      reviewDtProject: layer.querySelector("[data-review-dt-project]"),
      reviewUrl: layer.querySelector("[data-review-url]"),
      reviewDtUrl: layer.querySelector("[data-review-dt-url]"),
      reviewRole: layer.querySelector("[data-review-role]"),
      reviewPlatforms: layer.querySelector("[data-review-platforms]"),
      reviewDtPlatforms: layer.querySelector("[data-review-dt-platforms]"),
      reviewPurposeWrap: layer.querySelector("[data-review-purpose-wrap]"),
      reviewPurpose: layer.querySelector("[data-review-purpose]"),
      reviewCreatorWrap: layer.querySelector("[data-review-creator-wrap]"),
      reviewCreator: layer.querySelector("[data-review-creator]"),
      reviewMemberWrap: layer.querySelector("[data-review-member-wrap]"),
      reviewMember: layer.querySelector("[data-review-member]"),
      reviewDiscord: layer.querySelector("[data-review-discord]"),
      reviewDiscordId: layer.querySelector("[data-review-discord-id]"),
      reviewCreated: layer.querySelector("[data-review-created]"),
      reviewEvidence: layer.querySelector("[data-review-evidence]"),
      reviewNotesWrap: layer.querySelector("[data-review-notes-wrap]"),
      reviewNotes: layer.querySelector("[data-review-notes]"),
      reviewConfirm: layer.querySelector("[data-review-confirm]"),
      reviewChecks: layer.querySelectorAll("[data-review-check]"),
      reviewReason: layer.querySelector("[data-review-reason]"),
      reviewAccept: layer.querySelector("[data-review-accept]"),
      reviewDecline: layer.querySelector("[data-review-decline]"),
      reviewClear: layer.querySelector("[data-review-clear]"),
      reviewDecisionMsg: layer.querySelector("[data-review-decision-msg]"),
      reviewAccepted: layer.querySelector("[data-review-accepted]"),
      reviewID: layer.querySelector("[data-review-id]"),
      reviewAcceptMessage: layer.querySelector("[data-review-accept-message]"),
      reviewCopyAccept: layer.querySelector("[data-review-copy-accept]"),
      reviewBadge: layer.querySelector("[data-review-badge]"),
      reviewBadgeImage: layer.querySelector("[data-review-badge-image]"),
      reviewBadgeHint: layer.querySelector("[data-review-badge-hint]"),
      reviewBadgePreview: layer.querySelector("[data-review-badge-preview]"),
      reviewBadgeMissing: layer.querySelector("[data-review-badge-missing]"),
      reviewBadgeMsg: layer.querySelector("[data-review-badge-msg]"),
      reviewDeclined: layer.querySelector("[data-review-declined]"),
      reviewDeclineMessage: layer.querySelector("[data-review-decline-message]"),
      reviewCopyDecline: layer.querySelector("[data-review-copy-decline]"),
      reviewRestart: layer.querySelector("[data-review-restart]"),
      reviewAnother: layer.querySelector("[data-review-another]"),
      withdrawID: layer.querySelector("[data-withdraw-id]"),
      withdrawKind: layer.querySelector("[data-withdraw-kind]"),
      withdrawName: layer.querySelector("[data-withdraw-name]"),
      withdrawSubject: layer.querySelector("[data-withdraw-subject]"),
      withdrawReason: layer.querySelector("[data-withdraw-reason]"),
      withdrawGenerate: layer.querySelector("[data-withdraw-generate]"),
      withdrawMsg: layer.querySelector("[data-withdraw-msg]"),
      withdrawResult: layer.querySelector("[data-withdraw-result]"),
      withdrawMessage: layer.querySelector("[data-withdraw-message]"),
      withdrawCopy: layer.querySelector("[data-withdraw-copy]")
    };
  }

  /* ------------------------------------------------------------------ */
  /* Opening and closing                                                 */
  /* ------------------------------------------------------------------ */

  function isOpen() {
    return Boolean(ui.layer && !ui.layer.hidden);
  }

  function isVisible(node) {
    if (node.closest("[hidden]")) {
      return false;
    }

    /* Closed <details> keeps its content in the box tree in some browsers,
       so offsetParent alone is not enough. */
    var details = node.closest("details");

    if (details && !details.open && !node.closest("summary")) {
      return false;
    }

    return node.offsetParent !== null;
  }

  function focusables() {
    if (!ui.layer) {
      return [];
    }

    var nodes = ui.layer.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), summary, [tabindex]:not([tabindex="-1"])'
    );
    var visible = [];

    for (var i = 0; i < nodes.length; i += 1) {
      if (isVisible(nodes[i])) {
        visible.push(nodes[i]);
      }
    }

    return visible;
  }

  function openPanel() {
    if (!ui.layer) {
      return;
    }

    if (isOpen()) {
      return;
    }

    lastFocused = document.activeElement;

    if (session) {
      enterEditor();
      /* A remembered session reopens the panel without a sign-in, so the
         roster may not have been fetched yet. Hire and code rotation both
         need it; loadRoster() is cached, so this is cheap on every open. */
      loadRoster().catch(function () {});
    } else {
      showSignin();
    }

    ui.layer.hidden = false;
    ui.layer.classList.add("is-open");
    document.body.classList.add("staff-open");

    var target = session ? (ui.version.disabled ? ui.panel : ui.version) : ui.user;

    if (target) {
      target.focus();
      target.select();
    }
  }

  function closePanel() {
    if (!ui.layer || !isOpen()) {
      return;
    }

    ui.layer.classList.remove("is-open");
    ui.layer.hidden = true;
    document.body.classList.remove("staff-open");

    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }

    lastFocused = null;
  }

  function togglePanel() {
    if (isOpen()) {
      closePanel();
    } else {
      openPanel();
    }
  }

  function showSignin() {
    ui.signin.hidden = false;
    ui.editor.hidden = true;
    setMessage(ui.msg, "");
    setMessage(ui.editMsg, "");
  }

  /* ------------------------------------------------------------------ */
  /* Signing in                                                          */
  /* ------------------------------------------------------------------ */

  function setMessage(node, text, ok) {
    if (!node) {
      return;
    }

    node.textContent = text;
    node.classList.toggle("is-ok", Boolean(ok));
  }

  function pickAccounts(data) {
    var list = data && Array.isArray(data) ? data : data && data.accounts;
    var out = [];

    if (!Array.isArray(list)) {
      return out;
    }

    for (var i = 0; i < list.length; i += 1) {
      var account = list[i];

      if (!account || typeof account !== "object") {
        continue;
      }

      if (account.enabled === false) {
        continue;
      }

      if (!account.username && !account.userId) {
        continue;
      }

      out.push(account);
    }

    return out;
  }

  function loadRoster() {
    if (roster) {
      return Promise.resolve(roster);
    }

    if (typeof window.fetch !== "function") {
      return Promise.reject(new Error("unsupported"));
    }

    return window
      .fetch(sitePath(STAFF_PATH), { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })
      .then(function (data) {
        roster = pickAccounts(data);
        return roster;
      });
  }

  function findAccount(query) {
    if (!roster) {
      return null;
    }

    var raw = String(query || "")
      .trim()
      .replace(/^@+/, "");
    var needle = raw.toLowerCase();

    if (!needle) {
      return null;
    }

    var i;
    var account;

    for (i = 0; i < roster.length; i += 1) {
      account = roster[i];
      var name = String(account.username || "").toLowerCase();

      if (name && name === needle) {
        return account;
      }

      if (account.userId && String(account.userId).trim() === raw) {
        return account;
      }
    }

    /* Display names are public too. Accept an exact match, or one of the
       pipe-separated parts, but only when it identifies one account. */
    var matches = [];

    for (i = 0; i < roster.length; i += 1) {
      account = roster[i];
      var display = String(account.displayName || "").toLowerCase();

      if (!display) {
        continue;
      }

      if (display === needle) {
        matches.push(account);
        continue;
      }

      var parts = display.split("|");

      for (var j = 0; j < parts.length; j += 1) {
        if (parts[j].trim() === needle) {
          matches.push(account);
          break;
        }
      }
    }

    return matches.length === 1 ? matches[0] : null;
  }

  function normaliseHash(value) {
    return String(value || "")
      .trim()
      .replace(/^sha256:/i, "")
      .toLowerCase();
  }

  function grant(account) {
    session = {
      username: String(account.username || account.userId),
      displayName: String(account.displayName || account.username || account.userId),
      role: String(account.role || "").toLowerCase(),
      expires: Date.now() + SESSION_HOURS * 3600 * 1000
    };

    writeJSON(STORAGE_SESSION, session);
    draft = sanitiseRelease(readJSON(STORAGE_DRAFT));
    setMessage(ui.msg, "");
    refreshPreview();
    enterEditor();

    if (ui.version) {
      ui.version.focus();
      ui.version.select();
    }
  }

  function handleSignIn(event) {
    event.preventDefault();

    var query = ui.user.value.trim();

    if (!query) {
      setMessage(ui.msg, "Enter your Discord username, user ID, or display name.");
      ui.user.focus();
      return;
    }

    setMessage(ui.msg, "Checking the staff list…");

    loadRoster()
      .then(function () {
        var account = findAccount(query);

        if (!account) {
          setMessage(
            ui.msg,
            "That account is not on the staff list in assets/data/staff.json. Check the spelling; a leading @ is ignored."
          );
          ui.user.focus();
          ui.user.select();
          return;
        }

        var hasCode = String(account.codeHash || "").trim();

        if (!hasCode) {
          grant(account);
          return;
        }

        if (!ui.code.value) {
          setMessage(ui.msg, "Enter your staff code to continue.");
          ui.code.focus();
          return;
        }

        verifyCode(ui.code.value, account.codeHash)
          .then(function (result) {
            if (!result.ok) {
              setMessage(ui.msg, "That staff code does not match this account.");
              ui.code.focus();
              ui.code.select();
              return;
            }

            grant(account);

            if (result.legacy) {
              setMessage(
                ui.replaceMsg,
                "This account still uses the old single-hash code. Open “Replace a staff code” and generate a PBKDF2 code, then upload the new hash."
              );
            }
          })
          .catch(function () {
            setMessage(
              ui.msg,
              "This browser cannot derive the staff code hash. Open the site over HTTPS or on localhost and try again."
            );
          });
      })
      .catch(function () {
        setMessage(
          ui.msg,
          "The staff list could not be loaded. If you opened this page from disk, use “Load staff.json from disk”, or serve the folder over HTTP."
        );
      });
  }

  function handleRosterFile() {
    var file = ui.file.files && ui.file.files[0];

    if (!file) {
      return;
    }

    var reader = new window.FileReader();

    reader.onload = function () {
      try {
        roster = pickAccounts(JSON.parse(String(reader.result)));
        setMessage(
          ui.msg,
          roster.length +
            (roster.length === 1 ? " account" : " accounts") +
            " loaded from " +
            file.name +
            ".",
          true
        );
        ui.user.focus();
      } catch (error) {
        roster = null;
        setMessage(ui.msg, "That file is not valid staff JSON.");
      }
    };

    reader.onerror = function () {
      setMessage(ui.msg, "That file could not be read.");
    };

    reader.readAsText(file);
    ui.file.value = "";
  }

  /* ------------------------------------------------------------------ */
  /* Editing                                                             */
  /* ------------------------------------------------------------------ */

  function fillEditor(data) {
    ui.version.value = data.version;
    ui.date.value = data.released;
    ui.package.value = data.package;
    ui.size.value = String(data.sizeKB);
    ui.sha.value = data.sha256 || "";
  }

  function readEditor() {
    var version = ui.version.value.trim().replace(/^v/i, "");
    var released = ui.date.value.trim();
    var pkg = ui.package.value.trim();
    var size = parseInt(ui.size.value, 10);
    var digest = ui.sha.value.trim().replace(/^sha256:/i, "").toLowerCase();
    var errors = [];

    if (!VERSION_RE.test(version)) {
      errors.push("Version must look like 3.0.1.");
    }

    if (!isRealDate(released)) {
      errors.push("Pick a valid release date.");
    }

    if (!/\.unitypackage$/i.test(pkg)) {
      errors.push("The package file must end in .unitypackage.");
    }

    if (!isFinite(size) || size <= 0) {
      errors.push("Size must be a positive number of KB.");
    }

    if (!/^[a-f0-9]{64}$/.test(digest)) {
      errors.push("Checksum must be the 64-character SHA-256 of the package file.");
    }

    return {
      ok: errors.length === 0,
      errors: errors,
      data: {
        version: version,
        released: released,
        package: pkg,
        sizeKB: size,
        sha256: digest
      }
    };
  }

  function renderJSON(data) {
    if (ui.json) {
      ui.json.textContent = JSON.stringify(
        {
          version: data.version,
          released: data.released,
          package: data.package,
          sizeKB: data.sizeKB,
          sha256: data.sha256
        },
        null,
        2
      );
    }
  }

  function applyPermissions(account) {
    var rank = rankOf(account);
    var editable = rank.edit;

    [ui.version, ui.date, ui.package, ui.size, ui.sha].forEach(function (field) {
      field.disabled = !editable;
    });

    ui.apply.hidden = !editable;
    ui.save.hidden = !editable;
    ui.copy.hidden = !editable;
    ui.reset.hidden = !editable;

    ui.hireSection.hidden = !rank.hire;
    ui.replaceSection.hidden = rank.rotate === "none";
    ui.reviewSection.hidden = !rank.review;
    ui.withdrawSection.hidden = !rank.review;
    ui.blacklistSection.hidden = !rank.blacklist;
    ui.appealSection.hidden = !rank.blacklist;
    ui.linksSection.hidden = !editable;
    ui.linksUseNew.disabled = !editable;
  }

  function enterEditor() {
    var data = activeRelease();
    /* The roster may not have loaded yet when a remembered session reopens the
       panel, so fall back to what the session itself recorded. */
    var account =
      signedInAccount() ||
      (session
        ? { username: session.username, displayName: session.displayName, role: session.role }
        : null);

    ui.signin.hidden = true;
    ui.editor.hidden = false;
    ui.who.textContent = session
      ? "Signed in as " +
        session.displayName +
        " \u00b7 " +
        rankLabel(account) +
        ". Changes stay in this browser."
      : "";

    fillEditor(data);
    renderJSON(data);
    setMessage(ui.editMsg, "");
    applyPermissions(account);
    initBlacklist();
    syncLinksUI();
  }

  function requireEdit() {
    var account = signedInAccount();

    if (rankOf(account).edit) {
      return true;
    }

    setMessage(
      ui.editMsg,
      "Your rank (" + rankLabel(account) + ") is read-only, so it cannot change release details."
    );

    return false;
  }

  function handleApply(event) {
    if (event) {
      event.preventDefault();
    }

    if (!requireEdit()) {
      return false;
    }

    var result = readEditor();

    if (!result.ok) {
      setMessage(ui.editMsg, result.errors.join(" "));
      return false;
    }

    draft = result.data;
    writeJSON(STORAGE_DRAFT, draft);
    refreshPreview();
    renderJSON(draft);
    setMessage(
      ui.editMsg,
      "Previewing v" +
        draft.version +
        " in this browser. Download release.json to publish it.",
      true
    );

    return true;
  }

  function handleReset() {
    if (!requireEdit()) {
      return;
    }

    draft = null;
    removeKey(STORAGE_DRAFT);
    refreshPreview();
    fillEditor(baseRelease);
    renderJSON(baseRelease);
    setMessage(ui.editMsg, "Showing the published values again.", true);
  }

  function requireLinksEdit() {
    var account = signedInAccount();

    if (rankOf(account).edit) {
      return true;
    }

    setMessage(
      ui.linksMsg,
      "Your rank (" + rankLabel(account) + ") is read-only, so it cannot change the Yapin invite link."
    );

    return false;
  }

  function handleLinksChange() {
    if (!requireLinksEdit()) {
      syncLinksUI();
      return;
    }

    var next = cloneLinks(baseLinks);
    next.yapin.useNewInvite = ui.linksUseNew.value === "true";

    if (linksSignature(next) === linksSignature(baseLinks)) {
      linksDraft = null;
      removeKey(STORAGE_LINKS_DRAFT);
      refreshLinks();
      setMessage(ui.linksMsg, "Showing the published Yapin link again.", true);
      return;
    }

    linksDraft = next;
    writeJSON(STORAGE_LINKS_DRAFT, linksDraft);
    refreshLinks();
    setMessage(
      ui.linksMsg,
      linksDraft.yapin.useNewInvite
        ? "Previewing the new Yapin invite link in this browser. Download links.json to publish it."
        : "Previewing the old Yapin invite link in this browser. Download links.json to publish it.",
      true
    );
  }

  function handleLinksReset() {
    if (!requireLinksEdit()) {
      return;
    }

    linksDraft = null;
    removeKey(STORAGE_LINKS_DRAFT);
    refreshLinks();
    setMessage(ui.linksMsg, "Showing the published Yapin link again.", true);
  }

  function handleLinksDownload() {
    if (!requireLinksEdit()) {
      return;
    }

    if (!window.Blob || !window.URL || !window.URL.createObjectURL) {
      setMessage(
        ui.linksMsg,
        "This browser cannot download files from a page. Use Copy JSON instead."
      );
      return;
    }

    var blob = new window.Blob([linksFileText(activeLinks())], {
      type: "application/json"
    });
    var link = document.createElement("a");

    link.href = window.URL.createObjectURL(blob);
    link.download = "links.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(function () {
      window.URL.revokeObjectURL(link.href);
    }, 1000);

    setMessage(
      ui.linksMsg,
      "Downloaded links.json. Replace assets/data/links.json with it and commit.",
      true
    );
  }

  function handleLinksCopy() {
    if (!requireLinksEdit()) {
      return;
    }

    copyText(
      linksFileText(activeLinks()),
      function () {
        setMessage(
          ui.linksMsg,
          "JSON copied. Paste it into assets/data/links.json.",
          true
        );
      },
      function () {
        setMessage(
          ui.linksMsg,
          "Copying is blocked in this browser. Select the link file text from links.json instead."
        );
      }
    );
  }

  function handleLinksFile() {
    if (!requireLinksEdit()) {
      ui.linksFile.value = "";
      return;
    }

    var file = ui.linksFile.files && ui.linksFile.files[0];

    if (!file) {
      return;
    }

    var reader = new window.FileReader();

    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));
        var clean = sanitiseLinks(parsed);

        if (!clean) {
          throw new Error("invalid");
        }

        baseLinks = clean;
        linksDraft = null;
        removeKey(STORAGE_LINKS_DRAFT);
        refreshLinks();
        setMessage(
          ui.linksMsg,
          "Loaded " +
            file.name +
            ". Published value: " +
            (clean.yapin.useNewInvite ? "true (new link)" : "false (old link)") +
            ".",
          true
        );
      } catch (error) {
        setMessage(
          ui.linksMsg,
          "That file is not valid links JSON. It needs Yapin newInvite and oldInvite links and a true/false useNewInvite value."
        );
      }
    };

    reader.onerror = function () {
      setMessage(ui.linksMsg, "That file could not be read.");
    };

    reader.readAsText(file);
    ui.linksFile.value = "";
  }

  function handleSignOut() {
    session = null;
    draft = null;
    linksDraft = null;
    resetReviewUI();
    resetBlacklist();
    resetAppealReviewUI();
    removeKey(STORAGE_SESSION);
    removeKey(STORAGE_DRAFT);
    removeKey(STORAGE_LINKS_DRAFT);
    refreshPreview();
    refreshLinks();
    setMessage(ui.linksMsg, "");
    showSignin();
    ui.code.value = "";
    ui.user.value = "";
    setMessage(ui.msg, "Signed out. This browser shows the published release again.", true);
    ui.user.focus();
  }

  function handleDownload() {
    if (!requireEdit()) {
      return;
    }

    var result = readEditor();

    if (!result.ok) {
      setMessage(ui.editMsg, result.errors.join(" "));
      return;
    }

    var text =
      "{\n" +
      '  "_help": "This file is the single source for the release details shown across the site. Every page fills its version, date, package name, size, and SHA-256 checksum from here. Edit it, commit it, and GitHub Pages publishes the change. The staff panel (Left Alt + F2) writes a copy of this file for you.",\n' +
      '  "version": ' + JSON.stringify(result.data.version) + ",\n" +
      '  "released": ' + JSON.stringify(result.data.released) + ",\n" +
      '  "package": ' + JSON.stringify(result.data.package) + ",\n" +
      '  "sizeKB": ' + result.data.sizeKB + ",\n" +
      '  "sha256": ' + JSON.stringify(result.data.sha256) + "\n" +
      "}\n";

    if (!window.Blob || !window.URL || !window.URL.createObjectURL) {
      setMessage(ui.editMsg, "This browser cannot download files from a page. Use Copy JSON instead.");
      return;
    }

    var blob = new window.Blob([text], { type: "application/json" });
    var link = document.createElement("a");

    link.href = window.URL.createObjectURL(blob);
    link.download = "release.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(function () {
      window.URL.revokeObjectURL(link.href);
    }, 1000);

    setMessage(
      ui.editMsg,
      "Downloaded release.json. Replace assets/data/release.json with it and commit.",
      true
    );
  }

  function copyText(text, done, failed) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, failed);
      return;
    }

    failed();
  }

  function handleCopy() {
    if (!requireEdit()) {
      return;
    }

    var result = readEditor();

    if (!result.ok) {
      setMessage(ui.editMsg, result.errors.join(" "));
      return;
    }

    copyText(
      JSON.stringify(result.data, null, 2) + "\n",
      function () {
        setMessage(ui.editMsg, "JSON copied. Paste it into assets/data/release.json.", true);
      },
      function () {
        setMessage(
          ui.editMsg,
          "Copying is blocked in this browser. Select the JSON below instead."
        );
      }
    );
  }

  var CODE_WORDS = [
    "amber", "anchor", "arbor", "aspen", "basalt", "birch", "bison", "bloom",
    "cedar", "cipher", "clover", "comet", "coral", "crag", "delta", "dune",
    "ember", "falcon", "fern", "fjord", "flint", "forge", "garnet", "glacier",
    "glade", "granite", "grove", "harbor", "hazel", "heron", "hollow", "indigo",
    "ivy", "jasper", "juniper", "kestrel", "lagoon", "larch", "lumen", "maple",
    "meadow", "mesa", "moss", "nectar", "oak", "onyx", "osprey", "pebble",
    "pine", "quartz", "quill", "raven", "reef", "ridge", "river", "rowan",
    "sage", "slate", "solar", "spruce", "summit", "thistle", "timber", "valley",
    "violet", "willow", "zephyr"
  ];

  function randomBelow(max) {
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

  function makeStaffCode() {
    var words = [];
    var used = {};
    var needed = 6;

    while (words.length < needed) {
      var word = CODE_WORDS[randomBelow(CODE_WORDS.length)];

      if (!used[word]) {
        used[word] = true;
        words.push(word);
      }
    }

    var digits = String(randomBelow(10000));

    while (digits.length < 4) {
      digits = "0" + digits;
    }

    return words.join("-") + "-" + digits;
  }

  function copyResult(text, message, target) {
    var node = target || ui.genMsg;

    if (!text) {
      return;
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(
        function () {
          setMessage(node, message, true);
        },
        function () {
          setMessage(
            node,
            "Copying is blocked in this browser. Select the text and copy it manually."
          );
        }
      );
      return;
    }

    setMessage(
      node,
      "Copying is not available in this browser. Select the text and copy it manually."
    );
  }

  function clearGeneratedAccount() {
    if (ui.genConfirm && !ui.genConfirm.hidden) {
      hideHireConfirm();
      setMessage(ui.genMsg, "Details changed. Press Hire staff account again.");
      return;
    }

    if (!ui.genResult || ui.genResult.hidden) {
      return;
    }

    ui.genResult.hidden = true;
    ui.genCode.textContent = "";
    ui.genHash.textContent = "";
    ui.genJSON.textContent = "";
    ui.genIntro.textContent = "";
    setMessage(ui.genMsg, "Details changed. Hire the account again for a matching code and entry.");
  }

  function readNewAccount() {
    var username = ui.genUser.value.trim().replace(/^@/, "");
    var displayName = ui.genDisplay.value.trim();
    var introName = ui.genIntroName.value.replace(/\s+/g, " ").trim().slice(0, 60);
    var pronouns = ui.genPronouns.value.replace(/\s+/g, " ").trim().slice(0, 30);
    var userId = ui.genId.value.trim();
    var errors = [];

    if (!username) {
      errors.push("Enter the Discord username first.");
    }

    if (userId && !isUserId(userId)) {
      errors.push(
        "Use a numeric Discord ID, or a Yapin ID in the form 8a2c94c1-de91-4e73-a425-dfd178c390dc. Leave it empty if you do not have it."
      );
    }

    return {
      ok: errors.length === 0,
      errors: errors,
      details: {
        username: username,
        displayName: displayName || username,
        introName: introName || username,
        pronouns: pronouns,
        userId: userId,
        role: ui.genRole.value
      }
    };
  }

  function signedInAccount() {
    var found = session ? findAccount(session.username) : null;

    if (found) {
      return found;
    }

    /* Fall back to what the saved session recorded, so hire and rotation work
       on the first click even if the roster is still being fetched. */
    return session
      ? {
          username: session.username,
          displayName: session.displayName,
          role: session.role
        }
      : null;
  }

  function rankOf(account) {
    var key = String((account && account.role) || "").toLowerCase();
    return RANKS[key] || RANKS.viewer;
  }

  function rankLabel(account) {
    return rankOf(account).label;
  }

  function isOwner(account) {
    return Boolean(account) && String(account.role || "").toLowerCase() === "owner";
  }

  function isSameAccount(a, b) {
    if (!a || !b) {
      return false;
    }

    if (
      a.username &&
      b.username &&
      String(a.username).toLowerCase() === String(b.username).toLowerCase()
    ) {
      return true;
    }

    return Boolean(a.userId) && String(a.userId) === String(b.userId || "");
  }

  function canRotateCode(me, target) {
    var how = rankOf(me).rotate;

    if (how === "all") {
      return true;
    }

    if (isSameAccount(me, target)) {
      return how === "team" || how === "self";
    }

    return how === "team" && rankOf(target).level < RANKS.owner.level;
  }

  function hideHireConfirm() {
    ui.genConfirm.hidden = true;
    ui.genConfirmUser.value = "";
    ui.genConfirmCode.value = "";
  }

  function handleHireStart() {
    var account = signedInAccount();

    if (!isOwner(account)) {
      hideHireConfirm();
      setMessage(
        ui.genMsg,
        "Only the owner account can hire staff. This browser is signed in as " +
          (session ? session.displayName : "nobody") +
          ". Sign in with the owner account to continue."
      );
      return;
    }

    var result = readNewAccount();

    if (!result.ok) {
      setMessage(ui.genMsg, result.errors.join(" "));
      (result.errors[0].indexOf("username") >= 0 ? ui.genUser : ui.genId).focus();
      return;
    }

    ui.genResult.hidden = true;
    ui.genConfirm.hidden = false;
    ui.genConfirmUser.value = account.username || account.userId || "";
    ui.genConfirmCode.value = "";
    setMessage(
      ui.genMsg,
      "Confirm the owner account and staff code to hire " + result.details.username + ".",
      true
    );
    ui.genConfirmCode.focus();
  }

  function handleHireConfirm(event) {
    if (event) {
      event.preventDefault();
    }

    var account = signedInAccount();

    if (!isOwner(account)) {
      hideHireConfirm();
      setMessage(ui.genMsg, "Only the owner account can hire staff.");
      return;
    }

    var entered = ui.genConfirmUser.value.trim().replace(/^@/, "");
    var code = ui.genConfirmCode.value;

    if (!entered) {
      setMessage(ui.genMsg, "Enter the owner username or user ID.");
      ui.genConfirmUser.focus();
      return;
    }

    if (!code) {
      setMessage(ui.genMsg, "Enter the owner staff code.");
      ui.genConfirmCode.focus();
      return;
    }

    var enteredAccount = findAccount(entered);

    if (!enteredAccount) {
      setMessage(ui.genMsg, "That account is not on the staff list.");
      ui.genConfirmUser.focus();
      return;
    }

    if (!isOwner(enteredAccount)) {
      setMessage(ui.genMsg, "That account is not the owner. Hiring is refused.");
      ui.genConfirmUser.focus();
      return;
    }

    var sameUsername =
      String(enteredAccount.username || "").toLowerCase() ===
      String(session.username || "").toLowerCase();
    var sameUserId =
      String(enteredAccount.userId || "") === String(session.username || "");

    if (!sameUsername && !sameUserId) {
      setMessage(
        ui.genMsg,
        "That is not the account signed in in this browser. Hiring is refused."
      );
      ui.genConfirmUser.focus();
      return;
    }

    var hasCode = String(enteredAccount.codeHash || "").trim();

    if (!hasCode) {
      setMessage(
        ui.genMsg,
        "The owner account has no staff code set. Add one before hiring."
      );
      return;
    }

    var result = readNewAccount();

    if (!result.ok) {
      hideHireConfirm();
      setMessage(ui.genMsg, result.errors.join(" "));
      return;
    }

    verifyCode(code, enteredAccount.codeHash)
      .then(function (verdict) {
        if (!verdict.ok) {
          setMessage(
            ui.genMsg,
            "That staff code does not match the owner account. Hiring is refused."
          );
          ui.genConfirmCode.focus();
          ui.genConfirmCode.select();
          return;
        }

        hideHireConfirm();
        generateAccount(result.details);
      })
      .catch(function () {
        setMessage(
          ui.genMsg,
          "Hashing needs a secure page. Open the site over HTTPS or on localhost and try again."
        );
      });
  }

  function buildIntroduction(details) {
    var name = String(details.introName || details.username || "").trim();
    var pronouns = String(details.pronouns || "").trim();
    var agePronouns = "Not Disclosed";

    if (pronouns && pronouns.toLowerCase() !== "not disclosed") {
      agePronouns += " " + pronouns;
    }

    return [
      "Red Federal Code Union Introduction:",
      "",
      "Name: " + name,
      "",
      "RedFCU Rank: Not Disclosed",
      "",
      "Age/Pronouns: " + agePronouns,
      "",
      "Favorites: Not Disclosed",
      "",
      "Dms: Open for business requests only",
      "",
      "-# RedFCU staff will never ask for personal information such as: Physical Addresses, Phone Numbers, IP Addresses, Social Security Numbers, Drivers License or State ID Number, Last and Middle Name, More Info on the website",
      "-# RedFCU staff is not allowed to display Rank, Age, and Favorites to servers that are not verified with RedFCU",
      "-# RedFCU introductions are automatically made after being hired (it includes the -# cause thats what made the text small)"
    ].join("\n");
  }

  function generateAccount(details) {
    var code = makeStaffCode();

    createCodeHash(code)
      .then(function (hash) {
        var account = {
          username: details.username,
          displayName: details.displayName
        };

        if (details.userId) {
          account.userId = details.userId;
        }

        account.role = details.role;
        account.enabled = true;
        account.codeHash = hash;

        ui.genCode.textContent = code;
        ui.genHash.textContent = hash;
        ui.genJSON.textContent = JSON.stringify(account, null, 2);
        ui.genIntro.textContent = buildIntroduction(details);
        ui.genResult.hidden = false;
        setMessage(
          ui.genMsg,
          "Account generated. Copy the staff code and the introduction, and give them to the person privately. Only the codeHash belongs in staff.json.",
          true
        );
      })
      .catch(function () {
        setMessage(
          ui.genMsg,
          "Hashing needs a secure page. Open the site over HTTPS or on localhost and try again."
        );
      });
  }

  function clearReplacedCode() {
    if (!ui.replaceResult || ui.replaceResult.hidden) {
      return;
    }

    ui.replaceResult.hidden = true;
    ui.replaceCode.textContent = "";
    ui.replaceHash.textContent = "";
    ui.replaceJSON.textContent = "";
    setMessage(
      ui.replaceMsg,
      "Account changed. Generate again, then send the new codeHash to whoever uploads the file."
    );
  }

  function handleReplaceCode() {
    var query = ui.replaceUser.value.trim().replace(/^@/, "");

    if (!query) {
      setMessage(ui.replaceMsg, "Enter the username or user ID to give a new code to.");
      ui.replaceUser.focus();
      return;
    }

    loadRoster().then(function () {
      var account = findAccount(query);

      if (!account) {
        setMessage(ui.replaceMsg, "That account is not on the staff list.");
        ui.replaceUser.focus();
        ui.replaceUser.select();
        return;
      }

      var me = signedInAccount();

      if (!canRotateCode(me, account)) {
        var rank = rankLabel(me);
        setMessage(
          ui.replaceMsg,
          "Your rank (" +
            rank +
            ") cannot replace " +
            (isSameAccount(me, account) ? "your own" : "that") +
            " code. Ask an admin or the owner."
        );
        return;
      }

      var code = makeStaffCode();

      createCodeHash(code)
        .then(function (hash) {
          var entry = {
            username: account.username,
            displayName: account.displayName || account.username
          };

          if (account.userId) {
            entry.userId = account.userId;
          }

          entry.role = account.role || "editor";
          entry.enabled = account.enabled !== false;
          entry.codeHash = hash;

          ui.replaceCode.textContent = code;
          ui.replaceHash.textContent = hash;
          ui.replaceJSON.textContent = JSON.stringify(entry, null, 2);
          ui.replaceResult.hidden = false;
          setMessage(
            ui.replaceMsg,
            "New code generated for " +
              (account.displayName || account.username) +
              ". Copy it now; only the hash goes into staff.json.",
            true
          );
        })
        .catch(function () {
          setMessage(
            ui.replaceMsg,
            "Hashing needs a secure page. Open the site over HTTPS or on localhost and try again."
          );
        });
    });
  }

  function handleHash() {
    var value = ui.codeSource.value;

    if (!value) {
      ui.hashOut.textContent = "Enter a code first.";
      return;
    }

    createCodeHash(value)
      .then(function (hash) {
        ui.hashOut.textContent = hash;
      })
      .catch(function () {
        ui.hashOut.textContent =
          "Hashing needs a secure page. Open the site over HTTPS or on localhost.";
      });
  }

  /* ------------------------------------------------------------------ */
  /* Wiring                                                              */
  /* ------------------------------------------------------------------ */

  /* ------------------------------------------------------------------ */
  /* Verified Creator review                                             */
  /* ------------------------------------------------------------------ */

  var APPLICATION_TYPE = "redfcu.verified-creator.application";
  var COMMUNITY_APPLICATION_TYPE = "redfcu.verified-community.application";
  var PROJECT_APPLICATION_TYPE = "redfcu.verified-project.application";
  var BOT_APPLICATION_TYPE = "redfcu.verified-bot.application";
  var APPLICATION_LIMIT = 262144;

  var ROLE_LABELS = {
    owner: "Owner",
    "co-owner": "Co-owner",
    "authorized-representative": "Authorized representative",
    "team-member": "Team member"
  };

  var PLATFORM_LABELS = {
    discord: "Discord",
    github: "GitHub",
    unity: "Unity Asset Store",
    itch: "itch.io",
    steam: "Steam",
    youtube: "YouTube",
    x: "X",
    other: "Other"
  };

  var COMMUNITY_ROLE_LABELS = {
    owner: "Owner",
    "co-owner": "Co-owner",
    "authorized-representative": "Authorized representative",
    moderator: "Moderator or team member"
  };

  var COMMUNITY_PLATFORM_LABELS = {
    discord: "Discord",
    x: "X",
    yapin: "Yapin",
    reddit: "Reddit",
    youtube: "YouTube",
    facebook: "Facebook",
    other: "Other"
  };

  var BOT_ROLE_LABELS = {
    owner: "Owner",
    "authorized-developer": "Authorized developer",
    "authorized-representative": "Authorized representative",
    "team-member": "Team member"
  };

  var BOT_PLATFORM_LABELS = {
    discord: "Discord",
    yapin: "Yapin",
    other: "Other"
  };

  var BADGE_SOURCES = {
    creator: "assets/img/redfcu-verified-creator-badge.png",
    project: "assets/img/redfcu-verified-project-badge.png",
    community: "assets/img/redfcu-verified-community-badge.png",
    bot: "assets/img/redfcu-verified-bot-badge.png"
  };

  var BADGE_PREFIXES = {
    creator: "redfcu-verified-creator-badge",
    project: "redfcu-verified-project-badge",
    community: "redfcu-verified-community-badge",
    bot: "redfcu-verified-bot-badge"
  };

  var BADGE_LABELS = {
    creator: "Verified Creator",
    project: "Verified Project",
    community: "Verified Community",
    bot: "Verified Bot"
  };

  function setReviewBadgeText(kind) {
    var label = BADGE_LABELS[badgeKey(kind)] || BADGE_LABELS.creator;

    ui.reviewBadgeImage.setAttribute(
      "aria-label",
      "Download the RedFCU " + label + " badge as a PNG"
    );

    if (ui.reviewBadgeHint) {
      ui.reviewBadgeHint.textContent =
        "This is the " + label + " badge supplied by RedFCU. The review tool does not generate or alter badges. Click the badge or press Download badge PNG to save it, then send the file with the message above. If your browser opens the image instead of saving it, right-click or long-press it and choose Save image as\u2026";
    }
  }

  /*
   * Set to true because the owner-supplied community badge artwork is now at
   * BADGE_SOURCES.community. If that PNG is ever removed, set this back to false
   * so the panel shows a note instead of requesting a missing file.
   */
  var COMMUNITY_BADGE_AVAILABLE = true;

  /*
   * Set to true because the owner-supplied project badge artwork is at
   * BADGE_SOURCES.project. If that PNG is ever removed, set this back to false
   * so the panel shows a note instead of requesting a missing file.
   */
  var PROJECT_BADGE_AVAILABLE = true;

  /*
   * Set to true because the owner-supplied bot badge artwork is at
   * BADGE_SOURCES.bot. If that PNG is ever removed, set this back to false
   * so the panel shows a note instead of requesting a missing file.
   */
  var BOT_BADGE_AVAILABLE = true;

  function badgeKey(kind) {
    if (kind === "community" || kind === "project" || kind === "bot") {
      return kind;
    }

    return "creator";
  }

  function badgeAvailable(kind) {
    var key = badgeKey(kind);

    if (key === "community") {
      return COMMUNITY_BADGE_AVAILABLE;
    }

    if (key === "project") {
      return PROJECT_BADGE_AVAILABLE;
    }

    if (key === "bot") {
      return BOT_BADGE_AVAILABLE;
    }

    return true;
  }

  function badgeMissingNote(kind) {
    var key = badgeKey(kind);
    var label = BADGE_LABELS[key] || BADGE_LABELS.creator;

    return (
      "The " + label + " badge image could not be loaded. Check that " +
      BADGE_SOURCES[key] +
      " is present, or attach the owner-supplied PNG yourself. The tool never generates badge artwork."
    );
  }

  var CONFIRM_LABELS = [
    ["accurate", "Information is accurate and complete"],
    ["authority", "Owner or authorized representative"],
    ["notLegal", "Understands this is not a legal determination"],
    ["notPlatform", "Understands the badge is RedFCU-issued only"],
    ["mayDecline", "Understands RedFCU may decline"],
    ["serverSetup", "Will create and keep the RedFCU server setup"]
  ];

  function cleanText(value, max, required) {
    if (typeof value !== "string") {
      return null;
    }

    var text = value.trim();

    if (required && !text) {
      return null;
    }

    if (text.length > max) {
      return null;
    }

    return text;
  }

  function isWebUrl(text) {
    if (!/^https:\/\/[^\s]+$/i.test(text)) {
      return false;
    }

    try {
      var url = new window.URL(text);
      return url.protocol === "https:" && url.hostname.indexOf(".") !== -1;
    } catch (error) {
      return false;
    }
  }

  function isUserId(text) {
    /* Discord IDs are numeric. Yapin IDs are UUIDs, for example
       8a2c94c1-de91-4e73-a425-dfd178c390dc. */
    return (
      /^\d{5,25}$/.test(text) ||
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(text)
    );
  }

  function sanitiseApplication(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return null;
    }

    if (data.type === COMMUNITY_APPLICATION_TYPE && data.version === 1) {
      return sanitiseCommunityApplication(data);
    }

    if (data.type === PROJECT_APPLICATION_TYPE && data.version === 1) {
      return sanitiseProjectApplication(data);
    }

    if (data.type === BOT_APPLICATION_TYPE && data.version === 1) {
      return sanitiseBotApplication(data);
    }

    if (data.type !== APPLICATION_TYPE || data.version !== 1) {
      return null;
    }

    var app = data.application;

    if (!app || typeof app !== "object" || Array.isArray(app)) {
      return null;
    }

    var created = cleanText(data.created, 40, true);

    if (!created || isNaN(new Date(created).getTime())) {
      return null;
    }

    var name = cleanText(app.name, 120, true);
    var discord = cleanText(app.discord, 80, true);
    var projectName = cleanText(app.projectName, 120, true);
    var projectUrl = cleanText(app.projectUrl, 300, true);
    var evidence = cleanText(app.evidence, 4000, true);
    var notes = cleanText(app.notes === undefined ? "" : app.notes, 2000, false);
    var discordId = cleanText(app.discordId === undefined ? "" : app.discordId, 36, false);
    var role = cleanText(app.role, 40, true);

    if (!name || !discord || !projectName || !projectUrl || !evidence || notes === null) {
      return null;
    }

    if (!isWebUrl(projectUrl) || !ROLE_LABELS[role] || discordId === null) {
      return null;
    }

    if (discordId && !isUserId(discordId)) {
      return null;
    }

    if (!Array.isArray(app.platforms) || !app.platforms.length || app.platforms.length > 12) {
      return null;
    }

    var platforms = [];
    var seen = {};

    for (var i = 0; i < app.platforms.length; i += 1) {
      var key = cleanText(app.platforms[i], 20, true);

      if (!key || !PLATFORM_LABELS[key] || seen[key]) {
        return null;
      }

      seen[key] = true;
      platforms.push(key);
    }

    var confirmations = data.confirmations;

    if (!confirmations || typeof confirmations !== "object") {
      return null;
    }

    for (var c = 0; c < CONFIRM_LABELS.length; c += 1) {
      if (confirmations[CONFIRM_LABELS[c][0]] !== true) {
        return null;
      }
    }

    return {
      kind: "creator",
      created: created,
      name: name,
      discord: discord,
      discordId: discordId,
      projectName: projectName,
      projectUrl: projectUrl,
      role: role,
      platforms: platforms,
      evidence: evidence,
      notes: notes
    };
  }

  function sanitiseCommunityApplication(data) {
    var app = data.application;

    if (!app || typeof app !== "object" || Array.isArray(app)) {
      return null;
    }

    var created = cleanText(data.created, 40, true);

    if (!created || isNaN(new Date(created).getTime())) {
      return null;
    }

    var name = cleanText(app.name, 120, true);
    var discord = cleanText(app.discord, 80, true);
    var communityName = cleanText(app.communityName, 120, true);
    var communityUrl = cleanText(app.communityUrl, 300, true);
    var evidence = cleanText(app.evidence, 4000, true);
    var notes = cleanText(app.notes === undefined ? "" : app.notes, 2000, false);
    var discordId = cleanText(app.discordId === undefined ? "" : app.discordId, 36, false);
    var memberCount = cleanText(app.memberCount === undefined ? "" : app.memberCount, 40, false);
    var role = cleanText(app.role, 40, true);
    var platform = cleanText(app.platform, 20, true);

    if (
      !name ||
      !discord ||
      !communityName ||
      !communityUrl ||
      !evidence ||
      notes === null ||
      memberCount === null
    ) {
      return null;
    }

    if (
      !isWebUrl(communityUrl) ||
      !COMMUNITY_ROLE_LABELS[role] ||
      !COMMUNITY_PLATFORM_LABELS[platform] ||
      discordId === null
    ) {
      return null;
    }

    if (discordId && !isUserId(discordId)) {
      return null;
    }

    var confirmations = data.confirmations;

    if (!confirmations || typeof confirmations !== "object") {
      return null;
    }

    for (var c = 0; c < CONFIRM_LABELS.length; c += 1) {
      if (confirmations[CONFIRM_LABELS[c][0]] !== true) {
        return null;
      }
    }

    return {
      kind: "community",
      created: created,
      name: name,
      discord: discord,
      discordId: discordId,
      communityName: communityName,
      communityUrl: communityUrl,
      platform: platform,
      role: role,
      memberCount: memberCount,
      evidence: evidence,
      notes: notes
    };
  }

  function sanitiseProjectApplication(data) {
    var app = data.application;

    if (!app || typeof app !== "object" || Array.isArray(app)) {
      return null;
    }

    var created = cleanText(data.created, 40, true);

    if (!created || isNaN(new Date(created).getTime())) {
      return null;
    }

    var name = cleanText(app.name, 120, true);
    var discord = cleanText(app.discord, 80, true);
    var projectName = cleanText(app.projectName, 120, true);
    var projectUrl = cleanText(app.projectUrl, 300, true);
    var evidence = cleanText(app.evidence, 4000, true);
    var notes = cleanText(app.notes === undefined ? "" : app.notes, 2000, false);
    var discordId = cleanText(app.discordId === undefined ? "" : app.discordId, 36, false);
    var role = cleanText(app.role, 40, true);
    var creatorId = cleanText(app.creatorId === undefined ? "" : app.creatorId, 30, false);

    if (
      !name ||
      !discord ||
      !projectName ||
      !projectUrl ||
      !evidence ||
      notes === null ||
      discordId === null ||
      creatorId === null
    ) {
      return null;
    }

    if (!isWebUrl(projectUrl) || !ROLE_LABELS[role]) {
      return null;
    }

    if (discordId && !isUserId(discordId)) {
      return null;
    }

    if (creatorId && !/^RFCU-VC-\d{4}-[A-Z0-9]{6}$/i.test(creatorId)) {
      return null;
    }

    if (!Array.isArray(app.platforms) || !app.platforms.length || app.platforms.length > 12) {
      return null;
    }

    var platforms = [];
    var seen = {};

    for (var i = 0; i < app.platforms.length; i += 1) {
      var key = cleanText(app.platforms[i], 20, true);

      if (!key || !PLATFORM_LABELS[key] || seen[key]) {
        return null;
      }

      seen[key] = true;
      platforms.push(key);
    }

    var confirmations = data.confirmations;

    if (!confirmations || typeof confirmations !== "object") {
      return null;
    }

    for (var c = 0; c < CONFIRM_LABELS.length; c += 1) {
      if (confirmations[CONFIRM_LABELS[c][0]] !== true) {
        return null;
      }
    }

    return {
      kind: "project",
      created: created,
      name: name,
      discord: discord,
      discordId: discordId,
      projectName: projectName,
      projectUrl: projectUrl,
      role: role,
      creatorId: creatorId.toUpperCase(),
      platforms: platforms,
      evidence: evidence,
      notes: notes
    };
  }

  function sanitiseBotApplication(data) {
    var app = data.application;

    if (!app || typeof app !== "object" || Array.isArray(app)) {
      return null;
    }

    var created = cleanText(data.created, 40, true);

    if (!created || isNaN(new Date(created).getTime())) {
      return null;
    }

    var name = cleanText(app.name, 120, true);
    var discord = cleanText(app.discord, 80, true);
    var discordId = cleanText(app.discordId === undefined ? "" : app.discordId, 36, false);
    var botName = cleanText(app.botName, 120, true);
    var botUrl = cleanText(app.botUrl, 300, true);
    var role = cleanText(app.role, 40, true);
    var platform = cleanText(app.platform, 20, true);
    var purpose = cleanText(app.purpose, 1000, true);
    var evidence = cleanText(app.evidence, 4000, true);
    var notes = cleanText(app.notes === undefined ? "" : app.notes, 2000, false);

    if (
      !name ||
      !discord ||
      !botName ||
      !botUrl ||
      !purpose ||
      !evidence ||
      notes === null ||
      discordId === null
    ) {
      return null;
    }

    if (
      !isWebUrl(botUrl) ||
      !BOT_ROLE_LABELS[role] ||
      !BOT_PLATFORM_LABELS[platform]
    ) {
      return null;
    }

    if (discordId && !isUserId(discordId)) {
      return null;
    }

    var confirmations = data.confirmations;

    if (!confirmations || typeof confirmations !== "object") {
      return null;
    }

    for (var c = 0; c < CONFIRM_LABELS.length; c += 1) {
      if (confirmations[CONFIRM_LABELS[c][0]] !== true) {
        return null;
      }
    }

    return {
      kind: "bot",
      created: created,
      name: name,
      discord: discord,
      discordId: discordId,
      botName: botName,
      botUrl: botUrl,
      role: role,
      platform: platform,
      purpose: purpose,
      evidence: evidence,
      notes: notes
    };
  }

  function canReview() {
    var account = signedInAccount();

    if (rankOf(account).review) {
      return true;
    }

    setMessage(
      ui.reviewMsg,
      "Your rank (" + rankLabel(account) + ") cannot review applications. Admin or owner is required."
    );

    return false;
  }

  function formatCreated(iso) {
    var date = new Date(iso);

    if (isNaN(date.getTime())) {
      return iso;
    }

    try {
      return date.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch (error) {
      return iso;
    }
  }

  function setReviewState(label, open) {
    if (!ui.reviewState) {
      return;
    }

    ui.reviewState.textContent = label;
    ui.reviewState.className =
      "program-status " + (open ? "program-status-open" : "program-status-closed");
  }

  function allChecks() {
    for (var i = 0; i < ui.reviewChecks.length; i += 1) {
      if (!ui.reviewChecks[i].checked) {
        return false;
      }
    }

    return ui.reviewChecks.length > 0;
  }

  function updateReviewButtons() {
    var decided =
      Boolean(review) &&
      (!ui.reviewAccepted.hidden || !ui.reviewDeclined.hidden);
    var ready = Boolean(review) && !decided && allChecks();

    ui.reviewAccept.disabled = !ready;
    ui.reviewDecline.disabled = !ready;
  }

  function resetReviewUI() {
    review = null;

    if (!ui.reviewBody) {
      return;
    }

    ui.reviewBody.hidden = true;
    ui.reviewFile.value = "";
    ui.reviewUrl.textContent = "";
    ui.reviewPurpose.textContent = "";
    ui.reviewPurposeWrap.hidden = true;
    ui.reviewAccepted.hidden = true;
    ui.reviewDeclined.hidden = true;
    ui.reviewRestart.hidden = true;
    ui.reviewDecisionMsg.textContent = "";
    ui.reviewReason.value = "";
    setMessage(ui.reviewBadgeMsg, "");
    ui.reviewBadge.setAttribute("href", BADGE_SOURCES.creator);
    ui.reviewBadgeImage.setAttribute("href", BADGE_SOURCES.creator);
    ui.reviewBadge.download = BADGE_PREFIXES.creator + ".png";
    ui.reviewBadgeImage.download = BADGE_PREFIXES.creator + ".png";
    setReviewBadgeText("creator");
    ui.reviewBadge.hidden = false;
    ui.reviewBadgeImage.hidden = false;
    ui.reviewBadgePreview.hidden = false;

    if (ui.reviewBadgeMissing) {
      ui.reviewBadgeMissing.hidden = true;
    }

    setReviewState("In review", true);

    for (var i = 0; i < ui.reviewChecks.length; i += 1) {
      ui.reviewChecks[i].checked = false;
      ui.reviewChecks[i].disabled = false;
    }

    updateReviewButtons();
  }

  function setReviewBadge(kind) {
    var key = badgeKey(kind);
    var src = BADGE_SOURCES[key];
    var name = BADGE_PREFIXES[key] + ".png";

    setReviewBadgeText(key);
    ui.reviewBadge.setAttribute("href", src);
    ui.reviewBadge.download = name;
    ui.reviewBadgeImage.setAttribute("href", src);
    ui.reviewBadgeImage.download = name;
    ui.reviewBadge.hidden = false;
    ui.reviewBadgeImage.hidden = false;
    ui.reviewBadgePreview.hidden = false;

    if (ui.reviewBadgeMissing) {
      ui.reviewBadgeMissing.hidden = true;
      ui.reviewBadgeMissing.textContent = "";
    }

    if (!badgeAvailable(key)) {
      ui.reviewBadge.hidden = true;
      ui.reviewBadgeImage.hidden = true;
      ui.reviewBadgePreview.hidden = true;
      ui.reviewBadgePreview.removeAttribute("src");

      if (ui.reviewBadgeMissing) {
        ui.reviewBadgeMissing.textContent = badgeMissingNote(key);
        ui.reviewBadgeMissing.hidden = false;
      }

      return;
    }

    ui.reviewBadgePreview.onload = function () {
      ui.reviewBadge.hidden = false;
      ui.reviewBadgeImage.hidden = false;
      ui.reviewBadgePreview.hidden = false;

      if (ui.reviewBadgeMissing) {
        ui.reviewBadgeMissing.hidden = true;
      }
    };

    ui.reviewBadgePreview.onerror = function () {
      ui.reviewBadge.hidden = true;
      ui.reviewBadgeImage.hidden = true;
      ui.reviewBadgePreview.hidden = true;

      if (ui.reviewBadgeMissing) {
        ui.reviewBadgeMissing.textContent = badgeMissingNote(key);
        ui.reviewBadgeMissing.hidden = false;
      }
    };

    ui.reviewBadgePreview.removeAttribute("src");
    ui.reviewBadgePreview.src = src;
  }

  function renderReview(app) {
    review = app;

    ui.reviewBody.hidden = false;
    ui.reviewAccepted.hidden = true;
    ui.reviewDeclined.hidden = true;
    ui.reviewRestart.hidden = true;
    ui.reviewDecisionMsg.textContent = "";
    ui.reviewReason.value = "";
    setMessage(ui.reviewBadgeMsg, "");
    setReviewState("In review", true);

    for (var i = 0; i < ui.reviewChecks.length; i += 1) {
      ui.reviewChecks[i].checked = false;
      ui.reviewChecks[i].disabled = false;
    }

    ui.reviewName.textContent = app.name;

    var reviewUrl = app.kind === "community" ? app.communityUrl : app.kind === "bot" ? app.botUrl : app.projectUrl;

    ui.reviewPurpose.textContent = "";
    ui.reviewPurposeWrap.hidden = true;

    if (app.kind === "community") {
      ui.reviewSub.textContent =
        app.communityName + " \u00b7 " + COMMUNITY_PLATFORM_LABELS[app.platform];
      ui.reviewProject.textContent = app.communityName;
      ui.reviewDtProject.textContent = "Community";
      ui.reviewDtUrl.textContent = "Community URL";
      ui.reviewDtPlatforms.textContent = "Platform";
      ui.reviewRole.textContent = COMMUNITY_ROLE_LABELS[app.role];
      ui.reviewPlatforms.textContent = COMMUNITY_PLATFORM_LABELS[app.platform];
      ui.reviewMember.textContent = app.memberCount || "Not supplied";
      ui.reviewMemberWrap.hidden = false;
      ui.reviewCreator.textContent = "";
      ui.reviewCreatorWrap.hidden = true;
    } else if (app.kind === "project") {
      ui.reviewSub.textContent =
        app.projectName + " \u00b7 " + ROLE_LABELS[app.role];
      ui.reviewProject.textContent = app.projectName;
      ui.reviewDtProject.textContent = "Project";
      ui.reviewDtUrl.textContent = "Project URL";
      ui.reviewDtPlatforms.textContent = "Platforms";
      ui.reviewRole.textContent = ROLE_LABELS[app.role];
      ui.reviewPlatforms.textContent = app.platforms
        .map(function (key) {
          return PLATFORM_LABELS[key];
        })
        .join(", ");
      ui.reviewMember.textContent = "";
      ui.reviewMemberWrap.hidden = true;
      ui.reviewCreator.textContent = app.creatorId || "Not supplied";
      ui.reviewCreatorWrap.hidden = !app.creatorId;
    } else if (app.kind === "bot") {
      ui.reviewSub.textContent =
        app.botName +
        " \u00b7 " +
        BOT_ROLE_LABELS[app.role] +
        " \u00b7 " +
        BOT_PLATFORM_LABELS[app.platform];
      ui.reviewProject.textContent = app.botName;
      ui.reviewDtProject.textContent = "Bot";
      ui.reviewDtUrl.textContent = "Bot URL";
      ui.reviewDtPlatforms.textContent = "Platform";
      ui.reviewRole.textContent = BOT_ROLE_LABELS[app.role];
      ui.reviewPlatforms.textContent = BOT_PLATFORM_LABELS[app.platform];
      ui.reviewPurpose.textContent = app.purpose;
      ui.reviewPurposeWrap.hidden = false;
      ui.reviewMember.textContent = "";
      ui.reviewMemberWrap.hidden = true;
      ui.reviewCreator.textContent = "";
      ui.reviewCreatorWrap.hidden = true;
    } else {
      ui.reviewSub.textContent =
        app.projectName + " \u00b7 " + ROLE_LABELS[app.role];
      ui.reviewProject.textContent = app.projectName;
      ui.reviewDtProject.textContent = "Project";
      ui.reviewDtUrl.textContent = "Project URL";
      ui.reviewDtPlatforms.textContent = "Platforms";
      ui.reviewRole.textContent = ROLE_LABELS[app.role];
      ui.reviewPlatforms.textContent = app.platforms
        .map(function (key) {
          return PLATFORM_LABELS[key];
        })
        .join(", ");
      ui.reviewMember.textContent = "";
      ui.reviewMemberWrap.hidden = true;
      ui.reviewCreator.textContent = "";
      ui.reviewCreatorWrap.hidden = true;
    }

    ui.reviewUrl.textContent = "";

    var projectLink = document.createElement("a");

    projectLink.href = reviewUrl;
    projectLink.target = "_blank";
    projectLink.rel = "noopener";
    projectLink.textContent = reviewUrl;
    ui.reviewUrl.appendChild(projectLink);
    ui.reviewDiscord.textContent = app.discord;
    ui.reviewDiscordId.textContent = app.discordId || "Not supplied";
    ui.reviewCreated.textContent = formatCreated(app.created);
    ui.reviewEvidence.textContent = app.evidence;
    ui.reviewNotes.textContent = app.notes;
    ui.reviewNotesWrap.hidden = !app.notes;

    ui.reviewConfirm.textContent = "";

    CONFIRM_LABELS.forEach(function (pair) {
      var item = document.createElement("li");
      var mark = document.createElement("span");
      var text = document.createElement("span");

      mark.className = "review-confirm-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "\u2713";
      text.textContent = pair[1] + " - confirmed";
      item.appendChild(mark);
      item.appendChild(text);
      ui.reviewConfirm.appendChild(item);
    });

    setReviewBadge(app.kind);
    updateReviewButtons();
    ui.reviewBody.focus();
  }

  function loadApplicationText(text, source) {
    if (!canReview()) {
      return;
    }

    var parsed = null;

    try {
      parsed = JSON.parse(String(text));
    } catch (error) {
      resetReviewUI();
      setMessage(
        ui.reviewMsg,
        "That file is not valid JSON. Ask the applicant to download it again."
      );
      return;
    }

    var app = sanitiseApplication(parsed);

    if (!app) {
      resetReviewUI();
      setMessage(
        ui.reviewMsg,
        "That file is not a complete RedFCU application (version 1). Ask the applicant to download it again from the application page."
      );
      return;
    }

    var subject =
      app.kind === "community" ? app.communityName : app.kind === "bot" ? app.botName : app.projectName;

    setMessage(ui.reviewMsg, "Loaded " + subject + " from " + source + ".", true);
    renderReview(app);
  }

  function handleReviewFile() {
    var file = ui.reviewFile.files && ui.reviewFile.files[0];

    if (!file) {
      return;
    }

    ui.reviewFile.value = "";

    if (!canReview()) {
      return;
    }

    if (file.size > APPLICATION_LIMIT) {
      setMessage(
        ui.reviewMsg,
        "That file is larger than 256 KB. A RedFCU application file should be much smaller."
      );
      return;
    }

    var reader = new window.FileReader();

    reader.onload = function () {
      loadApplicationText(reader.result, file.name);
    };

    reader.onerror = function () {
      setMessage(ui.reviewMsg, "That file could not be read. Try choosing it again.");
    };

    reader.readAsText(file);
  }

  function makeVerificationID(kind) {
    var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var out = "";

    for (var i = 0; i < 6; i += 1) {
      out += chars.charAt(randomBelow(chars.length));
    }

    return (
      (kind === "community"
        ? "RFCU-VCM-"
        : kind === "project"
          ? "RFCU-VP-"
          : kind === "bot"
            ? "RFCU-VB-"
            : "RFCU-VC-") +
      new Date().getFullYear() +
      "-" +
      out
    );
  }

  function platformNames(list) {
    return list
      .map(function (key) {
        return PLATFORM_LABELS[key];
      })
      .join(", ");
  }

  function buildAcceptMessage(app, id) {
    if (app.kind === "community") {
      return [
        "Hi " + app.name + ",",
        "",
        'Your RedFCU Verified Community application for "' + app.communityName + '" has been accepted.',
        "",
        "Verification ID: " + id,
        "Community: " + app.communityName,
        "Community URL: " + app.communityUrl,
        "Platform: " + COMMUNITY_PLATFORM_LABELS[app.platform],
        "Verified representative: " + app.name,
        "",
        "You may display the attached RedFCU Verified Community badge for this community only. Keep it unaltered. The badge is issued by RedFCU alone; it is not platform-issued verification and does not imply affiliation with " + COMMUNITY_PLATFORM_LABELS[app.platform] + " or any other platform.",
        "",
        "If the community changes hands or the information above becomes inaccurate, tell RedFCU so the badge and record can be withdrawn."
      ].join("\n");
    }

    if (app.kind === "bot") {
      var botLines = [
        "Hi " + app.name + ",",
        "",
        'Your RedFCU Verified Bot application for "' + app.botName + '" has been accepted.',
        "",
        "Verification ID: " + id,
        "Bot: " + app.botName,
        "Bot URL: " + app.botUrl,
        "Platform: " + BOT_PLATFORM_LABELS[app.platform],
        "Verified developer or representative: " + app.name,
        ""
      ];

      if (badgeAvailable("bot")) {
        botLines.push(
          "You may display the attached RedFCU Verified Bot badge for this bot only. Keep it unaltered. Verification records the result of RedFCU's own review of who controls the bot and what the bot is stated to do; it is not platform-issued verification, not a security audit, not a legal certification, not legal advice, and does not imply affiliation with or endorsement by " + BOT_PLATFORM_LABELS[app.platform] + " or any other platform."
        );
      } else {
        botLines.push(
          "RedFCU will send the RedFCU Verified Bot badge separately once its artwork is available. Do not create or display a badge until RedFCU sends one to you. Verification records the result of RedFCU's own review of who controls the bot and what the bot is stated to do; it is not platform-issued verification, not a security audit, not a legal certification, not legal advice, and does not imply affiliation with or endorsement by " + BOT_PLATFORM_LABELS[app.platform] + " or any other platform."
        );
      }

      botLines.push("");
      botLines.push(
        "If the bot changes hands or the information above becomes inaccurate, tell RedFCU so the badge and record can be withdrawn."
      );

      return botLines.join("\n");
    }

    if (app.kind === "project") {
      var projectLines = [
        "Hi " + app.name + ",",
        "",
        'Your RedFCU Verified Project application for "' + app.projectName + '" has been accepted.',
        "",
        "Verification ID: " + id,
        "Project: " + app.projectName,
        "Project URL: " + app.projectUrl,
        "Platforms: " + platformNames(app.platforms),
        "Verified creator or representative: " + app.name
      ];

      if (app.creatorId) {
        projectLines.push("Verified Creator ID: " + app.creatorId);
      }

      projectLines.push("");

      if (badgeAvailable("project")) {
        projectLines.push(
          "You may display the attached RedFCU Verified Project badge. Keep it unaltered and use it only for this project. Verification records the result of RedFCU's own review of project authenticity and who controls the project; it is not a legal certification, not a legal determination of ownership, not legal advice, and not platform-issued verification."
        );
      } else {
        projectLines.push(
          "RedFCU will send the RedFCU Verified Project badge separately once its artwork is available. Do not create or display a badge until RedFCU sends one to you. Verification records the result of RedFCU's own review of project authenticity and who controls the project; it is not a legal certification, not a legal determination of ownership, not legal advice, and not platform-issued verification."
        );
      }

      projectLines.push("");
      projectLines.push(
        "If the project changes hands or the information above becomes inaccurate, tell RedFCU so the badge and record can be withdrawn."
      );

      return projectLines.join("\n");
    }

    return [
      "Hi " + app.name + ",",
      "",
      'Your RedFCU Verified Creator application for "' + app.projectName + '" has been accepted.',
      "",
      "Verification ID: " + id,
      "Project: " + app.projectName,
      "Project URL: " + app.projectUrl,
      "Platforms: " + platformNames(app.platforms),
      "Verified creator: " + app.name,
      "",
      "You may display the attached RedFCU Verified Creator badge. Keep it unaltered and use it only for this project. Verification records the result of RedFCU's own review; it is not a legal determination of ownership, not legal advice, and not platform-issued verification.",
      "",
      "If the project changes hands or the information above becomes inaccurate, tell RedFCU so the badge and record can be withdrawn."
    ].join("\n");
  }

  function buildDeclineMessage(app, reason) {
    var isCommunity = app.kind === "community";
    var isProject = app.kind === "project";
    var isBot = app.kind === "bot";
    var program = isCommunity
      ? "RedFCU Verified Community"
      : isProject
        ? "RedFCU Verified Project"
        : isBot
          ? "RedFCU Verified Bot"
          : "RedFCU Verified Creator";
    var subject = isCommunity ? app.communityName : isBot ? app.botName : app.projectName;
    var outcome = isCommunity
      ? "RedFCU is unable to verify this community at this time."
      : isBot
        ? "RedFCU is unable to verify this bot at this time."
        : "RedFCU is unable to verify this project at this time.";
    var closing = isCommunity
      ? "This decision is not a finding that you do not run the community, and it is not a legal determination of ownership."
      : isBot
        ? "This decision is not a finding that you do not control the bot, and it is not a legal determination of ownership."
        : isProject
          ? "This decision is not a finding that the project is not authentic, and it is not a legal certification or determination of ownership."
          : "This decision is not a finding that you do not own the project, and it is not a legal determination of ownership.";

    var lines = [
      "Hi " + app.name + ",",
      "",
      "Thank you for applying for " + program + ' for "' + subject + '".',
      "",
      "After reviewing the application, " + outcome
    ];

    if (reason) {
      lines.push("");
      lines.push("Reason: " + reason);
    }

    lines.push("");
    lines.push("You may apply again later with updated or additional evidence. " + closing);

    return lines.join("\n");
  }

  function lockDecision() {
    for (var i = 0; i < ui.reviewChecks.length; i += 1) {
      ui.reviewChecks[i].disabled = true;
    }

    ui.reviewAccept.disabled = true;
    ui.reviewDecline.disabled = true;
  }

  function handleAccept() {
    if (!review || !canReview()) {
      return;
    }

    if (!allChecks()) {
      setMessage(
        ui.reviewDecisionMsg,
        "Complete the review checklist before accepting the application."
      );
      return;
    }

    var id = makeVerificationID(review.kind);
    var badgePrefix = BADGE_PREFIXES[review.kind] || BADGE_PREFIXES.creator;

    ui.reviewID.textContent = id;
    ui.reviewAcceptMessage.textContent = buildAcceptMessage(review, id);
    ui.reviewAccepted.hidden = false;
    ui.reviewDeclined.hidden = true;
    ui.reviewRestart.hidden = false;
    setReviewState("Accepted", true);
    setMessage(
      ui.reviewDecisionMsg,
      badgeAvailable(review.kind)
        ? "Accepted. Send the message and the badge to the applicant yourself. Nothing is sent automatically."
        : "Accepted. Send the message and the owner-supplied badge yourself once the artwork is added. Nothing is sent automatically.",
      true
    );
    lockDecision();
    setMessage(ui.reviewBadgeMsg, "");
    setReviewBadge(review.kind);
    ui.reviewBadge.download = badgePrefix + "-" + id + ".png";
    ui.reviewBadgeImage.download = badgePrefix + "-" + id + ".png";
    ui.reviewAccepted.focus();
  }

  function badgeFileName() {
    var id = ui.reviewID ? ui.reviewID.textContent.trim() : "";
    var prefix = review
      ? BADGE_PREFIXES[review.kind] || BADGE_PREFIXES.creator
      : BADGE_PREFIXES.creator;

    return prefix + (id ? "-" + id : "") + ".png";
  }

  function saveBadgeFallback(url, name) {
    var link = document.createElement("a");

    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function saveBadgeUsingPicker(href, name) {
    var picker;

    try {
      picker = window.showSaveFilePicker({
        suggestedName: name,
        types: [{ description: "PNG image", accept: { "image/png": [".png"] } }]
      });
    } catch (error) {
      saveBadgeFallback(href, name);
      return;
    }

    picker
      .then(function (handle) {
        return handle.createWritable().then(function (writable) {
          return window
            .fetch(href, { cache: "no-store" })
            .then(function (response) {
              if (!response.ok) {
                throw new Error("HTTP " + response.status);
              }

              return response.blob();
            })
            .then(function (blob) {
              return writable.write(blob);
            })
            .then(function () {
              return writable.close();
            })
            .catch(function (error) {
              return writable.abort().then(
                function () {
                  throw error;
                },
                function () {
                  throw error;
                }
              );
            });
        });
      })
      .then(function () {
        setMessage(
          ui.reviewBadgeMsg,
          "Badge saved as " + name + ". Send it with the message above.",
          true
        );
      })
      .catch(function (error) {
        if (error && error.name === "AbortError") {
          setMessage(ui.reviewBadgeMsg, "Save cancelled. No file was written.");
          return;
        }

        saveBadgeFallback(href, name);
        setMessage(
          ui.reviewBadgeMsg,
          "The save dialog was not available, so the browser's own download was used. Send the PNG with the message above.",
          true
        );
      });
  }

  function handleBadgeClick(event) {
    if (!review) {
      event.preventDefault();
      return;
    }

    var name = badgeFileName();
    var href = ui.reviewBadge.getAttribute("href");

    if (typeof window.showSaveFilePicker !== "function") {
      setMessage(
        ui.reviewBadgeMsg,
        "Badge download started. Send the PNG with the message above. If your browser opened the image instead, right-click or long-press it and choose Save image as\u2026",
        true
      );
      return;
    }

    event.preventDefault();
    saveBadgeUsingPicker(href, name);
  }

  function handleDecline() {
    if (!review || !canReview()) {
      return;
    }

    if (!allChecks()) {
      setMessage(
        ui.reviewDecisionMsg,
        "Complete the review checklist before declining the application."
      );
      return;
    }

    var reason = String(ui.reviewReason.value || "").trim().slice(0, 500);

    ui.reviewDeclineMessage.textContent = buildDeclineMessage(review, reason);
    ui.reviewDeclined.hidden = false;
    ui.reviewAccepted.hidden = true;
    ui.reviewRestart.hidden = false;
    setReviewState("Declined", false);
    setMessage(
      ui.reviewDecisionMsg,
      "Declined. Message the applicant to tell them. No badge is issued and the review is closed.",
      true
    );
    lockDecision();
    ui.reviewDeclined.focus();
  }

  function closeReview() {
    resetReviewUI();
    setMessage(ui.reviewMsg, "Review closed. Choose another application file to start again.", true);
  }

  function buildWithdrawMessage(kind, id, name, subject, reason) {
    var isCommunity = kind === "community";
    var isBot = kind === "bot";
    var program =
      kind === "community"
        ? "RedFCU Verified Community"
        : kind === "project"
          ? "RedFCU Verified Project"
          : isBot
            ? "RedFCU Verified Bot"
            : "RedFCU Verified Creator";
    var subjectLabel = isCommunity ? "Community" : isBot ? "Bot" : "Project";
    var lines = [
      "Hi " + name + ",",
      "",
      "RedFCU is withdrawing the following verification.",
      "",
      "Verification ID: " + id,
      "Program: " + program,
      subjectLabel + ": " + subject
    ];

    if (reason) {
      lines.push("Reason: " + reason);
    }

    lines.push("");
    lines.push(
      "The verification ID is no longer valid. The badge must not be displayed or used from now on. Remove it from project pages, profiles, servers, and any other public place where it appears."
    );
    lines.push("");
    lines.push(
      "RedFCU cannot delete an image that has already been sent or posted. Withdrawing the verification ends the permission to use the badge; it does not remove copies that you or others already hold."
    );
    lines.push("");
    lines.push(
      "If you believe this was withdrawn in error, reply with details and RedFCU will review it."
    );

    return lines.join("\n");
  }

  function clearWithdrawResult() {
    if (!ui.withdrawResult) {
      return;
    }

    ui.withdrawResult.hidden = true;
    ui.withdrawMessage.textContent = "";
    setMessage(ui.withdrawMsg, "");
  }

  function handleWithdraw() {
    var account = signedInAccount();

    if (!rankOf(account).review) {
      setMessage(
        ui.withdrawMsg,
        "Your rank (" + rankLabel(account) + ") cannot withdraw a verification. Admin or owner is required."
      );
      return;
    }

    var id = String(ui.withdrawID.value || "").trim().toUpperCase();
    var kind =
      ui.withdrawKind.value === "community"
        ? "community"
        : ui.withdrawKind.value === "project"
          ? "project"
          : ui.withdrawKind.value === "bot"
            ? "bot"
            : "creator";
    var name = String(ui.withdrawName.value || "").trim().slice(0, 120);
    var subject = String(ui.withdrawSubject.value || "").trim().slice(0, 120);
    var reason = String(ui.withdrawReason.value || "").trim().slice(0, 500);

    if (!/^RFCU-(?:VC|VCM|VP|VB)-\d{4}-[A-Z0-9]{6}$/.test(id)) {
      setMessage(
        ui.withdrawMsg,
        "Enter a verification ID in the form RFCU-VC-2026-XXXXXX, RFCU-VCM-2026-XXXXXX, RFCU-VP-2026-XXXXXX, or RFCU-VB-2026-XXXXXX."
      );
      return;
    }

    if (!name) {
      setMessage(ui.withdrawMsg, "Enter the name used in the message to the recipient.");
      return;
    }

    if (!subject) {
      setMessage(ui.withdrawMsg, "Enter the project, community, or bot name.");
      return;
    }

    ui.withdrawMessage.textContent = buildWithdrawMessage(kind, id, name, subject, reason);
    ui.withdrawResult.hidden = false;
    setMessage(
      ui.withdrawMsg,
      "Withdrawal message ready. Copy it, send it to the recipient, and record the withdrawal privately.",
      true
    );
    ui.withdrawResult.focus();
  }

  /* ------------------------------------------------------------------ */
  /* Blacklisted users and companies                                     */
  /* ------------------------------------------------------------------ */

  var BLACKLIST_TYPES = { user: "User", company: "Company" };

  var BLACKLIST_STATUSES = {
    Blacklisted: "blacklisted",
    Pending: "pending",
    "Blacklist Revoked": "revoked"
  };

  function normaliseBlacklistStatus(value) {
    var text = String(value == null ? "" : value).trim().toLowerCase().replace(/\s+/g, " ");

    if (text === "pending") {
      return "Pending";
    }

    if (text === "blacklist revoked" || text === "revoked") {
      return "Blacklist Revoked";
    }

    return "Blacklisted";
  }

  function blacklistStatusClass(status) {
    return BLACKLIST_STATUSES[normaliseBlacklistStatus(status)] || "blacklisted";
  }

  var APPEAL_TYPE = "redfcu.blacklist-appeal";

  var APPEAL_CONFIRM_LABELS = [
    ["accurate", "Information is accurate and complete"],
    ["publicInfo", "No private information about anyone was included"],
    ["mayDecline", "Understands an appeal does not guarantee removal, change, or revocation"],
    ["sendByEmail", "Understands the page sends nothing, the appeal must be emailed once, and no Discord or Yapin ticket may be opened"]
  ];

  var BLACKLIST_PRESETS = {
    user: [
      {
        label: "Scam or fraud",
        reason: "Scam or fraudulent activity involving RedFCU community members or services."
      },
      {
        label: "Harassment or threats",
        reason: "Harassment, threats, or targeted abuse toward RedFCU community members or staff."
      },
      {
        label: "Ban evasion",
        reason: "Evading a RedFCU blacklist or server ban with another account."
      },
      {
        label: "Malicious links or files",
        reason: "Sharing malicious links, files, or software in RedFCU programs or support servers."
      },
      {
        label: "Impersonation",
        reason: "Impersonating RedFCU staff, verified creators, or other community members."
      },
      {
        label: "Sharing private information",
        reason: "Sharing another person's private or personal information without permission."
      },
      {
        label: "Repeated rule violations",
        reason: "Repeated violations of RedFCU program or server rules after warnings."
      },
      {
        label: "Spam or disruptive behavior",
        reason: "Repeated spam, advertising, or disruptive behavior in RedFCU programs or support servers."
      }
    ],
    company: [
      {
        label: "Scam or fraudulent service",
        reason: "Operating or promoting a scam or fraudulent service to RedFCU community members."
      },
      {
        label: "Malicious or modified software",
        reason: "Distributing malicious, unsafe, or modified software through RedFCU programs or servers."
      },
      {
        label: "Impersonation",
        reason: "Impersonating RedFCU, its staff, or an affiliated program or partner."
      },
      {
        label: "Deceptive practices",
        reason: "Repeated deceptive or misleading practices involving RedFCU programs or community members."
      },
      {
        label: "Unauthorized use of RedFCU assets",
        reason: "Using RedFCU names, badges, or assets without permission or outside program rules."
      },
      {
        label: "Failure to honor services or refunds",
        reason: "Repeated failure to honor paid services, deliveries, or refunds after community reports."
      },
      {
        label: "Repeated policy violations",
        reason: "Repeated violations of RedFCU program or partnership rules after warnings."
      },
      {
        label: "Spam or unsolicited promotion",
        reason: "Repeated spam or unsolicited promotion in RedFCU programs or support servers."
      }
    ]
  };

  var BLACKLIST_HELP =
    "This file is the public list of users and companies with a blacklist status shown on blacklist.html. " +
    "Each entry has type ('user' or 'company'), name (public username or company name), status ('Blacklisted', " +
    "'Pending', or 'Blacklist Revoked'), reason, and date (YYYY-MM-DD). Blacklisted means the restriction is in effect. " +
    "Pending means the listing is under staff review and the restriction remains in effect until changed. " +
    "Blacklist Revoked means the listing is kept on the public page with revoked status and the restriction is lifted. " +
    "A missing or unrecognised status defaults to Blacklisted for backward compatibility. A Blacklisted or Pending " +
    "listing restricts the person or company from every program RedFCU operates and from RedFCU-owned Discord, Yapin, " +
    "and other support servers only. Only public usernames and company names belong here, along with status and a short " +
    "factual reason. Staff can choose a preset reason in the panel and edit it before adding an entry. Never add legal " +
    "names, addresses, phone numbers, IP addresses, identification numbers, or other private information. The staff " +
    "panel (Left Alt + F2) writes a copy of this file for you.";

  function cleanListText(value) {
    return String(value == null ? "" : value)
      .replace(/\r\n?/g, "\n")
      .trim();
  }

  function countLabel(count) {
    return count + (count === 1 ? " entry" : " entries");
  }

  function sanitiseBlacklist(data) {
    var source = data && Array.isArray(data.entries) ? data.entries : [];
    var out = [];

    for (var i = 0; i < source.length; i += 1) {
      var item = source[i];

      if (!item || typeof item !== "object") {
        continue;
      }

      var type = String(item.type || "").trim().toLowerCase();
      var name = cleanListText(item.name).replace(/\s+/g, " ");
      var reason = cleanListText(item.reason);
      var date = String(item.date || "").trim();
      var status = normaliseBlacklistStatus(item.status);

      if (!BLACKLIST_TYPES[type] || !name || !reason || !isRealDate(date)) {
        continue;
      }

      out.push({
        type: type,
        name: name.slice(0, 80),
        status: status,
        reason: reason.slice(0, 1000),
        date: date
      });
    }

    return out;
  }

  function todayISO() {
    var now = new Date();
    var month = String(now.getMonth() + 1);
    var day = String(now.getDate());

    return (
      now.getFullYear() +
      "-" +
      (month.length < 2 ? "0" + month : month) +
      "-" +
      (day.length < 2 ? "0" + day : day)
    );
  }

  function sortBlacklist(list) {
    return list.slice().sort(function (left, right) {
      if (left.date !== right.date) {
        return left.date < right.date ? 1 : -1;
      }

      var a = left.name.toLowerCase();
      var b = right.name.toLowerCase();

      if (a < b) {
        return -1;
      }

      return a > b ? 1 : 0;
    });
  }

  function cloneBlacklist(list) {
    return list.map(function (entry) {
      return {
        type: entry.type,
        name: entry.name,
        status: normaliseBlacklistStatus(entry.status),
        reason: entry.reason,
        date: entry.date
      };
    });
  }

  function blacklistKey(entry) {
    return entry.type + "|" + entry.name.toLowerCase();
  }

  function blacklistSignature(entry) {
    return (
      blacklistKey(entry) +
      "|" +
      normaliseBlacklistStatus(entry.status) +
      "|" +
      entry.reason +
      "|" +
      entry.date
    );
  }

  function publishedEntryFor(entry) {
    var key = blacklistKey(entry);

    for (var i = 0; i < publishedBlacklist.length; i += 1) {
      if (blacklistKey(publishedBlacklist[i]) === key) {
        return publishedBlacklist[i];
      }
    }

    return null;
  }

  function publishedHasSignature(entry) {
    var signature = blacklistSignature(entry);

    for (var i = 0; i < publishedBlacklist.length; i += 1) {
      if (blacklistSignature(publishedBlacklist[i]) === signature) {
        return true;
      }
    }

    return false;
  }

  function workingHasSignature(entry) {
    var signature = blacklistSignature(entry);

    for (var i = 0; i < blacklistEntries.length; i += 1) {
      if (blacklistSignature(blacklistEntries[i]) === signature) {
        return true;
      }
    }

    return false;
  }

  function blacklistChangeCounts() {
    var added = 0;
    var removed = 0;

    for (var i = 0; i < blacklistEntries.length; i += 1) {
      if (!publishedHasSignature(blacklistEntries[i])) {
        added += 1;
      }
    }

    for (var j = 0; j < publishedBlacklist.length; j += 1) {
      if (!workingHasSignature(publishedBlacklist[j])) {
        removed += 1;
      }
    }

    return {
      added: added,
      removed: removed,
      total: added + removed,
      changed: added + removed > 0
    };
  }

  function blacklistPresets(type) {
    return BLACKLIST_PRESETS[type === "company" ? "company" : "user"];
  }

  function updateBlacklistCounters() {
    if (ui.blacklistNameCount) {
      ui.blacklistNameCount.textContent = String(ui.blacklistName.value.length) + " / 80";
    }

    if (ui.blacklistReasonCount) {
      ui.blacklistReasonCount.textContent = String(ui.blacklistReason.value.length) + " / 1000";
    }
  }

  function updateBlacklistFieldLabels() {
    if (!ui.blacklistType) {
      return;
    }

    var company = ui.blacklistType.value === "company";

    if (ui.blacklistNameLabel) {
      ui.blacklistNameLabel.textContent = company ? "Company name" : "Public username";
    }

    if (ui.blacklistName) {
      ui.blacklistName.placeholder = company ? "public company name" : "public username";
    }
  }

  function renderBlacklistPresets(type) {
    if (!ui.blacklistPreset) {
      return;
    }

    var select = ui.blacklistPreset;
    var current = select.value;
    var presets = blacklistPresets(type);

    while (select.options.length > 1) {
      select.remove(1);
    }

    for (var i = 0; i < presets.length; i += 1) {
      var option = document.createElement("option");
      option.value = presets[i].reason;
      option.textContent = presets[i].label;
      select.appendChild(option);
    }

    var keep = false;

    for (var j = 0; j < select.options.length; j += 1) {
      if (select.options[j].value === current) {
        keep = true;
        break;
      }
    }

    select.value = keep ? current : "";
  }

  function handleBlacklistPreset() {
    if (!ui.blacklistPreset) {
      return;
    }

    var text = ui.blacklistPreset.value;

    if (!text) {
      return;
    }

    ui.blacklistReason.value = text;
    updateBlacklistCounters();
    ui.blacklistReason.focus();

    if (ui.blacklistReason.setSelectionRange) {
      ui.blacklistReason.setSelectionRange(text.length, text.length);
    }
  }

  function updateBlacklistStatus() {
    if (!ui.blacklistStatus) {
      return;
    }

    var counts = blacklistChangeCounts();
    var status = ui.blacklistStatus;

    status.classList.remove("is-dirty", "is-clean");

    if (ui.blacklistSummary) {
      ui.blacklistSummary.hidden = !(blacklistReady && counts.changed);
    }

    if (!blacklistReady) {
      status.textContent = blacklistLoadFailed
        ? "Published list could not be loaded. Use Load blacklist.json from disk."
        : "Waiting for the published list to load.";

      if (ui.blacklistEmpty) {
        ui.blacklistEmpty.textContent = blacklistLoadFailed
          ? "Load the published blacklist from disk to see its entries, or try reloading the page."
          : "Load the published blacklist to see its entries, or add one after loading.";
      }

      return;
    }

    if (ui.blacklistEmpty) {
      ui.blacklistEmpty.textContent =
        "No entries in the working list yet. Add a user or company above.";
    }

    if (!counts.changed) {
      status.textContent = "Matches the published list.";
      status.classList.add("is-clean");
      return;
    }

    status.textContent =
      counts.total +
      " unpublished " +
      (counts.total === 1 ? "change" : "changes") +
      " (" +
      counts.added +
      " added, " +
      counts.removed +
      " removed). Download blacklist.json to publish.";
    status.classList.add("is-dirty");
  }

  function blacklistPayload() {
    return { entries: sortBlacklist(blacklistEntries) };
  }

  function blacklistFileText() {
    return (
      JSON.stringify(
        {
          _help: BLACKLIST_HELP,
          entries: sortBlacklist(blacklistEntries)
        },
        null,
        2
      ) + "\n"
    );
  }

  function persistBlacklistDraft() {
    var working = JSON.stringify(sortBlacklist(blacklistEntries));
    var published = JSON.stringify(sortBlacklist(publishedBlacklist));

    if (working === published) {
      removeKey(STORAGE_BLACKLIST_DRAFT);
    } else {
      writeJSON(STORAGE_BLACKLIST_DRAFT, blacklistEntries);
    }
  }

  function renderBlacklistJSON() {
    if (ui.blacklistJSON) {
      ui.blacklistJSON.textContent = JSON.stringify(blacklistPayload(), null, 2);
    }
  }

  function syncBlacklistControls() {
    if (!ui.blacklistAdd) {
      return;
    }

    var account = signedInAccount();
    var enabled = rankOf(account).blacklist && blacklistReady;

    [
      ui.blacklistType,
      ui.blacklistEntryStatus,
      ui.blacklistDate,
      ui.blacklistName,
      ui.blacklistReason,
      ui.blacklistPreset
    ].forEach(function (field) {
      if (field) {
        field.disabled = !enabled;
      }
    });

    ui.blacklistAdd.disabled = !enabled;
    ui.blacklistDownload.disabled = !enabled;
    ui.blacklistCopy.disabled = !enabled;
    ui.blacklistReset.disabled = !enabled || !blacklistChangeCounts().changed;
    updateBlacklistStatus();
  }

  function renderBlacklistList() {
    if (!ui.blacklistList) {
      return;
    }

    var sorted = sortBlacklist(blacklistEntries);

    ui.blacklistList.textContent = "";
    ui.blacklistCount.textContent = String(sorted.length);
    ui.blacklistEmpty.hidden = sorted.length > 0;
    ui.blacklistList.hidden = sorted.length === 0;

    for (var i = 0; i < sorted.length; i += 1) {
      var entry = sorted[i];
      var item = document.createElement("li");
      item.className = "staff-blacklist-item";

      var info = document.createElement("div");
      info.className = "staff-blacklist-info";

      var head = document.createElement("div");
      head.className = "staff-blacklist-head";

      var tag = document.createElement("span");
      tag.className = "staff-blacklist-tag staff-blacklist-tag-" + entry.type;
      tag.textContent = BLACKLIST_TYPES[entry.type];

      var statusTag = document.createElement("span");
      statusTag.className =
        "staff-blacklist-status-tag is-" + blacklistStatusClass(entry.status);
      statusTag.textContent = normaliseBlacklistStatus(entry.status);

      var meta = document.createElement("span");
      meta.className = "staff-blacklist-meta";
      meta.textContent = "Listed " + formatDate(entry.date);

      head.appendChild(tag);
      head.appendChild(statusTag);
      head.appendChild(meta);

      var published = publishedEntryFor(entry);

      if (!published || blacklistSignature(published) !== blacklistSignature(entry)) {
        var flag = document.createElement("span");
        flag.className = "staff-blacklist-flag";
        flag.textContent = published ? "Edited" : "New";
        head.appendChild(flag);
      }

      var name = document.createElement("p");
      name.className = "staff-blacklist-name";
      name.textContent = entry.name;

      var reason = document.createElement("p");
      reason.className = "staff-blacklist-reason";
      reason.textContent = entry.reason;

      info.appendChild(head);
      info.appendChild(name);
      info.appendChild(reason);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "staff-linkbtn";
      remove.setAttribute("data-blacklist-remove", String(i));
      remove.setAttribute("aria-label", "Remove " + entry.name + " from the working list");
      remove.textContent = "Remove";

      item.appendChild(info);
      item.appendChild(remove);
      ui.blacklistList.appendChild(item);
    }

    renderBlacklistJSON();
    syncBlacklistControls();
    renderAppealMatch();
  }

  function loadBlacklist() {
    var gen = blacklistGeneration;

    blacklistLoadFailed = false;

    if (typeof window.fetch !== "function") {
      blacklistReady = false;
      blacklistLoadFailed = true;
      setMessage(
        ui.blacklistMsg,
        "This browser cannot load assets/data/blacklist.json. Use Load blacklist.json from disk instead."
      );
      renderBlacklistList();
      return;
    }

    window
      .fetch(sitePath(BLACKLIST_PATH), { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })
      .then(function (data) {
        if (gen !== blacklistGeneration) {
          return;
        }

        publishedBlacklist = sanitiseBlacklist(data);

        var saved = readJSON(STORAGE_BLACKLIST_DRAFT);
        blacklistEntries = Array.isArray(saved)
          ? sanitiseBlacklist({ entries: saved })
          : cloneBlacklist(publishedBlacklist);
        blacklistReady = true;
        blacklistLoadFailed = false;
        persistBlacklistDraft();

        var restored = Boolean(readJSON(STORAGE_BLACKLIST_DRAFT));

        setMessage(
          ui.blacklistMsg,
          "Loaded " +
            countLabel(publishedBlacklist.length) +
            " from assets/data/blacklist.json." +
            (restored ? " Restored your saved working copy in this browser." : ""),
          true
        );
        renderBlacklistList();
      })
      .catch(function () {
        if (gen !== blacklistGeneration) {
          return;
        }

        blacklistReady = false;
        blacklistLoadFailed = true;
        setMessage(
          ui.blacklistMsg,
          "The published blacklist.json could not be loaded. If you opened this page from disk, use \"Load blacklist.json from disk\". Adding entries is disabled until the list is loaded so existing entries are not overwritten."
        );
        renderBlacklistList();
      });
  }

  function initBlacklist() {
    if (!ui.blacklistDate) {
      return;
    }

    updateBlacklistFieldLabels();
    renderBlacklistPresets(ui.blacklistType.value);
    updateBlacklistCounters();

    if (ui.blacklistEntryStatus && !ui.blacklistEntryStatus.value) {
      ui.blacklistEntryStatus.value = "Blacklisted";
    }

    var account = signedInAccount();

    if (!rankOf(account).blacklist) {
      syncBlacklistControls();
      return;
    }

    if (!ui.blacklistDate.value) {
      ui.blacklistDate.value = todayISO();
    }

    if (!blacklistLoadStarted) {
      blacklistLoadStarted = true;
      loadBlacklist();
    } else {
      renderBlacklistList();
    }
  }

  function resetBlacklist() {
    blacklistGeneration += 1;
    removeKey(STORAGE_BLACKLIST_DRAFT);
    publishedBlacklist = [];
    blacklistEntries = [];
    blacklistReady = false;
    blacklistLoadFailed = false;
    blacklistLoadStarted = false;

    if (!ui.blacklistList) {
      return;
    }

    ui.blacklistList.textContent = "";
    ui.blacklistList.hidden = true;
    ui.blacklistCount.textContent = "0";
    ui.blacklistEmpty.hidden = false;
    ui.blacklistJSON.textContent = "";
    ui.blacklistName.value = "";
    ui.blacklistReason.value = "";
    ui.blacklistPreset.value = "";
    if (ui.blacklistEntryStatus) {
      ui.blacklistEntryStatus.value = "Blacklisted";
    }
    updateBlacklistCounters();
    setMessage(ui.blacklistMsg, "");
    syncBlacklistControls();
  }

  function requireBlacklist() {
    var account = signedInAccount();

    if (!rankOf(account).blacklist) {
      setMessage(
        ui.blacklistMsg,
        "Your rank (" +
          rankLabel(account) +
          ") cannot manage the blacklist. Admin or owner is required."
      );
      return false;
    }

    if (!blacklistReady) {
      setMessage(
        ui.blacklistMsg,
        "Load blacklist.json first so existing entries are not overwritten."
      );
      return false;
    }

    return true;
  }

  function handleBlacklistAdd() {
    if (!requireBlacklist()) {
      return;
    }

    var type = ui.blacklistType.value === "company" ? "company" : "user";
    var date = String(ui.blacklistDate.value || "").trim();
    var name = cleanListText(ui.blacklistName.value).replace(/\s+/g, " ");
    var reason = cleanListText(ui.blacklistReason.value);

    if (!isRealDate(date)) {
      setMessage(ui.blacklistMsg, "Pick a valid date listed.");
      ui.blacklistDate.focus();
      return;
    }

    if (!name) {
      setMessage(ui.blacklistMsg, "Enter the public username or company name.");
      ui.blacklistName.focus();
      return;
    }

    if (name.length > 80) {
      setMessage(
        ui.blacklistMsg,
        "Keep the public username or company name to 80 characters or fewer."
      );
      ui.blacklistName.focus();
      return;
    }

    if (!reason) {
      setMessage(ui.blacklistMsg, "Enter a reason for the listing.");
      ui.blacklistReason.focus();
      return;
    }

    if (reason.length > 1000) {
      setMessage(ui.blacklistMsg, "Keep the reason to 1000 characters or fewer.");
      ui.blacklistReason.focus();
      return;
    }

    for (var i = 0; i < blacklistEntries.length; i += 1) {
      if (
        blacklistEntries[i].type === type &&
        blacklistEntries[i].name.toLowerCase() === name.toLowerCase()
      ) {
        setMessage(
          ui.blacklistMsg,
          "That " +
            (type === "company" ? "company" : "user") +
            " is already on the working list. Remove the existing entry first to change it."
        );
        ui.blacklistName.focus();
        ui.blacklistName.select();
        return;
      }
    }

    var status = ui.blacklistEntryStatus
      ? normaliseBlacklistStatus(ui.blacklistEntryStatus.value)
      : "Blacklisted";

    blacklistEntries.push({
      type: type,
      name: name,
      status: status,
      reason: reason,
      date: date
    });
    persistBlacklistDraft();
    ui.blacklistName.value = "";
    ui.blacklistReason.value = "";
    ui.blacklistPreset.value = "";
    if (ui.blacklistEntryStatus) {
      ui.blacklistEntryStatus.value = "Blacklisted";
    }
    updateBlacklistCounters();
    setMessage(
      ui.blacklistMsg,
      "Added " + name + " to the working list. Download blacklist.json to publish it.",
      true
    );
    setMessage(ui.appealReviewActionMsg, "");
    renderBlacklistList();
    ui.blacklistName.focus();
  }

  function handleBlacklistRemove(index) {
    if (!requireBlacklist()) {
      return;
    }

    var sorted = sortBlacklist(blacklistEntries);
    var entry = sorted[index];

    if (!entry) {
      return;
    }

    var pos = blacklistEntries.indexOf(entry);

    if (pos === -1) {
      return;
    }

    blacklistEntries.splice(pos, 1);
    persistBlacklistDraft();
    setMessage(
      ui.blacklistMsg,
      "Removed " +
        entry.name +
        " from the working list. Download blacklist.json to publish it.",
      true
    );
    setMessage(ui.appealReviewActionMsg, "");
    renderBlacklistList();
  }

  function handleBlacklistDownload() {
    if (!requireBlacklist()) {
      return;
    }

    if (!window.Blob || !window.URL || !window.URL.createObjectURL) {
      setMessage(
        ui.blacklistMsg,
        "This browser cannot download files from a page. Use Copy JSON instead."
      );
      return;
    }

    var blob = new window.Blob([blacklistFileText()], { type: "application/json" });
    var link = document.createElement("a");

    link.href = window.URL.createObjectURL(blob);
    link.download = "blacklist.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(function () {
      window.URL.revokeObjectURL(link.href);
    }, 1000);

    setMessage(
      ui.blacklistMsg,
      "Downloaded blacklist.json. Replace assets/data/blacklist.json with it and commit.",
      true
    );
  }

  function handleBlacklistCopy() {
    if (!requireBlacklist()) {
      return;
    }

    copyText(
      JSON.stringify(blacklistPayload(), null, 2) + "\n",
      function () {
        setMessage(
          ui.blacklistMsg,
          "JSON copied. Paste it into assets/data/blacklist.json.",
          true
        );
      },
      function () {
        setMessage(
          ui.blacklistMsg,
          "Copying is blocked in this browser. Select the JSON preview instead."
        );
      }
    );
  }

  function handleBlacklistReset() {
    if (!requireBlacklist()) {
      return;
    }

    blacklistEntries = cloneBlacklist(publishedBlacklist);
    removeKey(STORAGE_BLACKLIST_DRAFT);
    setMessage(ui.appealReviewActionMsg, "");
    renderBlacklistList();
    setMessage(ui.blacklistMsg, "Showing the published blacklist again.", true);
  }

  function handleBlacklistFile() {
    var account = signedInAccount();

    if (!rankOf(account).blacklist) {
      return;
    }

    var file = ui.blacklistFile.files && ui.blacklistFile.files[0];

    if (!file) {
      return;
    }

    var reader = new window.FileReader();

    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result));

        if (!parsed || !Array.isArray(parsed.entries)) {
          throw new Error("invalid");
        }

        publishedBlacklist = sanitiseBlacklist(parsed);
        blacklistEntries = cloneBlacklist(publishedBlacklist);
        blacklistReady = true;
        blacklistLoadFailed = false;
        removeKey(STORAGE_BLACKLIST_DRAFT);

        var skipped = parsed.entries.length - publishedBlacklist.length;

        setMessage(
          ui.blacklistMsg,
          "Loaded " +
            countLabel(publishedBlacklist.length) +
            " from " +
            file.name +
            (skipped > 0
              ? " (" +
                skipped +
                " invalid " +
                (skipped === 1 ? "entry was" : "entries were") +
                " skipped)"
              : "") +
            ".",
          true
        );
        setMessage(ui.appealReviewActionMsg, "");
        renderBlacklistList();
      } catch (error) {
        setMessage(
          ui.blacklistMsg,
          "That file is not valid blacklist JSON with an entries list."
        );
      }
    };

    reader.onerror = function () {
      setMessage(ui.blacklistMsg, "That file could not be read.");
    };

    reader.readAsText(file);
    ui.blacklistFile.value = "";
  }

  /* ------------------------------------------------------------------ */
  /* Blacklist appeals                                                   */
  /* ------------------------------------------------------------------ */

  function sanitiseAppeal(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return null;
    }

    if (data.type !== APPEAL_TYPE || data.version !== 1) {
      return null;
    }

    var app = data.appeal;

    if (!app || typeof app !== "object" || Array.isArray(app)) {
      return null;
    }

    var created = cleanText(data.created, 40, true);

    if (!created || isNaN(new Date(created).getTime())) {
      return null;
    }

    var listingType = cleanText(app.listingType, 20, true);
    var listedName = cleanText(app.listedName, 80, true);
    var currentName = cleanText(app.currentName === undefined ? "" : app.currentName, 80, false);
    var replyEmail = cleanText(app.replyEmail === undefined ? "" : app.replyEmail, 254, false);
    var reason = cleanText(app.reason, 3000, true);

    if (
      !listingType ||
      !BLACKLIST_TYPES[listingType] ||
      !listedName ||
      !reason ||
      reason.length < 20 ||
      currentName === null ||
      replyEmail === null
    ) {
      return null;
    }

    listedName = listedName.replace(/\s+/g, " ");
    currentName = currentName.replace(/\s+/g, " ");

    if (listedName.length > 80 || currentName.length > 80) {
      return null;
    }

    if (replyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmail)) {
      return null;
    }

    if (!Array.isArray(app.evidence) || app.evidence.length > 10) {
      return null;
    }

    var evidence = [];

    for (var i = 0; i < app.evidence.length; i += 1) {
      var link = cleanText(app.evidence[i], 300, true);

      if (!link || !isWebUrl(link)) {
        return null;
      }

      evidence.push(link);
    }

    var confirmations = data.confirmations;

    if (!confirmations || typeof confirmations !== "object" || Array.isArray(confirmations)) {
      return null;
    }

    for (var c = 0; c < APPEAL_CONFIRM_LABELS.length; c += 1) {
      if (confirmations[APPEAL_CONFIRM_LABELS[c][0]] !== true) {
        return null;
      }
    }

    return {
      created: created,
      listingType: listingType,
      listedName: listedName,
      currentName: currentName,
      replyEmail: replyEmail,
      reason: reason,
      evidence: evidence
    };
  }

  function canReviewAppeal() {
    var account = signedInAccount();

    if (rankOf(account).blacklist) {
      return true;
    }

    setMessage(
      ui.appealReviewMsg,
      "Your rank (" + rankLabel(account) + ") cannot review blacklist appeals. Admin or owner is required."
    );

    return false;
  }

  function appealMatch() {
    if (!appealReview || !blacklistReady) {
      return null;
    }

    var type = appealReview.listingType;
    var name = appealReview.listedName.toLowerCase();

    for (var i = 0; i < blacklistEntries.length; i += 1) {
      if (
        blacklistEntries[i].type === type &&
        blacklistEntries[i].name.toLowerCase() === name
      ) {
        return blacklistEntries[i];
      }
    }

    return null;
  }

  function renderAppealMatch() {
    if (!appealReview || !ui.appealReviewBody) {
      return;
    }

    var match = appealMatch();

    if (ui.appealReviewMatch) {
      ui.appealReviewMatch.hidden = !match;
    }

    if (ui.appealReviewRemove) {
      ui.appealReviewRemove.disabled = !match;
    }

    if (ui.appealReviewMatchText) {
      ui.appealReviewMatchText.textContent = match
        ? BLACKLIST_TYPES[match.type] +
          " \"" +
          match.name +
          "\" - " +
          normaliseBlacklistStatus(match.status) +
          ", listed " +
          formatDate(match.date) +
          ". Reason: " +
          match.reason
        : "";
    }

    if (ui.appealReviewNoMatch) {
      if (!blacklistReady) {
        ui.appealReviewNoMatch.hidden = false;
        ui.appealReviewNoMatch.textContent =
          "Waiting for the published blacklist to load before matching this appeal. Open the blacklist section or reload the page.";
      } else if (match) {
        ui.appealReviewNoMatch.hidden = true;
        ui.appealReviewNoMatch.textContent = "";
      } else {
        ui.appealReviewNoMatch.hidden = false;
        ui.appealReviewNoMatch.textContent =
          "No entry with this type and public name is on the working blacklist. It may already have been removed, or the name in the appeal may not match the listing.";
      }
    }

    if (ui.appealReviewState) {
      if (!blacklistReady) {
        ui.appealReviewState.textContent = "List not loaded";
        ui.appealReviewState.className = "program-status program-status-closed";
      } else if (match) {
        ui.appealReviewState.textContent = "Match found";
        ui.appealReviewState.className = "program-status program-status-open";
      } else {
        ui.appealReviewState.textContent = "No match";
        ui.appealReviewState.className = "program-status program-status-closed";
      }
    }
  }

  function resetAppealReviewUI() {
    appealReview = null;

    if (!ui.appealReviewBody) {
      return;
    }

    ui.appealReviewBody.hidden = true;
    ui.appealReviewFile.value = "";
    ui.appealReviewName.textContent = "";
    ui.appealReviewSub.textContent = "";
    ui.appealReviewType.textContent = "";
    ui.appealReviewListed.textContent = "";
    ui.appealReviewCurrent.textContent = "";
    ui.appealReviewEmail.textContent = "";
    ui.appealReviewCreated.textContent = "";
    ui.appealReviewReason.textContent = "";
    ui.appealReviewEvidence.textContent = "";
    ui.appealReviewConfirm.textContent = "";
    ui.appealReviewMatch.hidden = true;
    ui.appealReviewMatchText.textContent = "";
    ui.appealReviewRemove.disabled = true;
    ui.appealReviewNoMatch.hidden = true;
    ui.appealReviewNoMatch.textContent = "";
    ui.appealReviewState.textContent = "No match";
    ui.appealReviewState.className = "program-status program-status-closed";
    setMessage(ui.appealReviewMsg, "");
    setMessage(ui.appealReviewActionMsg, "");
  }

  function renderAppealReview(appeal) {
    appealReview = appeal;
    ui.appealReviewBody.hidden = false;
    setMessage(ui.appealReviewActionMsg, "");

    var typeLabel = BLACKLIST_TYPES[appeal.listingType];

    ui.appealReviewName.textContent = appeal.listedName;
    ui.appealReviewSub.textContent =
      typeLabel + " listing" + (appeal.currentName ? " - currently " + appeal.currentName : "");
    ui.appealReviewType.textContent = typeLabel;
    ui.appealReviewListed.textContent = appeal.listedName;
    ui.appealReviewCurrent.textContent = appeal.currentName || "Not supplied";
    ui.appealReviewEmail.textContent =
      appeal.replyEmail || "Use the email the appeal was sent from";
    ui.appealReviewCreated.textContent = formatCreated(appeal.created);
    ui.appealReviewReason.textContent = appeal.reason;

    ui.appealReviewEvidence.textContent = "";

    if (!appeal.evidence.length) {
      ui.appealReviewEvidence.textContent = "No evidence links supplied.";
    } else {
      appeal.evidence.forEach(function (url) {
        var line = document.createElement("div");
        var link = document.createElement("a");

        link.href = url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = url;
        line.appendChild(link);
        ui.appealReviewEvidence.appendChild(line);
      });
    }

    ui.appealReviewConfirm.textContent = "";

    APPEAL_CONFIRM_LABELS.forEach(function (pair) {
      var item = document.createElement("li");
      var mark = document.createElement("span");
      var text = document.createElement("span");

      mark.className = "review-confirm-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "\u2713";
      text.textContent = pair[1] + " - confirmed";
      item.appendChild(mark);
      item.appendChild(text);
      ui.appealReviewConfirm.appendChild(item);
    });

    renderAppealMatch();
    ui.appealReviewBody.focus();
  }

  function loadAppealText(text, source) {
    if (!canReviewAppeal()) {
      return;
    }

    var parsed = null;

    try {
      parsed = JSON.parse(String(text));
    } catch (error) {
      resetAppealReviewUI();
      setMessage(
        ui.appealReviewMsg,
        "That file is not valid JSON. Ask the person to download the appeal again from the Blacklist page."
      );
      return;
    }

    var appeal = sanitiseAppeal(parsed);

    if (!appeal) {
      resetAppealReviewUI();
      setMessage(
        ui.appealReviewMsg,
        "That file is not a complete RedFCU blacklist appeal (version 1). Ask the person to download it again from the Blacklist page."
      );
      return;
    }

    resetAppealReviewUI();
    setMessage(
      ui.appealReviewMsg,
      "Loaded appeal for " + appeal.listedName + " from " + source + ".",
      true
    );
    renderAppealReview(appeal);
  }

  function handleAppealReviewFile() {
    var file = ui.appealReviewFile.files && ui.appealReviewFile.files[0];

    if (!file) {
      return;
    }

    ui.appealReviewFile.value = "";

    if (!canReviewAppeal()) {
      return;
    }

    if (file.size > APPLICATION_LIMIT) {
      setMessage(
        ui.appealReviewMsg,
        "That file is larger than 256 KB. A RedFCU appeal file should be much smaller."
      );
      return;
    }

    var reader = new window.FileReader();

    reader.onload = function () {
      loadAppealText(reader.result, file.name);
    };

    reader.onerror = function () {
      setMessage(ui.appealReviewMsg, "That file could not be read. Try choosing it again.");
    };

    reader.readAsText(file);
  }

  function handleAppealRemove() {
    if (!canReviewAppeal()) {
      return;
    }

    if (!appealReview) {
      return;
    }

    if (!blacklistReady) {
      setMessage(
        ui.appealReviewActionMsg,
        "Load blacklist.json first so existing entries are not overwritten."
      );
      return;
    }

    var match = appealMatch();

    if (!match) {
      setMessage(ui.appealReviewActionMsg, "No matching entry is on the working list.");
      renderAppealMatch();
      return;
    }

    var pos = blacklistEntries.indexOf(match);

    if (pos === -1) {
      renderAppealMatch();
      return;
    }

    blacklistEntries.splice(pos, 1);
    persistBlacklistDraft();
    setMessage(
      ui.appealReviewActionMsg,
      "Removed " +
        match.name +
        " from the working list. Download blacklist.json in the blacklist section to publish it.",
      true
    );
    setMessage(
      ui.blacklistMsg,
      "Removed " +
        match.name +
        " from the working list for an appeal. Download blacklist.json to publish it.",
      true
    );
    renderBlacklistList();
  }

  function bind() {
    ui.layer.addEventListener("click", function (event) {
      if (event.target.closest("[data-staff-close]")) {
        closePanel();
      }
    });

    ui.signinForm.addEventListener("submit", handleSignIn);
    ui.editorForm.addEventListener("submit", handleApply);

    ui.pick.addEventListener("click", function () {
      ui.file.click();
    });

    ui.file.addEventListener("change", handleRosterFile);
    ui.save.addEventListener("click", handleDownload);
    ui.copy.addEventListener("click", handleCopy);
    ui.reset.addEventListener("click", handleReset);
    ui.signout.addEventListener("click", handleSignOut);
    ui.hash.addEventListener("click", handleHash);
    ui.genBtn.addEventListener("click", handleHireStart);
    ui.genConfirmForm.addEventListener("submit", handleHireConfirm);

    ui.genConfirmCancel.addEventListener("click", function () {
      hideHireConfirm();
      setMessage(ui.genMsg, "Hiring cancelled.", true);
    });

    ui.genCopyCode.addEventListener("click", function () {
      copyResult(
        ui.genCode.textContent,
        "Staff code copied. Give it to the person privately."
      );
    });

    ui.genCopyHash.addEventListener("click", function () {
      copyResult(ui.genHash.textContent, "codeHash copied. Paste it into the account's field.");
    });

    ui.genCopyAccount.addEventListener("click", function () {
      copyResult(
        ui.genJSON.textContent,
        "Account entry copied. Paste it inside the accounts list."
      );
    });

    ui.genCopyIntro.addEventListener("click", function () {
      copyResult(
        ui.genIntro.textContent,
        "Introduction copied. Send it to the person when their account is ready."
      );
    });

    [ui.genUser, ui.genDisplay, ui.genIntroName, ui.genPronouns, ui.genId].forEach(function (field) {
      field.addEventListener("input", clearGeneratedAccount);
    });

    ui.genRole.addEventListener("change", clearGeneratedAccount);

    ui.replaceBtn.addEventListener("click", handleReplaceCode);
    ui.replaceUser.addEventListener("input", clearReplacedCode);

    ui.replaceCopyCode.addEventListener("click", function () {
      copyResult(
        ui.replaceCode.textContent,
        "New staff code copied. Give it to the person privately.",
        ui.replaceMsg
      );
    });

    ui.replaceCopyHash.addEventListener("click", function () {
      copyResult(
        ui.replaceHash.textContent,
        "New codeHash copied. Replace the old codeHash in staff.json with it.",
        ui.replaceMsg
      );
    });

    ui.replaceCopyAccount.addEventListener("click", function () {
      copyResult(
        ui.replaceJSON.textContent,
        "Account entry copied. Replace that account's block in staff.json.",
        ui.replaceMsg
      );
    });

    ui.editorForm.addEventListener("input", function () {
      var result = readEditor();

      if (result.ok) {
        renderJSON(result.data);
      }
    });

    ui.reviewPick.addEventListener("click", function () {
      ui.reviewFile.click();
    });

    ui.reviewFile.addEventListener("change", handleReviewFile);
    ui.reviewAccept.addEventListener("click", handleAccept);
    ui.reviewDecline.addEventListener("click", handleDecline);
    ui.reviewClear.addEventListener("click", closeReview);
    ui.reviewAnother.addEventListener("click", closeReview);

    for (var check = 0; check < ui.reviewChecks.length; check += 1) {
      ui.reviewChecks[check].addEventListener("change", updateReviewButtons);
    }

    ui.reviewCopyAccept.addEventListener("click", function () {
      copyResult(
        ui.reviewAcceptMessage.textContent,
        "Accept message copied. Send it to the applicant with the badge.",
        ui.reviewDecisionMsg
      );
    });

    ui.reviewCopyDecline.addEventListener("click", function () {
      copyResult(
        ui.reviewDeclineMessage.textContent,
        "Decline message copied. Send it to the applicant.",
        ui.reviewDecisionMsg
      );
    });

    [ui.reviewBadge, ui.reviewBadgeImage].forEach(function (link) {
      link.addEventListener("click", handleBadgeClick);
    });

    ui.withdrawGenerate.addEventListener("click", handleWithdraw);
    ui.withdrawCopy.addEventListener("click", function () {
      copyResult(
        ui.withdrawMessage.textContent,
        "Withdrawal message copied. Send it to the recipient and record the withdrawal privately.",
        ui.withdrawMsg
      );
    });

    [ui.withdrawID, ui.withdrawName, ui.withdrawSubject, ui.withdrawReason].forEach(function (field) {
      field.addEventListener("input", clearWithdrawResult);
    });

    ui.withdrawKind.addEventListener("change", clearWithdrawResult);

    ui.blacklistType.addEventListener("change", function () {
      updateBlacklistFieldLabels();
      renderBlacklistPresets(ui.blacklistType.value);
    });

    if (ui.blacklistEntryStatus) {
      ui.blacklistEntryStatus.addEventListener("change", function () {
        updateBlacklistStatus();
      });
    }

    ui.blacklistPreset.addEventListener("change", handleBlacklistPreset);
    ui.blacklistName.addEventListener("input", updateBlacklistCounters);
    ui.blacklistReason.addEventListener("input", updateBlacklistCounters);
    ui.blacklistAdd.addEventListener("click", handleBlacklistAdd);
    ui.blacklistPick.addEventListener("click", function () {
      ui.blacklistFile.click();
    });
    ui.blacklistFile.addEventListener("change", handleBlacklistFile);
    ui.blacklistDownload.addEventListener("click", handleBlacklistDownload);
    ui.blacklistCopy.addEventListener("click", handleBlacklistCopy);
    ui.blacklistReset.addEventListener("click", handleBlacklistReset);
    ui.blacklistList.addEventListener("click", function (event) {
      var button = event.target.closest("[data-blacklist-remove]");

      if (!button) {
        return;
      }

      handleBlacklistRemove(parseInt(button.getAttribute("data-blacklist-remove"), 10));
    });

    ui.appealReviewPick.addEventListener("click", function () {
      ui.appealReviewFile.click();
    });

    ui.appealReviewFile.addEventListener("change", handleAppealReviewFile);
    ui.appealReviewClear.addEventListener("click", resetAppealReviewUI);
    ui.appealReviewRemove.addEventListener("click", handleAppealRemove);

    ui.linksUseNew.addEventListener("change", handleLinksChange);
    ui.linksDownload.addEventListener("click", handleLinksDownload);
    ui.linksCopy.addEventListener("click", handleLinksCopy);
    ui.linksReset.addEventListener("click", handleLinksReset);
    ui.linksPick.addEventListener("click", function () {
      ui.linksFile.click();
    });
    ui.linksFile.addEventListener("change", handleLinksFile);

    document.addEventListener("click", function (event) {
      if (!session || !event.target.closest) {
        return;
      }

      if (event.target.closest("[data-release]")) {
        event.preventDefault();
        openPanel();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.code === "AltLeft" || event.code === "AltRight") {
        altSide = event.code;
      }

      if (
        event.key === "F2" &&
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        !event.repeat
      ) {
        /* The user asked for left Alt specifically; ignore right Alt. */
        if (altSide !== "AltRight") {
          event.preventDefault();
          togglePanel();
        }

        return;
      }

      if (!isOpen()) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }

      if (event.key === "Tab") {
        var items = focusables();

        if (!items.length) {
          return;
        }

        var first = items[0];
        var last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Start                                                               */
  /* ------------------------------------------------------------------ */

  buildPanel();
  bind();

  restoreSession();
  refreshLinks();

  if (session) {
    refreshPreview();
  }

  loadRelease();
  loadLinks();
})();
