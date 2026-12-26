export function normalizeWaNumber(phone) {
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) return "62" + digits.slice(1);
  if (digits.startsWith("62")) return digits;
  return "62" + digits;
}

export function buildProgressMessage({ name, stamps, target = 10, action = "progress", cardUrl = "" }) {
  const sisa = Math.max(0, target - stamps);
  if (action === "claim") {
    return `Terima kasih ${name}! Reward kopi gratis di *Titik Kumpul Coffee* sudah berhasil diklaim. Siklus stempel baru dimulai dari 0/${target}. Sampai jumpa di kedai!${cardUrl ? `\n\nLihat kartu: ${cardUrl}` : ""}`;
  }
  if (stamps >= target) {
    return `Halo ${name}! 🎉 Stempel *Titik Kumpul Coffee* kamu sudah PENUH (*${stamps}/${target}*). Yuk mampir dan klaim kopi gratis kamu di kasir!${cardUrl ? `\n\nLihat kartu: ${cardUrl}` : ""}`;
  }
  if (stamps === 0) {
    return `Halo ${name}, selamat datang di *Titik Kumpul Loyalty*! Kumpulkan ${target} stempel untuk dapat 1 kopi gratis.${cardUrl ? `\n\nKartu digital kamu: ${cardUrl}` : ""}`;
  }
  return `Halo ${name}! Progres stempel *Titik Kumpul Coffee* kamu sekarang *${stamps}/${target}*. Tinggal *${sisa} stempel lagi* menuju kopi gratis!${cardUrl ? `\n\nLihat kartu: ${cardUrl}` : ""}`;
}

export async function shareCardToWhatsApp({ phone, message, blob, fileName = "kartu-tikum.png" }) {
  const waNumber = normalizeWaNumber(phone);
  const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

  // Di HP yang mendukung Web Share dengan file
  if (blob && navigator.canShare) {
    const file = new File([blob], fileName, { type: "image/png" });
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: message });
        return { method: "web-share" };
      } catch (err) {
        if (err.name === "AbortError") return { method: "cancelled" };
      }
    }
  }

  // Fallback desktop / browser tanpa file share: unduh gambar lalu buka wa.me
  if (blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  window.open(waUrl, "_blank", "noopener,noreferrer");
  return { method: "download-and-wa" };
}
