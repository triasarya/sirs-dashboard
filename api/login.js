export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });
  }

  const { username, password } = req.body;

  if (username === "rscm" && password === "12345") {
    return res.status(200).json({
      success: true,
      hospital: {
        id: 1,
        username: "rscm",
        name: "RSUPN Dr. Cipto Mangunkusumo",
        city: "Jakarta Pusat",
        type: "Rumah Sakit Umum Pusat Nasional",
        email: "admin@rscm.go.id",
        phone: "021-1500135",
        license: "KEMKES-RS-001",
        director: "Dr. Trias Arya Dilah",
        image:
          "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80",

        patients: [
          {
            id: "PSN-001",
            name: "Ahmad Fauzi",
            service: "Rawat Jalan",
            status: "Aktif",
          },
          {
            id: "PSN-002",
            name: "Siti Aminah",
            service: "IGD",
            status: "Aktif",
          },
        ],

        doctors: [
          {
            id: "DR-001",
            name: "dr. Andini Putri",
            specialist: "Penyakit Dalam",
            status: "Aktif",
          },
          {
            id: "DR-002",
            name: "dr. Raka Pratama",
            specialist: "Bedah",
            status: "Aktif",
          },
        ],

        rooms: [
          {
            id: "KM-001",
            name: "ICU",
            capacity: "30",
            available: "10",
          },
          {
            id: "KM-002",
            name: "Rawat Inap Kelas 1",
            capacity: "120",
            available: "35",
          },
        ],

        reports: [
          {
            id: "LAP-001",
            name: "Laporan Pelayanan Bulanan",
            period: "Mei 2026",
            status: "Selesai",
          },
          {
            id: "LAP-002",
            name: "Laporan SDM Kesehatan",
            period: "Mei 2026",
            status: "Draft",
          },
        ],
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: "Username atau password salah",
  });
}