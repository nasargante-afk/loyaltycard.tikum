export function normalizeWaPhone(rawPhone = "") {
  let digits = String(rawPhone).replace(/\D/g, "");
  if (!digits) return "";

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("62")) {
    return digits;
  }
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return `62${digits}`;
}

export function buildCustomerWaMessage(member = {}, cardUrl = "") {
  const name = member.name || "Pelanggan";
  const stamps = Number(member.stamps ?? 0);
  const maxStamps = Number(member.maxStamps ?? 10);
  const claims = Number(member.claims ?? 0);
  const remaining = Math.max(0, maxStamps - stamps);

  const lines = [
    `Halo ${name}, terima kasih telah mampir ke *Titik Kumpul Coffee* (@tikum.pangkep).`,
    `Stempel Anda saat ini: *${stamps}/${maxStamps}*` +
      (remaining > 0 ? ` (kurang ${remaining} lagi untuk gratis).` : " (sudah bisa klaim minuman gratis!)."),
    `Total klaim reward: ${claims}x.`
  ];

  if (cardUrl) {
    lines.push(`Cek kartu digital Anda: ${cardUrl}`);
  }

  return lines.join("\n");
}

export function buildWaUrl(phone, text = "") {
  const normalized = normalizeWaPhone(phone);
  if (!normalized) return "";
  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${normalized}${query}`;
}

export function openCustomerWhatsApp(member = {}, cardUrl = "") {
  const phone = member.phone || member.wa || member.phoneNormalized || "";
  const normalized = normalizeWaPhone(phone);
  if (!normalized) {
    return { ok: false, reason: "Nomor HP pelanggan belum valid." };
  }

  const message = buildCustomerWaMessage(member, cardUrl);
  const url = buildWaUrl(normalized, message);

  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (!win) {
    window.location.href = url;
  }

  return { ok: true, url, phone: normalized };
}
