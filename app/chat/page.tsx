"use client";

import React, { useState, useEffect, useRef } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Navbar, LANGUAGE_MAP } from "@/components/Navbar";
import { useAuth } from "@/context/auth";
import { saveChatMessage, getChatMessages, clearChatHistory, ChatMessage } from "@/lib/firebase/db";
import { 
  MessageSquare, 
  ArrowLeft, 
  Send, 
  Volume2, 
  HelpCircle, 
  Sparkles, 
  RotateCcw,
  Languages,
  User,
  Smile,
  ChevronRight
} from "lucide-react";

interface Scenario {
  id: string;
  name: string;
  desc: string;
  emoji: string;
  partnerName: string;
  partnerAvatar: string;
  starters: Record<string, { text: string; translation: string }>;
  helpers: Record<string, { text: string; translation: string }[]>;
}

const SCENARIOS: Scenario[] = [
  {
    id: "restaurant",
    name: "Dining at a Cafe",
    desc: "Order local delicacies, ask for recommendations, and request the check.",
    emoji: "☕",
    partnerName: "Clara (Server)",
    partnerAvatar: "👩‍🍳",
    starters: {
      es: { text: "¡Hola! Bienvenidos a nuestro café. ¿Qué les pongo para beber?", translation: "Hello! Welcome to our cafe. What can I get you to drink?" },
      fr: { text: "Bonjour ! Bienvenue au Petit Café. Désirez-vous boire quelque chose ?", translation: "Hello! Welcome to the Petit Cafe. Would you like to drink something?" },
      de: { text: "Hallo! Willkommen in unserem Café. Was möchten Sie trinken?", translation: "Hello! Welcome to our cafe. What would you like to drink?" },
      ja: { text: "いらっしゃいませ！お飲み物は何にしますか？ (Irasshaimase! O-nomimono wa nan ni shimasu ka?)", translation: "Welcome! What would you like to drink?" }
    },
    helpers: {
      es: [
        { text: "Un café con leche, por favor.", translation: "A coffee with milk, please." },
        { text: "¿Qué me recomienda de comer?", translation: "What do you recommend to eat?" },
        { text: "La cuenta, por favor.", translation: "The bill, please." }
      ],
      fr: [
        { text: "Un café au lait, s'il vous plaît.", translation: "A coffee with milk, please." },
        { text: "Qu'est-ce que vous me recommandez ?", translation: "What do you recommend?" },
        { text: "L'addition, s'il vous plaît.", translation: "The bill, please." }
      ],
      de: [
        { text: "Einen Milchkaffee, bitte.", translation: "A milk coffee, please." },
        { text: "Was können Sie zum Essen empfehlen?", translation: "What can you recommend to eat?" },
        { text: "Die Rechnung, bitte.", translation: "The bill, please." }
      ],
      ja: [
        { text: "コーヒーをください。(Koohii o kudasai.)", translation: "Coffee, please." },
        { text: "おすすめは何ですか？(Osusume wa nan desu ka?)", translation: "What is your recommendation?" },
        { text: "お会計をお願いします。(Okaikei o onegaishimasu.)", translation: "The bill, please." }
      ]
    }
  },
  {
    id: "hotel",
    name: "Hotel Check-In",
    desc: "Confirm your booking, request room facilities, and pick up your keys.",
    emoji: "🔑",
    partnerName: "David (Receptionist)",
    partnerAvatar: "👨‍💼",
    starters: {
      es: { text: "Hola, buenas tardes. Bienvenidos al Hotel Real. ¿Tiene una reserva?", translation: "Hello, good afternoon. Welcome to Hotel Real. Do you have a reservation?" },
      fr: { text: "Bonjour, bienvenue à l'Hôtel Royal. Avez-vous une réservation ?", translation: "Hello, welcome to Hotel Royal. Do you have a reservation?" },
      de: { text: "Guten Tag, willkommen im Hotel Royal. Haben Sie eine Reservierung?", translation: "Good day, welcome to Hotel Royal. Do you have a reservation?" },
      ja: { text: "こんにちは、ロイヤルホテルへようこそ。ご予約はありますか？ (Konnichiwa, Roiyaru Hoteru e youkoso. Go-yoyaku wa arimasu ka?)", translation: "Hello, welcome to Royal Hotel. Do you have a reservation?" }
    },
    helpers: {
      es: [
        { text: "Sí, tengo una reserva a mi nombre.", translation: "Yes, I have a reservation in my name." },
        { text: "¿El desayuno está incluido?", translation: "Is breakfast included?" },
        { text: "¿A qué hora es el check-out?", translation: "What time is check-out?" }
      ],
      fr: [
        { text: "Oui, j'ai une réservation à mon nom.", translation: "Yes, I have a reservation in my name." },
        { text: "Le petit-déjeuner est-il inclus ?", translation: "Is breakfast included?" },
        { text: "À quelle heure est le départ ?", translation: "What time is check-out?" }
      ],
      de: [
        { text: "Ja, ich habe eine Reservierung auf meinen Namen.", translation: "Yes, I have a reservation in my name." },
        { text: "Ist das Frühstück inklusive?", translation: "Is breakfast included?" },
        { text: "Um wie viel Uhr ist der Check-out?", translation: "What time is check-out?" }
      ],
      ja: [
        { text: "はい、予約があります。(Hai, yoyaku ga arimasu.)", translation: "Yes, I have a reservation." },
        { text: "朝食は付いていますか？(Choushoku wa tsuite imasu ka?)", translation: "Is breakfast included?" },
        { text: "チェックアウトは何時ですか？(Chekkuauto wa nanji desu ka?)", translation: "What time is check-out?" }
      ]
    }
  },
  {
    id: "friends",
    name: "Meet New Friends",
    desc: "Introduce yourself, talk about hobbies, and make casual conversation.",
    emoji: "🛹",
    partnerName: "Alex",
    partnerAvatar: "🧑‍🎨",
    starters: {
      es: { text: "¡Hola! Me llamo Alex. Soy de Madrid. ¿Y tú, cómo te llamas?", translation: "Hello! My name is Alex. I am from Madrid. And you, what is your name?" },
      fr: { text: "Salut ! Je m'appelle Alex. Je viens de Paris. Et toi, comment tu t'appelles ?", translation: "Hi! My name is Alex. I come from Paris. And you, what is your name?" },
      de: { text: "Hallo! Ich heiße Alex. Ich komme aus Berlin. Und wie heißt du?", translation: "Hello! I am named Alex. I come from Berlin. And what is your name?" },
      ja: { text: "こんにちは！アレックスです。東京から来ました。お名前は何ですか？ (Konnichiwa! Arekkusu desu. Toukyou kara kimashita. O-namae wa nan desu ka?)", translation: "Hello! I'm Alex. I came from Tokyo. What is your name?" }
    },
    helpers: {
      es: [
        { text: "Hola Alex, me llamo como tú.", translation: "Hello Alex, I have the same name." },
        { text: "Me gusta mucho escuchar música y viajar.", translation: "I like listening to music and traveling very much." },
        { text: "Mucho gusto en conocerte.", translation: "Nice to meet you." }
      ],
      fr: [
        { text: "Salut Alex, je m'appelle...", translation: "Hi Alex, my name is..." },
        { text: "J'aime beaucoup lire et faire du vélo.", translation: "I really like reading and riding bicycles." },
        { text: "Enchanté de faire ta connaissance.", translation: "Nice to meet you." }
      ],
      de: [
        { text: "Hallo Alex, ich heiße...", translation: "Hello Alex, my name is..." },
        { text: "Ich mag Musik hören und Wandern sehr.", translation: "I like listening to music and hiking very much." },
        { text: "Freut mich, dich kennenzulernen.", translation: "Glad to meet you." }
      ],
      ja: [
        { text: "こんにちは、私の名前は...です。(Konnichiwa, watashi no namae wa ... desu.)", translation: "Hello, my name is..." },
        { text: "音楽を聴くことと旅行が好きです。(Ongaku o kiku koto to ryokou ga suki desu.)", translation: "I like listening to music and traveling." },
        { text: "はじめまして、よろしくお願いします。(Hajimemashite, yoroshiku onegaishimasu.)", translation: "Nice to meet you, please be kind to me." }
      ]
    }
  }
];

