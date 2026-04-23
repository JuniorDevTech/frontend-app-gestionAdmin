import { useState, useContext, useEffect } from "react";
import { Mail, Lock, FileText, Eye, EyeOff } from "lucide-react";
import { login } from "../../services/authService";
import { AuthContext } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { loginUser, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const data = await login(form);
      console.log("LOGIN DATA:", data);

      // 🔐 login + récupération /me
      await loginUser(data);

      // ❌ on NE navigate PAS ici
    } catch (error) {
      alert(error.response?.data?.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user.role === "manager") {
        navigate("/manager/dashboard", { replace: true });
      } else {
        navigate("/employee/dashboard", { replace: true });
      }
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex ">
      {/* LEFT SIDE */}
      <div className="hidden md:flex w-1/2 relative h-screen">
        <img
          src="https://images.unsplash.com/photo-1497366216548-37526070297c"
          alt="office"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-blue-900/80 to-green-500/60" />

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-30 text-white text-center">
          <h1 className="text-2xl font-semibold mb-4">
            Bienvenue sur RH Manager
          </h1>

          <p className="opacity-90 max-w-md">
            La solution complète pour gérer vos ressources humaines.
          </p>
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex w-full md:w-1/2 items-center justify-center bg-gray-50 px-6">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 flex items-center justify-center rounded-2xl bg-linear-to-br from-green-500 to-green-700 shadow-lg">
              <FileText size={26} className="text-white" />
            </div>
          </div>

          <h2 className="text-2xl font-semibold text-center mb-2">Connexion</h2>

          <p className="text-center text-gray-500 mb-8">
            Accédez à votre espace RH
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* email */}
            <div>
              <label className="block text-sm mb-1">Adresse email</label>
              <div className="flex items-center border rounded-lg px-3 py-2 bg-white">
                <Mail size={18} className="text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Adresse email"
                  className="ml-2 w-full outline-none"
                  required
                />
              </div>
            </div>

            {/* password */}
            <div>
              <label className="block text-sm mb-1">Mot de passe</label>
              <div className="flex items-center border rounded-lg px-3 py-2 bg-white">
                <Lock size={18} className="text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Mot de passe"
                  className="ml-2 w-full outline-none"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg disabled:opacity-50"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
