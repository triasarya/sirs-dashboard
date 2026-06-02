const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

let hospitals = [
  {
    id: "RS-001",
    username: "rscm",
    password: "12345",
    name: "RSUPN Dr. Cipto Mangunkusumo",
    city: "Jakarta Pusat",
    type: "Rumah Sakit Umum Pusat Nasional",
    email: "admin@rscm.go.id",
    phone: "021-1500135",
    license: "KEMKES-RS-001",
    director: "Dr. Direktur Utama",
    image:
      "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1400&q=80",
    patients: [
      { id: "PSN-001", name: "Ahmad Fauzi", service: "Rawat Jalan", status: "Aktif" },
      { id: "PSN-002", name: "Siti Aminah", service: "IGD", status: "Prioritas" },
    ],
    doctors: [
      { id: "DR-001", name: "dr. Andini Putri", specialist: "Penyakit Dalam", status: "Aktif" },
      { id: "DR-002", name: "dr. Raka Pratama", specialist: "Bedah Umum", status: "Aktif" },
    ],
    rooms: [
      { id: "KM-001", name: "ICU", capacity: "30", available: "8" },
      { id: "KM-002", name: "Rawat Inap Kelas 1", capacity: "120", available: "35" },
    ],
    reports: [
      { id: "LAP-001", name: "Laporan Pelayanan Bulanan", period: "Mei 2026", status: "Terkirim" },
      { id: "LAP-002", name: "Laporan SDM Kesehatan", period: "Mei 2026", status: "Draft" },
    ],
  },
];

app.get("/", (req, res) => {
  res.send("Backend SIRS Online berjalan");
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const hospital = hospitals.find(
    (item) => item.username === username && item.password === password
  );

  if (!hospital) {
    return res.status(401).json({ message: "Username atau password salah" });
  }

  res.json({
    message: "Login berhasil",
    hospital,
  });
});

app.post("/api/register", (req, res) => {
  const data = req.body;

  if (
    !data.username ||
    !data.password ||
    !data.name ||
    !data.city ||
    !data.type ||
    !data.email ||
    !data.phone ||
    !data.license ||
    !data.director
  ) {
    return res.status(400).json({ message: "Semua data wajib diisi" });
  }

  const usernameExist = hospitals.find((item) => item.username === data.username);

  if (usernameExist) {
    return res.status(400).json({ message: "Username sudah digunakan" });
  }

  const newHospital = {
    id: `RS-${Date.now()}`,
    username: data.username,
    password: data.password,
    name: data.name,
    city: data.city,
    type: data.type,
    email: data.email,
    phone: data.phone,
    license: data.license,
    director: data.director,
    image:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=80",
    patients: [],
    doctors: [],
    rooms: [],
    reports: [],
  };

  hospitals.unshift(newHospital);

  res.json({
    message: "Akun rumah sakit berhasil dibuat",
    hospital: newHospital,
  });
});

app.get("/api/hospitals/:id", (req, res) => {
  const hospital = hospitals.find((item) => item.id === req.params.id);

  if (!hospital) {
    return res.status(404).json({ message: "Rumah sakit tidak ditemukan" });
  }

  res.json(hospital);
});

app.put("/api/hospitals/:id", (req, res) => {
  const index = hospitals.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Rumah sakit tidak ditemukan" });
  }

  hospitals[index] = {
    ...hospitals[index],
    ...req.body,
  };

  res.json({
    message: "Profil rumah sakit berhasil diperbarui",
    hospital: hospitals[index],
  });
});

app.post("/api/hospitals/:id/:module", (req, res) => {
  const { id, module } = req.params;
  const hospital = hospitals.find((item) => item.id === id);

  if (!hospital) {
    return res.status(404).json({ message: "Rumah sakit tidak ditemukan" });
  }

  if (!hospital[module]) {
    hospital[module] = [];
  }

  const duplicate = hospital[module].find((item) => item.id === req.body.id);

  if (duplicate) {
    return res.status(400).json({ message: "ID data sudah digunakan" });
  }

  hospital[module].unshift(req.body);

  res.json({
    message: "Data berhasil ditambahkan",
    data: hospital[module],
  });
});

app.put("/api/hospitals/:id/:module/:dataId", (req, res) => {
  const { id, module, dataId } = req.params;
  const hospital = hospitals.find((item) => item.id === id);

  if (!hospital) {
    return res.status(404).json({ message: "Rumah sakit tidak ditemukan" });
  }

  hospital[module] = hospital[module].map((item) =>
    item.id === dataId ? req.body : item
  );

  res.json({
    message: "Data berhasil diperbarui",
    data: hospital[module],
  });
});

app.delete("/api/hospitals/:id/:module/:dataId", (req, res) => {
  const { id, module, dataId } = req.params;
  const hospital = hospitals.find((item) => item.id === id);

  if (!hospital) {
    return res.status(404).json({ message: "Rumah sakit tidak ditemukan" });
  }

  hospital[module] = hospital[module].filter((item) => item.id !== dataId);

  res.json({
    message: "Data berhasil dihapus",
    data: hospital[module],
  });
});
const fs = require("fs");
const path = require("path");
app.listen(PORT, () => {
  console.log(`Backend berjalan di http://localhost:${PORT}`);
});