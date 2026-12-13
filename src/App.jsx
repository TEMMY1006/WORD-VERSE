
import { useState } from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  BookOpen,
  Languages,
  Globe,
  Heart,
  History,
  Home as HomeIcon,
  Info,
  Search,
  Volume2,
  Mic,
  ArrowLeftRight,
  Copy,
  Trash2,
  Menu,
  X,
  Sparkles,
  Moon,
  Sun,
  ChevronRight,
} from "lucide-react";

import { getWordDefinition } from "./services/dictionaryApi";
import { translateText } from "./services/translationApi";
import { useApp } from "./context/AppContext";

// LANGUAGE DATA

const languages = [
  ["en", "English"],
  ["ar", "Arabic"],
  ["fr", "French"],
  ["es", "Spanish"],
  ["de", "German"],
  ["pt", "Portuguese"],
  ["zh-CN", "Chinese"],
  ["ja", "Japanese"],
  ["ko", "Korean"],
  ["hi", "Hindi"],
  ["yo", "Yoruba"],
  ["ha", "Hausa"],
  ["ig", "Igbo"],
  ["sw", "Swahili"],
  ["tr", "Turkish"],
  ["ru", "Russian"],
  ["it", "Italian"],
];

const languageDetails = [
  { name: "English", code: "en", greeting: "Hello", countries: "United Kingdom, Nigeria, United States", script: "Latin" },
  { name: "Arabic", code: "ar", greeting: "مَرْحَبًا", countries: "Saudi Arabia, Egypt, Morocco", script: "Arabic" },
  { name: "French", code: "fr", greeting: "Bonjour", countries: "France, Senegal, Canada", script: "Latin" },
  { name: "Spanish", code: "es", greeting: "Hola", countries: "Spain, Mexico, Colombia", script: "Latin" },
  { name: "German", code: "de", greeting: "Hallo", countries: "Germany, Austria, Switzerland", script: "Latin" },
  { name: "Portuguese", code: "pt", greeting: "Olá", countries: "Portugal, Brazil, Angola", script: "Latin" },
  { name: "Chinese", code: "zh-CN", greeting: "你好", countries: "China", script: "Chinese characters" },
  { name: "Japanese", code: "ja", greeting: "こんにちは", countries: "Japan", script: "Kanji, Hiragana, Katakana" },
  { name: "Korean", code: "ko", greeting: "안녕하세요", countries: "South Korea, North Korea", script: "Hangul" },
  { name: "Hindi", code: "hi", greeting: "नमस्ते", countries: "India", script: "Devanagari" },
  { name: "Yoruba", code: "yo", greeting: "Ẹ káàbọ̀", countries: "Nigeria, Benin, Togo", script: "Latin" },
  { name: "Hausa", code: "ha", greeting: "Sannu", countries: "Nigeria, Niger, Ghana", script: "Latin and Ajami" },
  { name: "Igbo", code: "ig", greeting: "Ndewo", countries: "Nigeria", script: "Latin" },
  { name: "Swahili", code: "sw", greeting: "Jambo", countries: "Tanzania, Kenya, Uganda", script: "Latin" },
  { name: "Turkish", code: "tr", greeting: "Merhaba", countries: "Türkiye, Cyprus", script: "Latin" },
  { name: "Russian", code: "ru", greeting: "Здравствуйте", countries: "Russia", script: "Cyrillic" },
  { name: "Italian", code: "it", greeting: "Ciao", countries: "Italy, Switzerland, San Marino", script: "Latin" },
];

// SPEECH FUNCTIONS

