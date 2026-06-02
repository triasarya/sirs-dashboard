import express from "express";

const app = express();
app.use(express.json());

const users = [
  {
    username: "rscm",
    password: "12345",
    namaRS: "RSUPN Dr. Cipto Mangunkusumo",
    kota: "Jakarta Pusat"
  }
];

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Username atau password salah"
    });
  }

  res.json({
    success: true,
    user
  });
});

export default app;