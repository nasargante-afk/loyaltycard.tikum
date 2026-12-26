export async function renderStampCardBlob({ name, phone, stamps, target = 10, totalRewards = 0 }) {
  const width = 900;
  const height = 520;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Latar belakang cream
  ctx.fillStyle = "#EDEADF";
  ctx.fillRect(0, 0, width, height);

  // Header coffee brown
  ctx.fillStyle = "#3D2B22";
  ctx.fillRect(0, 0, width, 128);

  // Nama brand
  ctx.fillStyle = "#F5F2EB";
  ctx.font = "bold 36px sans-serif";
  ctx.fillText("Titik Kumpul Coffee", 44, 62);
  ctx.fillStyle = "#D4A373";
  ctx.font = "20px sans-serif";
  ctx.fillText("@tikum.pangkep • Digital Loyalty Card", 44, 96);

  // Info pelanggan
  ctx.fillStyle = "#2B1E18";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(name || "Pelanggan", 44, 185);
  ctx.fillStyle = "#6B574D";
  ctx.font = "20px sans-serif";
  ctx.fillText(phone || "-", 44, 218);

  // Badge reward
  ctx.fillStyle = "#5C4033";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`Total Reward: ${totalRewards}x`, width - 44, 195);
  ctx.textAlign = "left";

  // Grid stempel (2 baris x 5 kolom untuk default 10)
  const cols = 5;
  const rows = Math.ceil(target / cols);
  const startX = 76;
  const startY = 285;
  const gapX = 186;
  const gapY = 92;
  const radius = 34;

  for (let i = 0; i < target; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = startX + col * gapX;
    const cy = startY + row * gapY;
    const filled = i < stamps;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = filled ? "#5C4033" : "#E1DDD0";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = filled ? "#3D2B22" : "#C4BCA9";
    ctx.stroke();

    ctx.fillStyle = filled ? "#F5F2EB" : "#8A7A70";
    ctx.font = filled ? "bold 24px sans-serif" : "bold 20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(filled ? "✓" : String(i + 1), cx, cy);
  }

  // Footer progres
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#3D2B22";
  ctx.font = "bold 22px sans-serif";
  const sisa = Math.max(0, target - stamps);
  const statusText = sisa === 0
    ? `Stempel PENUH (${stamps}/${target}) — Siap klaim kopi gratis!`
    : `Progres: ${stamps}/${target} • Kurang ${sisa} stempel lagi`;
  ctx.fillText(statusText, 44, height - 38);

  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
