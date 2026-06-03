export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed"
    });
  }

  const { username, password } = req.body;

  if (username === "rscm" && password === "12345") {
    return res.status(200).json({
      success: true,
      user: {
        username: "rscm",
        namaRS: "RSUPN Dr. Cipto Mangunkusumo",
        kota: "Jakarta Pusat"
      }
    });
  }

  return res.status(401).json({
    success: false,
    message: "Username atau password salah"
  });
}