function speak(text, lang = "en-US") {
  if (!text) return;

  if (!("speechSynthesis" in window)) {
    alert("Speech is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;

  window.speechSynthesis.speak(utterance);
}

function getSpeechLocale(languageCode) {
  const speechLocales = {
    en: "en-US",
    ar: "ar-SA",
    fr: "fr-FR",
    es: "es-ES",
    de: "de-DE",
    pt: "pt-PT",
    "zh-CN": "zh-CN",
    ja: "ja-JP",
    ko: "ko-KR",
    hi: "hi-IN",
    yo: "yo-NG",
    ha: "ha-NG",
    ig: "ig-NG",
    sw: "sw-KE",
    tr: "tr-TR",
    ru: "ru-RU",
    it: "it-IT",
  };

  return speechLocales[languageCode] || languageCode || "en-US";
}

function listenForSpeech(onResult, language = "en-US") {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert(
      "Voice recognition is not supported by this browser. Please use the latest version of Google Chrome or Microsoft Edge."
    );
    return;
  }

  if (!window.isSecureContext) {
    alert(
      "Microphone access requires a secure connection. Open WordVerse using HTTPS or http://localhost."
    );
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = getSpeechLocale(language);
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    console.log("WordVerse voice recognition started.");
  };

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript;

    if (transcript) {
      onResult(transcript);
    } else {
      alert("No speech was recognised. Please try speaking again.");
    }
  };

  recognition.onerror = (event) => {
    console.error("WordVerse voice recognition error:", event.error);

    const errorMessages = {
      "not-allowed":
        "Microphone permission was denied. Allow microphone access in your browser settings, then try again.",
      "service-not-allowed":
        "Your browser or network is blocking the speech recognition service.",
      "no-speech":
        "No speech was detected. Check your microphone and try speaking again.",
      "audio-capture":
        "No microphone was detected. Connect or enable a microphone and try again.",
      network:
        "The speech recognition service could not connect. Check your internet connection and try again.",
      aborted: "Voice recognition was stopped. Please try again.",
      "language-not-supported":
        "Voice recognition does not support this selected language in your browser. Try another language.",
    };

    alert(
      errorMessages[event.error] ||
        `Voice recognition failed (${event.error}). Please check your microphone, browser permissions and internet connection.`
    );
  };

  try {
    recognition.start();
  } catch (error) {
    console.error("Could not start voice recognition:", error);
    alert(
      "Could not start voice recognition. Please wait a moment, check microphone permission, and try again."
    );
  }
}

// NAVIGATION

function Navbar() {
  const [open, setOpen] = useState(false);
  const { darkMode, toggleDarkMode } = useApp();

  const links = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/dictionary", label: "Dictionary", icon: BookOpen },
    { to: "/translator", label: "Translator", icon: Languages },
    { to: "/explore", label: "Explore", icon: Globe },
    { to: "/favorites", label: "Favourites", icon: Heart },
    { to: "/history", label: "History", icon: History },
    { to: "/about", label: "About", icon: Info },
  ];

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-icon">
          <BookOpen size={23} />
        </span>
        WORD<span>VERSE</span>
      </Link>

      <nav className={open ? "nav-links open" : "nav-links"}>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={() => setOpen(false)}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-actions">
        <button
          className="theme-toggle"
          onClick={toggleDarkMode}
          title="Toggle theme"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>

        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

// HOME PAGE

function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            <Sparkles size={15} />
            YOUR WORLD OF WORDS
          </span>

          <h1>
            Discover words.
            <br />
            <span>Connect the world.</span>
          </h1>

          <p>
            Explore meanings, discover languages, and communicate
            confidently with people around the world.
          </p>

          <div className="hero-actions">
            <Link to="/dictionary" className="primary-btn">
              Explore Dictionary <BookOpen size={18} />
            </Link>

            <Link to="/translator" className="secondary-btn">
              Translate Now <Languages size={18} />
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <strong>17+</strong>
              <span>Languages</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>Word Discovery</span>
            </div>
            <div>
              <strong>Free</strong>
              <span>Core Tools</span>
            </div>
          </div>
        </div>

        <div className="hero-art">
          <div className="globe-art">
            <Globe size={115} strokeWidth={1.3} />
          </div>

          <div className="floating-word word-one">Hello</div>
          <div className="floating-word word-two">Hola</div>
          <div className="floating-word word-three">مرحبا</div>
          <div className="floating-word word-four">Bonjour</div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">DISCOVER WORDVERSE</span>
          <h2>Everything words need</h2>
          <p>Powerful tools for learning and communication.</p>
        </div>

        <div className="feature-grid">
          <Feature
            icon={<BookOpen />}
            title="Smart Dictionary"
            description="Discover definitions, pronunciation, examples, synonyms and antonyms."
            to="/dictionary"
          />

          <Feature
            icon={<Languages />}
            title="Global Translator"
            description="Translate text between languages and communicate with the world."
            to="/translator"
          />

          <Feature
            icon={<Globe />}
            title="Explore Languages"
            description="Learn about greetings, writing systems and countries."
            to="/explore"
          />

          <Feature
            icon={<Heart />}
            title="Favourite Words"
            description="Save useful words and revisit them whenever you want."
            to="/favorites"
          />
        </div>
      </section>
    </main>
  );
}

