export interface NumberMeaning {
  number: number;
  title: string;
  keywords: string;
  description: string;
  guidance: string;
}

/** Traditional Pythagorean themes used consistently across every reading section. */
export const NUMBER_MEANINGS: Record<number, NumberMeaning> = {
  1: {
    number: 1,
    title: "Initiative",
    keywords: "Independence · Beginnings · Leadership",
    description:
      "The number one is traditionally associated with initiative, independence, and the courage to begin. Its emphasis is on self-direction and the ability to stand behind a decision.",
    guidance:
      "Lead with clarity, but allow room for patience and collaboration so that a strong beginning can mature into lasting work.",
  },
  2: {
    number: 2,
    title: "Sensitivity",
    keywords: "Partnership · Receptivity · Diplomacy",
    description:
      "The number two is traditionally associated with receptivity, sensitivity, and the art of working with others. Its emphasis is on harmony and attentive listening.",
    guidance:
      "Value cooperation, yet keep clear boundaries so that sensitivity does not become hesitation or self-neglect.",
  },
  3: {
    number: 3,
    title: "Expression",
    keywords: "Creativity · Communication · Sociability",
    description:
      "The number three is traditionally associated with creative expression, speech, and warmth in company. Its emphasis is on sharing what is inwardly felt.",
    guidance:
      "Give ideas a practical shape and follow them through; expression is strongest when it is joined to steady effort.",
  },
  4: {
    number: 4,
    title: "Structure",
    keywords: "Steadiness · Discipline · Practical work",
    description:
      "The number four is traditionally associated with order, dependability, and patient construction. Its emphasis is on building carefully from what is already present.",
    guidance:
      "Keep the work honest and methodical, while allowing enough flexibility to meet change without rigidity.",
  },
  5: {
    number: 5,
    title: "Movement",
    keywords: "Change · Curiosity · Adaptability",
    description:
      "The number five is traditionally associated with movement, variety, and a readiness to explore. Its emphasis is on freedom and the willingness to adjust.",
    guidance:
      "Use freedom with moderation; the greatest gain comes when change is guided by reflection rather than impulse.",
  },
  6: {
    number: 6,
    title: "Responsibility",
    keywords: "Service · Harmony · Domestic life",
    description:
      "The number six is traditionally associated with care, responsibility, and the wish to create harmony. Its emphasis is on service to family and community.",
    guidance:
      "Care for others without losing sight of your own limits; balanced responsibility is more sustaining than overextension.",
  },
  7: {
    number: 7,
    title: "Inquiry",
    keywords: "Reflection · Analysis · Solitude",
    description:
      "The number seven is traditionally associated with study, reflection, and inward inquiry. Its emphasis is on looking beneath the surface of events.",
    guidance:
      "Protect time for thought, but bring insight back into ordinary action so that understanding becomes useful.",
  },
  8: {
    number: 8,
    title: "Abundance",
    keywords: "Ambition · Organization · Material responsibility",
    description:
      "The number eight is traditionally associated with purposeful effort, organization, and the management of material affairs. Its emphasis is on responsible use of power and resources.",
    guidance:
      "Pursue results with integrity; lasting abundance is described as that which can be held and shared wisely.",
  },
  9: {
    number: 9,
    title: "Completion",
    keywords: "Compassion · Idealism · Universality",
    description:
      "The number nine is traditionally associated with completion, compassion, and a wider concern for humanity. Its emphasis is on what has been learned and what can be released.",
    guidance:
      "Finish what is ready to be finished and let the lesson travel with you; generosity is strongest when it is not drained by regret.",
  },
  11: {
    number: 11,
    title: "Intuition",
    keywords: "Insight · Sensitivity · Illumination",
    description:
      "Eleven is treated in numerology as a master number. It is associated with heightened sensitivity and insight, holding the qualities of one in a more inward and reflective form.",
    guidance:
      "Ground high ideals in ordinary routine. Insight becomes dependable when it is tested patiently and expressed with humility.",
  },
  22: {
    number: 22,
    title: "Master Builder",
    keywords: "Vision · Construction · Large-scale service",
    description:
      "Twenty-two is treated in numerology as a master number. It is associated with the ability to give practical form to a large vision, joining the structure of four with a wider purpose.",
    guidance:
      "Build steadily, share credit, and keep the work useful; the measure of this number is what can actually be made to endure.",
  },
};

export function getNumberMeaning(value: number): NumberMeaning {
  return NUMBER_MEANINGS[value] ?? NUMBER_MEANINGS[1];
}
