"use client";

import React, { useState, useEffect } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar, LANGUAGE_MAP } from "@/components/Navbar";
import { useAuth } from "@/context/auth";
import { 
  ArrowLeft, 
  Volume2, 
  CheckCircle, 
  XCircle, 
  Award, 
  BookOpen, 
  HelpCircle,
  RotateCw,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

interface VocabItem {
  id: string;
  word: string;
  translation: string;
  example: string;
  exampleTranslation: string;
}

// Vocab dataset mapped by: language -> category -> items
const VOCAB_DATA: Record<string, Record<string, VocabItem[]>> = {
  es: {
    greetings: [
      { id: "es_g_1", word: "Hola", translation: "Hello", example: "Hola, ¿cómo estás?", exampleTranslation: "Hello, how are you?" },
      { id: "es_g_2", word: "Buenos días", translation: "Good morning", example: "Buenos días, mi amigo.", exampleTranslation: "Good morning, my friend." },
      { id: "es_g_3", word: "Adiós", translation: "Goodbye", example: "Adiós, nos vemos mañana.", exampleTranslation: "Goodbye, see you tomorrow." },
      { id: "es_g_4", word: "Por favor", translation: "Please", example: "Un café, por favor.", exampleTranslation: "A coffee, please." },
      { id: "es_g_5", word: "Gracias", translation: "Thank you", example: "Muchas gracias por la comida.", exampleTranslation: "Thank you very much for the food." }
    ],
    travel: [
      { id: "es_t_1", word: "El aeropuerto", translation: "The airport", example: "¿Dónde está el aeropuerto?", exampleTranslation: "Where is the airport?" },
      { id: "es_t_2", word: "El boleto", translation: "The ticket", example: "Necesito comprar un boleto de tren.", exampleTranslation: "I need to buy a train ticket." },
      { id: "es_t_3", word: "El hotel", translation: "The hotel", example: "Tenemos una reserva en el hotel.", exampleTranslation: "We have a reservation at the hotel." },
      { id: "es_t_4", word: "La playa", translation: "The beach", example: "Vamos a caminar por la playa.", exampleTranslation: "Let's walk along the beach." },
      { id: "es_t_5", word: "El mapa", translation: "The map", example: "¿Puedes mirar el mapa, por favor?", exampleTranslation: "Can you look at the map, please?" }
    ],
    food: [
      { id: "es_f_1", word: "La manzana", translation: "The apple", example: "Me gusta comer una manzana roja.", exampleTranslation: "I like to eat a red apple." },
      { id: "es_f_2", word: "El agua", translation: "The water", example: "Por favor, dame un vaso de agua.", exampleTranslation: "Please, give me a glass of water." },
      { id: "es_f_3", word: "El desayuno", translation: "The breakfast", example: "El desayuno es la comida más importante.", exampleTranslation: "Breakfast is the most important meal." },
      { id: "es_f_4", word: "La cuenta", translation: "The bill", example: "Mesero, la cuenta por favor.", exampleTranslation: "Waiter, the bill please." },
      { id: "es_f_5", word: "Delicioso", translation: "Delicious", example: "Este taco está delicioso.", exampleTranslation: "This taco is delicious." }
    ]
  },
  fr: {
    greetings: [
      { id: "fr_g_1", word: "Bonjour", translation: "Hello / Good morning", example: "Bonjour, comment ça va ?", exampleTranslation: "Hello, how is it going?" },
      { id: "fr_g_2", word: "S'il vous plaît", translation: "Please (formal)", example: "Un croissant, s'il vous plaît.", exampleTranslation: "A croissant, please." },
      { id: "fr_g_3", word: "Merci", translation: "Thank you", example: "Merci beaucoup pour votre aide.", exampleTranslation: "Thank you very much for your help." },
      { id: "fr_g_4", word: "Au revoir", translation: "Goodbye", example: "Au revoir, à bientôt !", exampleTranslation: "Goodbye, see you soon!" },
      { id: "fr_g_5", word: "Enchanté", translation: "Nice to meet you", example: "Enchanté de vous rencontrer.", exampleTranslation: "Nice to meet you." }
    ],
    travel: [
      { id: "fr_t_1", word: "La gare", translation: "The train station", example: "Où se trouve la gare ?", exampleTranslation: "Where is the train station?" },
      { id: "fr_t_2", word: "Le passeport", translation: "The passport", example: "N'oubliez pas votre passeport.", exampleTranslation: "Do not forget your passport." },
      { id: "fr_t_3", word: "L'hôtel", translation: "The hotel", example: "L'hôtel est près de la Tour Eiffel.", exampleTranslation: "The hotel is near the Eiffel Tower." },
      { id: "fr_t_4", word: "Le billet", translation: "The ticket", example: "J'ai perdu mon billet de métro.", exampleTranslation: "I lost my metro ticket." },
      { id: "fr_t_5", word: "La voiture", translation: "The car", example: "Nous louons une voiture pour le week-end.", exampleTranslation: "We are renting a car for the weekend." }
    ],
    food: [
      { id: "fr_f_1", word: "Le pain", translation: "The bread", example: "J'achète du pain frais tous les jours.", exampleTranslation: "I buy fresh bread every day." },
      { id: "fr_f_2", word: "Le fromage", translation: "The cheese", example: "La France est célèbre pour le fromage.", exampleTranslation: "France is famous for cheese." },
      { id: "fr_f_3", word: "Le café", translation: "The coffee", example: "Je prends un café le matin.", exampleTranslation: "I have a coffee in the morning." },
      { id: "fr_f_4", word: "L'addition", translation: "The bill", example: "L'addition, s'il vous plaît, monsieur.", exampleTranslation: "The bill, please, sir." },
      { id: "fr_f_5", word: "Délicieux", translation: "Delicious", example: "Ce repas est absolument délicieux !", exampleTranslation: "This meal is absolutely delicious!" }
    ]
  },
  de: {
    greetings: [
      { id: "de_g_1", word: "Hallo", translation: "Hello", example: "Hallo, wie geht es dir?", exampleTranslation: "Hello, how are you?" },
      { id: "de_g_2", word: "Bitte", translation: "Please / You're welcome", example: "Ein Bier, bitte.", exampleTranslation: "A beer, please." },
      { id: "de_g_3", word: "Danke", translation: "Thank you", example: "Vielen Danke für das Geschenk.", exampleTranslation: "Thank you very much for the gift." },
      { id: "de_g_4", word: "Tschüss", translation: "Goodbye", example: "Tschüss, bis morgen!", exampleTranslation: "Goodbye, see you tomorrow!" },
      { id: "de_g_5", word: "Guten Morgen", translation: "Good morning", example: "Guten Morgen, Familie!", exampleTranslation: "Good morning, family!" }
    ],
    travel: [
      { id: "de_t_1", word: "Der Bahnhof", translation: "The train station", example: "Wo ist der Bahnhof?", exampleTranslation: "Where is the train station?" },
      { id: "de_t_2", word: "Das Ticket", translation: "The ticket", example: "Ich muss mein Ticket entwerten.", exampleTranslation: "I need to validate my ticket." },
      { id: "de_t_3", word: "Das Hotel", translation: "The hotel", example: "Das Hotel hat ein großes Zimmer.", exampleTranslation: "The hotel has a large room." },
      { id: "de_t_4", word: "Die Straße", translation: "The street", example: "Diese Straße führt zum Park.", exampleTranslation: "This street leads to the park." },
      { id: "de_t_5", word: "Die Reise", translation: "The trip / journey", example: "Gute Reise nach Deutschland!", exampleTranslation: "Have a good trip to Germany!" }
    ],
    food: [
      { id: "de_f_1", word: "Der Apfel", translation: "The apple", example: "Der Apfel schmeckt süß.", exampleTranslation: "The apple tastes sweet." },
      { id: "de_f_2", word: "Das Wasser", translation: "The water", example: "Ein Glas Wasser mit Kohlensäure, bitte.", exampleTranslation: "A glass of sparkling water, please." },
      { id: "de_f_3", word: "Das Frühstück", translation: "The breakfast", example: "Wir essen Müsli zum Frühstück.", exampleTranslation: "We eat muesli for breakfast." },
      { id: "de_f_4", word: "Die Rechnung", translation: "The bill", example: "Zahlen, bitte. Die Rechnung, bitte.", exampleTranslation: "To pay, please. The bill, please." },
      { id: "de_f_5", word: "Lecker", translation: "Tasty / Delicious", example: "Die Wurst ist sehr lecker.", exampleTranslation: "The sausage is very tasty." }
    ]
  },
  ja: {
    greetings: [
      { id: "ja_g_1", word: "こんにちは (Konnichiwa)", translation: "Hello", example: "こんにちは、お元気ですか？", exampleTranslation: "Hello, how are you?" },
      { id: "ja_g_2", word: "ありがとう (Arigatou)", translation: "Thank you", example: "手伝ってくれてありがとう。", exampleTranslation: "Thank you for helping me." },
      { id: "ja_g_3", word: "さようなら (Sayounara)", translation: "Goodbye", example: "さようなら、また会いましょう。", exampleTranslation: "Goodbye, let's meet again." },
      { id: "ja_g_4", word: "お願いします (Onegaishimasu)", translation: "Please", example: "お水を一杯お願いします。", exampleTranslation: "A glass of water, please." },
      { id: "ja_g_5", word: "はじめまして (Hajimemashite)", translation: "Nice to meet you", example: "はじめまして、ケンです。", exampleTranslation: "Nice to meet you, I'm Ken." }
    ],
    travel: [
      { id: "ja_t_1", word: "空港 (Kuukou)", translation: "Airport", example: "空港はどこにありますか？", exampleTranslation: "Where is the airport?" },
      { id: "ja_t_2", word: "切符 (Kippu)", translation: "Ticket", example: "電車の切符を買いました。", exampleTranslation: "I bought a train ticket." },
      { id: "ja_t_3", word: "ホテル (Hoteru)", translation: "Hotel", example: "駅の近くのホテルを予約しました。", exampleTranslation: "I booked a hotel near the station." },
      { id: "ja_t_4", word: "地図 (Chizu)", translation: "Map", example: "スマホで地図を確認します。", exampleTranslation: "I'll check the map on my smartphone." },
      { id: "ja_t_5", word: "駅 (Eki)", translation: "Station", example: "ここから一番近い駅はどこですか？", exampleTranslation: "Where is the nearest station from here?" }
    ],
    food: [
      { id: "ja_f_1", word: "りんご (Ringo)", translation: "Apple", example: "赤いりんごを食べました。", exampleTranslation: "I ate a red apple." },
      { id: "ja_f_2", word: "水 (Mizu)", translation: "Water", example: "冷たい水が飲みたいです。", exampleTranslation: "I want to drink cold water." },
      { id: "ja_f_3", word: "朝ご飯 (Asagohan)", translation: "Breakfast", example: "朝ご飯に焼き魚を食べました。", exampleTranslation: "I ate grilled fish for breakfast." },
      { id: "ja_f_4", word: "お会計 (Okaikei)", translation: "The bill", example: "すみません、お会計をお願いします。", exampleTranslation: "Excuse me, the bill please." },
      { id: "ja_f_5", word: "美味しい (Oishii)", translation: "Delicious / Tasty", example: "この寿司はとても美味しいです。", exampleTranslation: "This sushi is very delicious." }
    ]
  }
};

const CATEGORIES = [
  { id: "greetings", name: "Greetings & Basics", emoji: "👋", desc: "Essential words for starting dialogues." },
  { id: "travel", name: "Travel & Directions", emoji: "✈️", desc: "Navigate train stations, hotels, and maps." },
  { id: "food", name: "Food & Dining", emoji: "🍕", desc: "Order delicacies and ask for bills." }
];

export default function VocabularyPage() {
  const { profile, updateProfileData } = useAuth();
  
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mode, setMode] = useState<"deck" | "quiz" | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  // Quiz states
  const [quizQuestions, setQuizQuestions] = useState<{
    vocab: VocabItem;
    options: string[];
    correctAnswer: string;
    userAnswer: string | null;
    isCorrect: boolean | null;
    type: "options" | "type";
  }[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [quizFeedback, setQuizFeedback] = useState<"correct" | "incorrect" | null>(null);

  if (!profile) return null;

  const currentLanguage = profile.targetLanguage;
  const vocabList = selectedCategory ? (VOCAB_DATA[currentLanguage]?.[selectedCategory] || []) : [];

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setMode("deck");
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const handleSpeech = (word: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Text-to-speech is not supported on this browser.");
      return;
    }
    
    // Clean pronunciation by stripping romaji helper in Japanese
    const cleanWord = word.split(" (")[0];

    const utterance = new SpeechSynthesisUtterance(cleanWord);
    
    const langVoiceMap: Record<string, string> = {
      es: "es-ES",
      fr: "fr-FR",
      de: "de-DE",
      ja: "ja-JP"
    };

    utterance.lang = langVoiceMap[currentLanguage] || "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const handleMarkAsLearned = async (item: VocabItem) => {
    if (!profile) return;
    const learned = profile.wordsLearned || [];
    if (!learned.includes(item.id)) {
      const updatedList = [...learned, item.id];
      await updateProfileData({
        wordsLearned: updatedList,
        xp: profile.xp + 2 // award 2 XP for studying a card
      });
    }
  };

  const startQuiz = () => {
    if (vocabList.length === 0) return;
    
    const questions = vocabList.map((item, idx) => {
      // Pick options
      const incorrectPool = vocabList.filter(v => v.id !== item.id).map(v => v.translation);
      // Shuffle options
      const shuffledOptions = [item.translation];
      while (shuffledOptions.length < Math.min(3, vocabList.length) && incorrectPool.length > 0) {
        const randIdx = Math.floor(Math.random() * incorrectPool.length);
        const choice = incorrectPool.splice(randIdx, 1)[0];
        if (!shuffledOptions.includes(choice)) {
          shuffledOptions.push(choice);
        }
      }
      shuffledOptions.sort(() => Math.random() - 0.5);

      // Quiz mode alternates: index 2 and 4 are typing questions, others are multiple choices
      const qType = idx % 2 === 0 ? "options" : "type";

      return {
        vocab: item,
        options: shuffledOptions,
        correctAnswer: qType === "options" ? item.translation : item.translation.toLowerCase().trim(),
        userAnswer: null,
        isCorrect: null,
        type: qType as "options" | "type"
      };
    });

    setQuizQuestions(questions);
    setCurrentQuizIndex(0);
    setQuizFinished(false);
    setQuizScore(0);
    setTypedAnswer("");
    setQuizFeedback(null);
    setMode("quiz");
  };

  const handleAnswerSubmit = (optionVal?: string) => {
    const currentQ = quizQuestions[currentQuizIndex];
    if (currentQ.userAnswer !== null) return; // already answered

    let ans = "";
    if (currentQ.type === "options" && optionVal) {
      ans = optionVal;
    } else if (currentQ.type === "type") {
      ans = typedAnswer.toLowerCase().trim();
    }

    const isCorrect = currentQ.type === "options" 
      ? ans === currentQ.correctAnswer 
      : ans === currentQ.correctAnswer;

    const updatedQ = {
      ...currentQ,
      userAnswer: ans,
      isCorrect
    };

    const newQuizQ = [...quizQuestions];
    newQuizQ[currentQuizIndex] = updatedQ;
    setQuizQuestions(newQuizQ);

    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      setQuizFeedback("correct");
    } else {
      setQuizFeedback("incorrect");
    }
  };

  const handleNextQuiz = () => {
    setQuizFeedback(null);
    setTypedAnswer("");

    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      // Quiz completed! Award XP
      const baseXP = 10;
      const bonusXP = quizScore * 2;
      const totalXPClaimed = baseXP + bonusXP;
      
      updateProfileData({
        xp: profile.xp + totalXPClaimed
      });
      
      setQuizFinished(true);
    }
  };

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-zinc-950 font-sans text-zinc-100 pb-20 md:pb-0">
        <Navbar />

        <main className="flex-1 md:pl-64 min-h-screen relative">
          {/* Gradients */}
          <div className="absolute top-0 right-0 h-[350px] w-[350px] rounded-full bg-violet-600/5 blur-[120px] pointer-events-none z-0" />
          <div className="absolute bottom-10 left-10 h-[300px] w-[300px] rounded-full bg-teal-500/5 blur-[100px] pointer-events-none z-0" />

          <div className="relative max-w-4xl mx-auto p-6 md:p-10 z-10 pt-20 md:pt-10">
            
            {/* 1. Category Selection View */}
            {selectedCategory === null && (
              <div className="space-y-8">
                <div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                    <BookOpen className="h-8 w-8 text-violet-400" />
                    Vocabulary Center
                  </h1>
                  <p className="text-sm text-zinc-400 mt-2">
                    Select a topic to start reviewing flashcards and unlocking vocabulary in your target language.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => handleSelectCategory(cat.id)}
                      className="group text-left rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 hover:bg-zinc-900/60 hover:border-violet-500/30 transition-all duration-200 shadow-xl"
                    >
                      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform w-fit">
                        {cat.emoji}
                      </div>
                      <h3 className="font-bold text-white group-hover:text-violet-400 transition-colors text-base">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                        {cat.desc}
                      </p>
                      <div className="mt-4 flex items-center gap-1.5 text-[11px] font-bold text-violet-400 opacity-80 group-hover:opacity-100 transition-opacity">
                        <span>Open Deck</span>
                        <ChevronRight className="h-3 w-3" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Flashcard deck review mode */}
            {selectedCategory !== null && mode === "deck" && (
              <div className="space-y-6">
                
                {/* Back Link */}
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Categories
                </button>

                <div className="flex items-center justify-between border-b border-zinc-800/40 pb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {CATEGORIES.find(c => c.id === selectedCategory)?.name}
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Review card {currentCardIndex + 1} of {vocabList.length}. Flip to reveal meaning.
                    </p>
                  </div>
                  <button
                    onClick={startQuiz}
                    className="flex items-center gap-1.5 text-xs font-bold text-teal-400 bg-teal-500/10 border border-teal-500/25 px-4.5 py-2 rounded-xl hover:bg-teal-500/25 transition-all"
                  >
                    <HelpCircle className="h-4 w-4" />
                    Take Quiz
                  </button>
                </div>

                {vocabList.length > 0 ? (
                  <div className="flex flex-col items-center py-6">
                    {/* Perspective card box */}
                    <div 
                      className="w-full max-w-md h-72 cursor-pointer relative group [perspective:1000px]"
                      onClick={() => setIsFlipped(!isFlipped)}
                    >
                      <div 
                        className={`w-full h-full rounded-3xl border border-zinc-850 shadow-2xl relative transition-transform duration-500 [transform-style:preserve-3d] ${
                          isFlipped ? "[transform:rotateY(180deg)]" : ""
                        }`}
                      >
                        {/* Front Side: Target Language */}
                        <div className="absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 flex flex-col justify-between items-center text-center [backface-visibility:hidden]">
                          <div className="text-zinc-500 text-xs font-semibold tracking-widest uppercase">Target Word</div>
                          
                          <div className="space-y-3">
                            <span className="text-4xl font-extrabold text-white bg-clip-text">
                              {vocabList[currentCardIndex].word}
                            </span>
                            <p className="text-xs text-zinc-500 italic max-w-xs line-clamp-2">
                              {vocabList[currentCardIndex].example}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSpeech(vocabList[currentCardIndex].word);
                              }}
                              className="h-10 w-10 flex items-center justify-center rounded-full bg-violet-600/15 border border-violet-500/20 text-violet-400 hover:bg-violet-600/30 transition-all hover:scale-105"
                              title="Listen pronunciation"
                            >
                              <Volume2 className="h-5 w-5" />
                            </button>
                            <span className="text-zinc-600 text-[10px] uppercase font-bold flex items-center gap-1">
                              <RotateCw className="h-3 w-3" /> Flip card
                            </span>
                          </div>
                        </div>

                        {/* Back Side: Translation */}
                        <div className="absolute inset-0 w-full h-full rounded-3xl bg-zinc-900 border border-violet-500/20 p-8 flex flex-col justify-between items-center text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                          <div className="text-violet-400 text-xs font-semibold tracking-widest uppercase">Translation</div>
                          
                          <div className="space-y-3">
                            <span className="text-3xl font-bold text-violet-300">
                              {vocabList[currentCardIndex].translation}
                            </span>
                            <p className="text-xs text-zinc-400 max-w-xs line-clamp-2">
                              "{vocabList[currentCardIndex].exampleTranslation}"
                            </p>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkAsLearned(vocabList[currentCardIndex]);
                              setIsFlipped(false);
                              if (currentCardIndex < vocabList.length - 1) {
                                setCurrentCardIndex(prev => prev + 1);
                              }
                            }}
                            className={`flex items-center gap-1.5 text-xs font-bold py-2.5 px-5 rounded-full border transition-all ${
                              profile.wordsLearned?.includes(vocabList[currentCardIndex].id)
                                ? "bg-zinc-800/80 border-zinc-700 text-zinc-400 cursor-default"
                                : "bg-gradient-to-r from-violet-600 to-purple-500 hover:from-violet-700 hover:to-purple-600 text-white border-violet-500/20 shadow-md shadow-violet-500/10"
                            }`}
                          >
                            <CheckCircle className="h-4 w-4" />
                            {profile.wordsLearned?.includes(vocabList[currentCardIndex].id) ? "Learned" : "Mark as Learned (+2 XP)"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Navigation controllers */}
                    <div className="mt-8 flex items-center justify-center gap-6">
                      <button
                        onClick={() => {
                          setIsFlipped(false);
                          setCurrentCardIndex(prev => Math.max(0, prev - 1));
                        }}
                        disabled={currentCardIndex === 0}
                        className="h-11 w-11 flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 transition-colors text-zinc-400 disabled:opacity-40"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <span className="text-xs font-semibold text-zinc-500">
                        {currentCardIndex + 1} / {vocabList.length}
                      </span>
                      <button
                        onClick={() => {
                          setIsFlipped(false);
                          setCurrentCardIndex(prev => Math.min(vocabList.length - 1, prev + 1));
                        }}
                        disabled={currentCardIndex === vocabList.length - 1}
                        className="h-11 w-11 flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 transition-colors text-zinc-400 disabled:opacity-40"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </div>

                  </div>
                ) : (
                  <p className="text-center text-sm text-zinc-500 py-12">No vocabulary found for this deck.</p>
                )}

              </div>
            )}

            {/* 3. Interactive Quiz Mode */}
            {selectedCategory !== null && mode === "quiz" && !quizFinished && (
              <div className="space-y-6 max-w-lg mx-auto">
                <div className="flex items-center justify-between border-b border-zinc-800/40 pb-4">
                  <h3 className="text-xl font-bold text-white">Quiz Practice</h3>
                  <span className="text-xs font-bold text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20">
                    Q: {currentQuizIndex + 1} / {quizQuestions.length}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-teal-500 transition-all duration-300"
                    style={{ width: `${((currentQuizIndex) / quizQuestions.length) * 100}%` }}
                  />
                </div>

                {/* Question Prompt */}
                <div className="rounded-2xl border border-zinc-850 bg-zinc-900/40 p-6 text-center space-y-4">
                  <span className="text-xs text-zinc-500 uppercase font-black tracking-widest">
                    Translate this phrase
                  </span>
                  
                  <div className="text-3xl font-extrabold text-white flex justify-center items-center gap-2">
                    {quizQuestions[currentQuizIndex]?.vocab.word}
                    <button 
                      onClick={() => handleSpeech(quizQuestions[currentQuizIndex]?.vocab.word)}
                      className="h-8 w-8 rounded-full bg-zinc-800/60 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-all scale-90"
                    >
                      <Volume2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  
                  <p className="text-xs italic text-zinc-500">
                    Context: "{quizQuestions[currentQuizIndex]?.vocab.example}"
                  </p>
                </div>

                {/* Option 1: Multiple choice selection */}
                {quizQuestions[currentQuizIndex]?.type === "options" && (
                  <div className="space-y-3">
                    {quizQuestions[currentQuizIndex].options.map((option, oIdx) => {
                      const isChosen = quizQuestions[currentQuizIndex].userAnswer === option;
                      const isCorrectChoice = option === quizQuestions[currentQuizIndex].vocab.translation;
                      const isAnswered = quizQuestions[currentQuizIndex].userAnswer !== null;

                      let btnStyle = "border-zinc-800 bg-zinc-900/20 text-zinc-300 hover:bg-zinc-900/40";
                      if (isAnswered) {
                        if (isCorrectChoice) {
                          btnStyle = "border-emerald-500/50 bg-emerald-500/10 text-emerald-400 font-bold";
                        } else if (isChosen) {
                          btnStyle = "border-red-500/50 bg-red-500/10 text-red-400";
                        } else {
                          btnStyle = "border-zinc-900 bg-zinc-950/20 text-zinc-600 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={isAnswered}
                          onClick={() => handleAnswerSubmit(option)}
                          className={`w-full text-left rounded-xl border p-4.5 text-sm transition-all duration-150 flex items-center justify-between ${btnStyle}`}
                        >
                          <span>{option}</span>
                          {isAnswered && isCorrectChoice && <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />}
                          {isAnswered && isChosen && !isCorrectChoice && <XCircle className="h-4 w-4 text-red-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Option 2: Written input answer */}
                {quizQuestions[currentQuizIndex]?.type === "type" && (
                  <div className="space-y-4">
                    <input
                      type="text"
                      placeholder="Type the English translation..."
                      value={typedAnswer}
                      disabled={quizQuestions[currentQuizIndex].userAnswer !== null}
                      onChange={(e) => setTypedAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && typedAnswer.trim()) {
                          handleAnswerSubmit();
                        }
                      }}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 py-3.5 px-4 text-sm text-white placeholder-zinc-600 outline-none focus:border-teal-500 transition-all disabled:opacity-50"
                    />

                    {quizQuestions[currentQuizIndex].userAnswer !== null && (
                      <div className={`p-4 rounded-xl border ${
                        quizQuestions[currentQuizIndex].isCorrect 
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" 
                          : "border-red-500/30 bg-red-500/10 text-red-400"
                      }`}>
                        <div className="flex items-start gap-2 text-xs">
                          {quizQuestions[currentQuizIndex].isCorrect ? (
                            <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                          )}
                          <div>
                            <p className="font-bold">
                              {quizQuestions[currentQuizIndex].isCorrect ? "Correct!" : "Incorrect"}
                            </p>
                            <p className="text-zinc-400 mt-1">
                              Correct answer: <span className="font-semibold text-white">"{quizQuestions[currentQuizIndex].vocab.translation}"</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Feedback Panel / Next Button */}
                {quizFeedback !== null && (
                  <div className="flex justify-end pt-2">
                    <button
                      onClick={handleNextQuiz}
                      className="flex items-center gap-1.5 text-xs font-bold text-white bg-gradient-to-r from-teal-500 to-emerald-400 px-6 py-3 rounded-xl shadow-lg shadow-teal-500/10 active:scale-95 transition-all"
                    >
                      <span>Continue</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* 4. Quiz Completion Summary View */}
            {mode === "quiz" && quizFinished && (
              <div className="space-y-8 max-w-md mx-auto text-center py-6">
                
                {/* Trophy icon container */}
                <div className="flex justify-center relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-36 w-36 rounded-full bg-teal-500/10 blur-xl pointer-events-none" />
                  <div className="h-24 w-24 rounded-3xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-xl shadow-teal-500/10 scale-105 animate-bounce">
                    <Award className="h-12 w-12" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-3xl font-extrabold text-white">Quiz Completed!</h3>
                  <p className="text-sm text-zinc-400 max-w-xs mx-auto">
                    You've successfully answered all items from the category. Here is your final summary:
                  </p>
                </div>

                {/* Score Card */}
                <div className="rounded-2xl border border-zinc-850 bg-zinc-900/40 p-6 grid grid-cols-2 gap-4">
                  <div className="border-r border-zinc-800/50">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Accuracy</span>
                    <span className="text-2xl font-black text-white mt-1 block">
                      {Math.round((quizScore / quizQuestions.length) * 100)}%
                    </span>
                    <span className="text-[10px] text-zinc-400 mt-1 block">{quizScore} / {quizQuestions.length} correct</span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Rewards Claimed</span>
                    <span className="text-2xl font-black text-teal-400 mt-1 block flex items-center justify-center gap-1">
                      <Sparkles className="h-5 w-5 text-teal-400 fill-teal-500/10 shrink-0" />
                      +{10 + quizScore * 2} XP
                    </span>
                    <span className="text-[10px] text-zinc-400 mt-1 block">Added to your profile</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={startQuiz}
                    className="flex-1 rounded-xl border border-zinc-800 py-3.5 text-xs font-bold text-zinc-300 hover:bg-zinc-900/50 hover:text-white transition-colors"
                  >
                    Retake Quiz
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      setMode(null);
                    }}
                    className="flex-grow rounded-xl bg-gradient-to-r from-violet-600 to-purple-500 hover:from-violet-700 hover:to-purple-600 py-3.5 text-xs font-bold text-white shadow-lg transition-all"
                  >
                    Back to Decks
                  </button>
                </div>

              </div>
            )}

          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
