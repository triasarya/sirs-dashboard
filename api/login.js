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
        type: "Rumah Sakit Umum",
        email: "admin@rscm.com",
        phone: "021123456",
        license: "RS-2026",
        director: "Dr. Trias Arya",
        image:
          "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80",

        patients: [],
        doctors: [],
        rooms: [],
        reports: [],
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: "Username atau password salah",
  });
}