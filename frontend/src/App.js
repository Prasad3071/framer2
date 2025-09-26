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
  },
  mr: {
    title: "धरती साथी",
    subtitle: "आपला डिजिटल शेती साथी",
    description: "AI-संचालित अंतर्दृष्टी, रिअल-टाइम हवामान अपडेट आणि आपल्या स्थानिक भाषेत तज्ञ कृषी मार्गदर्शनासह शेतकऱ्यांना सक्षम बनवणे.",
    getStarted: "सुरुवात करा",
    login: "लॉगिन",
    signup: "साइन अप",
    dashboard: "डॅशबोर्ड",
    profile: "प्रोफाइल",
    contact: "संपर्क",
    feedback: "फीडबॅक",
    home: "होम",
    language: "भाषा",
    theme: "थीम",
    light: "उजळ",
    dark: "गडद",
    features: {
      soil: "माती आरोग्य विश्लेषण",
      weather: "हवामान चेतावनी",
      pest: "कीड ओळख",
      market: "बाजार किंमत",
      feedback: "समुदाय अभिप्राय"
    }
  },
  bn: {
    title: "ধরতি সাথী",
    subtitle: "আপনার ডিজিটাল কৃষি সহায়ক",
    description: "AI-চালিত অন্তর্দৃষ্টি, রিয়েল-টাইম আবহাওয়ার আপডেট এবং আপনার স্থানীয় ভাষায় বিশেষজ্ঞ কৃষি নির্দেশনা দিয়ে কৃষকদের ক্ষমতায়ন।",
    getStarted: "শুরু করুন",
    login: "লগইন",
    signup: "সাইন আপ",
    dashboard: "ড্যাশবোর্ড",
    profile: "প্রোফাইল",
    contact: "যোগাযোগ",
    feedback: "মতামত",
    home: "হোম",
    language: "ভাষা",
    theme: "থিম",
    light: "হালকা",
    dark: "গাঢ়",
    features: {
      soil: "মাটির স্বাস্থ্য বিশ্লেষণ",
      weather: "আবহাওয়া সতর্কতা",
      pest: "কীটপতঙ্গ সনাক্তকরণ",
      market: "বাজার মূল্য",
      feedback: "কমিউনিটি ফিডব্যাক"
    }
  },
  gu: {
    title: "ધરતી સાથી",
    subtitle: "તમારો ડિજિટલ ખેતી સાથી",
    description: "AI-સંચાલિત આંતરદૃષ્ટિ, રિઅલ-ટાઇમ હવામાન અપડેટ્સ અને તમારી સ્થાનિક ભાષામાં નિષ્ણાત કૃષિ માર્ગદર્શન સાથે ખેડૂતોને સશક્ત બનાવવા.",
    getStarted: "શરૂ કરો",
    login: "લોગિન",
    signup: "સાઇન અપ",
    dashboard: "ડેશબોર્ડ",
    profile: "પ્રોફાઇલ",
    contact: "સંપર્ક",
    feedback: "પ્રતિસાદ",
    home: "હોમ",
    language: "ભાષા",
    theme: "થીમ",
    light: "પ્રકાશ",
    dark: "અંધારું",
    features: {
      soil: "માટીની સ્વાસ્થ્ય વિશ્લેષણ",
      weather: "હવામાન ચેતવણીઓ",
      pest: "જંતુ ઓળખ",
      market: "બજાર ભાવ",
      feedback: "કોમ્યુનિટી ફીડબેક"
    }
  },
  pa: {
    title: "ਧਰਤੀ ਸਾਥੀ",
    subtitle: "ਤੁਹਾਡਾ ਡਿਜਿਟਲ ਖੇਤੀ ਸਾਥੀ",
    description: "AI-ਚਾਲਿਤ ਸੂਝ, ਰੀਅਲ-ਟਾਈਮ ਮੌਸਮ ਅਪਡੇਟ, ਅਤੇ ਤੁਹਾਡੀ ਸਥਾਨਕ ਭਾਸ਼ਾ ਵਿੱਚ ਮਾਹਰ ਖੇਤੀ ਮਾਰਗਦਰਸ਼ਨ ਨਾਲ ਕਿਸਾਨਾਂ ਨੂੰ ਸਸ਼ਕਤ ਬਣਾਉਣਾ।",
    getStarted: "ਸ਼ੁਰੂ ਕਰੋ",
    login: "ਲਾਗਿਨ",
    signup: "ਸਾਈਨ ਅਪ",
    dashboard: "ਡੈਸ਼ਬੋਰਡ",
    profile: "ਪ੍ਰੋਫਾਈਲ",
    contact: "ਸੰਪਰਕ",
    feedback: "ਫੀਡਬੈਕ",
    home: "ਘਰ",
    language: "ਭਾਸ਼ਾ",
    theme: "ਥੀਮ",
    light: "ਹਲਕਾ",
    dark: "ਗੂੜ੍ਹਾ",
    features: {
      soil: "ਮਿੱਟੀ ਦੀ ਸਿਹਤ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ",
      weather: "ਮੌਸਮ ਚੇਤਾਵਨੀਆਂ",
      pest: "ਕੀੜੇ ਦੀ ਪਛਾਣ",
      market: "ਮਾਰਕੀਟ ਦੀਆਂ ਕੀਮਤਾਂ",
      feedback: "ਕਮਿਊਨਿਟੀ ਫੀਡਬੈਕ"
    }
  },
  kn: {
    title: "ಧರ್ತಿ ಸಾಥೀ",
    subtitle: "ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಕೃಷಿ ಸಹಾಯಕ",
    description: "AI-ಚಾಲಿತ ಒಳನೋಟಗಳು, ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ನವೀಕರಣಗಳು ಮತ್ತು ನಿಮ್ಮ ಸ್ಥಳೀಯ ಭಾಷೆಯಲ್ಲಿ ತಜ್ಞ ಕೃಷಿ ಮಾರ್ಗದರ್ಶನದೊಂದಿಗೆ ರೈತರನ್ನು ಸಬಲೀಕರಿಸುವುದು.",
    getStarted: "ಪ್ರಾರಂಭಿಸಿ",
    login: "ಲಾಗಿನ್",
    signup: "ಸೈನ್ ಅಪ್",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    profile: "ಪ್ರೊಫೈಲ್",
    contact: "ಸಂಪರ್ಕಿಸಿ",
    feedback: "ಪ್ರತಿಕ್ರಿಯೆ",
    home: "ಮುಖಪುಟ",
    language: "ಭಾಷೆ",
    theme: "ಥೀಮ್",
    light: "ಬೆಳಕು",
    dark: "ಗಾಢ",
    features: {
      soil: "ಮಣ್ಣಿನ ಆರೋಗ್ಯ ವಿಶ್ಲೇಷಣೆ",
      weather: "ಹವಾಮಾನ ಎಚ್ಚರಿಕೆಗಳು",
      pest: "ಕೀಟ ಗುರುತಿಸುವಿಕೆ",
      market: "ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು",
      feedback: "ಸಮುದಾಯ ಪ್ರತಿಕ್ರಿಯೆ"
    }
  },
  ml: {
    title: "ധർത്തി സാഥി",
    subtitle: "നിങ്ങളുടെ ഡിജിറ്റൽ കൃഷി സഹായി",
    description: "AI-പവർഡ് ഇൻസൈറ്റുകൾ, റിയൽ-ടൈം കാലാവസ്ഥാ അപ്‌ഡേറ്റുകൾ, നിങ്ങളുടെ പ്രാദേശിക ഭാഷയിൽ വിദഗ്ധ കാർഷിക മാർഗ്ഗനിർദ്ദേശം എന്നിവയിലൂടെ കർഷകരെ ശാക്തീകരിക്കൽ.",
    getStarted: "ആരംഭിക്കുക",
    login: "ലോഗിൻ",
    signup: "സൈൻ അപ്പ്",
    dashboard: "ഡാഷ്‌ബോർഡ്",
    profile: "പ്രൊഫൈൽ",
    contact: "ബന്ധപ്പെടുക",
    feedback: "ഫീഡ്‌ബാക്ക്",
    home: "ഹോം",
    language: "ഭാഷ",
    theme: "തീം",
    light: "വെളിച്ചം",
    dark: "ഇരുട്ട്",
    features: {
      soil: "മണ്ണിന്റെ ആരോഗ്യ വിശകലനം",
      weather: "കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ",
      pest: "പുഴു തിരിച്ചറിയൽ",
      market: "മാർക്കറ്റ് വിലകൾ",
      feedback: "കമ്മ്യൂണിറ്റി ഫീഡ്‌ബാക്ക്"
    }
  },
  or: {
    title: "ଧରତି ସାଥୀ",
    subtitle: "ଆପଣଙ୍କର ଡିଜିଟାଲ୍ କୃଷି ସାଥୀ",
    description: "AI-ଚାଳିତ ଅନ୍ତର୍ଦୃଷ୍ଟି, ରିଅଲ୍-ଟାଇମ୍ ପାଣିପାଗ ଅପଡେଟ୍, ଏବଂ ଆପଣଙ୍କର ସ୍ଥାନୀୟ ଭାଷାରେ ବିଶେଷଜ୍ଞ କୃଷି ମାର୍ଗଦର୍ଶନ ସହିତ କୃଷକମାନଙ୍କୁ ସକ୍ଷମ କରିବା।",
    getStarted: "ଆରମ୍ଭ କରନ୍ତୁ",
    login: "ଲଗଇନ୍",
    signup: "ସାଇନ୍ ଅପ୍",
    dashboard: "ଡ୍ୟାସବୋର୍ଡ",
    profile: "ପ୍ରୋଫାଇଲ୍",
    contact: "ଯୋଗାଯୋଗ",
    feedback: "ମତାମତ",
    home: "ଘର",
    language: "ଭାଷା",
    theme: "ଥିମ୍",
    light: "ହାଲୁକା",
    dark: "ଗାଢ଼",
    features: {
      soil: "ମାଟି ସ୍ୱାସ୍ଥ୍ୟ ବିଶ୍ଲେଷଣ",
      weather: "ପାଣିପାଗ ସତର୍କତା",
      pest: "କୀଟପତଙ୍ଗ ଚିହ୍ନଟ",
      market: "ବଜାର ଦର",
      feedback: "ସମ୍ପ୍ରଦାୟ ମତାମତ"
    }
  },
  as: {
    title: "ধৰতি সাথী",
    subtitle: "আপোনাৰ ডিজিটেল কৃষি সহায়ক",
    description: "AI-চালিত অন্তৰ্দৃষ্টি, ৰিয়েল-টাইম বতৰৰ আপডেট, আৰু আপোনাৰ স্থানীয় ভাষাত বিশেষজ্ঞ কৃষি নিৰ্দেশনাৰ সৈতে কৃষকসকলক ক্ষমতায়ন।",
    getStarted: "আৰম্ভ কৰক",
    login: "লগইন",
    signup: "চাইন আপ",
    dashboard: "ডেচবৰ্ড",
    profile: "প্ৰফাইল",
    contact: "যোগাযোগ",
    feedback: "মতামত",
    home: "ঘৰ",
    language: "ভাষা",
    theme: "থিম",
    light: "পোহৰ",
    dark: "অন্ধকাৰ",
    features: {
      soil: "মাটিৰ স্বাস্থ্য বিশ্লেষণ",
      weather: "বতৰৰ সতৰ্কবাণী",
      pest: "পোক-পতংগ চিনাক্তকৰণ",
      market: "বজাৰৰ দাম",
      feedback: "সম্প্ৰদায়ৰ মতামত"
    }
  },
  ur: {
    title: "دھرتی ساتھی",
    subtitle: "آپ کا ڈیجیٹل کھیتی کا ساتھی",
    description: "AI سے چلنے والی بصیرت، حقیقی وقت کے موسمی اپڈیٹس، اور آپ کی مقامی زبان میں ماہر زراعتی رہنمائی کے ساتھ کسانوں کو بااختیار بنانا۔",
    getStarted: "شروع کریں",
    login: "لاگ ان",
    signup: "سائن اپ",
    dashboard: "ڈیش بورڈ",
    profile: "پروفائل",
    contact: "رابطہ",
    feedback: "رائے",
    home: "ہوم",
    language: "زبان",
    theme: "تھیم",
    light: "روشن",
    dark: "تاریک",
    features: {
      soil: "مٹی کی صحت کا تجزیہ",
      weather: "موسمی خبردار",
      pest: "کیڑے کی شناخت",
      market: "مارکیٹ کی قیمتیں",
      feedback: "کمیونٹی کی رائے"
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
    { code: 'ta', name: 'தமிழ்' },
    { code: 'mr', name: 'मराठी' },
    { code: 'bn', name: 'বাংলা' },
    { code: 'gu', name: 'ગુજરાતી' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ' },
    { code: 'kn', name: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'മലയാളം' },
    { code: 'or', name: 'ଓଡ଼ିଆ' },
    { code: 'as', name: 'অসমীয়া' },
    { code: 'ur', name: 'اردو' }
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
  const [realtimeData, setRealtimeData] = useState({
    stats: null,
    weather: null,
    market: null,
    tips: null
  });
  const [loading, setLoading] = useState(true);

  // Fetch real-time data
  const fetchRealtimeData = async () => {
    try {
      const [statsRes, weatherRes, marketRes, tipsRes] = await Promise.all([
        axios.get(`${API}/realtime/stats`),
        axios.get(`${API}/realtime/weather`),
        axios.get(`${API}/realtime/market`),
        axios.get(`${API}/realtime/farming-tips`)
      ]);

      setRealtimeData({
        stats: statsRes.data,
        weather: weatherRes.data,
        market: marketRes.data,
        tips: tipsRes.data
      });
    } catch (error) {
      console.error('Failed to fetch real-time data:', error);
      toast.error('Failed to load real-time data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealtimeData();
    
    // Auto-refresh every 30 seconds for real-time updates
    const interval = setInterval(fetchRealtimeData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-900">
      <Navbar onShowAuth={onShowAuth} onShowDashboard={onShowDashboard} />
      
      {/* Real-time Stats Bar */}
      <div className="pt-16 bg-emerald-600 dark:bg-emerald-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6">
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Loading real-time data...</span>
                </div>
              ) : realtimeData.stats ? (
                <>
                  <div className="flex items-center space-x-1">
                    <span>👥</span>
                    <span>{realtimeData.stats.total_farmers} Farmers</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>🟢</span>
                    <span>{realtimeData.stats.active_users} Online</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>📊</span>
                    <span>{realtimeData.stats.crops_analyzed} Crops Analyzed</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{realtimeData.stats.weather_alerts} Weather Alerts</span>
                  </div>
                </>
              ) : null}
            </div>
            <div className="text-xs opacity-75">
              🔴 LIVE • Last updated: {realtimeData.stats ? new Date(realtimeData.stats.last_updated).toLocaleTimeString() : '--:--'}
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="py-20 px-4">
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

      {/* Real-time Data Sections */}
      <section className="py-12 px-4 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            
            {/* Weather Widget */}
            <div className="bg-gradient-to-br from-blue-50 to-sky-100 dark:from-blue-900/20 dark:to-sky-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center">
                  <span className="mr-2">🌤️</span>
                  Weather Update
                </h3>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              
              {loading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : realtimeData.weather ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {realtimeData.weather.locations.slice(0, 4).map((location, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-slate-600 dark:text-slate-300">{location.city}:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{location.temp}°C</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                    <p className="text-xs text-yellow-800 dark:text-yellow-200">
                      ⚡ {realtimeData.weather.alerts[0]}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">Weather data unavailable</p>
              )}
            </div>

            {/* Market Prices Widget */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-6 border border-green-200 dark:border-green-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center">
                  <span className="mr-2">📈</span>
                  Live Market
                </h3>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              
              {loading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                </div>
              ) : realtimeData.market ? (
                <div className="space-y-2">
                  {realtimeData.market.crops.slice(0, 4).map((crop, idx) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-slate-600 dark:text-slate-300 text-sm">{crop.name}:</span>
                      <div className="flex items-center space-x-1">
                        <span className="font-semibold text-slate-900 dark:text-white text-sm">₹{crop.price}</span>
                        <span className={`text-xs ${crop.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {crop.change >= 0 ? '↗' : '↘'}{Math.abs(crop.change)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">Market data unavailable</p>
              )}
            </div>

            {/* Farming Tips Widget */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-900/20 dark:to-amber-900/20 rounded-xl p-6 border border-orange-200 dark:border-orange-700">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center">
                  <span className="mr-2">💡</span>
                  Daily Tips
                </h3>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              
              {loading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto"></div>
                </div>
              ) : realtimeData.tips ? (
                <div className="space-y-3">
                  {realtimeData.tips.tips.map((tip, idx) => (
                    <div key={idx} className="text-sm text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-700/50 p-2 rounded-lg">
                      {tip}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 dark:text-slate-400">Tips unavailable</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-slate-50 dark:bg-slate-800">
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
              <div key={idx} className="bg-white dark:bg-slate-700 rounded-xl p-6 hover:shadow-lg transition-all transform hover:scale-105">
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

// Dashboard Component with working features
const Dashboard = ({ onClose }) => {
  const { t } = useAppContext();
  const [activeFeature, setActiveFeature] = useState(null);
  const [featureData, setFeatureData] = useState({});
  const [loading, setLoading] = useState(false);

  const features = [
    { name: t.features.soil, icon: '🌱', path: 'soil-health', key: 'soil' },
    { name: t.features.weather, icon: '🌤️', path: 'weather-alerts', key: 'weather' },
    { name: t.features.pest, icon: '🔍', path: 'pest-detection', key: 'pest' },
    { name: t.features.market, icon: '📈', path: 'market-analysis', key: 'market' },
    { name: t.features.feedback, icon: '👥', path: 'community-feedback', key: 'community' }
  ];

  const fetchFeatureData = async (featurePath, featureKey) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/dashboard/${featurePath}`);
      setFeatureData({ ...featureData, [featureKey]: response.data });
      setActiveFeature(featureKey);
    } catch (error) {
      toast.error(`Failed to load ${featurePath} data`);
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh feature data every 45 seconds
  useEffect(() => {
    if (activeFeature) {
      const feature = features.find(f => f.key === activeFeature);
      if (feature) {
        const interval = setInterval(() => {
          fetchFeatureData(feature.path, feature.key);
        }, 45000);
        return () => clearInterval(interval);
      }
    }
  }, [activeFeature]);

  const renderFeatureContent = () => {
    if (loading) {
      return (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      );
    }

    switch (activeFeature) {
      case 'soil':
        return <SoilHealthComponent data={featureData.soil} />;
      case 'weather':
        return <WeatherAlertsComponent data={featureData.weather} />;
      case 'pest':
        return <PestDetectionComponent data={featureData.pest} />;
      case 'market':
        return <MarketAnalysisComponent data={featureData.market} />;
      case 'community':
        return <CommunityFeedbackComponent data={featureData.community} />;
      default:
        return null;
    }
  };

  if (activeFeature) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-900 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setActiveFeature(null)}
                className="px-4 py-2 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                data-testid="feature-back-btn"
              >
                ← Back to Dashboard
              </button>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                {features.find(f => f.key === activeFeature)?.name}
              </h1>
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-emerald-200 dark:bg-emerald-700 text-emerald-700 dark:text-emerald-300 rounded-lg hover:bg-emerald-300 dark:hover:bg-emerald-600 transition-colors"
              data-testid="dashboard-close-btn"
            >
              ← Back to Home
            </button>
          </div>

          {renderFeatureContent()}
        </div>
      </div>
    );
  }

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
              onClick={() => fetchFeatureData(feature.path, feature.key)}
              className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all text-left group"
              data-testid={`dashboard-feature-${feature.path}`}
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{feature.icon}</div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                {feature.name}
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Click to view real-time data and insights
              </p>
              <div className="mt-3 flex items-center text-emerald-600 dark:text-emerald-400">
                <span className="text-sm font-medium">View Details</span>
                <span className="ml-1">→</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Feature Components
const SoilHealthComponent = ({ data }) => {
  if (!data) return <div>Loading soil data...</div>;
  
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-slate-900 dark:text-white">Soil Health Analysis</h2>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          {data.soil_data.map((field, idx) => (
            <div key={idx} className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <h3 className="font-semibold text-slate-900 dark:text-white">{field.location}</h3>
              <div className="mt-2 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>pH Level:</span>
                  <span className="font-medium">{field.ph}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nitrogen:</span>
                  <span className="font-medium">{field.nitrogen} ppm</span>
                </div>
                <div className="flex justify-between">
                  <span>Phosphorus:</span>
                  <span className="font-medium">{field.phosphorus} ppm</span>
                </div>
                <div className="flex justify-between">
                  <span>Potassium:</span>
                  <span className="font-medium">{field.potassium} ppm</span>
                </div>
                <div className="flex justify-between">
                  <span>Organic Matter:</span>
                  <span className="font-medium">{field.organic_matter}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Overall Health: {data.overall_health}</h3>
          <div className="space-y-2">
            <h4 className="font-medium text-slate-800 dark:text-slate-200">Recommendations:</h4>
            {data.recommendations.map((rec, idx) => (
              <p key={idx} className="text-sm text-slate-700 dark:text-slate-300">• {rec}</p>
            ))}
          </div>
        </div>
        
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
          Last updated: {new Date(data.last_updated).toLocaleString()}
        </p>
      </div>
    </div>
  );
};

const WeatherAlertsComponent = ({ data }) => {
  if (!data) return <div>Loading weather data...</div>;
  
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-slate-900 dark:text-white">Weather Alerts & Forecast</h2>
        
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Current Weather</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Temperature:</span>
                <span className="font-medium">{data.current_weather.temperature}°C</span>
              </div>
              <div className="flex justify-between">
                <span>Humidity:</span>
                <span className="font-medium">{data.current_weather.humidity}%</span>
              </div>
              <div className="flex justify-between">
                <span>Wind Speed:</span>
                <span className="font-medium">{data.current_weather.wind_speed} km/h</span>
              </div>
              <div className="flex justify-between">
                <span>Rainfall:</span>
                <span className="font-medium">{data.current_weather.rainfall} mm</span>
              </div>
            </div>
          </div>
          
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Active Alerts</h3>
            {data.alerts.map((alert, idx) => (
              <div key={idx} className={`mb-2 p-2 rounded text-sm ${
                alert.level === 'High' ? 'bg-red-100 dark:bg-red-900/20' :
                alert.level === 'Medium' ? 'bg-orange-100 dark:bg-orange-900/20' :
                'bg-green-100 dark:bg-green-900/20'
              }`}>
                <div className="font-medium">{alert.level} Alert</div>
                <div className="text-slate-700 dark:text-slate-300">{alert.message}</div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg mb-4">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">7-Day Forecast</h3>
          <div className="grid grid-cols-7 gap-2 text-xs">
            {data.forecast.map((day, idx) => (
              <div key={idx} className="text-center bg-white dark:bg-slate-700 p-2 rounded">
                <div className="font-medium">{new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}</div>
                <div className="text-slate-600 dark:text-slate-300">{day.condition}</div>
                <div className="text-sm font-medium">{day.temperature_max}°/{day.temperature_min}°</div>
                <div className="text-blue-600 dark:text-blue-400">{day.rainfall_chance}%</div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Farming Advice</h3>
          <p className="text-slate-700 dark:text-slate-300">{data.farming_advice}</p>
        </div>
      </div>
    </div>
  );
};

const PestDetectionComponent = ({ data }) => {
  if (!data) return <div>Loading pest data...</div>;
  
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-slate-900 dark:text-white">Pest Detection & Management</h2>
        
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Detected Pests</h3>
            {data.detected_pests.map((pest, idx) => (
              <div key={idx} className="mb-3 p-3 bg-white dark:bg-slate-700 rounded border-l-4 border-red-500">
                <div className="font-medium text-slate-900 dark:text-white">{pest.name}</div>
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  Severity: <span className={`font-medium ${
                    pest.severity === 'High' ? 'text-red-600' :
                    pest.severity === 'Medium' ? 'text-orange-600' : 'text-green-600'
                  }`}>{pest.severity}</span>
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-300">
                  Affected Area: {pest.affected_area}
                </div>
                <div className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                  Treatment: {pest.treatment}
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Prevention Tips</h3>
            {data.prevention_tips.map((tip, idx) => (
              <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 mb-2">• {tip}</p>
            ))}
            
            <div className="mt-4 p-3 bg-blue-100 dark:bg-blue-900/20 rounded">
              <div className="text-sm">
                <span className="font-medium">Risk Level: </span>
                <span className={`${
                  data.risk_level === 'High' ? 'text-red-600' :
                  data.risk_level === 'Medium' ? 'text-orange-600' : 'text-green-600'
                }`}>{data.risk_level}</span>
              </div>
              <div className="text-sm mt-1">
                <span className="font-medium">Scans Completed: </span>
                {data.scan_count}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const MarketAnalysisComponent = ({ data }) => {
  if (!data) return <div>Loading market data...</div>;
  
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-slate-900 dark:text-white">Market Analysis & Pricing</h2>
        
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Current Crop Prices</h3>
            {data.crops.map((crop, idx) => (
              <div key={idx} className="mb-2 p-3 bg-white dark:bg-slate-700 rounded flex justify-between items-center">
                <div>
                  <div className="font-medium text-slate-900 dark:text-white">{crop.name}</div>
                  <div className="text-sm text-slate-600 dark:text-slate-300">Demand: {crop.demand}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-slate-900 dark:text-white">₹{crop.current_price}</div>
                  <div className={`text-sm ${crop.week_change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {crop.week_change >= 0 ? '↗' : '↘'} ₹{Math.abs(crop.week_change)}
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Market Insights</h3>
            <div className="space-y-3">
              <div className="p-3 bg-white dark:bg-slate-700 rounded">
                <div className="font-medium text-slate-900 dark:text-white mb-2">Market Sentiment</div>
                <div className={`text-lg font-semibold ${
                  data.market_sentiment === 'Bullish' ? 'text-green-600' :
                  data.market_sentiment === 'Bearish' ? 'text-red-600' : 'text-yellow-600'
                }`}>{data.market_sentiment}</div>
              </div>
              
              <div className="p-3 bg-white dark:bg-slate-700 rounded">
                <div className="font-medium text-slate-900 dark:text-white mb-2">Best Selling Time</div>
                <div className="text-sm text-slate-600 dark:text-slate-300">{data.best_selling_time}</div>
              </div>
              
              <div className="p-3 bg-white dark:bg-slate-700 rounded">
                <div className="font-medium text-slate-900 dark:text-white mb-2">Market Trends</div>
                {data.trends.map((trend, idx) => (
                  <p key={idx} className="text-sm text-slate-600 dark:text-slate-300 mb-1">• {trend}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CommunityFeedbackComponent = ({ data }) => {
  if (!data) return <div>Loading community data...</div>;
  
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6">
        <h2 className="text-2xl font-semibold mb-4 text-slate-900 dark:text-white">Community Feedback & Discussions</h2>
        
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Recent Discussions</h3>
            {data.recent_discussions.map((post, idx) => (
              <div key={idx} className="mb-3 p-3 bg-white dark:bg-slate-700 rounded">
                <div className="font-medium text-slate-900 dark:text-white text-sm">{post.farmer_name}</div>
                <div className="text-sm text-slate-700 dark:text-slate-300 mb-2">{post.topic}</div>
                <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>👍 {post.likes} likes • 💬 {post.replies} replies</span>
                  <span>{new Date(post.posted_time).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded-lg">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">Community Stats</h3>
            <div className="space-y-3">
              <div className="p-3 bg-white dark:bg-slate-700 rounded flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">Active Farmers</span>
                <span className="font-semibold text-slate-900 dark:text-white">{data.active_farmers}</span>
              </div>
              <div className="p-3 bg-white dark:bg-slate-700 rounded flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">Expert Tips Available</span>
                <span className="font-semibold text-slate-900 dark:text-white">{data.expert_tips_available}</span>
              </div>
            </div>
            
            <div className="mt-4">
              <h4 className="font-medium text-slate-900 dark:text-white mb-2">Success Stories</h4>
              {data.success_stories.map((story, idx) => (
                <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 mb-2 p-2 bg-green-100 dark:bg-green-900/20 rounded">
                  ✅ {story}
                </p>
              ))}
            </div>
          </div>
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