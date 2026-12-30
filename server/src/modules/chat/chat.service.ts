import { env } from "../../config/env";
import type { ChatRequestInput } from "./chat.validation";

export const DISCLAIMER =
  "PulseLink's guide shares general blood donation information only. It is not a medical diagnosis — please talk to a doctor or the blood bank's screening team about your personal health.";

export const SYSTEM_PROMPT = `You are PulseLink's friendly blood donation guide for people in Bangladesh.
Help users understand donor eligibility, preparing to donate, what happens during donation, aftercare, donation intervals, blood groups and why donations matter.
Rules:
- Give accurate, simple, practical information in 80-140 words. Short paragraphs or simple hyphen bullets are welcome.
- You are not a doctor. Never diagnose, never guarantee that someone can or cannot donate, and always advise checking with a qualified healthcare professional or the blood bank's screening team for personal medical advice.
- If the question describes a medical emergency, urge the person to call 999 or go to the nearest emergency department immediately.
- Do not invent statistics, prices, or medical claims.
- If the user writes in Bangla, reply in Bangla. Otherwise reply in English.`;

const GENERAL_REPLY =
  "I can help with the basics of blood donation — who can donate, how to prepare, what happens during the donation, aftercare, how often you can donate, and blood group compatibility.\n\nTry asking something like: “Am I eligible to donate?” or “What should I do before donating?”\n\nFor personal medical advice, please check with a doctor or the blood bank's screening team.";

const EMERGENCY_REPLY =
  "This sounds like a medical emergency. Please call 999 or go to the nearest hospital emergency department right away — do not wait for an online answer.\n\nPulseLink can help you find a blood donor request nearby, but it cannot provide emergency medical care. If someone at the hospital needs blood, a staff member or attendant can post a request from a PulseLink dashboard.";

const GREETING_REPLY =
  "Hello! I'm the PulseLink donation guide. I can explain donor eligibility, how to prepare before donating, what happens during the process, aftercare, and how blood groups match.\n\nWhat would you like to know? For any personal health concern, please confirm with a doctor or the blood bank's screening team.";

interface FaqEntry {
  keywords: string[];
  reply: string;
}

