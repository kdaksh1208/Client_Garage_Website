/* ===================================================================
   M.B. Motors — Interactions
   =================================================================== */
(function () {
  "use strict";

  /* ---------- Preloader ---------- */
  window.addEventListener("load", function () {
    var preloader = document.getElementById("preloader");
    if (preloader) {
      setTimeout(function () { preloader.classList.add("hide"); }, 350);
    }
  });

  /* ---------- Sticky nav shadow ---------- */
  var nav = document.getElementById("siteNav");
  function onScrollNav() {
    if (!nav) return;
    if (window.scrollY > 12) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  document.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- Mobile hamburger menu ---------- */
  var hamburger = document.getElementById("hamburger");
  var navLinks = document.getElementById("navLinks");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("open");
      hamburger.classList.toggle("active", isOpen);
      hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        hamburger.classList.remove("active");
        hamburger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Scroll reveal animations ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- Animated odometer counters ---------- */
  var counters = document.querySelectorAll(".odo-num");
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimal") || "0", 10);
    var numEl = el.querySelector(".num");
    var duration = 1600;
    var startTime = null;

    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = target * eased;
      numEl.textContent = decimals > 0 ? value.toFixed(decimals) : Math.floor(value).toLocaleString("en-IN");
      if (progress < 1) requestAnimationFrame(step);
      else numEl.textContent = decimals > 0 ? target.toFixed(decimals) : target.toLocaleString("en-IN");
    }
    requestAnimationFrame(step);
  }

  if (counters.length && "IntersectionObserver" in window) {
    var counterIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { counterIO.observe(el); });
  }

  /* ---------- Scroll-to-top button ---------- */
  var fabTop = document.getElementById("fabTop");
  if (fabTop) {
    document.addEventListener(
      "scroll",
      function () {
        fabTop.classList.toggle("show", window.scrollY > 500);
      },
      { passive: true }
    );
    fabTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- Booking form validation + SMS handoff ---------- */
  var form = document.getElementById("bookingForm");
  var resetBtn = document.getElementById("resetForm");
  var GARAGE_PHONE = "+919021777780";

  var validators = {
    fullName: function (v) { return v.trim().length >= 3 ? "" : "Please enter your full name."; },
    phone: function (v) { return /^[6-9]\d{9}$/.test(v.trim()) ? "" : "Enter a valid 10-digit mobile number."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address."; },
    vehicleModel: function (v) { return v.trim().length >= 2 ? "" : "Please enter your vehicle model."; },
    vehicleNumber: function (v) { return v.trim().length >= 4 ? "" : "Please enter your vehicle number."; },
    serviceType: function (v) { return v ? "" : "Please select a service."; },
    prefDate: function (v) { return v ? "" : "Please choose a preferred date."; },
    prefTime: function (v) { return v ? "" : "Please choose a preferred time."; },
    issueDesc: function () { return ""; } /* optional */
  };

  var fieldMap = {
    name: "fullName",
    phone: "phone",
    email: "email",
    vehicleModel: "vehicleModel",
    vehicleNumber: "vehicleNumber",
    service: "serviceType",
    date: "prefDate",
    time: "prefTime",
    issue: "issueDesc"
  };

  function setFieldError(wrapperKey, message) {
    var wrapper = form.querySelector('[data-field="' + wrapperKey + '"]');
    if (!wrapper) return;
    var errorEl = wrapper.querySelector(".field-error");
    if (message) {
      wrapper.classList.add("invalid");
      errorEl.textContent = message;
    } else {
      wrapper.classList.remove("invalid");
      errorEl.textContent = "";
    }
  }

  function validateForm() {
    var isValid = true;
    var data = {};
    Object.keys(fieldMap).forEach(function (wrapperKey) {
      var inputName = fieldMap[wrapperKey];
      var input = form.elements[inputName];
      var value = input ? input.value : "";
      data[inputName] = value;
      var message = validators[inputName] ? validators[inputName](value) : "";
      setFieldError(wrapperKey, message);
      if (message) isValid = false;
    });
    return { isValid: isValid, data: data };
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    var parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    var d = new Date(dateStr + "T00:00:00");
    var options = { day: "2-digit", month: "short", year: "numeric" };
    return d.toLocaleDateString("en-IN", options);
  }

  function formatTime(timeStr) {
    if (!timeStr) return "";
    var parts = timeStr.split(":");
    var hours = parseInt(parts[0], 10);
    var minutes = parts[1];
    var suffix = hours >= 12 ? "PM" : "AM";
    var hour12 = hours % 12 || 12;
    return hour12 + ":" + minutes + " " + suffix;
  }

  function buildSmsBody(data) {
    return [
      "Hello,",
      "",
      "I would like to book a service at M.B. Motors.",
      "",
      "Name: " + data.fullName,
      "",
      "Phone: " + data.phone,
      "",
      "Vehicle: " + data.vehicleModel,
      "",
      "Vehicle Number: " + data.vehicleNumber,
      "",
      "Service Required: " + data.serviceType,
      "",
      "Preferred Date: " + formatDate(data.prefDate),
      "",
      "Preferred Time: " + formatTime(data.prefTime),
      "",
      "Problem Description: " + (data.issueDesc.trim() || "N/A"),
      "",
      "Thank you."
    ].join("\n");
  }

  function isMobileDevice() {
    return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  function buildWhatsAppUrl(body) {
    var whatsappPhone = GARAGE_PHONE.replace(/^\+/, "");
    return "https://wa.me/" + whatsappPhone + "?text=" + encodeURIComponent(body);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var result = validateForm();
    if (!result.isValid) {
      var firstInvalid = form.querySelector(".invalid input, .invalid select, .invalid textarea");
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    var body = buildSmsBody(result.data);
    if (isMobileDevice()) {
      var smsUrl = "sms:" + GARAGE_PHONE + "?body=" + encodeURIComponent(body);
      window.location.href = smsUrl;
    } else {
      window.open(buildWhatsAppUrl(body), "_blank", "noopener");
    }
  });

  resetBtn.addEventListener("click", function () {
    Object.keys(fieldMap).forEach(function (wrapperKey) { setFieldError(wrapperKey, ""); });
  });

  /* Clear individual field error as user types/selects */
  Object.keys(fieldMap).forEach(function (wrapperKey) {
    var inputName = fieldMap[wrapperKey];
    var input = form.elements[inputName];
    if (!input) return;
    input.addEventListener("input", function () { setFieldError(wrapperKey, ""); });
    input.addEventListener("change", function () { setFieldError(wrapperKey, ""); });
  });

  /* ---------- Minimum date for booking = today ---------- */
  var dateInput = document.getElementById("prefDate");
  if (dateInput) {
    var today = new Date();
    var iso = today.toISOString().split("T")[0];
    dateInput.setAttribute("min", iso);
  }
})();
