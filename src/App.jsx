import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import emailjs from "@emailjs/browser";
import confetti from "canvas-confetti";
import { audio } from "./utils/AudioSystem";
import BackgroundParticles from "./components/BackgroundParticles";
import HeartCursorTrail from "./components/HeartCursorTrail";

import HeaderActions from "./components/HeaderActions";
import NameEntry from "./components/NameEntry";
import ProposalStep from "./components/ProposalStep";
import DateStep from "./components/DateStep";
import MealStep from "./components/MealStep";
import CelebrationStep from "./components/CelebrationStep";

export default function App() {
  // --- Personalized Name Loading ---
  const [name, setName] = useState(() => {
    const queryName = new URLSearchParams(window.location.search).get("name");
    const storedName = queryName || localStorage.getItem("proposal_name") || "Anibel";
    // Correct the earlier misspelling, including names already saved in the browser.
    return storedName.trim().toLowerCase() === "anibal" ? "Anibel" : storedName;
  });

  // --- Step Loading ---
  const [step, setStep] = useState(() => {
    const savedStep = localStorage.getItem("proposal_step");
    if (savedStep) return parseInt(savedStep, 10);
    return 1;
  });

  // --- Form & Selections State ---
  const [selectedDate, setSelectedDate] = useState(() => {
    const saved = localStorage.getItem("proposal_date");
    return saved ? new Date(saved) : null;
  });
  const [selectedTime, setSelectedTime] = useState(() => {
    return localStorage.getItem("proposal_time") || "";
  });
  const [selectedMeal, setSelectedMeal] = useState(() => {
    return localStorage.getItem("proposal_meal") || "";
  });
  const [customMealText, setCustomMealText] = useState(() => {
    return localStorage.getItem("proposal_custom_meal") || "";
  });
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSendError, setEmailSendError] = useState("");


  // --- UI & Controls State ---
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("proposal_theme") || "dark";
  });
  const [musicPlaying, setMusicPlaying] = useState(false);
  const musicStoppedByUser = useRef(false);
  const [enteredName, setEnteredName] = useState("");

  // --- Growing Yes / Shrinking No Button State ---
  const [noClickCount, setNoClickCount] = useState(0);

  const tooltips = [
    "Are you sure? 😏",
    "Try again 😆",
    "Not so fast ❤️",
    "I think you meant 'yes' 😄",
    "No is not an option! 😜",
    "Think carefully... 🥺",
    "Error: parameter disabled! 🚫",
    "Just click 'yes'! 💖",
    "Nice try! 😂",
    "Pretty please? 🥺",
  ];

  const tooltipText =
    noClickCount > 0 ? tooltips[(noClickCount - 1) % tooltips.length] : "";

  // --- Countdown Timer State ---
  const [countdown, setCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  // --- Preloader States ---
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingText, setLoadingText] = useState("Magic is brewing... ✨");

  // --- Preloader Progress Timer ---
  useEffect(() => {
    if (loadingProgress < 100) {
      const timer = setTimeout(() => {
        setLoadingProgress((prev) => {
          const next = prev + Math.floor(Math.random() * 8) + 2; // Increment by 2-10%
          const capped = Math.min(next, 100);
          
          if (capped < 25) {
            setLoadingText("Magic is brewing... ✨");
          } else if (capped < 50) {
            setLoadingText("Stars are aligning... 🌟");
          } else if (capped < 75) {
            setLoadingText("Hearts are preparing... 💖");
          } else if (capped < 100) {
            setLoadingText("Love is pouring... ❤️");
          } else {
            setLoadingText("Ready! 💕");
          }
          return capped;
        });
      }, 70);
      return () => clearTimeout(timer);
    } else {
      const fadeTimer = setTimeout(() => {
        setLoading(false);
      }, 600);
      return () => clearTimeout(fadeTimer);
    }
  }, [loadingProgress]);

  // --- Sync State to LocalStorage ---
  useEffect(() => {
    localStorage.setItem("proposal_name", name);
    localStorage.setItem("proposal_step", step.toString());
    if (selectedDate)
      localStorage.setItem("proposal_date", selectedDate.toISOString());
    localStorage.setItem("proposal_time", selectedTime);
    localStorage.setItem("proposal_meal", selectedMeal);
    localStorage.setItem("proposal_custom_meal", customMealText);
  }, [name, step, selectedDate, selectedTime, selectedMeal, customMealText]);

  // --- Apply Theme Class ---
  useEffect(() => {
    localStorage.setItem("proposal_theme", theme);
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // --- Celebrate Loop for Celebration Screen (Step 4) ---
  useEffect(() => {
    let interval;
    if (step === 4) {
      audio.playSuccess();
      const end = Date.now() + 1000;

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      interval = setInterval(() => {
        if (Date.now() > end) {
          confetti({
            particleCount: 5,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ["#f43f5e", "#ec4899", "#d946ef"],
          });
          confetti({
            particleCount: 5,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ["#f43f5e", "#ec4899", "#d946ef"],
          });
        }
      }, 250);
    }
    return () => clearInterval(interval);
  }, [step]);

  // --- Countdown Calculator ---
  useEffect(() => {
    if (step !== 4 || !selectedDate) return;

    const updateCountdown = () => {
      const target = new Date(selectedDate);
      if (selectedTime) {
        const [hours, minutes] = selectedTime.split(":").map(Number);
        target.setHours(hours, minutes, 0, 0);
      } else {
        target.setHours(19, 0, 0, 0);
      }

      const diff = target.getTime() - Date.now();

      if (diff <= 0) {
        setCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isPast: true,
        });
      } else {
        setCountdown({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60),
          isPast: false,
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [step, selectedDate, selectedTime]);

  // --- Audio Functions ---
  // Background theme song: "In My Feelings" by Drake, played through the
  // official YouTube embed below. Browsers block autoplay with sound, so the
  // closest possible is starting it on the first tap/keypress anywhere on the
  // page. The header music button can stop it, and once stopped by hand it
  // will not restart on its own.
  const handleMusicToggle = () => {
    musicStoppedByUser.current = musicPlaying;
    setMusicPlaying((playing) => !playing);
  };

  const startMusicOnFirstInteraction = (event) => {
    if (musicPlaying || musicStoppedByUser.current) return;
    if (event.target.closest?.('[aria-label="Toggle background music"]')) return;
    setMusicPlaying(true);
  };

  const handleBtnClick = () => {
    audio.playClick();
  };

  // --- No Button Click Logic (Stay in Place, Grow Yes & Shrink No) ---
  const handleNoClick = () => {
    audio.playNoHover();
    setNoClickCount((prev) => prev + 1);
  };

  // --- Step 1: Proposal Yes Click ---
  const handleProposalAccept = () => {
    audio.playSuccess();
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
    });
    setStep(2);
  };

  // --- Step 2: Date Selection Validation & Submit ---
  const handleDateContinue = () => {
    if (!selectedDate || !selectedTime) return;
    audio.playClick();
    setStep(3);
  };

  const getMealLabel = (mealType) => {
    if (mealType === "pizza") return "Pizza 🍕";
    if (mealType === "burger") return "Burgers 🍔";
    if (mealType === "pasta") return "Pasta 🍝";
    if (mealType === "sushi") return "Sushi 🍣";
    if (mealType === "dessert") return "Coffee & Desserts ☕🍰";
    return customMealText.trim() || "Custom Meal";
  };

  const sendMealSelectionEmail = async (mealType = selectedMeal) => {
    const mealLabel = getMealLabel(mealType);
   
    try {
      setIsSendingEmail(true);
      setEmailSendError("");

      const message = await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name: name || "Unknown",
          meal: mealLabel,
          date: selectedDate ? selectedDate.toLocaleDateString() : "TBD",
          time: selectedTime || "TBD",
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      );
      console.log(message)
      return true;
    } catch (error) {
      console.error("Meal email send failed:", error);
      setEmailSendError(error.message || "Unable to send email.");
      return false;
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handleMealSelect = async (mealType) => {
    setSelectedMeal(mealType);
    await sendMealSelectionEmail(mealType);
  };

  // --- Step 3: Meal Selection Validation & Submit ---
  const handleMealContinue = () => {
    if (!selectedMeal) return;
    if (selectedMeal === "custom" && !customMealText.trim()) return;

    audio.playClick();
    setStep(4);
  };

  // --- Display Meal Icon based on type ---
  const getMealEmoji = (type) => {
    switch (type) {
      case "pizza":
        return "🍕";
      case "burger":
        return "🍔";
      case "pasta":
        return "🍝";
      case "sushi":
        return "🍣";
      case "dessert":
        return "☕🍰";
      default:
        return "🍽️";
    }
  };

  const getMealTitle = (type) => {
    switch (type) {
      case "pizza":
        return "Pizza Date";
      case "burger":
        return "Burger Joint";
      case "pasta":
        return "Fancy Italian";
      case "sushi":
        return "Sushi Bar";
      case "dessert":
        return "Coffee & Dessert";
      case "custom":
        return "Something Else";
      default:
        return "Gourmet meal";
    }
  };

  return (
    <div
      className="min-h-screen radial-bg text-gray-800 dark:text-gray-100 flex flex-col justify-between relative overflow-hidden transition-colors duration-500 font-sans"
      onPointerDown={startMusicOnFirstInteraction}
      onKeyDown={startMusicOnFirstInteraction}
    >
      <BackgroundParticles />
      <HeartCursorTrail />

      {/* --- PRELOADER --- */}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="fixed inset-0 z-50 radial-bg flex flex-col items-center justify-center text-gray-800 dark:text-gray-100"
          >
            <BackgroundParticles />
            <div className="z-10 flex flex-col items-center text-center px-4">
              {/* Pulsing Heart */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  filter: [
                    "drop-shadow(0 0 10px rgba(244, 63, 94, 0.3))",
                    "drop-shadow(0 0 25px rgba(244, 63, 94, 0.6))",
                    "drop-shadow(0 0 10px rgba(244, 63, 94, 0.3))",
                  ],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="text-6xl sm:text-7xl mb-8 select-none"
              >
                ❤️
              </motion.div>

              {/* Loading Progress */}
              <h2 className="text-4xl font-extrabold font-serif mb-2 tracking-wide text-rose-500">
                {loadingProgress}%
              </h2>

              {/* Loading Bar */}
              <div className="w-48 sm:w-60 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mb-4 border border-rose-500/10 shadow-inner">
                <motion.div
                  className="h-full bg-gradient-to-r from-rose-400 via-pink-500 to-purple-500"
                  initial={{ width: "0%" }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>

              {/* Status Text */}
              <motion.p
                key={loadingText}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-sm font-semibold text-gray-500 dark:text-gray-400 min-h-[20px]"
              >
                {loadingText}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <HeaderActions
        theme={theme}
        setTheme={setTheme}
        musicPlaying={musicPlaying}
        handleMusicToggle={handleMusicToggle}
        handleBtnClick={handleBtnClick}
      />

      <main className="flex-grow flex items-center justify-center p-4 z-10">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <ProposalStep
              name={name}
              handleProposalAccept={handleProposalAccept}
              noClickCount={noClickCount}
              handleNoClick={handleNoClick}
              tooltipText={tooltipText}
            />
          )}

          {step === 2 && (
            <DateStep
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              selectedTime={selectedTime}
              setSelectedTime={setSelectedTime}
              handleDateContinue={handleDateContinue}
              handleBtnClick={handleBtnClick}
            />
          )}

          {step === 3 && (
            <MealStep
              selectedMeal={selectedMeal}
              setSelectedMeal={setSelectedMeal}
              customMealText={customMealText}
              setCustomMealText={setCustomMealText}
              handleMealSelect={handleMealSelect}
              handleMealContinue={handleMealContinue}
              handleBtnClick={handleBtnClick}
              getMealTitle={getMealTitle}
              isSendingEmail={isSendingEmail}
              emailSendError={emailSendError}
            />
          )}

          {step === 4 && (
            <CelebrationStep
              countdown={countdown}
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              selectedMeal={selectedMeal}
              customMealText={customMealText}
              getMealEmoji={getMealEmoji}
              getMealTitle={getMealTitle}
            />
          )}
        </AnimatePresence>
      </main>

      {musicPlaying && (
        <div className="fixed bottom-4 right-4 z-40 w-44 sm:w-56 overflow-hidden rounded-2xl shadow-2xl shadow-rose-500/30 ring-1 ring-rose-500/30">
          <iframe
            className="aspect-video w-full"
            src="https://www.youtube.com/embed/SD1tkI5-3dI?autoplay=1&loop=1&playlist=SD1tkI5-3dI&rel=0&playsinline=1"
            title="In My Feelings - Drake"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      <footer className="w-full py-4 text-center text-[10px] text-gray-400 dark:text-gray-600 z-10 pointer-events-none select-none">
        Developed with love for romantic couples • Design: Glassmorphism and Framer Motion
      </footer>
    </div>
  );
}
