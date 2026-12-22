import type { CalculatorEducationalContent } from "@/types/calculator";

interface Guide {
  overview: string;
  steps: string[];
  formula: string;
  method: string;
  example: [string, string, string];
  questions: [string, string][];
  reference: string;
}
const guides: Record<string, Guide> = {
  "online-timer": {
    overview:
      "A countdown shows how much time is left. Study mode times one focus block. Pomodoro alternates focus and rest.",
    steps: [
      "Choose a preset or enter hours, minutes and seconds.",
      "For a study cycle, choose Pomodoro and adjust the lengths and number of sessions.",
      "Check sound settings and press Start. Pause to stop the countdown temporarily.",
    ],
    formula: "R=\\max(0,D-t)",
    method:
      "D is the finish time and t is the current clock time. The timer rounds the remaining seconds up for display.",
    example: [
      "A 90-second countdown",
      "Start at 12:00:00. The deadline is 12:01:30. At 12:01:05, subtract the clock time from the deadline.",
      "25 seconds left",
    ],
    questions: [
      [
        "Will an alarm work if I close the tab?",
        "Closing the page ends the countdown. Sleeping devices may delay sounds until they wake.",
      ],
      [
        "What does Repeat do?",
        "It restarts the entire countdown or focus cycle after the last stage.",
      ],
      [
        "When is the long break?",
        "It follows the final focus session. Earlier sessions have short breaks.",
      ],
      [
        "Can I study silently?",
        "Turn off Alarm sound and leave notifications disabled. The tab title still shows time remaining.",
      ],
    ],
    reference: "Deadline timing and browser alerts",
  },
  "online-stopwatch": {
    overview: "A stopwatch counts up from zero. Each lap measures one section of your run or task.",
    steps: [
      "Press Start as the activity begins.",
      "Press Lap at each checkpoint. The clock keeps running.",
      "Pause at the finish and copy the results or download the lap table.",
    ],
    formula: "L_i=T_i-T_{i-1}",
    method:
      "Subtract the previous checkpoint time from this one. The first checkpoint starts at zero. The average uses completed laps only.",
    example: [
      "Two laps in 25 seconds",
      "Record a lap at 10 seconds and another at 25. The second lap took 25 − 10 = 15 seconds.",
      "Average lap = (10 + 15) ÷ 2 = 12.5 seconds",
    ],
    questions: [
      [
        "Does pause count towards elapsed time?",
        "Paused time is excluded even when you resume repeatedly.",
      ],
      [
        "What does the smallest digit mean?",
        "It represents a hundredth of a second. Screen refresh and reaction times limit practical accuracy.",
      ],
      [
        "What if the device sleeps?",
        "The stopwatch reads a monotonic browser clock. Some systems stop this clock during sleep.",
      ],
      [
        "How do I keep a record?",
        "Download the CSV before resetting or closing this tab. It includes up to 1,000 laps.",
      ],
    ],
    reference: "Monotonic elapsed time and lap differences",
  },
  "graphing-calculator": {
    overview:
      "Compare up to six functions of x. The graph shows where their values rise, fall or meet.",
    steps: [
      "Type a function such as 2(x+1) or y = x².",
      "Add another equation and choose degrees or radians for trigonometry.",
      "Drag the graph or use arrow keys to move. Zoom with + and −.",
      "Open the table to inspect nearby values or export the plotted curves as a PNG.",
    ],
    formula: "y=f(x)",
    method:
      "Each point pairs an input x with the output f(x). The plot checks extra points where the curve bends sharply and skips undefined values. Narrow gaps and fast oscillations can be missed between samples.",
    example: [
      "Compare a line with a parabola",
      "At x = 3, the line 2x + 3 gives 6 + 3. The parabola x² gives 3 × 3.",
      "Both curves pass through (3, 9).",
    ],
    questions: [
      [
        "How do I enter powers?",
        "Use x^3 for a cube and parentheses for a fractional exponent, as in x^(1/2).",
      ],
      [
        "Which log does log(x) mean?",
        "log uses base 10. Use ln for a natural logarithm or exp for a power of e.",
      ],
      [
        "Why is there a gap in 1/x?",
        "Division by zero is undefined. The two branches lie on opposite sides of the vertical axis.",
      ],
      [
        "Are the coordinates exact?",
        "They are numerical approximations. Zoom in and check a suspected intersection by substitution.",
      ],
      [
        "How do I plot a sine wave?",
        "Enter sin(x). In radians one period spans 2π. In degrees it spans 360.",
      ],
    ],
    reference: "Cartesian coordinates and adaptive numerical sampling",
  },
  "coin-flip": {
    overview:
      "Use a single toss for a choice or a larger batch to explore probability. Each outcome has the same chance on each toss.",
    steps: [
      "Choose the number of flips.",
      "Optionally replace Heads and Tails with two distinct choices.",
      "Press Flip coin. Compare the counts and percentages for the entire session.",
    ],
    formula: "P(H)=\\tfrac12,\\quad f_H=100H/N",
    method:
      "H counts heads and N counts all tosses. Divide the heads count by the total and multiply by 100 for the observed percentage.",
    example: [
      "Ten independent tosses",
      "Suppose six of ten tosses show heads. Then 6 ÷ 10 × 100 = 60%.",
      "60% heads and 40% tails",
    ],
    questions: [
      [
        "Will 100 flips give exactly 50 heads?",
        "The expected count is 50. A particular batch can have more or fewer.",
      ],
      [
        "Does a run of heads make tails more likely?",
        "The next toss is independent. Each face still has a one-in-two chance.",
      ],
      [
        "What determines the result?",
        "The browser supplies a random byte for each toss. Half of the possible bytes are even and half are odd.",
      ],
      [
        "What happens when I rename a side?",
        "The new label applies to that face throughout the history. Reset before starting a different decision.",
      ],
    ],
    reference: "Equal probability and observed frequency",
  },
  "random-number-generator": {
    overview:
      "Choose whole numbers between two endpoints. Both endpoints are eligible, including negative integers and zero.",
    steps: [
      "Enter the minimum and maximum or select a preset.",
      "Set a quantity from 1 to 1,000. Turn off duplicates for a draw without replacement.",
      "Choose an order, generate the numbers and copy or download them.",
    ],
    formula: "N=b-a+1",
    method:
      "The range from minimum a to maximum b contains N integers. The sampler discards a partial group of random values so that every integer has the same number of possible draws.",
    example: [
      "Draw three students from seats 7 through 10",
      "There are 10 − 7 + 1 = 4 seats. Turn off duplicates and choose three.",
      "One possible selection is 10, 7, 9.",
    ],
    questions: [
      [
        "Can I draw every number once?",
        "Choose a quantity equal to the range size, up to 1,000, and disable duplicates.",
      ],
      ["Are the endpoints included?", "Yes. A range from 5 to 5 always returns 5."],
      [
        "How large can a number be?",
        "Each endpoint must be a whole number between −9,007,199,254,740,991 and 9,007,199,254,740,991.",
      ],
      [
        "Does sorting affect the draw?",
        "Sorting changes the order after selection. It leaves the selected values intact.",
      ],
    ],
    reference: "Inclusive integer ranges and sampling without replacement",
  },
  "factor-calculator": {
    overview:
      "Factors divide a number exactly. Pairs show how the same number can form rectangles with different side lengths.",
    steps: [
      "Enter a positive whole number up to 1,000,000.",
      "Read the factor chips and their sum.",
      "Expand the pairs and factor tree to follow the divisions.",
    ],
    formula: "n=p^a q^b\\ \\Rightarrow\\ d(n)=(a+1)(b+1)",
    method:
      "For each distinct prime choose a power from zero through its exponent. Multiply the number of choices for every prime to count all positive divisors.",
    example: [
      "Arrange 12 tiles",
      "Use 1 × 12, 2 × 6 or 3 × 4. Also, 12 = 2² × 3, giving (2 + 1)(1 + 1) choices.",
      "Six factors – 1, 2, 3, 4, 6 and 12",
    ],
    questions: [
      [
        "Why stop at the square root?",
        "In every factor pair at least one number is at most the square root.",
      ],
      [
        "Why does 36 have nine factors?",
        "36 = 2² × 3², giving 3 × 3 choices. The pair 6 × 6 contributes just one distinct factor.",
      ],
      ["What are the factors of 1?", "The only positive divisor is 1."],
      [
        "Why exclude zero?",
        "Every nonzero integer divides zero, so a complete list would be infinite.",
      ],
    ],
    reference: "Divisor pairs and the divisor-count formula",
  },
  "gcf-calculator": {
    overview:
      "GCF, HCF and GCD all mean the largest positive whole number that divides every input exactly.",
    steps: [
      "Enter two to twelve integers separated by commas or spaces.",
      "Follow the remainders in the Euclidean algorithm.",
      "Check the reduced ratio and compare the common factors for classroom examples.",
    ],
    formula: "\\gcd(a,b)=\\gcd(b,a\\bmod b)",
    method:
      "Replace the larger number by its remainder after division. Stop when the remainder is zero. Combine the result with the next input until all have been used.",
    example: [
      "Pack 24, 36 and 60 pencils by colour",
      "The GCF of 24 and 36 is 12. That also divides 60. Dividing each count by 12 gives 2, 3 and 5.",
      "Make 12 identical packs with 2, 3 and 5 pencils of each colour.",
    ],
    questions: [
      ["How do I find the HCF?", "Use this same calculation. HCF means highest common factor."],
      [
        "What happens with negatives?",
        "The calculation uses absolute values and keeps the original signs in the reduced ratio.",
      ],
      [
        "What if all inputs are zero?",
        "Every positive integer divides zero. There is no largest one, so the algorithm returns 0 by convention.",
      ],
      [
        "Why is the list sometimes missing?",
        "Common factors are listed for GCFs from 1 through 1,000,000. Larger safe integers still use exact division.",
      ],
    ],
    reference: "Euclidean algorithm for the greatest common divisor",
  },
  "lcm-calculator": {
    overview:
      "The least common multiple is the earliest positive shared step for repeating events with nonzero intervals.",
    steps: [
      "Type the integer intervals in the same unit.",
      "Check the LCM and the next common multiples.",
      "Follow each division and multiplication to see how the GCF removes repeated factors.",
    ],
    formula: "\\mathrm{lcm}(a,b)=\\left|\\frac{a}{\\gcd(a,b)}b\\right|",
    method:
      "For nonzero inputs divide one value by the GCF before multiplying. Repeat with each additional value.",
    example: [
      "Two buses leave together",
      "One runs every 4 minutes and the other every 6. Their GCF is 2. Calculate (4 ÷ 2) × 6.",
      "They leave together again in 12 minutes.",
    ],
    questions: [
      [
        "What does lowest common multiple mean?",
        "Lowest and least refer to the same shared multiple.",
      ],
      [
        "Why does a zero give zero?",
        "The only multiple of zero is zero. The conventional LCM is 0 and there are no positive common multiples.",
      ],
      ["Can I enter negative values?", "Yes. The result uses their absolute values."],
      [
        "When is the LCM the product?",
        "For two positive numbers with GCF 1, such as 7 and 11, the LCM is their product, 77.",
      ],
    ],
    reference: "Product relationship between GCF and LCM",
  },
  "word-counter": {
    overview:
      "Check an essay, a speech or an IELTS or PTE practice response against a word target while you write.",
    steps: [
      "Paste or type your draft in the editor.",
      "Choose a preset or enter a custom word target.",
      "Open More statistics to adjust reading and speaking speeds.",
      "Review repeated words and download a TXT copy before leaving.",
    ],
    formula: "t=60W/r",
    method:
      "W is the word count and r is the speed in words per minute. Estimates round up to whole seconds. A blank line starts a new paragraph. A single line break starts a new line.",
    example: [
      "Plan a 500-word speech",
      "At 130 words per minute, 500 × 60 ÷ 130 is about 230.77 seconds.",
      "Estimated speaking time is 3 minutes 51 seconds.",
    ],
    questions: [
      [
        "How do you count words?",
        "Intl.Segmenter identifies word-like units in Unicode text. Internal apostrophes and hyphens join adjacent words. Extra spaces add no words.",
      ],
      [
        "How are emoji counted?",
        "A visible grapheme such as a family emoji counts as one character in supporting browsers. The second character total excludes whitespace including line breaks.",
      ],
      [
        "What if my browser lacks Intl.Segmenter?",
        "The fallback groups Unicode letters, marks and numbers, counts code points and splits sentences at common punctuation and line breaks. Complex scripts and emoji can differ.",
      ],
      [
        "Will my exam count match?",
        "Exam platforms may treat numbers, symbols and compound words differently. Use the displayed total for practice.",
      ],
      [
        "Where does my draft go?",
        "The page processes text in memory. It does not save drafts. Download a copy to keep your work.",
      ],
      [
        "How is keyword frequency measured?",
        "The list groups words without regard to case and shows up to 15 of the most frequent terms.",
      ],
    ],
    reference: "Unicode segmentation and words-per-minute estimates",
  },
  "prime-number-checker": {
    overview:
      "A prime has exactly two positive divisors, 1 and itself. A composite whole number above 1 has at least one other divisor.",
    steps: [
      "Enter a whole number from 0 to 1,000,000.",
      "Read its classification and divisibility explanation.",
      "Compare the factors with a nearby number or open the prime list.",
    ],
    formula: "2\\le d\\le\\lfloor\\sqrt n\\rfloor",
    method:
      "For n greater than one, test whole divisors d up to the square root. If none divides evenly, the number is prime.",
    example: [
      "Is 25 prime?",
      "The square root is 5. Dividing 25 by 5 leaves no remainder.",
      "25 is composite because 5 × 5 = 25.",
    ],
    questions: [
      ["Why is 1 neither prime nor composite?", "It has only one positive divisor."],
      [
        "Is zero prime?",
        "Zero has infinitely many positive divisors and belongs to neither class.",
      ],
      ["Which even number is prime?", "Only 2. Every larger even number is divisible by 2."],
      [
        "Can I check negative numbers or decimals?",
        "This classroom definition of primality applies to positive whole numbers. Enter the original positive integer without rounding.",
      ],
    ],
    reference: "Trial division up to the square root",
  },
};
export function learningGuide(id: string): CalculatorEducationalContent | undefined {
  const guide = guides[id];
  if (!guide) return;
  const [title, steps, answer] = guide.example;
  return {
    id,
    overview: guide.overview,
    howToUse: guide.steps,
    formula: { nativeMath: true, latex: guide.formula, variables: [], explanation: guide.method },
    workedExamples: [{ title, inputsSummary: "", steps: [steps], answer }],
    resultExplanation: "",
    limitations: [],
    faqs: guide.questions.map(([question, answer]) => ({ question, answer })),
    references: [{ label: guide.reference, source: "Method used on this page" }],
    methodologyNote: "",
  };
}