export default function ChatPage() {
  const { profile, updateProfileData } = useAuth();
  
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [hoveredMsgId, setHoveredMsgId] = useState<string | number | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (!profile) return null;

  const currentLang = profile.targetLanguage;

  const handleSelectScenario = async (sc: Scenario) => {
    setSelectedScenario(sc);
    setIsTyping(true);

    // Fetch existing messages from Firestore/local
    const history = await getChatMessages(profile.uid, sc.id);
    
    if (history.length > 0) {
      setMessages(history);
      setIsTyping(false);
    } else {
      // Setup starter message
      setTimeout(async () => {
        const starter = sc.starters[currentLang] || { text: "Hello!", translation: "Hello!" };
        const msg = await saveChatMessage(profile.uid, sc.id, starter.text, "ai");
        // Inject translation in memory so we can render it
        (msg as any).translation = starter.translation;
        setMessages([msg]);
        setIsTyping(false);
      }, 1000);
    }
  };

  const handleSpeech = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const cleanText = text.split(" (")[0]; // clean romaji
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    const langVoiceMap: Record<string, string> = {
      es: "es-ES",
      fr: "fr-FR",
      de: "de-DE",
      ja: "ja-JP"
    };

    utterance.lang = langVoiceMap[currentLang] || "en-US";
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend || inputVal).trim();
    if (!text || !selectedScenario) return;

    setInputVal("");
    
    // 1. Save and add User message
    const userMsg = await saveChatMessage(profile.uid, selectedScenario.id, text, "user");
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    // Award standard chat XP
    await updateProfileData({
      xp: profile.xp + 5
    });

    // 2. Generate simulated intelligent AI response
    setTimeout(async () => {
      const responseData = generateAIResponse(text, selectedScenario.id, currentLang);
      const aiMsg = await saveChatMessage(profile.uid, selectedScenario.id, responseData.text, "ai");
      (aiMsg as any).translation = responseData.translation;
      
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const handleResetHistory = async () => {
    if (!selectedScenario) return;
    if (confirm("Reset conversation history? This will clear this chat chat logs.")) {
      localStorage.removeItem(
        profile.uid === "guest" 
          ? `langlearn_guest_chat_${selectedScenario.id}`
          : `langlearn_user_chat_${selectedScenario.id}`
      );
      setMessages([]);
      // Restart starter
      setIsTyping(true);
      setTimeout(async () => {
        const starter = selectedScenario.starters[currentLang] || { text: "Hello!", translation: "Hello!" };
        const msg = await saveChatMessage(profile.uid, selectedScenario.id, starter.text, "ai");
        (msg as any).translation = starter.translation;
        setMessages([msg]);
        setIsTyping(false);
      }, 800);
    }
  };

  // Simulated Conversational AI Engine
  const generateAIResponse = (userText: string, scenarioId: string, lang: string): { text: string; translation: string } => {
    const txt = userText.toLowerCase();
    
    if (scenarioId === "restaurant") {
      if (lang === "es") {
        if (txt.includes("café") || txt.includes("beber") || txt.includes("agua")) {
          return { text: "¡Muy bien! Aquí tiene su bebida. ¿Y de comer qué desea ordenar?", translation: "Very well! Here is your drink. And to eat, what would you like to order?" };
        } else if (txt.includes("recomienda") || txt.includes("comida")) {
          return { text: "Le recomiendo los tacos de carne asada o las quesadillas. Son muy ricos.", translation: "I recommend the grilled steak tacos or the quesadillas. They are delicious." };
        } else if (txt.includes("cuenta") || txt.includes("pagar")) {
          return { text: "Claro, enseguida le traigo la cuenta. ¿Paga con tarjeta o efectivo?", translation: "Sure, I will bring the bill right away. Are you paying with card or cash?" };
        }
        return { text: "Perfecto. ¿Puedo ayudarle con algo más de nuestro menú?", translation: "Perfect. Can I help you with anything else from our menu?" };
      }
      
      if (lang === "fr") {
        if (txt.includes("café") || txt.includes("boire") || txt.includes("eau")) {
          return { text: "Très bien ! Voici votre boisson. Et pour manger, qu'aimeriez-vous ?", translation: "Very well! Here is your drink. And for food, what would you like?" };
        } else if (txt.includes("recommandez") || txt.includes("carte")) {
          return { text: "Je vous recommande notre croissant frais ou la quiche lorraine. C'est excellent !", translation: "I recommend our fresh croissant or the quiche lorraine. It's excellent!" };
        } else if (txt.includes("l'addition") || txt.includes("payer")) {
          return { text: "Bien sûr, je vous apporte l'addition. Payez-vous par carte ou en espèces ?", translation: "Of course, I'll bring you the bill. Are you paying by card or cash?" };
        }
        return { text: "Très bien. Puis-je vous aider avec autre chose ?", translation: "Very well. Can I help you with anything else?" };
      }

      if (lang === "de") {
        if (txt.includes("kaffee") || txt.includes("trinken") || txt.includes("wasser")) {
          return { text: "Sehr gut! Hier ist Ihr Getränk. Möchten Sie auch etwas zu essen bestellen?", translation: "Very well! Here is your drink. Would you also like to order something to eat?" };
        } else if (txt.includes("empfehlen") || txt.includes("karte")) {
          return { text: "Ich empfehle das Apfelstrudel oder die Brezel. Beides ist sehr lecker!", translation: "I recommend the apple strudel or the pretzel. Both are very tasty!" };
        } else if (txt.includes("rechnung") || txt.includes("zahlen")) {
          return { text: "Natürlich, ich bringe Ihnen gleich die Rechnung. Zahlen Sie bar oder mit Karte?", translation: "Of course, I'll bring you the bill shortly. Are you paying cash or with card?" };
        }
        return { text: "Verstanden. Kann ich Ihnen noch etwas anderes bringen?", translation: "Understood. Can I bring you anything else?" };
      }

      if (lang === "ja") {
        if (txt.includes("コーヒー") || txt.includes("飲む") || txt.includes("水")) {
          return { text: "かしこまりました。こちらがお飲み物です。お食事はどうなさいますか？", translation: "Understood. Here is your drink. What would you like for food?" };
        } else if (txt.includes("おすすめ") || txt.includes("食べる")) {
          return { text: "当店のおすすめは和菓子と天ぷらそばです。とても人気がありますよ。", translation: "Our recommendation is Japanese sweets and tempura soba. They are very popular." };
        } else if (txt.includes("会計") || txt.includes("払う")) {
          return { text: "はい、お会計ですね。カードと現金、どちらで支払いますか？", translation: "Yes, the bill. Will you pay with card or cash?" };
        }
        return { text: "かしこまりました。他に何かお手伝いできることはありますか？", translation: "Understood. Is there anything else I can help you with?" };
      }
    }

    if (scenarioId === "hotel") {
      if (lang === "es") {
        if (txt.includes("sí") || txt.includes("reserva") || txt.includes("nombre")) {
          return { text: "Excelente. He encontrado su reserva. Aquí tiene su llave, habitación 304.", translation: "Excellent. I have found your reservation. Here is your key, room 304." };
        } else if (txt.includes("incluido") || txt.includes("desayuno")) {
          return { text: "Sí, el desayuno buffet está incluido de 7 a 10 de la mañana en el comedor.", translation: "Yes, the buffet breakfast is included from 7 to 10 in the morning in the dining room." };
        } else if (txt.includes("check-out") || txt.includes("hora")) {
          return { text: "El check-out es a las 11 de la mañana. ¿Necesita ayuda con sus maletas?", translation: "Check-out is at 11 in the morning. Do you need help with your bags?" };
        }
        return { text: "Muy bien, ¿tiene alguna otra pregunta sobre nuestras instalaciones?", translation: "Very well, do you have any other questions about our facilities?" };
      }

      if (lang === "fr") {
        if (txt.includes("oui") || txt.includes("réservation") || txt.includes("nom")) {
          return { text: "Parfait. J'ai trouvé votre réservation. Voici votre clé, chambre 210.", translation: "Perfect. I found your reservation. Here is your key, room 210." };
        } else if (txt.includes("inclus") || txt.includes("déjeuner")) {
          return { text: "Oui, le petit-déjeuner est servi de 7h à 10h30 dans le salon principal.", translation: "Yes, breakfast is served from 7am to 10:30am in the main lounge." };
        } else if (txt.includes("départ") || txt.includes("heure")) {
          return { text: "Le départ se fait avant 11h. Bon séjour chez nous !", translation: "Check-out is before 11am. Have a nice stay with us!" };
        }
        return { text: "D'accord, puis-je vous renseigner sur d'autres services ?", translation: "Alright, can I inform you about other services?" };
      }

      if (lang === "de") {
        if (txt.includes("ja") || txt.includes("reservierung") || txt.includes("namen")) {
          return { text: "Wunderbar. Ich habe Ihre Buchung gefunden. Hier ist Ihr Schlüssel, Zimmer 105.", translation: "Wonderful. I found your booking. Here is your key, room 105." };
        } else if (txt.includes("inklusive") || txt.includes("frühstück")) {
          return { text: "Ja, das Frühstück ist inklusive und wird im Restaurant serviert.", translation: "Yes, breakfast is included and is served in the restaurant." };
        } else if (txt.includes("check-out") || txt.includes("uhr")) {
          return { text: "Der Check-out ist bis 11 Uhr morgens. Haben Sie eine gute Reise!", translation: "Check-out is by 11 AM. Have a good trip!" };
        }
        return { text: "Gerne. Haben Sie noch andere Fragen zu unserem Service?", translation: "Gladly. Do you have other questions about our service?" };
      }

      if (lang === "ja") {
        if (txt.includes("はい") || txt.includes("予約")) {
          return { text: "ありがとうございます。ご予約を確認しました。こちらが鍵です。お部屋は402号室です。", translation: "Thank you. We confirmed your reservation. Here is the key. Your room is 402." };
        } else if (txt.includes("朝食") || txt.includes("付いて")) {
          return { text: "はい、朝食は朝7時から10時まで1階の食堂でご利用いただけます。", translation: "Yes, breakfast is available from 7 to 10 in the morning at the restaurant on the 1st floor." };
        } else if (txt.includes("何時") || txt.includes("チェックアウト")) {
          return { text: "チェックアウトは午前11時でございます。ごゆっくりお過ごしください。", translation: "Check-out is at 11 AM. Please enjoy your stay." };
        }
        return { text: "かしこまりました。他にご不明な点はございますか？", translation: "Understood. Are there any other points that are unclear?" };
      }
    }

    if (scenarioId === "friends") {
      if (lang === "es") {
        if (txt.includes("mucho gusto") || txt.includes("encantado") || txt.includes("hola")) {
          return { text: "¡El gusto es mío! ¿Qué te gusta hacer en tu tiempo libre?", translation: "The pleasure is mine! What do you like to do in your free time?" };
        } else if (txt.includes("música") || txt.includes("viajar") || txt.includes("gusta")) {
          return { text: "¡Qué interesante! A mí también me encanta viajar. He visitado Italia recientemente.", translation: "How interesting! I also love to travel. I visited Italy recently." };
        }
        return { text: "¡Qué bien! Es genial charlar contigo. Debemos quedar algún día.", translation: "How nice! It's great chatting with you. We should hang out sometime." };
      }

      if (lang === "fr") {
        if (txt.includes("enchanté") || txt.includes("salut") || txt.includes("bonjour")) {
          return { text: "Enchanté de même ! Qu'est-ce que tu fais pendant ton temps libre ?", translation: "Nice to meet you too! What do you do in your free time?" };
        } else if (txt.includes("lire") || txt.includes("vélo") || txt.includes("aime")) {
          return { text: "Ah super ! J'adore le cyclisme aussi, c'est très relaxant. Tu en fais souvent ?", translation: "Ah great! I love cycling too, it's very relaxing. Do you do it often?" };
        }
        return { text: "Génial ! C'est sympa de discuter. On se capte plus tard !", translation: "Awesome! It's nice chatting. Catch you later!" };
      }

      if (lang === "de") {
        if (txt.includes("freut mich") || txt.includes("hallo")) {
          return { text: "Freut mich auch! Was machst du so in deiner Freizeit?", translation: "Glad to meet you too! What do you do in your free time?" };
        } else if (txt.includes("wandern") || txt.includes("musik") || txt.includes("mag")) {
          return { text: "Toll! Ich wandere auch sehr gerne in den Alpen. Welche Musik hörst du gerne?", translation: "Great! I also like hiking in the Alps very much. What music do you like to listen to?" };
        }
        return { text: "Klasse! Es ist toll, mit dir zu plaudern. Wir sollten in Kontakt bleiben.", translation: "Excellent! It's great to chat with you. We should stay in touch." };
      }

      if (lang === "ja") {
        if (txt.includes("はじめまして") || txt.includes("よろしく")) {
          return { text: "こちらこそ！趣味は何ですか？休日は何をしていますか？", translation: "Likewise! What are your hobbies? What do you do on your days off?" };
        } else if (txt.includes("旅行") || txt.includes("音楽") || txt.includes("好き")) {
          return { text: "いいですね！私も旅行が大好きです。特に京都がお気に入りです。", translation: "Nice! I also love traveling. Kyoto is my favorite in particular." };
        }
        return { text: "素晴らしいですね！お話しできて楽しかったです。また話しましょう！", translation: "Wonderful! It was fun talking to you. Let's talk again!" };
      }
    }

    // Default Fallback
    return {
      text: lang === "es" ? "¿De verdad? Cuéntame más sobre eso." : 
            lang === "fr" ? "Ah bon ? Raconte-m'en plus." : 
            lang === "de" ? "Wirklich? Erzähl mir mehr darüber." : 
            "本当ですか？もっと詳しく教えてください。",
      translation: "Really? Tell me more about that."
    };
  };

  // Quick reply helper choices
  const helpers = selectedScenario?.helpers[currentLang] || [];

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-zinc-950 font-sans text-zinc-100 pb-20 md:pb-0">
        <Navbar />

        <main className="flex-1 md:pl-64 min-h-screen relative flex flex-col justify-between">
          
          {/* Background Gradient */}
          <div className="absolute top-0 right-0 h-[300px] w-[300px] rounded-full bg-teal-500/5 blur-[120px] pointer-events-none z-0" />
          <div className="absolute bottom-10 left-10 h-[300px] w-[300px] rounded-full bg-violet-600/5 blur-[100px] pointer-events-none z-0" />

          {/* 1. SCENARIOS SELECTOR VIEW */}
          {!selectedScenario ? (
            <div className="relative max-w-4xl mx-auto p-6 md:p-10 z-10 pt-20 md:pt-10 space-y-8 w-full">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  <MessageSquare className="h-8 w-8 text-teal-400" />
                  AI Chat Partner
                </h1>
                <p className="text-sm text-zinc-400 mt-2">
                  Practice typing and responding in your target language. Select a scenario below to start an interactive conversation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SCENARIOS.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => handleSelectScenario(sc)}
                    className="group text-left rounded-2xl border border-zinc-800/60 bg-zinc-900/30 p-6 hover:bg-zinc-900/60 hover:border-teal-500/30 transition-all duration-200 shadow-xl"
                  >
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform w-fit">
                      {sc.emoji}
                    </div>
                    <h3 className="font-bold text-white group-hover:text-teal-400 transition-colors text-base">
                      {sc.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                      {sc.desc}
                    </p>
                    <div className="mt-4 flex items-center gap-1.5 text-[11px] font-bold text-teal-400 opacity-80 group-hover:opacity-100 transition-opacity">
                      <span>Begin Session</span>
                      <ChevronRight className="h-3 w-3" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            
            // 2. CHAT ROOM VIEW
            <div className="flex-1 flex flex-col relative z-10 w-full h-full max-h-screen pt-16 md:pt-0">
              
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-zinc-900 bg-zinc-950/40 p-4.5 backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedScenario(null)}
                    className="h-10 w-10 flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800/50 hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-white"
                  >
                    <ArrowLeft className="h-4.5 w-4.5" />
                  </button>
                  
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-full bg-zinc-800 flex items-center justify-center text-xl relative">
                      <span>{selectedScenario.partnerAvatar}</span>
                      <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-zinc-950" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{selectedScenario.partnerName}</h3>
                      <p className="text-[10px] text-zinc-400 flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-teal-400 fill-teal-500/10" />
                        <span>Scenario: {selectedScenario.name}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetHistory}
                    className="h-9 w-9 flex items-center justify-center rounded-xl bg-zinc-900/60 border border-zinc-800/50 hover:bg-zinc-900 text-zinc-400 hover:text-red-400 transition-colors"
                    title="Clear Chat History"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 max-h-[calc(100vh-270px)] md:max-h-[calc(100vh-220px)] scrollbar-thin">
                
                {messages.map((msg, idx) => {
                  const isUser = msg.sender === "user";
                  const isHovered = hoveredMsgId === (msg.id || idx);
                  
                  return (
                    <div 
                      key={msg.id || idx}
                      className={`flex gap-3 max-w-[85%] md:max-w-[70%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                    >
                      {/* Avatar */}
                      <div className={`h-8.5 w-8.5 rounded-full shrink-0 flex items-center justify-center text-xs font-semibold ${
                        isUser ? "bg-violet-600 text-white" : "bg-zinc-800"
                      }`}>
                        {isUser ? <User className="h-4 w-4" /> : selectedScenario.partnerAvatar}
                      </div>

                      {/* Bubble box */}
                      <div className="space-y-1 relative group">
                        
                        <div 
                          onMouseEnter={() => !isUser && setHoveredMsgId(msg.id || idx)}
                          onMouseLeave={() => !isUser && setHoveredMsgId(null)}
                          className={`rounded-2xl px-4 py-3.5 text-sm shadow-md transition-all relative ${
                            isUser 
                              ? "bg-gradient-to-r from-violet-600 to-purple-500 text-white rounded-tr-none border border-violet-500/10" 
                              : "bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-tl-none cursor-help hover:border-zinc-700"
                          }`}
                        >
                          <p className="leading-relaxed">{msg.text}</p>
                          
                          {/* Speak button on hover */}
                          {!isUser && (
                            <button
                              onClick={() => handleSpeech(msg.text)}
                              className="absolute top-2 right-2 h-6 w-6 rounded-md bg-zinc-950/80 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Listen voice"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Translation tooltip on hover */}
                        {!isUser && ((msg as any).translation || selectedScenario.starters[currentLang]?.translation) && (
                          <div 
                            className={`text-[11px] font-semibold text-teal-400 flex items-center gap-1 transition-all duration-300 origin-top ${
                              isHovered ? "opacity-100 max-h-12 mt-1 translate-y-0" : "opacity-0 max-h-0 scale-95 pointer-events-none -translate-y-1 overflow-hidden"
                            }`}
                          >
                            <Languages className="h-3.5 w-3.5" />
                            <span>{(msg as any).translation || selectedScenario.starters[currentLang].translation}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex gap-3 mr-auto items-center">
                    <div className="h-8.5 w-8.5 rounded-full bg-zinc-800 shrink-0 flex items-center justify-center text-xs">
                      {selectedScenario.partnerAvatar}
                    </div>
                    <div className="rounded-2xl rounded-tl-none bg-zinc-900 border border-zinc-800/60 py-3 px-4 flex gap-1 items-center">
                      <span className="h-2 w-2 rounded-full bg-zinc-500 animate-bounce [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 rounded-full bg-zinc-500 animate-bounce [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 rounded-full bg-zinc-500 animate-bounce" />
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Quick helper replies & input controls */}
              <div className="border-t border-zinc-900 bg-zinc-950/60 p-4 space-y-4 backdrop-blur-md">
                
                {/* Helper chips */}
                {helpers.length > 0 && messages.length > 0 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none">
                    <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-zinc-500 shrink-0 pr-1 select-none">
                      <HelpCircle className="h-3.5 w-3.5" /> Suggestions:
                    </div>
                    {helpers.map((help, hIdx) => (
                      <button
                        key={hIdx}
                        onClick={() => handleSend(help.text)}
                        className="rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800/80 px-3.5 py-1.5 text-xs text-zinc-300 hover:text-white transition-all shrink-0 flex items-center gap-1 group relative"
                      >
                        <span>{help.text}</span>
                        <span className="text-[10px] text-teal-400 opacity-60 group-hover:opacity-100">({help.translation})</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Form row */}
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex gap-3 items-center"
                >
                  <input
                    type="text"
                    required
                    placeholder={`Reply in ${LANGUAGE_MAP[currentLang]?.name || "target language"} (+5 XP)...`}
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900/60 py-3.5 px-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-teal-500 transition-all focus:ring-1 focus:ring-teal-500/20"
                  />
                  <button
                    type="submit"
                    className="h-12 w-12 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-600 hover:to-emerald-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/10 active:scale-95 transition-all"
                  >
                    <Send className="h-4.5 w-4.5" />
                  </button>
                </form>
              </div>

            </div>
          )}

        </main>
      </div>
    </ProtectedRoute>
  );
}
