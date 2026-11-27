// Formulir "Kirim ringkasan kebutuhan": validasi, draf otomatis, pengiriman via FormSubmit.
(() => {
  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#contact-form-status");
  const serviceSelect = document.querySelector("#contact-service");
  const submitButton = form?.querySelector(".contact-submit");
  const submitLabel = submitButton?.querySelector(".contact-submit-label");
  const subjectInput = form?.querySelector('input[name="_subject"]');
  const deliveryNote = document.querySelector("#contact-delivery-note");
  const directEmailAlternative = document.querySelector("#direct-email-alternative");
  const consentCopy = document.querySelector("#contact-consent-copy");
  const localDeliveryActions = document.querySelector("#local-delivery-actions");
  const localGmailLink = document.querySelector("#local-gmail-link");
  const localMailtoLink = document.querySelector("#local-mailto-link");
  const localCopyButton = document.querySelector("#local-copy-button");
  const contactTriggers = Array.from(document.querySelectorAll("[data-select-service]"));
  const formTitle = document.querySelector("#contact-form-title");
  let localClipboardText = "";

  if (!form || !status || !serviceSelect || !submitButton || !submitLabel) return;

  // Alamat email dirakit saat runtime agar tidak tersaji polos di HTML bagi bot pemanen email.
  const directEmailLink = document.querySelector("#direct-email-link");
  const contactEmail = directEmailLink
    ? `${directEmailLink.dataset.mailUser}@${directEmailLink.dataset.mailDomain}`
    : "email-anda@contoh.com";
  if (directEmailLink && contactEmail) {
    directEmailLink.href = `mailto:${contactEmail}`;
    directEmailLink.textContent = contactEmail;
  }

  // Draft autosave & recovery via sessionStorage
  const DRAFT_KEY = "contact_form_draft";
  const saveDraft = () => {
    try {
      const fd = new FormData(form);
      const draftObj = {
        nama: fd.get("nama") || "",
        email: fd.get("email") || "",
        whatsapp: fd.get("whatsapp") || "",
        organisasi: fd.get("organisasi") || "",
        layanan: fd.get("layanan") || "",
        kebutuhan: fd.get("kebutuhan") || ""
      };
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draftObj));
    } catch (_) {}
  };

  const restoreDraft = () => {
    try {
      const saved = sessionStorage.getItem(DRAFT_KEY);
      if (!saved) return;
      const data = JSON.parse(saved);
      ["nama", "email", "whatsapp", "organisasi", "kebutuhan"].forEach((field) => {
        const el = form.elements[field];
        if (el && data[field] && !el.value) {
          el.value = data[field];
        }
      });
      if (data.layanan && serviceSelect && !serviceSelect.value) {
        serviceSelect.value = data.layanan;
      }
    } catch (_) {}
  };

  const clearDraft = () => {
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch (_) {}
  };

  restoreDraft();

  const localHostnames = ["localhost", "127.0.0.1", "[::1]"];
  const isLocalPreview = window.location.protocol === "file:" || localHostnames.includes(window.location.hostname);
  if (isLocalPreview) {
    submitLabel.textContent = "Siapkan Pengiriman";
    if (deliveryNote) {
      deliveryNote.textContent = "Dalam mode lokal, ringkasan disiapkan di perangkat ini. Setelah itu, pilih Buka Gmail atau Salin Ringkasan.";
    }
    if (directEmailAlternative) directEmailAlternative.hidden = true;
    if (consentCopy) {
      consentCopy.textContent = "Saya setuju informasi di atas dimasukkan ke draf email untuk dikirim kepada pemilik situs.";
    }
  }

  const buildDeliveryDraft = () => {
    const formData = new FormData(form);
    const service = String(formData.get("layanan") || "Belum ditentukan").trim();
    const name = String(formData.get("nama") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const organization = String(formData.get("organisasi") || "").trim();
    const whatsapp = String(formData.get("whatsapp") || "").trim();
    const needs = String(formData.get("kebutuhan") || "").trim();
    const subject = `Permintaan diskusi — ${service}`;
    const body = [
      "Halo,",
      "",
      `Nama: ${name}`,
      `Email: ${email}`,
      `WhatsApp: ${whatsapp || "Tidak dicantumkan"}`,
      `Organisasi / institusi: ${organization || "Tidak dicantumkan"}`,
      `Jenis layanan: ${service}`,
      "",
      "Ringkasan kebutuhan:",
      needs
    ].join("\n");

    return {
      service,
      subject,
      gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      mailtoUrl: `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      clipboardText: [
        `Tujuan: ${contactEmail}`,
        `Subjek: ${subject}`,
        "",
        body
      ].join("\n")
    };
  };

  const escapeHtml = (str) =>
    String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const hideFallbackActions = ({ announce = false } = {}) => {
    const wasVisible = localDeliveryActions && !localDeliveryActions.hidden;
    localClipboardText = "";
    if (localDeliveryActions) localDeliveryActions.hidden = true;
    if (localGmailLink) localGmailLink.href = "https://mail.google.com/";
    if (localMailtoLink) localMailtoLink.href = `mailto:${contactEmail}`;
    if (announce && wasVisible && !status.classList.contains("is-success")) {
      status.classList.remove("is-error");
      status.textContent = "Isi formulir berubah. Siapkan kembali pengiriman agar draf memakai informasi terbaru.";
    }
  };

  const showFallbackActions = ({ isError = false } = {}) => {
    const draft = buildDeliveryDraft();
    localClipboardText = draft.clipboardText;
    if (localGmailLink) localGmailLink.href = draft.gmailUrl;
    if (localMailtoLink) localMailtoLink.href = draft.mailtoUrl;
    if (localDeliveryActions) {
      localDeliveryActions.hidden = false;
      window.requestAnimationFrame(() => localDeliveryActions.scrollIntoView({ block: "nearest" }));
    }
    status.classList.toggle("is-error", isError);
    return draft;
  };

  const copyLocalSummary = async () => {
    if (!localCopyButton) return;
    const draft = buildDeliveryDraft();
    localClipboardText = draft.clipboardText;
    const originalLabel = localCopyButton.textContent;
    let copied = false;

    try {
      await navigator.clipboard.writeText(localClipboardText);
      copied = true;
    } catch (error) {
      const temporaryInput = document.createElement("textarea");
      temporaryInput.value = localClipboardText;
      temporaryInput.setAttribute("readonly", "");
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";
      document.body.appendChild(temporaryInput);
      temporaryInput.select();
      copied = document.execCommand("copy");
      temporaryInput.remove();
    }

    if (!copied) {
      status.classList.add("is-error");
      status.textContent = "Ringkasan belum dapat disalin otomatis. Gunakan Buka Gmail sebagai alternatif.";
      return;
    }

    status.classList.remove("is-error");
    localCopyButton.textContent = "Ringkasan Tersalin";
    status.textContent = "Ringkasan sudah disalin. Tempelkan ke aplikasi email atau kanal komunikasi pilihan Anda.";
    window.setTimeout(() => {
      localCopyButton.textContent = originalLabel;
    }, 2200);
  };

  localCopyButton?.addEventListener("click", copyLocalSummary);
  localGmailLink?.addEventListener("click", () => {
    localGmailLink.href = buildDeliveryDraft().gmailUrl;
  });
  localMailtoLink?.addEventListener("click", () => {
    localMailtoLink.href = buildDeliveryDraft().mailtoUrl;
  });

  form.addEventListener("input", () => {
    hideFallbackActions({ announce: true });
    saveDraft();
  });
  form.addEventListener("change", () => {
    hideFallbackActions({ announce: true });
    saveDraft();
  });

  contactTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      form.classList.remove("has-success");
      status.classList.remove("is-success");
      status.removeAttribute("role");
      status.innerHTML = "";
      const selectedService = trigger.dataset.selectService;
      if (selectedService && Array.from(serviceSelect.options).some((option) => option.value === selectedService)) {
        serviceSelect.value = selectedService;
        saveDraft();
      }
      window.setTimeout(() => formTitle?.focus({ preventScroll: true }), 450);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const service = String(formData.get("layanan") || "Belum ditentukan").trim();
    const senderName = String(formData.get("nama") || "").trim();
    const senderEmail = String(formData.get("email") || "").trim();
    const honeypot = String(formData.get("_honey") || "").trim();

    const renderSuccessView = () => {
      const safeName = escapeHtml(senderName) || "Bapak/Ibu";
      const safeService = escapeHtml(service);
      form.classList.add("has-success");
      status.classList.remove("is-error");
      status.classList.add("is-success");
      status.setAttribute("role", "alert");
      status.innerHTML = `
        <div class="contact-success-banner" id="contact-success-card">
          <div class="contact-success-header">
            <div class="contact-success-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10" fill="#10b981" stroke="#059669"></circle>
                <polyline points="7.5 12 10.5 15 16.5 9" stroke="#ffffff" stroke-width="2.5"></polyline>
              </svg>
            </div>
            <div class="contact-success-header-text">
              <h4 class="contact-success-title">Ringkasan Kebutuhan Berhasil Dikirim!</h4>
              <p class="contact-success-subtitle">Pesan Anda telah kami terima dan akan segera ditinjau.</p>
            </div>
          </div>
          <div class="contact-success-body">
            <p>Terima kasih, <strong>${safeName}</strong>. Detail ringkasan kebutuhan Anda sudah berhasil diteruskan ke email <strong>${contactEmail}</strong>.</p>
            <div class="contact-success-meta">
              <span class="contact-success-badge">
                <span class="badge-icon" aria-hidden="true">⏱️</span> <strong>Estimasi respons:</strong> maksimal 1×24 jam kerja
              </span>
              ${safeService && safeService !== "Belum ditentukan" && safeService !== "Pilih layanan" ? `
              <span class="contact-success-badge">
                <span class="badge-icon" aria-hidden="true">📋</span> <strong>Layanan:</strong> ${safeService}
              </span>` : ""}
            </div>
          </div>
          <div class="contact-success-actions">
            <button type="button" class="button button-secondary contact-success-reset" id="contact-success-reset-btn">
              <span>Kirim Ringkasan Lain</span>
            </button>
          </div>
        </div>
      `;

      form.reset();
      clearDraft();
      hideFallbackActions();

      window.requestAnimationFrame(() => {
        status.scrollIntoView({ behavior: "smooth", block: "center" });
      });

      const resetBtn = status.querySelector("#contact-success-reset-btn");
      resetBtn?.addEventListener("click", () => {
        form.classList.remove("has-success");
        status.classList.remove("is-success");
        status.removeAttribute("role");
        status.innerHTML = "";
        submitButton.disabled = false;
        submitLabel.textContent = isLocalPreview ? "Siapkan Pengiriman" : "Kirim Ringkasan";
        const firstInput = form.querySelector("#contact-name");
        firstInput?.focus();
      });
    };

    if (honeypot) {
      renderSuccessView();
      return;
    }

    if (isLocalPreview) {
      showFallbackActions();
      status.textContent = "Ringkasan siap. Pilih Buka Gmail untuk membuat draf di browser atau Salin Ringkasan sebagai alternatif.";
      return;
    }

    if (subjectInput) subjectInput.value = `Permintaan diskusi — ${service}`;
    submitButton.disabled = true;
    form.setAttribute("aria-busy", "true");
    submitLabel.textContent = "Mengirim...";
    status.classList.remove("is-error", "is-success");
    status.innerHTML = "";
    status.textContent = "Ringkasan sedang dikirim...";

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(form.dataset.formEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: controller.signal
      });
      const result = await response.json().catch(() => ({}));

      // Deteksi jika FormSubmit mengembalikan pesan perlunya aktivasi form pertama kali
      const rawMessage = String(result.message || "").toLowerCase();
      const isActivationNotice = rawMessage.includes("activate") || rawMessage.includes("activation") || rawMessage.includes("confirm");

      if (isActivationNotice) {
        status.classList.remove("is-error", "is-success");
        status.innerHTML = `<strong>Aktivasi Diperlukan:</strong> FormSubmit telah mengirimkan email konfirmasi ke <code>${contactEmail}</code>. Silakan buka inbox Anda dan klik <em>Activate Form</em> agar formulir langsung aktif menerima kiriman selanjutnya. Anda juga bisa langsung menggunakan tombol draf email di bawah ini.`;
        showFallbackActions({ isError: false });
        clearDraft();
        return;
      }

      const explicitlyAccepted = result.success === true || result.success === "true";
      if (!response.ok || !explicitlyAccepted) {
        const err = new Error(result.message || "Pengiriman belum terkonfirmasi");
        err.result = result;
        throw err;
      }

      renderSuccessView();
    } catch (error) {
      showFallbackActions({ isError: true });
      const errorMsg = String(error?.result?.message || "").toLowerCase();
      if (errorMsg.includes("activate") || errorMsg.includes("activation")) {
        status.innerHTML = `<strong>Aktivasi Diperlukan:</strong> FormSubmit memerlukan aktivasi 1 kali. Buka inbox <code>${contactEmail}</code> dan klik tautan aktivasi. Sementara itu, gunakan tombol email di bawah ini.`;
      } else {
        status.textContent = error?.name === "AbortError"
          ? "Status pengiriman belum dapat dipastikan karena koneksi melewati batas waktu. Gunakan Buka Gmail, Aplikasi Email, atau Salin Ringkasan agar kebutuhan tetap dapat dikirim."
          : "Ringkasan belum berhasil dikirim otomatis. Gunakan Buka Gmail, Aplikasi Email, atau Salin Ringkasan sebagai alternatif.";
      }
    } finally {
      window.clearTimeout(timeoutId);
      submitButton.disabled = false;
      form.removeAttribute("aria-busy");
      submitLabel.textContent = "Kirim Ringkasan";
    }
  });
})();
