/*
 * RedFCU website - shared behaviour.
 *
 * Handles the theme toggle, the mobile navigation, and the footer year.
 * No dependencies, no tracking, no network requests.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "redfcu-theme";
  var storage = null;

  try {
    storage = window.localStorage;
    storage.getItem(STORAGE_KEY);
  } catch (error) {
    storage = null;
  }

  var systemLight =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-color-scheme: light)")
      : null;

  function systemTheme() {
    return systemLight && systemLight.matches ? "light" : "dark";
  }

  function effectiveTheme() {
    var attribute = root.getAttribute("data-theme");
    return attribute === "light" || attribute === "dark"
      ? attribute
      : systemTheme();
  }

  function rememberTheme(theme) {
    if (!storage) {
      return;
    }

    try {
      storage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* Storage can fail (quota, private mode). The session still works. */
    }
  }

  function themeLabel(theme) {
    return theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  }

  /* ------------------------------------------------------------------ */
  /* Theme toggle                                                        */
  /* ------------------------------------------------------------------ */

  var themeToggle = document.querySelector("[data-theme-toggle]");

  function syncThemeToggle() {
    if (!themeToggle) {
      return;
    }

    var label = themeLabel(effectiveTheme());
    themeToggle.setAttribute("aria-label", label);
    themeToggle.setAttribute("title", label);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = effectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      rememberTheme(next);
      syncThemeToggle();
    });

    syncThemeToggle();
  }

  if (systemLight) {
    var handleSystemChange = function () {
      if (!root.hasAttribute("data-theme")) {
        syncThemeToggle();
      }
    };

    if (typeof systemLight.addEventListener === "function") {
      systemLight.addEventListener("change", handleSystemChange);
    } else if (typeof systemLight.addListener === "function") {
      systemLight.addListener(handleSystemChange);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Mobile navigation                                                   */
  /* ------------------------------------------------------------------ */

  var navToggle = document.querySelector("[data-nav-toggle]");
  var siteNav = document.getElementById("site-nav");
  var navLabel = document.querySelector("[data-nav-label]");

  function navIsOpen() {
    return navToggle && navToggle.getAttribute("aria-expanded") === "true";
  }

  function updateNavHeight() {
    if (!siteNav || !navIsOpen()) {
      return;
    }

    var header = siteNav.closest(".site-header");
    var bottom = header ? header.getBoundingClientRect().bottom : 0;
    var available = Math.floor(window.innerHeight - bottom - 8);
    siteNav.style.maxHeight = Math.max(120, available) + "px";
  }

  function setNav(open, restoreFocus) {
    if (!navToggle || !siteNav) {
      return;
    }

    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    siteNav.classList.toggle("is-open", open);

    if (open) {
      updateNavHeight();
    } else {
      siteNav.style.maxHeight = "";
    }

    if (navLabel) {
      navLabel.textContent = open ? "Close" : "Menu";
    }

    if (restoreFocus) {
      navToggle.focus();
    }
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      setNav(!navIsOpen(), false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navIsOpen()) {
        setNav(false, true);
      }
    });

    document.addEventListener("click", function (event) {
      if (!navIsOpen()) {
        return;
      }

      var target = event.target;

      if (siteNav.contains(target) || navToggle.contains(target)) {
        return;
      }

      setNav(false, false);
    });

    siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setNav(false, false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1119) {
        if (navIsOpen()) {
          setNav(false, false);
        }
      } else if (navIsOpen()) {
        updateNavHeight();
      }
    });

    window.addEventListener("scroll", function () {
      if (navIsOpen()) {
        updateNavHeight();
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Footer year                                                         */
  /* ------------------------------------------------------------------ */

  var year = String(new Date().getFullYear());
  var yearNodes = document.querySelectorAll("[data-year]");

  for (var i = 0; i < yearNodes.length; i += 1) {
    yearNodes[i].textContent = year;
  }

  /* ------------------------------------------------------------------ */
  /* Changelog and quick links button                                    */
  /* ------------------------------------------------------------------ */

  var changelogEntries = [
    {
      date: "2026-12-23",
      label: "December 23, 2026",
      text: "Added four company email addresses for general support and licensing, support and applications, programs and appeals, and human resources, with routing rules on the Socials, Community & Support, Privacy, and Licensing pages."
    },
    {
      date: "2026-12-23",
      label: "December 23, 2026",
      text: "Added dedicated indexed information pages for all six closed Temporary Program Applications (TPAs): Community Hosting, Early Access, Community Events, Accessibility Review, Localization Help, and Community Moderation Help. Closed application addresses now redirect to the matching Programs card."
    },
    {
      date: "2026-12-23",
      label: "December 23, 2026",
      text: "Added three Blacklist statuses (Blacklisted, Pending, and Blacklist Revoked), status badges and filters on the public Blacklist page, staff status controls, and updated Blacklist appeals to use appeals-programs@red-federal-code-union.com with no Discord or Yapin ticket and a single email."
    },
    {
      date: "2026-12-21",
      label: "December 21, 2026",
      text: "Closed Temporary Program Application (TPA) pages now automatically return to the Programs page while closed, including the Community Hosting page."
    },
    {
      date: "2026-12-21",
      label: "December 21, 2026",
      text: "Added four closed programs to Programs: Community Events, Accessibility Review, Localization Help, and Community Moderation Help, each with planned requirements and no application route while closed."
    },
    {
      date: "2026-12-21",
      label: "December 21, 2026",
      text: "Opened Verified Bot for applications with its own form page, badge image, and staff review support; added four planned programs (Verified Asset, Verified Repository, Verified Mod, and Verified Tutorial); and moved the site metadata to the custom domain."
    },
    {
      date: "2026-12-20",
      label: "December 20, 2026",
      text: "Added Emojis, Search, Graphics guide, Badge guidelines, Accessibility, PC requirements checker, and Credits to the main navigation. The desktop navigation wraps onto two compact rows, and the mobile menu scrolls when needed."
    },
    {
      date: "2026-12-20",
      label: "December 20, 2026",
      text: "Added a Credits page for the project team and the external tools and services RedFCU uses, and a local-only PC requirements checker covering the published RedFCU tiers and Ollama's own requirements."
    },
    {
      date: "2026-12-20",
      label: "December 20, 2026",
      text: "Added an FAQ question about making mobile games on mobile and whether RedFCU, Ollama, or the Unity Editor can be used on a phone or tablet."
    },
    {
      date: "2026-12-20",
      label: "December 20, 2026",
      text: "Added a blacklist appeal form on the Blacklist page that builds a local JSON file and a prefilled email draft so listed people can reach staff without joining RedFCU Discord or Yapin, plus a staff-panel appeal review tool."
    },
    {
      date: "2026-12-20",
      label: "December 20, 2026",
      text: "Added an FAQ question explaining that modifying the plugin is allowed for personal use, while publishing modded parts or a modified plugin online needs prior written permission under the RFCUFUL."
    },
    {
      date: "2026-12-20",
      label: "December 20, 2026",
      text: "Updated the Yapin invite to a new link, kept the old invite available, and added a staff panel switch to choose which Yapin invite the site shows."
    },
    {
      date: "2026-12-19",
      label: "December 19, 2026",
      text: "Expanded the FAQ with an Upcoming products topic covering the AI antivirus and VS Code Assistant in development, download availability, requirements, and license status, and scoped the plugin answers to the current Unity Editor plugin."
    },
    {
      date: "2026-12-19",
      label: "December 19, 2026",
      text: "Announced two upcoming RedFCU products in development, an AI antivirus and a VS Code Assistant, on the homepage, Downloads, About, Getting Started, FAQ, and footer."
    },
    {
      date: "2026-12-19",
      label: "December 19, 2026",
      text: "Added the Graphics guide with thumbnail, PFP, and icon tutorials, a random color picker, and AI image site notes, plus the Badge and verification guidelines and Accessibility statement pages."
    },
    {
      date: "2026-12-19",
      label: "December 19, 2026",
      text: "Added site-wide search, FAQ search with direct question links, the program chooser and comparison table, release checksums and history, reporting guidance on the Blacklist page, and an emoji selection ZIP picker."
    },
    {
      date: "2026-12-18",
      label: "December 18, 2026",
      text: "Added the RedFCU server setup requirement to all program cards and a matching sixth confirmation to the open application forms."
    },
    {
      date: "2026-12-18",
      label: "December 18, 2026",
      text: "Added preset reasons, live character counters, and clearer unpublished-change status to the staff blacklist tool."
    },
    {
      date: "2026-12-18",
      label: "December 18, 2026",
      text: "Clarified that the blacklist applies to every program RedFCU operates, including current, planned, and future programs, plus RedFCU-owned support servers."
    },
    {
      date: "2026-12-17",
      label: "December 17, 2026",
      text: "Added the Blacklisted Users & Companies page, navigation and footer links, and a staff-panel tool to manage the public list."
    },
    {
      date: "2026-12-17",
      label: "December 17, 2026",
      text: "Updated the Yapin invite to the custom RedFCU link."
    },
    {
      date: "2026-12-17",
      label: "December 17, 2026",
      text: "External links now open in a new tab."
    },
    {
      date: "2026-12-17",
      label: "December 17, 2026",
      text: "Added the Socials page, navigation item, and footer links, and updated the main Discord invite."
    },
    {
      date: "2026-12-16",
      label: "December 16, 2026",
      text: "Added the Verified Project application and badge, and cleaned up the program requirement lists and counts."
    },
    {
      date: "2026-12-15",
      label: "December 15, 2026",
      text: "Updated the site to RedFCU release v4.5.0."
    },
    {
      date: "2026-12-02",
      label: "December 2, 2026",
      text: "Rebranded the site to RedFCU and added programs, the staff panel, and the emoji library."
    }
  ];

  var quickLinks = [
    { href: "getting-started.html", label: "Getting Started" },
    { href: "downloads.html", label: "Downloads" },
    { href: "faq.html", label: "FAQ" },
    { href: "search.html", label: "Search" },
    { href: "troubleshooting.html", label: "Troubleshooting" },
    { href: "socials.html", label: "Socials" },
    { href: "community.html", label: "Community & Support" },
    { href: "graphics-guide.html", label: "Graphics guide" },
    { href: "verification.html", label: "Badge guidelines" },
    { href: "accessibility.html", label: "Accessibility" },
    { href: "pc-check.html", label: "PC requirements checker" },
    { href: "credits.html", label: "Credits" },
    {
      href: "https://github.com/TXSRP/CodePilot/releases",
      label: "RedFCU release notes",
      external: true
    }
  ];

  function buildHelpWidget() {
    if (document.querySelector("[data-help-widget]")) {
      return;
    }

    var changelogHtml = changelogEntries
      .map(function (entry) {
        return (
          '<li><time class="help-date" datetime="' +
          entry.date +
          '">' +
          entry.label +
          "</time><p>" +
          entry.text +
          "</p></li>"
        );
      })
      .join("");

    var linksHtml = quickLinks
      .map(function (item) {
        var external = item.external
          ? ' target="_blank" rel="noopener"'
          : "";
        var marker = item.external
          ? '<span class="ext" aria-hidden="true">&#8599;</span><span class="sr-only"> (external site)</span>'
          : "";

        return (
          '<li><a href="' + item.href + '"' + external + ">" + item.label + marker + "</a></li>"
        );
      })
      .join("");

    var widget = document.createElement("div");
    widget.className = "help-widget";
    widget.setAttribute("data-help-widget", "");
    widget.innerHTML =
      '<section class="help-panel" id="help-panel" role="dialog" aria-labelledby="help-panel-title" hidden>' +
        '<div class="help-panel-head">' +
          '<div>' +
            '<p class="kicker">Site info</p>' +
            '<h2 id="help-panel-title">What&#39;s new</h2>' +
          "</div>" +
          '<button class="help-close icon-btn" type="button" data-help-close aria-label="Close changelog and quick links">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false">' +
              '<path d="M5 5l14 14M19 5L5 19"></path>' +
            "</svg>" +
          "</button>" +
        "</div>" +
        '<p class="help-intro">Recent updates to the RedFCU website, plus quick links to the pages people ask for most.</p>' +
        '<h3 class="help-subtitle">Changelog</h3>' +
        '<ul class="help-changelog">' +
          changelogHtml +
        "</ul>" +
        '<h3 class="help-subtitle">Quick links</h3>' +
        '<ul class="help-links">' +
          linksHtml +
        "</ul>" +
      "</section>" +
      '<button class="help-fab" type="button" data-help-toggle aria-label="Open changelog and quick links" aria-expanded="false" aria-controls="help-panel" aria-haspopup="dialog" title="What&#39;s new and quick links">' +
        '<span aria-hidden="true">?</span>' +
      "</button>";

    document.body.appendChild(widget);
  }

  buildHelpWidget();

  var helpWidget = document.querySelector("[data-help-widget]");
  var helpPanel = document.getElementById("help-panel");
  var helpToggle = document.querySelector("[data-help-toggle]");
  var helpClose = document.querySelector("[data-help-close]");

  if (helpWidget && helpPanel && helpToggle && helpClose) {
    var helpIsOpen = function () {
      return !helpPanel.hidden;
    };

    var setHelp = function (open, restoreFocus) {
      helpPanel.hidden = !open;
      helpToggle.setAttribute("aria-expanded", open ? "true" : "false");
      helpToggle.setAttribute(
        "aria-label",
        open ? "Close changelog and quick links" : "Open changelog and quick links"
      );

      if (open) {
        helpClose.focus();
      } else if (restoreFocus) {
        helpToggle.focus();
      }
    };

    helpToggle.addEventListener("click", function () {
      setHelp(!helpIsOpen(), false);
    });

    helpClose.addEventListener("click", function () {
      setHelp(false, true);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && helpIsOpen()) {
        setHelp(false, true);
      }
    });

    document.addEventListener("click", function (event) {
      if (!helpIsOpen() || helpWidget.contains(event.target)) {
        return;
      }

      setHelp(false, false);
    });

    helpPanel.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setHelp(false, false);
      }
    });
  }

  /*
   * Styles that depend on JavaScript (collapsed mobile navigation, header
   * controls) are gated behind this class. If this file fails to load, the
   * header controls stay hidden and the navigation stays expanded.
   */
  root.classList.add("ready");
})();
