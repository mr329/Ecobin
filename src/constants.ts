/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const BIN_RULES = {
  BLUE: {
    name: "Blue Bin",
    category: "Paper & Cardboard",
    color: "bg-blue-600",
    border: "border-blue-400",
    text: "text-blue-50",
    items: ["Documents", "Envelopes", "Magazines", "Small boxes"],
    prohibited: ["Food", "Liquid", "Paper towels"],
    tip: "Flatten boxes to save space!"
  },
  YELLOW: {
    name: "Yellow Bin",
    category: "Mixed Recycling",
    color: "bg-yellow-500",
    border: "border-yellow-300",
    text: "text-yellow-950",
    items: ["Plastic bottles", "Glass bottles", "Cans", "Takeaway containers"],
    prohibited: ["Drink cartons", "Food", "Lids (usually)"],
    tip: "Rinse containers before recycling."
  },
  BROWN: {
    name: "Brown Bin",
    category: "Dry Waste",
    color: "bg-amber-800",
    border: "border-amber-600",
    text: "text-amber-50",
    items: ["Soft plastics", "Coffee cups", "Paper towels", "Drink cartons (Tetra Paks)"],
    prohibited: ["Glass", "Metal", "Loose food"],
    tip: "Tetra Paks go here, not in the blue bin!"
  },
  GREEN: {
    name: "Green Bin",
    category: "Food Waste",
    color: "bg-emerald-600",
    border: "border-emerald-400",
    text: "text-emerald-50",
    items: ["Food scraps", "Coffee grounds", "Tea bags"],
    prohibited: ["Packaging", "Cardboard", "Plastic bags"],
    tip: "Remove all packaging before composting."
  }
};

export const RECYCLING_FACTS = [
  "Recycling one aluminum can saves enough energy to run a TV for three hours.",
  "Glass can be recycled indefinitely without losing purity or quality.",
  "Plastic takes up to 500 years to fully decompose in a landfill.",
  "The average person generates over 4 pounds of trash every single day.",
  "Recycling paper saves 70% less energy than making it from raw wood."
];

export const MINI_QUIZ = [
  {
    question: "Can greasy pizza boxes be recycled in the Blue Bin?",
    options: ["Yes", "No"],
    answer: 1, // No
    explanation: "Grease contaminates paper recycling. Put greasy parts in the Brown or Green bin!"
  },
  {
    question: "Should you leave the cap on plastic bottles?",
    options: ["Yes", "No"],
    answer: 1, // No
    explanation: "Caps are often made of different plastic. Check local rules, but usually they should be removed."
  },
  {
    question: "Is a coffee cup recyclable in the Blue Bin?",
    options: ["Yes", "No"],
    answer: 1, // No
    explanation: "Most coffee cups have a plastic lining. They belong in the Brown bin."
  }
];