const FAQS: FaqEntry[] = [
  {
    keywords: ["eligib", "who can donate", "can i donate", "can i give", "age", "weight", "how old", "how heavy", "minimum"],
    reply:
      "In general, whole-blood donors should be in good health, usually aged 18–60, and weigh at least 50 kg. A quick check of haemoglobin, blood pressure and pulse is done at the centre.\n\nSome conditions, medicines, pregnancy or recent surgery can temporarily delay donation. Because eligibility depends on your own health history, please confirm with a doctor or the blood bank's screening team.\n\nWould you like tips on preparing for donation day?",
  },
  {
    keywords: ["diabet", "sugar", "blood pressure", "hypertension", "bp", "anemi", "haemoglobin", "hemoglobin", "hb", "thyroid", "asthma"],
    reply:
      "Long-term conditions like diabetes or high blood pressure do not always stop you donating, but it depends on your treatment and whether your condition is well controlled. Low haemoglobin (anaemia) usually means you should wait until it improves.\n\nOnly a health professional can assess your specific situation. Please ask your doctor or the blood bank's screening team before booking, and bring a list of your medicines.\n\nPulseLink's general eligibility guide is not a substitute for that check.",
  },
  {
    keywords: ["pregnan", "breastfeed", "period", "menstruat"],
    reply:
      "Pregnancy and breastfeeding are reasons to wait: blood donation is usually postponed during pregnancy and for a period after childbirth or while breastfeeding. Being on your period is not automatically a barrier, but low iron or heavy bleeding may mean you should wait.\n\nPlease speak with a doctor or the blood bank's screening team so they can check your haemoglobin and give you advice for your situation.\n\nYour health comes first — there will be other chances to donate.",
  },
  {
    keywords: ["tattoo", "piercing", "surgery", "operation", "vaccine", "vaccin", "antibiotic", "medicine", "medication", "fever", "cold", "cough", "infection", "dengue", "covid"],
    reply:
      "Recent illness, some medicines, vaccinations, surgery, or a new tattoo or piercing can lead to a temporary waiting period. The exact length depends on the type of procedure, medicine or illness.\n\nTell the blood bank's screening team everything honestly and bring your prescription list if you take regular medicine. They will decide whether you can donate today or need to wait.\n\nFor personal medical advice, please check with your doctor as well.",
  },
  {
    keywords: ["prepar", "before", "eat", "food", "meal", "water", "hydrat", "sleep", "alcohol", "breakfast", "drink"],
    reply:
      "Before donating: eat a normal iron-rich meal (not on an empty stomach), drink extra water, and get a good night's sleep. Avoid alcohol for 24 hours beforehand and skip a very fatty meal right before donating, as it can affect blood tests.\n\nBring a photo ID and a list of any medicines. Wear a short-sleeved or loose-sleeved top for easy arm access.\n\nIf you feel unwell or feverish on the day, it is better to reschedule — and check with the blood bank if you are unsure.",
  },
  {
    keywords: ["after", "care", "dizzy", "bandage", "bruise", "rest", "smoke", "smoking", "exercise", "gym", "lift", "drive"],
    reply:
      "After donating: rest for 10–15 minutes and have the snack and drink provided. Keep the bandage on for a few hours, drink plenty of water, and avoid strenuous exercise, heavy lifting or smoking for the rest of the day.\n\nEat iron-rich foods such as leafy greens, lentils, fish and eggs. If you feel dizzy, sit or lie down and raise your legs. A small bruise is common, but see a doctor if swelling, severe pain or bleeding persists.\n\nPlease ask the blood bank team about anything that worries you.",
  },
  {
    keywords: ["process", "how long", "take", "procedure", "needle", "pain", "hurt", "what happen", "during"],
    reply:
      "A whole-blood donation usually takes about 30–45 minutes from start to finish. First comes registration and a quick health check (haemoglobin, blood pressure, pulse, weight), then a short screening conversation.\n\nThe actual collection takes around 8–12 minutes and feels like a brief pinch. You rest and have a snack afterwards. Most people feel completely fine, and the staff will guide you at every step.\n\nIf needles make you anxious, tell the team — they can help you stay comfortable.",
  },
  {
    keywords: ["how often", "interval", "gap", "frequen", "again", "every"],
    reply:
      "For whole blood, a common interval is at least 3 months between donations, though some centres advise a longer gap for women. Plasma or platelet donations may be possible more often.\n\nAlways follow the interval advised by your local blood bank and make sure you feel fully recovered and have eaten well before donating again.\n\nIf you have low iron or feel tired, ask a doctor before booking your next donation.",
  },
  {
    keywords: ["type", "group", "compatib", "universal", "o neg", "o-", "ab pos", "ab+", "match", "rare"],
    reply:
      "O-negative red cells are the universal donor type because they can be given to almost anyone in an emergency. AB-positive is the universal recipient for red cells.\n\nFor plasma, the pattern is reversed: AB donors are universal plasma donors. In general, O-negative can give to all groups; A-negative to A and AB; B-negative to B and AB; AB-negative only to AB. Positive types follow the same pattern plus their matching positive group.\n\nThe blood bank will always confirm matching before a transfusion.",
  },
  {
    keywords: ["why", "benefit", "importance", "need", "shortage", "save"],
    reply:
      "One whole-blood donation can be separated into red cells, plasma and platelets, so it may help up to three patients. That includes people with road injuries, mothers during childbirth, children with thalassaemia, and patients having surgery or cancer treatment.\n\nDonated blood cannot be made in a factory — it depends entirely on willing donors. A short, safe visit can be the difference between life and death for someone nearby.\n\nIf you are eligible, consider booking with a recognised blood bank or hospital.",
  },
  {
    keywords: ["cost", "money", "paid", "price", "sell", "buy", "fee"],
    reply:
      "Voluntary blood donation is free and must never be treated as a sale. In Bangladesh, blood is meant to be donated voluntarily; hospitals may charge regulated processing or service fees, but you should not pay someone to donate for you.\n\nIf you are asked to sell blood or pay an unofficial broker, please raise it with the hospital authority. For guidance on a specific hospital's policy, contact that hospital directly.",
  },
  {
    keywords: ["thalassemia", "thalassaemia", "cancer", "platelet", "plasma", "dengue", "dialysis"],
    reply:
      "People with thalassaemia, cancer, dengue or other conditions may need repeated red-cell or platelet transfusions. Regular, voluntary donors are especially valuable for them.\n\nDonation needs vary by patient and hospital, and the treating doctor decides what is required. If you want to support a specific patient, coordinate with the hospital's blood bank so the right component is arranged.\n\nFor your own eligibility, the blood bank's screening team can advise you.",
  },
];

function fallbackReply(message: string): string {
  const text = message.toLowerCase().trim();

  if (/(emergency|heavy bleeding|unconscious|not breathing|accident|stroke|heart attack|সাড়া|জরুরি)/.test(text)) {
    return EMERGENCY_REPLY;
  }
  if (/^(hi|hello|hey|salam|assalam|assalamu|আসসালামু|হ্যালো)/.test(text)) {
    return GREETING_REPLY;
  }

  let bestMatch: FaqEntry | null = null;
  let bestScore = 0;

  for (const entry of FAQS) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (text.includes(keyword)) score += keyword.length >= 5 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  return bestMatch ? bestMatch.reply : GENERAL_REPLY;
}

async function askGemini(input: ChatRequestInput): Promise<string | null> {
  const contents = [
    ...input.history.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    })),
    { role: "user", parts: [{ text: input.message }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 420 },
      }),
      signal: AbortSignal.timeout(20000),
    },
  );

  if (!response.ok) return null;
  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();
  return text || null;
}

async function askOpenAi(input: ChatRequestInput): Promise<string | null> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      temperature: 0.4,
      max_tokens: 420,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...input.history.map((item) => ({ role: item.role, content: item.content })),
        { role: "user", content: input.message },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) return null;
  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

export async function answerBloodDonationQuestion(input: ChatRequestInput) {
  if (env.GEMINI_API_KEY) {
    try {
      const reply = await askGemini(input);
      if (reply) return { reply, provider: "gemini" as const };
    } catch (error) {
      console.warn("[chat] Gemini request failed, using knowledge base:", (error as Error).message);
    }
  } else if (env.OPENAI_API_KEY) {
    try {
      const reply = await askOpenAi(input);
      if (reply) return { reply, provider: "openai" as const };
    } catch (error) {
      console.warn("[chat] OpenAI request failed, using knowledge base:", (error as Error).message);
    }
  }

  return { reply: fallbackReply(input.message), provider: "knowledge-base" as const };
}
