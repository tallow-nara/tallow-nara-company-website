import type { ProductCopy } from "../lib/commerce/types";

export const englishProducts: Record<string, Partial<ProductCopy>> = {
  calendula: {
    label: "A botanical touch",
    description: "Gentle care with tallow and calendula to help maintain moisture in dry-feeling skin.",
    story: "Tallow, botanical oils and calendula come together in a balm for your daily moisturizing routine.",
    character: "Balm with a botanical blend",
    use: "Moisturizes dry areas",
    benefits: ["Helps maintain skin moisture", "Tallow and botanical oils", "Easy to use in a daily routine"],
    steps: [
      { title: "Start with clean skin", text: "Clean and dry the area you want to care for." },
      { title: "Take a little balm", text: "Use clean hands to scoop a small amount." },
      { title: "Smooth it on", text: "Apply a thin layer to dry-feeling areas. Follow the directions on the packaging." },
    ],
    faqs: [
      { question: "What makes Calendula Balm distinctive?", answer: "It blends tallow with calendula, jojoba and rosehip oils, lavender, chamomile and frankincense. Check the package for the full ingredient list." },
      { question: "Do I rinse it off?", answer: "This balm stays on the skin as a moisturizer. Follow the directions on the packaging." },
    ],
    safety: "Follow the directions and ingredient list on the packaging.",
  },
  multifungsi: {
    name: "Multipurpose Tallow Balm",
    shortName: "Multipurpose Balm",
    label: "One balm, many uses",
    description: "A tallow-based balm for the face, hands and other areas that need moisture.",
    story: "A simple balm for caring for dry-feeling skin throughout the day.",
    character: "Multipurpose balm",
    use: "For face, hands and other dry areas",
    benefits: ["Helps moisturize dry areas", "Suitable for different areas of the skin", "Simple daily care"],
    steps: [
      { title: "Choose an area", text: "Use on clean skin, such as the hands or other dry-feeling areas." },
      { title: "Take a small amount", text: "Use clean hands to scoop a little balm." },
      { title: "Apply gently", text: "Smooth on a thin layer. Follow the directions on the packaging." },
    ],
    faqs: [
      { question: "What does multipurpose mean?", answer: "The balm is intended for different areas, such as the face, hands and dry-feeling areas of the body." },
      { question: "What ingredients are featured?", answer: "The product materials list tallow, extra virgin olive oil and vitamin E. Check the packaging for the full ingredient list." },
    ],
    safety: "Follow the directions and ingredient list on the packaging.",
  },
  soap: {
    category: "Soap",
    label: "A gentle beginning",
    description: "A tallow-based liquid soap for cleansing the skin. A simple first step in your care routine.",
    story: "Tallownara liquid soap combines tallow with coconut oil, vanilla and lavender.",
    character: "Rinse-off liquid soap",
    use: "Cleanses the scalp and body",
    ingredients: ["Tallow", "Coconut oil", "Vanilla", "Lavender"],
    benefits: ["Gently cleanses skin", "Convenient pump bottle", "For your daily cleansing routine"],
    steps: [
      { title: "Pump and lather", text: "Pump 2–4 times and work into a lather in your hands." },
      { title: "Massage gently", text: "Apply to the wet scalp and body." },
      { title: "Rinse thoroughly", text: "Rinse with water. Follow the directions on the packaging." },
    ],
    faqs: [
      { question: "How is it different from tallow balm?", answer: "Liquid soap cleanses and must be rinsed off. Tallow balm moisturizes and stays on the skin." },
      { question: "How do I use it?", answer: "Pump 2–4 times, lather, massage onto the wet scalp and body, then rinse thoroughly." },
    ],
    safety: "Rinse thoroughly and follow the directions on the packaging.",
  },
};

export const englishIngredients = {
  tallow: ["Tallow", "Our base ingredient", "Rendered beef fat forms the base of Tallownara’s balms and soap. Our story draws on Indonesian livestock farming."],
  calendula: ["Calendula", "A botanical touch", "Calendula flowers complement the botanical oils in Luxury Calendula Tallow Balm."],
  jojoba: ["Jojoba and rosehip", "Botanical oils", "The product brochure lists these oils in Luxury Calendula Tallow Balm."],
  olive: ["Olive oil", "In our multipurpose balm", "Extra virgin olive oil appears alongside tallow and vitamin E in the product information."],
  lavender: ["Lavender", "A botanical scent", "Lavender features in Luxury Calendula Tallow Balm and Nourishing Tallow Liquid Soap."],
  coconut: ["Coconut oil", "In our liquid soap", "Coconut oil complements tallow in Nourishing Tallow Liquid Soap. Our brand materials highlight Sumatra as one source of coconut."],
};

export const englishFaqs = [
  { question: "What is tallow?", answer: "Tallow is rendered beef fat. Tallownara uses it as a base for its balms and soap. Each product has its own blend." },
  { question: "How do balm and soap differ?", answer: "Tallow balm stays on the skin as a moisturizer. Nourishing Tallow Liquid Soap is for cleansing and should be rinsed off." },
  { question: "How do I choose a product for my family?", answer: "Start by checking the directions and ingredients for each product. Ask a healthcare professional about use on infants or for specific skin conditions." },
  { question: "Where can I buy Tallownara products?", answer: "Choose an available variant on its product page and add it to your cart. You can also visit our Shopee listings or contact us on WhatsApp." },
  { question: "Where can I see prices?", answer: "Available variants show their prices on the product page. Check your total and shipping cost before you pay." },
];
