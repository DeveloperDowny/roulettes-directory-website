export const SITE_NAME = "Roulette Directory";
export const SITE_URL = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

// The slugs match the check constraint on roulette_lists.category.
export const CATEGORIES: Record<string, { name: string; headline: string; blurb: string }> = {
  calm: { name: "Calm", headline: "Overwhelmed? Spin for one calm thing.", blurb: "Small, quiet ideas for when your head is full." },
  health: { name: "Health", headline: "Skip the planning. Spin a workout or a healthy habit.", blurb: "Workouts, body care and food, picked for you." },
  learn: { name: "Learn", headline: "Too much to learn? Spin one topic.", blurb: "Code, AI and big ideas, one topic at a time." },
  business: { name: "Business", headline: "Stuck on your startup? Spin the next thing.", blurb: "Ideas, skills and rules for people building alone." },
  people: { name: "People", headline: "Nothing to talk about? Spin a question or a game.", blurb: "Better conversations, silly games and ways to give back." },
  reflect: { name: "Reflect", headline: "Blank page? Spin a prompt.", blurb: "Questions for your journal and tomorrow's plan." },
};
