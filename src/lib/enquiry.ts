/** What a visitor asks a dealer, and the rules for a request that a dealer could answer. */

export const wishes = {
  drive: "Test drive",
  offer: "An offer",
  question: "Ask a question",
} as const;

export const channels = {
  email: "Email",
  phone: "Phone call",
  text: "Text message",
} as const;

export type Wish = keyof typeof wishes;
export type Channel = keyof typeof channels;

export type Enquiry = {
  wishes: Wish[];
  name: string;
  email: string;
  phone: string;
  channel: Channel;
  place: string;
  message: string;
  consent: boolean;
};

export const emptyEnquiry: Enquiry = {
  wishes: [],
  name: "",
  email: "",
  phone: "",
  channel: "email",
  place: "",
  message: "",
  consent: false,
};

export type Problems = Partial<Record<keyof Enquiry, string>>;

/** One message for each answer that is missing or cannot be right. */
export function check(e: Enquiry): Problems {
  const problems: Problems = {};
  const phone = e.phone.trim();
  if (!e.wishes.length) problems.wishes = "Choose at least one.";
  if (!e.name.trim()) problems.name = "Enter your name.";
  if (!e.email.trim()) problems.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email.trim()))
    problems.email = "Enter an email address like name@example.com.";
  if (!phone && e.channel !== "email")
    problems.phone = "Enter a phone number, or choose email as the way to reach you.";
  else if (phone && (/[^\d\s()+./-]/.test(phone) || phone.replace(/\D/g, "").length < 6))
    problems.phone = "Enter a full phone number, using digits only.";
  if (!e.place.trim()) problems.place = "Enter a city or postcode.";
  if (e.wishes.includes("question") && !e.message.trim()) problems.message = "Write your question.";
  if (!e.consent) problems.consent = "Tick this box so the dealer may answer you.";
  return problems;
}
