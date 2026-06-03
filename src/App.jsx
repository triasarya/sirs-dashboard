import { useState } from "react";
import "./App.css";
import Swal from "sweetalert2";

import {
  FaHospital,
  FaUserInjured,
  FaUserMd,
  FaBed,
  FaFileMedical,
  FaBell,
  FaChartLine,
  FaClipboardList,
} from "react-icons/fa";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
} from "recharts";

import { motion } from "framer-motion";

const API = "/api";

const menus = [
  "Dashboard",
  "Data Rumah Sakit",
  "Data Pasien",
  "Tenaga Medis",
  "Ketersediaan Kamar",
  "Laporan SIRS",
  "Pengaturan",
];

export default function App() {
  const [hospital, setHospital] = useState(() => {
    const saved = localStorage.getItem("hospital");

    if (!saved || saved === "undefined") {
      localStorage.removeItem("hospital");
      return null;
    }

    try {
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem("hospital");
      return null;
    }
  });

  const [authMode, setAuthMode] = useState("login");
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [search, setSearch] = useState("");

  const notify = (msg, icon = "success") => {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon,
      title: msg,
      showConfirmButton: false,
      timer: 2200,
      timerProgressBar: true,
    });
  };

  const login = async (username, password) => {
    try {
      const savedAccounts = JSON.parse(
        localStorage.getItem("hospitalAccounts") || "[]"
      );

      const localAccount = savedAccounts.find(
        (acc) => acc.username === username && acc.password === password
      );

      if (localAccount) {
        const { password: _, ...hospitalData } = localAccount;

        setHospital(hospitalData);
        localStorage.setItem("hospital", JSON.stringify(hospitalData));
        notify("Login berhasil");
        return;
      }

      const res = await fetch(`${API}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        notify("Username atau password salah", "error");
        return;
      }

      setHospital(data.hospital);
      localStorage.setItem("hospital", JSON.stringify(data.hospital));
      notify("Login berhasil");
    } catch (error) {
      console.error(error);
      notify("Login gagal", "error");
    }
  };

  const register = (form) => {
    const savedAccounts = JSON.parse(
      localStorage.getItem("hospitalAccounts") || "[]"
    );

    const exists = savedAccounts.some((acc) => acc.username === form.username);

    if (exists) {
      notify("Username sudah digunakan", "error");
      return;
    }

    const newHospital = {
      id: Date.now(),
      username: form.username,
      password: form.password,
      name: form.name,
      city: form.city,
      type: form.type,
      email: form.email,
      phone: form.phone,
      license: form.license,
      director: form.director,
      image:
        "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80",
      patients: [],
      doctors: [],
      rooms: [],
      reports: [],
    };

    localStorage.setItem(
      "hospitalAccounts",
      JSON.stringify([...savedAccounts, newHospital])
    );

    notify("Akun berhasil dibuat, silakan login");
    setAuthMode("login");
  };

  const updateHospital = (newHospital) => {
    setHospital(newHospital);
    localStorage.setItem("hospital", JSON.stringify(newHospital));

    const savedAccounts = JSON.parse(
      localStorage.getItem("hospitalAccounts") || "[]"
    );

    const updatedAccounts = savedAccounts.map((acc) =>
      acc.username === newHospital.username
        ? { ...acc, ...newHospital, password: acc.password }
        : acc
    );

    localStorage.setItem("hospitalAccounts", JSON.stringify(updatedAccounts));
    notify("Data rumah sakit berhasil diperbarui");
  };

  if (!hospital) {
    return (
      <>
        {authMode === "login" ? (
          <LoginPage onLogin={login} onSwitch={() => setAuthMode("register")} />
        ) : (
          <RegisterPage
            onRegister={register}
            onSwitch={() => setAuthMode("login")}
          />
        )}
      </>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <span>SIRS</span>
          <b>ONLINE</b>
        </div>

        <div className="hospital-card">
          <img src={hospital.image} alt="Rumah sakit" />
          <div>
            <strong>{hospital.name}</strong>
            <small>{hospital.city}</small>
          </div>
        </div>

        <nav>
          {menus.map((menu) => (
            <button
              key={menu}
              className={activeMenu === menu ? "active" : ""}
              onClick={() => {
                setActiveMenu(menu);
                setSearch("");
              }}
            >
              <span>{icon(menu)}</span>
              {menu}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p>Portal Kementerian Kesehatan / {activeMenu}</p>
            <h2>{activeMenu}</h2>
          </div>

          <div className="top-actions">
            <input
              placeholder="Cari data..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button onClick={() => notify("Tidak ada notifikasi baru")}>
              🔔
            </button>

            <button onClick={() => setActiveMenu("Pengaturan")}>⚙️</button>

            <button
              className="logout"
              onClick={() => {
                localStorage.removeItem("hospital");
                setHospital(null);
              }}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="content">
          {activeMenu === "Dashboard" && (
            <Dashboard hospital={hospital} setActiveMenu={setActiveMenu} />
          )}

          {activeMenu === "Data Rumah Sakit" && (
            <HospitalProfile hospital={hospital} />
          )}

          {activeMenu === "Data Pasien" && (
            <DataModule
              title="Data Pasien"
              module="patients"
              hospital={hospital}
              setHospital={setHospital}
              search={search}
              notify={notify}
              fields={[
                ["id", "ID Pasien", "PSN-003"],
                ["name", "Nama Pasien", "Nama pasien"],
                ["service", "Layanan", "Rawat Jalan"],
                ["status", "Status", "Aktif"],
              ]}
            />
          )}

          {activeMenu === "Tenaga Medis" && (
            <DataModule
              title="Tenaga Medis"
              module="doctors"
              hospital={hospital}
              setHospital={setHospital}
              search={search}
              notify={notify}
              fields={[
                ["id", "ID Dokter", "DR-003"],
                ["name", "Nama Dokter", "dr. Nama"],
                ["specialist", "Spesialis", "Penyakit Dalam"],
                ["status", "Status", "Aktif"],
              ]}
            />
          )}

          {activeMenu === "Ketersediaan Kamar" && (
            <DataModule
              title="Ketersediaan Kamar"
              module="rooms"
              hospital={hospital}
              setHospital={setHospital}
              search={search}
              notify={notify}
              fields={[
                ["id", "ID Kamar", "KM-003"],
                ["name", "Nama Ruangan", "ICU"],
                ["capacity", "Kapasitas", "50"],
                ["available", "Tersedia", "10"],
              ]}
            />
          )}

          {activeMenu === "Laporan SIRS" && (
            <DataModule
              title="Laporan SIRS"
              module="reports"
              hospital={hospital}
              setHospital={setHospital}
              search={search}
              notify={notify}
              fields={[
                ["id", "ID Laporan", "LAP-003"],
                ["name", "Nama Laporan", "Laporan Pelayanan"],
                ["period", "Periode", "Juni 2026"],
                ["status", "Status", "Draft"],
              ]}
            />
          )}

          {activeMenu === "Pengaturan" && (
            <Settings hospital={hospital} updateHospital={updateHospital} />
          )}
        </section>

        <footer>© 2026 SIRS 6 Versi 3.0.0</footer>
      </main>
    </div>
  );
}

function LoginPage({ onLogin, onSwitch }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="auth-page">
      <section className="auth-info">
        <div className="badge">Kementerian Kesehatan RI</div>
        <h1>SIRS ONLINE</h1>
        <p>Dashboard rekapitulasi data rumah sakit nasional.</p>
      </section>

      <form
        className="auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          onLogin(username, password);
        }}
      >
        <h2>Login Rumah Sakit</h2>
        <p>Masuk menggunakan akun rumah sakit.</p>

        <label>Username</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Masukkan username"
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan password"
        />

        <button>Masuk Dashboard</button>

        <small>
          Belum punya akun? <span onClick={onSwitch}>Daftar Rumah Sakit</span>
        </small>
      </form>
    </div>
  );
}

function RegisterPage({ onRegister, onSwitch }) {
  const [form, setForm] = useState({
    username: "",
    password: "",
    name: "",
    city: "",
    type: "",
    email: "",
    phone: "",
    license: "",
    director: "",
  });

  const submit = (e) => {
    e.preventDefault();

    if (Object.values(form).some((v) => !String(v).trim())) {
      alert("Semua data wajib diisi");
      return;
    }

    onRegister(form);
  };

  return (
    <div className="auth-page">
      <section className="auth-info">
        <div className="badge">Registrasi Rumah Sakit</div>
        <h1>Daftar Akun RS</h1>
        <p>Buat akun rumah sakit baru untuk masuk ke SIRS Online.</p>
      </section>

      <form className="auth-card register-card" onSubmit={submit}>
        <h2>Daftar Rumah Sakit</h2>

        {[
          ["username", "Username"],
          ["password", "Password"],
          ["name", "Nama Rumah Sakit"],
          ["city", "Kota"],
          ["type", "Tipe Rumah Sakit"],
          ["email", "Email"],
          ["phone", "Telepon"],
          ["license", "Nomor Izin"],
          ["director", "Direktur"],
        ].map(([key, label]) => (
          <div key={key}>
            <label>{label}</label>
            <input
              type={key === "password" ? "password" : "text"}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </div>
        ))}

        <button>Buat Akun</button>

        <small>
          Sudah punya akun? <span onClick={onSwitch}>Login</span>
        </small>
      </form>
    </div>
  );
}

function Dashboard({ hospital, setActiveMenu }) {
  const chartData = [
    { month: "Jan", pasien: 120 },
    { month: "Feb", pasien: 180 },
    { month: "Mar", pasien: 260 },
    { month: "Apr", pasien: 320 },
    { month: "Mei", pasien: 410 },
    { month: "Jun", pasien: 520 },
  ];

  const cards = [
    {
      icon: <FaUserInjured />,
      title: "Total Pasien",
      value: hospital?.patients?.length || 0,
      color: "#00b894",
    },
    {
      icon: <FaUserMd />,
      title: "Tenaga Medis",
      value: hospital?.doctors?.length || 0,
      color: "#0984e3",
    },
    {
      icon: <FaBed />,
      title: "Ketersediaan Kamar",
      value: hospital?.rooms?.length || 0,
      color: "#6c5ce7",
    },
    {
      icon: <FaFileMedical />,
      title: "Laporan",
      value: hospital?.reports?.length || 0,
      color: "#e17055",
    },
  ];

  return (
    <>
      <motion.section
        className="hero enterprise-hero"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="hero-overlay">
          <div>
            <span className="hero-badge">
              Kementerian Kesehatan Republik Indonesia
            </span>

            <h1>{hospital.name}</h1>

            <p>
              Dashboard Rekapitulasi dan Monitoring Sistem Informasi Rumah
              Sakit Nasional
            </p>

            <div className="hero-buttons">
              <button onClick={() => setActiveMenu("Data Pasien")}>
                Kelola Pasien
              </button>

              <button onClick={() => setActiveMenu("Laporan SIRS")}>
                Laporan Nasional
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      <section className="enterprise-cards">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            className="enterprise-card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="enterprise-icon" style={{ background: card.color }}>
              {card.icon}
            </div>

            <div>
              <span>{card.title}</span>
              <h2>{card.value}</h2>
            </div>
          </motion.div>
        ))}
      </section>

      <section className="dashboard-grid">
        <motion.div className="panel chart-panel">
          <div className="panel-header">
            <h3>
              <FaChartLine /> Statistik Pasien Nasional
            </h3>
          </div>

          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorPasien" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00b894" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#00b894" stopOpacity={0} />
                </linearGradient>
              </defs>

              <XAxis dataKey="month" />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="pasien"
                stroke="#00b894"
                fillOpacity={1}
                fill="url(#colorPasien)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div className="panel activity-panel">
          <div className="panel-header">
            <h3>
              <FaClipboardList /> Aktivitas Sistem
            </h3>
          </div>

          <div className="activity-list">
            <div className="activity-item">
              <FaHospital />
              <div>
                <strong>Data Rumah Sakit diperbarui</strong>
                <small>2 menit lalu</small>
              </div>
            </div>

            <div className="activity-item">
              <FaUserMd />
              <div>
                <strong>Dokter baru ditambahkan</strong>
                <small>10 menit lalu</small>
              </div>
            </div>

            <div className="activity-item">
              <FaBell />
              <div>
                <strong>Laporan bulanan berhasil dikirim</strong>
                <small>30 menit lalu</small>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}

function HospitalProfile({ hospital }) {
  return (
    <section className="grid-2">
      <div className="panel">
        <h3>Foto Rumah Sakit</h3>
        <img className="big-img" src={hospital.image} alt="RS" />
      </div>

      <div className="panel">
        <h3>Profil Resmi</h3>

        {[
          ["Nama RS", hospital.name],
          ["Tipe", hospital.type],
          ["Kota", hospital.city],
          ["Email", hospital.email],
          ["Telepon", hospital.phone],
          ["Nomor Izin", hospital.license],
          ["Direktur", hospital.director],
        ].map(([label, value]) => (
          <div className="info-row" key={label}>
            <strong>{label}</strong>
            <span>{value}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function DataModule({
  title,
  module,
  hospital,
  setHospital,
  fields,
  search,
  notify,
}) {
  const emptyForm = fields.reduce((obj, [key]) => ({ ...obj, [key]: "" }), {});
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);

  const data = hospital[module] || [];

  const filtered = data.filter((item) =>
    Object.values(item).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const saveHospital = (updatedHospital) => {
    setHospital(updatedHospital);
    localStorage.setItem("hospital", JSON.stringify(updatedHospital));

    const savedAccounts = JSON.parse(
      localStorage.getItem("hospitalAccounts") || "[]"
    );

    const updatedAccounts = savedAccounts.map((acc) =>
      acc.username === updatedHospital.username
        ? { ...acc, ...updatedHospital, password: acc.password }
        : acc
    );

    localStorage.setItem("hospitalAccounts", JSON.stringify(updatedAccounts));
  };

  const submit = (e) => {
    e.preventDefault();

    if (Object.values(form).some((v) => !String(v).trim())) {
      notify("Semua field wajib diisi", "error");
      return;
    }

    let updatedData;

    if (editId) {
      updatedData = data.map((item) => (item.id === editId ? form : item));
      notify("Data berhasil diperbarui");
    } else {
      const exists = data.some((item) => item.id === form.id);

      if (exists) {
        notify("ID sudah digunakan", "error");
        return;
      }

      updatedData = [...data, form];
      notify("Data berhasil ditambahkan");
    }

    const updatedHospital = {
      ...hospital,
      [module]: updatedData,
    };

    saveHospital(updatedHospital);
    setForm(emptyForm);
    setEditId(null);
  };

  const deleteData = (id) => {
    const yakin = confirm("Yakin ingin menghapus data ini?");
    if (!yakin) return;

    const updatedData = data.filter((item) => item.id !== id);

    const updatedHospital = {
      ...hospital,
      [module]: updatedData,
    };

    saveHospital(updatedHospital);
    notify("Data berhasil dihapus");
  };

  return (
    <section className="data-grid">
      <div className="panel">
        <h3>{editId ? `Edit ${title}` : `Input ${title}`}</h3>

        <form className="form" onSubmit={submit}>
          {fields.map(([key, label, placeholder]) => (
            <div key={key}>
              <label>{label}</label>
              <input
                placeholder={placeholder}
                disabled={editId && key === "id"}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}

          <button>{editId ? "Simpan Perubahan" : "Tambah Data"}</button>

          {editId && (
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setEditId(null);
                setForm(emptyForm);
              }}
            >
              Batal Edit
            </button>
          )}
        </form>
      </div>

      <div className="panel table-wrap">
        <h3>{title}</h3>
        <p>Total data: {filtered.length}</p>

        <table>
          <thead>
            <tr>
              {fields.map(([, label]) => (
                <th key={label}>{label}</th>
              ))}
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                {fields.map(([key]) => (
                  <td key={key}>
                    {key === "status" ? (
                      <span className="pill">{item[key]}</span>
                    ) : (
                      item[key]
                    )}
                  </td>
                ))}

                <td>
                  <button
                    className="edit-btn"
                    onClick={() => {
                      setEditId(item.id);
                      setForm(item);
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteData(item.id)}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="empty">Data tidak ditemukan.</div>
        )}
      </div>
    </section>
  );
}

function Settings({ hospital, updateHospital }) {
  const [form, setForm] = useState(hospital);

  const uploadImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    setForm({ ...form, image: imageUrl });
  };

  return (
    <section className="settings-grid">
      <div className="panel">
        <h3>Pengaturan Rumah Sakit</h3>

        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            updateHospital(form);
          }}
        >
          {[
            ["name", "Nama Rumah Sakit"],
            ["type", "Tipe Rumah Sakit"],
            ["city", "Kota"],
            ["email", "Email"],
            ["phone", "Telepon"],
            ["license", "Nomor Izin"],
            ["director", "Direktur"],
          ].map(([key, label]) => (
            <div key={key}>
              <label>{label}</label>
              <input
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              />
            </div>
          ))}

          <div>
            <label>Upload Foto Rumah Sakit</label>
            <input type="file" accept="image/*" onChange={uploadImage} />
          </div>

          <button>Simpan Pengaturan</button>
        </form>
      </div>

      <div className="panel">
        <h3>Preview</h3>
        <img className="big-img" src={form.image} alt="Preview" />
      </div>
    </section>
  );
}

function icon(menu) {
  return {
    Dashboard: "📊",
    "Data Rumah Sakit": "🏥",
    "Data Pasien": "👥",
    "Tenaga Medis": "🩺",
    "Ketersediaan Kamar": "🛏️",
    "Laporan SIRS": "📄",
    Pengaturan: "⚙️",
  }[menu];
}