function Feature({ icon, title, description, to }) {
  return (
    <Link to={to} className="feature-card">
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span>
        Explore <ChevronRight size={16} />
      </span>
    </Link>
  );
}

// DICTIONARY PAGE

function Dictionary() {
  const [searchParams] = useSearchParams();
  const [word, setWord] = useState(searchParams.get("word") || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { favorites, saveFavorite, addHistory } = useApp();

  async function handleSearch(event) {
    event?.preventDefault();

    const searchWord = word.trim();

    if (!searchWord) {
      setError("Please enter a word to search.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await getWordDefinition(searchWord);
      setResult(data);
      addHistory(searchWord);
    } catch (err) {
      setError(
        err.message ||
          "Word not found. Please check the spelling and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function playPronunciation() {
    const audio = result?.phonetics?.find((item) => item.audio)?.audio;

    if (audio) {
      const player = new Audio(audio);
      player.play().catch(() => speak(result.word));
    } else {
      speak(result?.word || word);
    }
  }

  const isFavorite = result
    ? favorites.some(
        (item) => item.toLowerCase() === result.word.toLowerCase()
      )
    : false;

  return (
    <PageLayout
      eyebrow="WORD DISCOVERY"
      title="Find the meaning."
      description="Search for a word to explore its definitions, pronunciation, examples and more."
    >
      <form className="search-form dictionary-search" onSubmit={handleSearch}>
        <Search size={21} />

        <input
          value={word}
          onChange={(e) => setWord(e.target.value)}
          placeholder="Enter a word..."
          aria-label="Search for a word"
        />

        <button
          type="button"
          className="voice-search-btn"
          onClick={() => listenForSpeech(setWord, "en")}
          title="Search using your voice"
        >
          <Mic size={19} />
        </button>

        <button type="submit" className="primary-btn" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {loading && (
        <div className="loading-state">
          <div className="loader"></div>
          <p>Finding your word...</p>
        </div>
      )}

      {result && (
        <div className="dictionary-result">
          <div className="word-result-heading">
            <div>
              <span className="result-label">WORD</span>
              <h2>{result.word}</h2>
              <p className="phonetic">
                {result.phonetic || "Pronunciation unavailable"}
              </p>
            </div>

            <div className="word-actions">
              <button
                className="icon-btn"
                onClick={playPronunciation}
                title="Listen to pronunciation"
              >
                <Volume2 />
              </button>

              <button
                className={isFavorite ? "icon-btn active" : "icon-btn"}
                onClick={() => saveFavorite(result.word)}
                title={
                  isFavorite
                    ? "Remove from favourites"
                    : "Save to favourites"
                }
              >
                <Heart fill={isFavorite ? "currentColor" : "none"} />
              </button>
            </div>
          </div>

          {result.origin && (
            <div className="origin-section">
              <h3>Word origin</h3>
              <p>{result.origin}</p>
            </div>
          )}

          <div className="meanings-section">
            <h3>Definitions and meanings</h3>

            {result.meanings?.map((meaning, index) => (
              <article className="meaning-card" key={index}>
                <span className="part-of-speech">
                  {meaning.partOfSpeech}
                </span>

                {meaning.definitions?.map((definition, definitionIndex) => (
                  <div className="definition-item" key={definitionIndex}>
                    <p>
                      <span className="definition-number">
                        {definitionIndex + 1}.
                      </span>{" "}
                      {definition.definition}
                    </p>

                    {definition.example && (
                      <p className="example">
                        Example: "{definition.example}"
                      </p>
                    )}

                    {definition.synonyms?.length > 0 && (
                      <p className="word-related">
                        <strong>Synonyms:</strong>{" "}
                        {definition.synonyms.join(", ")}
                      </p>
                    )}

                    {definition.antonyms?.length > 0 && (
                      <p className="word-related">
                        <strong>Antonyms:</strong>{" "}
                        {definition.antonyms.join(", ")}
                      </p>
                    )}
                  </div>
                ))}
              </article>
            ))}
          </div>
        </div>
      )}
    </PageLayout>
  );
}

// TRANSLATOR PAGE

function Translator() {
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("fr");
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleTranslate() {
    if (!text.trim()) {
      setError("Please enter some text to translate.");
      setTranslated("");
      return;
    }

    if (source === target) {
      setError("Please select two different languages.");
      return;
    }

    setLoading(true);
    setError("");
    setTranslated("");

    try {
      const result = await translateText(text, source, target);
      setTranslated(result);
    } catch (err) {
      setError(
        err.message || "Translation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function swapLanguages() {
    setSource(target);
    setTarget(source);
    setText(translated);
    setTranslated(text);
  }

  async function copyTranslation() {
    if (!translated) return;

    try {
      await navigator.clipboard.writeText(translated);
      alert("Translation copied!");
    } catch {
      alert("Could not copy. Please select and copy the text manually.");
    }
  }

  return (
    <PageLayout
      eyebrow="GLOBAL COMMUNICATION"
      title="Break language barriers."
      description="Translate text between languages and communicate with the world."
    >
      <div className="translator-card">
        <div className="language-bar">
          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            {languages.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>

          <button
            className="swap-btn"
            onClick={swapLanguages}
            title="Swap languages"
          >
            <ArrowLeftRight />
          </button>

          <select
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          >
            {languages.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="translation-columns">
          <div className="translation-panel">
            <div className="panel-heading">SOURCE TEXT</div>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to translate..."
              maxLength={5000}
            />

            <div className="panel-actions">
              <button onClick={() => listenForSpeech(setText, source)}>
                <Mic size={16} /> Voice input
              </button>

              <button onClick={() => speak(text)}>
                <Volume2 size={16} /> Listen
              </button>

              <button onClick={() => setText("")}>
                <Trash2 size={16} /> Clear
              </button>
            </div>
          </div>

          <div className="translation-panel output-panel">
            <div className="panel-heading">TRANSLATION</div>

            <textarea
              value={translated}
              readOnly
              placeholder="Your translation will appear here..."
            />

            <div className="panel-actions">
              <button onClick={copyTranslation}>
                <Copy size={16} /> Copy
              </button>

              <button onClick={() => speak(translated)}>
                <Volume2 size={16} /> Listen
              </button>
            </div>
          </div>
        </div>

        {error && <p className="error-message">{error}</p>}

        <button
          className="primary-btn translate-btn"
          onClick={handleTranslate}
          disabled={loading}
        >
          {loading ? "Translating..." : "Translate Text"}
          <Languages size={18} />
        </button>

        <p className="api-note">
          Translation availability depends on the selected languages and
          translation provider.
        </p>
      </div>
    </PageLayout>
  );
}

// EXPLORE LANGUAGES PAGE

function ExploreLanguages() {
  const [search, setSearch] = useState("");

  const filtered = languageDetails.filter((language) =>
    language.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageLayout
      eyebrow="DISCOVER THE WORLD"
      title="Explore languages."
      description="Discover greetings, writing systems and countries around the world."
    >
      <div className="search-form explore-search">
        <Search size={20} />

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search languages..."
        />
      </div>

      <div className="language-grid">
        {filtered.map((language) => (
          <article className="language-card" key={language.code}>
            <div className="language-card-icon">
              <Globe />
            </div>

            <h3>{language.name}</h3>

            <p className="greeting">{language.greeting}</p>

            <p>
              <strong>Countries:</strong> {language.countries}
            </p>

            <p>
              <strong>Writing system:</strong> {language.script}
            </p>

            <button
              className="text-btn"
              onClick={() => speak(language.greeting, language.code)}
            >
              <Volume2 size={16} /> Hear greeting
            </button>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState message="No matching languages found." />
      )}
    </PageLayout>
  );
}

// FAVOURITES PAGE

function Favorites() {
  const { favorites, saveFavorite } = useApp();

  return (
    <PageLayout
      eyebrow="YOUR COLLECTION"
      title="Favourite words."
      description="Your personal collection of saved words."
    >
      {favorites.length === 0 ? (
        <EmptyState message="You haven't saved any favourite words yet." />
      ) : (
        <div className="simple-list">
          {favorites.map((word) => (
            <div className="list-item" key={word}>
              <Link to={`/dictionary?word=${encodeURIComponent(word)}`}>
                <BookOpen size={17} /> {word}
              </Link>

              <button
                className="icon-btn"
                onClick={() => saveFavorite(word)}
                title="Remove favourite"
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}

// HISTORY PAGE

function HistoryPage() {
  const { history } = useApp();

  return (
    <PageLayout
      eyebrow="RECENT ACTIVITY"
      title="Search history."
      description="Quickly revisit the words you have searched."
    >
      {history.length === 0 ? (
        <EmptyState message="Your search history will appear here." />
      ) : (
        <div className="simple-list">
          {history.map((word, index) => (
            <div className="list-item" key={`${word}-${index}`}>
              <Link to={`/dictionary?word=${encodeURIComponent(word)}`}>
                <History size={17} /> {word}
              </Link>

              <span className="history-label">Recently searched</span>
            </div>
          ))}
        </div>
      )}
    </PageLayout>
  );
}

// ABOUT PAGE

function About() {
  return (
    <PageLayout
      eyebrow="ABOUT WORDVERSE"
      title="Words bring the world together."
      description="A platform for discovering words, learning languages and connecting with people."
    >
      <div className="about-card">
        <h2>Our Mission</h2>

        <p>
          WordVerse aims to make language discovery easier by bringing
          dictionary tools, translation and language exploration together.
        </p>

        <h2>Our Features</h2>

        <ul>
          <li>Dictionary search powered by Free Dictionary API.</li>
          <li>Translation powered by MyMemory.</li>
          <li>Browser-based voice recognition.</li>
          <li>Text-to-speech pronunciation.</li>
          <li>Favourite words and search history.</li>
          <li>Language exploration.</li>
          <li>Light and dark themes.</li>
        </ul>

        <h2>Our Vision</h2>

        <p>
          To make discovering and understanding languages accessible to
          everyone, wherever they are in the world.
        </p>
      </div>
    </PageLayout>
  );
}

// REUSABLE COMPONENTS

function PageLayout({ eyebrow, title, description, children }) {
  return (
    <main className="page-container">
      <div className="page-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      {children}
    </main>
  );
}

function EmptyState({ message }) {
  return (
    <div className="empty-state">
      <BookOpen size={38} />

      <p>{message}</p>

      <Link to="/dictionary" className="primary-btn">
        Find a word
      </Link>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <Link to="/" className="brand">
        <span className="brand-icon">
          <BookOpen size={21} />
        </span>
        WORD<span>VERSE</span>
      </Link>

      <p>Your world of words. Discover, learn and connect.</p>

      <div className="footer-links">
        <Link to="/dictionary">Dictionary</Link>
        <Link to="/translator">Translator</Link>
        <Link to="/explore">Explore</Link>
        <Link to="/about">About</Link>
      </div>

      <small>
        © {new Date().getFullYear()} WordVerse. All rights reserved.
      </small>
    </footer>
  );
}

// MAIN APPLICATION

export default function App() {
  const { darkMode } = useApp();

  return (
    <div className={darkMode ? "app dark-theme" : "app"}>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dictionary" element={<Dictionary />} />
        <Route path="/translator" element={<Translator />} />
        <Route path="/explore" element={<ExploreLanguages />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/about" element={<About />} />

        <Route
          path="*"
          element={
            <PageLayout
              eyebrow="404 ERROR"
              title="Page not found."
              description="The page you are looking for does not exist."
            >
              <Link to="/" className="primary-btn">
                Return Home
              </Link>
            </PageLayout>
          }
        />
      </Routes>

      <Footer />
    </div>
  );
}
