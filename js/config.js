export const APP_CONFIG = {
  brand: {
    name: "Titik Kumpul Coffee",
    shortName: "Kasir Tikum",
    receiptTitle: "KOPI TITIK KUMPUL",
    handle: "@tikum.pangkep",
    tagline: "Digital Loyalty",
    outletId: "tikum-main",
    portalUrl: "https://nasargante-afk.github.io/loyaltycard.tikum/index.html"
  },
  theme: {
    themeColor: "#3D2B22",
    primary: "#5C4033",
    dark: "#3D2B22",
    surface: "#FDFADF",
    claimBg: "#16A34A"
  },
  loyalty: {
    defaultMaxStamps: 10,
    minStampAmount: 15000
  },
  auth: {
    cashierPin: "1234",
    sessionKey: "tikum_kasir_session_v1",
    sessionTtlMs: 24 * 60 * 60 * 1000
  },
  payroll: {
    shiftRates: { pagi: 30000, sore: 30000, long: 60000 },
    shiftLabels: { pagi: "Shift Pagi", sore: "Shift Sore", long: "Long Shift" }
  },
  posMenu: [
    { name: "Kopi Susu Tikum", price: 15000 },
    { name: "Americano", price: 12000 },
    { name: "Aren Latte", price: 18000 },
    { name: "Manual Brew", price: 20000 },
    { name: "Matcha Latte", price: 20000 },
    { name: "Snack / Roti", price: 10000 }
  ],
  firebase: {
    apiKey: "AIzaSyCUlMIoz4unUhhuulWOhad3BKKmJEf5nJ4",
    authDomain: "stemp-tikum.firebaseapp.com",
    projectId: "stemp-tikum",
    storageBucket: "stemp-tikum.firebasestorage.app",
    messagingSenderId: "340519727087",
    appId: "1:340519727087:web:fcbc0dccb0dbf1acd8d01a",
    measurementId: "G-7WQDB0CKX5"
  }
};
