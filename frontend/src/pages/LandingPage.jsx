import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Circle, TrendingUp, Brain, Shield, ArrowLeft } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Particles } from "../components/Particles";
import Footer from "../components/Footer";

function ElegantShape({ className, delay = 0, width = 400, height = 100, rotate = 0, gradient = "from-white/[0.08]" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -150, rotate: rotate - 15 }}
      animate={{ opacity: 1, y: 0, rotate: rotate }}
      transition={{ duration: 2.4, delay, ease: [0.23, 0.86, 0.39, 0.96], opacity: { duration: 1.2 } }}
      className={`absolute ${className}`}
    >
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        style={{ width, height }}
        className="relative"
      >
        <div className={`absolute inset-0 rounded-full bg-gradient-to-r to-transparent ${gradient} backdrop-blur-[2px] border-2 border-white/[0.15] shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]`} />
      </motion.div>
    </motion.div>
  );
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { duration: 1, delay: 0.5 + i * 0.2, ease: [0.25, 0.4, 0.25, 1] },
  }),
};

function InputField({ type, placeholder, value, onChange }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/[0.1] text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
    />
  );
}

export default function LandingPage() {
  const [showAuth, setShowAuth] = useState(false);
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState("form");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register, confirm } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(username, password);
        navigate("/dashboard");
      } else {
        await register(username, password, email, phone);
        setStep("confirm");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await confirm(username, code);
      await login(username, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col bg-[#030303]">
      <Particles color="#666666" quantity={120} ease={20} className="absolute inset-0 z-0" />
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.05] via-transparent to-rose-500/[0.05] blur-3xl z-0" />

      <div className="absolute inset-0 overflow-hidden z-0">
        <ElegantShape delay={0.3} width={600} height={140} rotate={12} gradient="from-indigo-500/[0.15]" className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]" />
        <ElegantShape delay={0.5} width={500} height={120} rotate={-15} gradient="from-rose-500/[0.15]" className="right-[-5%] md:right-[0%] top-[70%] md:top-[75%]" />
        <ElegantShape delay={0.4} width={300} height={80} rotate={-8} gradient="from-violet-500/[0.15]" className="left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]" />
        <ElegantShape delay={0.6} width={200} height={60} rotate={20} gradient="from-amber-500/[0.15]" className="right-[15%] md:right-[20%] top-[10%] md:top-[15%]" />
        <ElegantShape delay={0.7} width={150} height={40} rotate={-25} gradient="from-cyan-500/[0.15]" className="left-[20%] md:left-[25%] top-[5%] md:top-[10%]" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-indigo-400" />
          </div>
          <span className="text-white font-semibold text-lg">FinanceAI</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => { setShowAuth(true); setMode("login"); setStep("form"); }}
            className="px-4 py-2 text-sm text-white/60 hover:text-white transition-colors">
            Sign In
          </button>
          <button onClick={() => { setShowAuth(true); setMode("register"); setStep("form"); }}
            className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all">
            Get Started
          </button>
        </div>
      </nav>

      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-16">
        {!showAuth ? (
          <div className="max-w-3xl mx-auto text-center mt-20">
            <motion.div custom={0} variants={fadeUp} initial="hidden" animate="visible">
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold mb-16 tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-white/80">
                  Track Smarter,
                </span>
                <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-white/90 to-rose-300">
                  Save Better
                </span>
              </h1>
            </motion.div>

            <motion.div custom={1} variants={fadeUp} initial="hidden" animate="visible">
              <p className="text-base sm:text-lg text-white/40 mb-10 leading-relaxed font-light max-w-xl mx-auto">
                Log expenses, get AI-powered insights, and build better money habits — built for Indian college students.
              </p>
            </motion.div>

            <motion.div custom={2} variants={fadeUp} initial="hidden" animate="visible"
              className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <button onClick={() => { setShowAuth(true); setMode("register"); setStep("form"); }}
                className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all">
                Get Started Free
              </button>
              <button onClick={() => { setShowAuth(true); setMode("login"); setStep("form"); }}
                className="px-8 py-3.5 bg-white/[0.05] hover:bg-white/[0.1] text-white font-semibold rounded-xl border border-white/[0.1] transition-all">
                Sign In
              </button>
            </motion.div>

            <motion.div custom={3} variants={fadeUp} initial="hidden" animate="visible"
              className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { icon: Brain, label: "AI Categorization", desc: "Auto-categorizes every expense instantly" },
                { icon: TrendingUp, label: "Smart Insights", desc: "Personalized saving tips in rupees" },
                { icon: Shield, label: "Secure & Free", desc: "AWS-powered, zero cost forever" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-left hover:bg-white/[0.05] transition-all">
                  <Icon className="h-5 w-5 text-indigo-400 mb-2" />
                  <p className="text-sm font-medium text-white/80">{label}</p>
                  <p className="text-xs text-white/40 mt-1">{desc}</p>
                </div>
              ))}
            </motion.div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className="w-full max-w-sm mx-auto">
            <button onClick={() => { setShowAuth(false); setStep("form"); setError(""); }}
              className="flex items-center gap-1 text-white/40 hover:text-white/70 text-sm mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="bg-white/[0.04] border border-white/[0.1] rounded-2xl p-8 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                </div>
                <span className="text-white font-semibold">FinanceAI</span>
              </div>

              {step === "confirm" ? (
                <>
                  <h2 className="text-xl font-bold text-white mb-1">Check your email</h2>
                  <p className="text-sm text-white/40 mb-6">We sent a code to <span className="text-white/60">{email}</span></p>
                  <form onSubmit={handleConfirm} className="space-y-4">
                    <InputField type="text" placeholder="Confirmation code" value={code} onChange={(e) => setCode(e.target.value)} />
                    {error && <p className="text-rose-400 text-sm">{error}</p>}
                    <button type="submit" disabled={loading}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold disabled:opacity-50 transition-all text-sm">
                      {loading ? "Confirming..." : "Confirm Account"}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-white mb-1">
                    {mode === "login" ? "Welcome back" : "Create your account"}
                  </h2>
                  <p className="text-sm text-white/40 mb-6">
                    {mode === "login" ? "Sign in with your username" : "Start tracking your expenses for free"}
                  </p>

                  <div className="flex mb-6 bg-white/[0.04] rounded-xl p-1">
                    <button onClick={() => { setMode("login"); setError(""); }}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === "login" ? "bg-white/[0.1] text-white" : "text-white/40 hover:text-white/60"}`}>
                      Sign In
                    </button>
                    <button onClick={() => { setMode("register"); setError(""); }}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === "register" ? "bg-white/[0.1] text-white" : "text-white/40 hover:text-white/60"}`}>
                      Sign Up
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-3">
                    <InputField type="text" placeholder="Username (no spaces e.g. amrita123)" value={username} onChange={(e) => setUsername(e.target.value)} />
                    {mode === "register" && (
                      <>
                        <InputField type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
                        <InputField type="tel" placeholder="Phone (10 digits e.g. 9876543210)" value={phone} onChange={(e) => setPhone(e.target.value)} />
                      </>
                    )}
                    <InputField type="password" placeholder="Password (min 8, A-Z, 0-9, symbol)" value={password} onChange={(e) => setPassword(e.target.value)} />
                    {error && <p className="text-rose-400 text-sm">{error}</p>}
                    <button type="submit" disabled={loading}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold disabled:opacity-50 transition-all text-sm mt-2">
                      {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
                    </button>
                  </form>

                  {mode === "register" && (
                    <p className="text-white/30 text-xs mt-4 text-center">
                      By signing up, you agree to our Terms of Service and Privacy Policy.
                    </p>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {!showAuth && <Footer />}
      <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-transparent to-[#030303]/80 pointer-events-none z-0" />
    </div>
  );
}
