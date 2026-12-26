import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { db, ensureAuth } from "./firebase.js";

export function normalizePhone(phone) {
  let digits = String(phone || "").replace(/[^0-9]/g, "");
  if (digits.startsWith("62")) digits = "0" + digits.slice(2);
  return digits;
}

export async function getSettingsOnce() {
  await ensureAuth();
  const ref = doc(db, "settings", "main");
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const defaults = {
      targetStamps: 10,
      adminPin: "1234",
      pinUpdatedAt: "v1",
      brandTagline: "@tikum.pangkep • Digital Loyalty",
      rewardLabel: "1 Kopi Gratis"
    };
    await setDoc(ref, defaults, { merge: true });
    return defaults;
  }
  return {
    targetStamps: 10,
    adminPin: "1234",
    pinUpdatedAt: "v1",
    brandTagline: "@tikum.pangkep • Digital Loyalty",
    rewardLabel: "1 Kopi Gratis",
    ...snap.data()
  };
}

export function subscribeSettings(callback) {
  const ref = doc(db, "settings", "main");
  return onSnapshot(ref, (snap) => {
    const base = {
      targetStamps: 10,
      adminPin: "1234",
      pinUpdatedAt: "v1",
      brandTagline: "@tikum.pangkep • Digital Loyalty",
      rewardLabel: "1 Kopi Gratis"
    };
    callback(snap.exists() ? { ...base, ...snap.data() } : base);
  });
}

export async function saveSettings(partial) {
  await ensureAuth();
  const ref = doc(db, "settings", "main");
  await setDoc(ref, partial, { merge: true });
}

export function subscribeCustomer(phone, callback) {
  const norm = normalizePhone(phone);
  if (!norm) return () => {};
  const ref = doc(db, "customers", norm);
  return onSnapshot(ref, (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

export function subscribeCustomerLogs(phone, callback) {
  const norm = normalizePhone(phone);
  if (!norm) return () => {};
  const q = query(
    collection(db, "customers", norm, "logs"),
    orderBy("createdAt", "desc"),
    limit(20)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function subscribeAllCustomers(callback) {
  const q = query(collection(db, "customers"), orderBy("updatedAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    async () => {
      // Fallback jika dokumen lama belum punya field updatedAt
      const { getDocs } = await import("https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js");
      const snap = await getDocs(collection(db, "customers"));
      callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }
  );
}

export async function registerOrOpenCustomer({ name, phone }) {
  await ensureAuth();
  const norm = normalizePhone(phone);
  if (norm.length < 8) throw new Error("Nomor HP tidak valid.");

  const ref = doc(db, "customers", norm);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const existing = snap.data();
    const cleanName = (name || existing.name || "Pelanggan").trim();
    await updateDoc(ref, {
      name: cleanName,
      updatedAt: serverTimestamp()
    });
    return { id: norm, ...existing, name: cleanName };
  }

  const payload = {
    name: (name || "Pelanggan").trim(),
    phone: norm,
    stamps: 0,
    totalRewards: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastActionAt: serverTimestamp()
  };
  await setDoc(ref, payload);
  await addDoc(collection(db, "customers", norm, "logs"), {
    type: "register",
    delta: 0,
    stampsAfter: 0,
    note: "Registrasi member baru",
    createdAt: serverTimestamp()
  });
  return { id: norm, ...payload };
}

export async function adjustStamp({ phone, delta, targetStamps = 10, note = "" }) {
  await ensureAuth();
  const norm = normalizePhone(phone);
  const ref = doc(db, "customers", norm);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Pelanggan tidak ditemukan.");

  const current = snap.data();
  const currentStamps = Number(current.stamps || 0);
  const nextStamps = Math.max(0, Math.min(targetStamps, currentStamps + delta));

  await updateDoc(ref, {
    stamps: nextStamps,
    updatedAt: serverTimestamp(),
    lastActionAt: serverTimestamp()
  });

  await addDoc(collection(db, "customers", norm, "logs"), {
    type: delta > 0 ? "add_stamp" : "undo_stamp",
    delta: nextStamps - currentStamps,
    stampsAfter: nextStamps,
    note: note || (delta > 0 ? "Tambah 1 stempel" : "Koreksi -1 stempel"),
    createdAt: serverTimestamp()
  });

  return nextStamps;
}

export async function claimReward({ phone, targetStamps = 10 }) {
  await ensureAuth();
  const norm = normalizePhone(phone);
  const ref = doc(db, "customers", norm);
  const snap = await getDoc(ref);
  if (!snap.exists()) throw new Error("Pelanggan tidak ditemukan.");

  const current = snap.data();
  const currentStamps = Number(current.stamps || 0);
  if (currentStamps < targetStamps) {
    throw new Error(`Stempel belum penuh (${currentStamps}/${targetStamps}).`);
  }

  const nextRewards = Number(current.totalRewards || 0) + 1;
  await updateDoc(ref, {
    stamps: 0,
    totalRewards: nextRewards,
    updatedAt: serverTimestamp(),
    lastActionAt: serverTimestamp()
  });

  await addDoc(collection(db, "customers", norm, "logs"), {
    type: "claim",
    delta: -currentStamps,
    stampsAfter: 0,
    note: `Klaim reward ke-${nextRewards}`,
    createdAt: serverTimestamp()
  });

  return nextRewards;
}
