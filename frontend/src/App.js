import React, { createContext, useContext, useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";

// Context for theme and language
const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

// Language translations
const translations = {
  en: {
    title: "Dharti Saathi",
    subtitle: "Your Digital Farming Companion",
    description: "Empowering farmers with AI-powered insights, real-time weather updates, and expert agricultural guidance in your local language.",
    getStarted: "Get Started",
    login: "Login",
    signup: "Sign Up",
    dashboard: "Dashboard", 
    profile: "Profile",
    contact: "Contact",
    feedback: "Feedback",
    home: "Home",
    language: "Language",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    features: {
      soil: "Soil Health Analysis",
      weather: "Weather Alerts",
      pest: "Pest Detection",
      market: "Market Prices",
      feedback: "Community Feedback"
    }
  },
  hi: {
    title: "धरती साथी",
    subtitle: "आपका डिजिटल कृषि साथी",
    description: "AI-संचालित अंतर्दृष्टि, वास्तविक समय मौसम अपडेट, और आपकी स्थानीय भाषा में विशेषज्ञ कृषि मार्गदर्शन के साथ किसानों को सशक्त बनाना।",
    getStarted: "शुरू करें",
    login: "लॉगिन",
    signup: "साइन अप",
    dashboard: "डैशबोर्ड",
    profile: "प्रोफ़ाइल",
    contact: "संपर्क",
    feedback: "प्रतिक्रिया",
    home: "होम",
    language: "भाषा",
    theme: "थीम",
    light: "हल्का",
    dark: "गहरा",
    features: {
      soil: "मिट्टी स्वास्थ्य विश्लेषण",
      weather: "मौसम चेतावनी",
      pest: "कीट पहचान",
      market: "बाजार मूल्य",
      feedback: "सामुदायिक प्रतिक्रिया"
    }
  },
  te: {
    title: "ధర్తి సాథీ",
    subtitle: "మీ డిజిటల్ వ్యవసాయ సహాయి",
    description: "AI-ఆధారిత అంతర్దృష్టులు, నిజ-సమయ వాతావరణ నవీకరణలు మరియు మీ స్థానిక భాషలో నిపుణుల వ్యవసాయ మార్గదర్శకత్వంతో రైతులను సాధికారత కల్పించడం.",
    getStarted: "ప్రారంభించండి",
    login: "లాగిన్",
    signup: "సైన్ అప్",
    dashboard: "డ్యాష్‌బోర్డ్",
    profile: "ప్రొఫైల్",
    contact: "సంప్రదించండి",
    feedback: "అభిప్రాయం",
    home: "హోమ్",
    language: "భాష",
    theme: "థీమ్",
    light: "లైట్",
    dark: "డార్క్",
    features: {
      soil: "మట్టి ఆరోగ్య విశ్లేషణ",
      weather: "వాతావరణ హెచ్చరికలు",
      pest: "పెస్ట్ గుర్తింపు",
      market: "మార్కెట్ ధరలు",
      feedback: "కమ్యూనిటీ ఫీడ్‌బ్యాక్"
    }
  },
  ta: {
    title: "தர்தி சாதி",
    subtitle: "உங்கள் டிஜிட்டல் விவசாய துணை",
    description: "AI-சக்தி வாய்ந்த நுண்ணறிவுகள், உண்மை நேர வானிலை புதுப்பிப்புகள் மற்றும் உங்கள் உள்ளூர் மொழியில் நிபுணர் விவசாய வழிகாட்டுதலுடன் விவசாயிகளை மேம்படுத்துதல்.",
    getStarted: "தொடங்குங்கள்",
    login: "உள்நுழைவு",
    signup: "பதிவு செய்யுங்கள்",
    dashboard: "டாஷ்போர்டு",
    profile: "சுயவிவரம்",
    contact: "தொடர்புகொள்ளவும்",
    feedback: "கருத்து",
    home: "முகப்பு",
    language: "மொழி",
    theme: "தீம்",
    light: "வெளிச்சம்",
    dark: "இருள்",
    features: {
      soil: "மண் சுகாதார பகுப்பாய்வு",
      weather: "வானிலை எச்சரிக்கைகள்",
      pest: "பூச்சி கண்டறிதல்",
      market: "சந்தை விலைகள்",
      feedback: "சமூக கருத்து"
    }
  }
};

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Components
const Navbar = ({ onShowAuth, onShowDashboard }) => {
  const { language, theme, toggleTheme, setLanguage, t } = useAppContext();
  const { user, logout } = useAuth();

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'ta', name: 'தமிழ்' }
  ];

  return (
    <nav className="fixed top-0 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md z-50 border-b border-slate-200 dark:border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">DS</span>
            </div>
            <span className="text-xl font-semibold text-slate-900 dark:text-white">{t.title}</span>
          </div>

          <div className="flex items-center space-x-4">
            {user && (
              <>
                <button 
                  onClick={onShowDashboard}
                  className="px-4 py-2 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg transition-colors"
                  data-testid="dashboard-nav-btn"
                >
                  {t.dashboard}
                </button>
                <button 
                  onClick={() => toast.info("Profile page coming soon!")}
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                  data-testid="profile-nav-btn"
                >
                  {t.profile}
                </button>
              </>
            )}

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-3 py-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              data-testid="language-selector"
            >
              {languages.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              data-testid="theme-toggle-btn"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>

            {user ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  {user.username}
                </span>
                <button
                  onClick={logout}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                  data-testid="logout-btn"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={onShowAuth}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors"
                data-testid="login-signup-btn"
              >
                {t.login}
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

const HomePage = ({ onShowAuth, onShowDashboard }) => {
  const { t } = useAppContext();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-900">
      <Navbar onShowAuth={onShowAuth} onShowDashboard={onShowDashboard} />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-left">
              <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
                {t.title}
              </h1>
              <p className="text-xl text-emerald-600 dark:text-emerald-400 mb-4 font-medium">
                {t.subtitle}
              </p>
              <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                {t.description}
              </p>
              
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={user ? onShowDashboard : onShowAuth}
                  className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-semibold text-lg transition-all transform hover:scale-105 shadow-lg hover:shadow-xl"
                  data-testid="hero-get-started-btn"
                >
                  {user ? t.dashboard : t.getStarted}
                </button>
                
                <button
                  onClick={() => toast.info("Contact page coming soon!")}
                  className="px-8 py-4 border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 rounded-xl font-semibold text-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all"
                  data-testid="hero-contact-btn"
                >
                  {t.contact}
                </button>
              </div>
            </div>
            
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1625246333195-78d9c38ad449?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzd8MHwxfHNlYXJjaHwxfHxmYXJtaW5nfGVufDB8fHx8MTc1ODg3ODI2N3ww&ixlib=rb-4.1.0&q=85"
                alt="Farming landscape"
                className="rounded-2xl shadow-2xl w-full h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/20 to-transparent rounded-2xl"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 dark:text-white mb-16">
            Smart Farming Features
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                title: t.features.soil, 
                desc: "Get detailed soil analysis and fertilizer recommendations",
                icon: "🌱",
                image: "https://images.pexels.com/photos/974314/pexels-photo-974314.jpeg"
              },
              { 
                title: t.features.weather, 
                desc: "Real-time weather alerts and crop-specific predictions",
                icon: "🌤️",
                image: "https://images.unsplash.com/photo-1560493676-04071c5f467b"
              },
              { 
                title: t.features.pest, 
                desc: "AI-powered pest and disease detection through images",
                icon: "🔍",
                image: "https://images.unsplash.com/photo-1535379453347-1ffd615e2e08"
              },
              { 
                title: t.features.market, 
                desc: "Live market prices and crop demand forecasting",
                icon: "📈",
                image: "https://images.unsplash.com/photo-1492496913980-501348b61469"
              },
              { 
                title: t.features.feedback, 
                desc: "Connect with fellow farmers and share experiences",
                icon: "👥",
                image: "https://images.pexels.com/photos/265216/pexels-photo-265216.jpeg"
              }
            ].map((feature, idx) => (
              <div key={idx} className="bg-slate-50 dark:bg-slate-700 rounded-xl p-6 hover:shadow-lg transition-all transform hover:scale-105">
                <div className="w-full h-48 rounded-lg mb-4 overflow-hidden">
                  <img 
                    src={feature.image}
                    alt={feature.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-3xl mb-3">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-300">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

// Auth Modal Component would go here (simplified for space)
const AuthModal = ({ isOpen, onClose, mode = 'login' }) => {
  const { t } = useAppContext();
  const { login: loginUser, signup: signupUser } = useAuth();
  const [currentMode, setCurrentMode] = useState(mode);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (currentMode === 'login') {
        await loginUser(formData.email, formData.password);
      } else {
        await signupUser(formData.username, formData.email, formData.password, formData.confirmPassword);
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-8 w-full max-w-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {currentMode === 'login' ? t.login : t.signup}
          </h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {currentMode === 'signup' && (
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
              data-testid="username-input"
            />
          )}
          
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            required
            data-testid="email-input"
          />
          
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            required
            data-testid="password-input"
          />

          {currentMode === 'signup' && (
            <input
              type="password"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
              data-testid="confirm-password-input"
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-semibold transition-colors disabled:opacity-50"
            data-testid="auth-submit-btn"
          >
            {loading ? '⏳ Loading...' : (currentMode === 'login' ? t.login : t.signup)}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => setCurrentMode(currentMode === 'login' ? 'signup' : 'login')}
            className="text-emerald-600 dark:text-emerald-400 hover:underline"
            data-testid="toggle-auth-mode-btn"
          >
            {currentMode === 'login' ? "Don't have an account? Sign up" : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Dashboard Component (placeholder)
const Dashboard = ({ onClose }) => {
  const { t } = useAppContext();
  const features = [
    { name: t.features.soil, icon: '🌱', path: 'soil-health' },
    { name: t.features.weather, icon: '🌤️', path: 'weather' },
    { name: t.features.pest, icon: '🔍', path: 'pest-detection' },
    { name: t.features.market, icon: '📈', path: 'market-prices' },
    { name: t.features.feedback, icon: '👥', path: 'feedback' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-900 pt-20">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white">{t.dashboard}</h1>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            data-testid="dashboard-close-btn"
          >
            ← Back to Home
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <button
              key={idx}
              onClick={() => toast.info(`${feature.name} feature coming soon!`)}
              className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all text-left"
              data-testid={`dashboard-feature-${feature.path}`}
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                {feature.name}
              </h3>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 'light';
    }
    return 'light';
  });

  const [language, setLanguage] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('language') || 'en';
    }
    return 'en';
  });

  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Auth functions
  const login = async (email, password) => {
    const response = await axios.post(`${API}/auth/login`, { email, password });
    setUser(response.data.user);
    localStorage.setItem('token', response.data.access_token);
    toast.success('Login successful!');
  };

  const signup = async (username, email, password, confirmPassword) => {
    const response = await axios.post(`${API}/auth/signup`, {
      username, email, password, confirm_password: confirmPassword
    });
    setUser(response.data.user);
    localStorage.setItem('token', response.data.access_token);
    toast.success('Account created successfully!');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    setShowDashboard(false);
    toast.success('Logged out successfully!');
  };

  const appContextValue = {
    theme,
    language,
    toggleTheme,
    setLanguage: handleLanguageChange,
    t: translations[language] || translations.en
  };

  const authContextValue = {
    user,
    login,
    signup,
    logout
  };

  return (
    <AppContext.Provider value={appContextValue}>
      <AuthContext.Provider value={authContextValue}>
        <div className="App">
          <BrowserRouter>
            <Routes>
              <Route path="/" element={
                showDashboard ? (
                  <Dashboard onClose={() => setShowDashboard(false)} />
                ) : (
                  <HomePage 
                    onShowAuth={() => setShowAuth(true)}
                    onShowDashboard={() => setShowDashboard(true)}
                  />
                )
              } />
            </Routes>
          </BrowserRouter>

          <AuthModal 
            isOpen={showAuth}
            onClose={() => setShowAuth(false)}
            mode="login"
          />

          <Toaster position="top-right" />
        </div>
      </AuthContext.Provider>
    </AppContext.Provider>
  );
}

export default App;