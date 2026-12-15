import type { CalculatorEducationalContent } from "@/types/calculator";

export const CONVERTER_EDUCATION: Record<string, CalculatorEducationalContent> = {
  "kg-to-lbs": {
    id: "kg-to-lbs",
    overview:
      "Convert mass values between kilograms (kg), avoirdupois pounds (lbs), grams (g), and ounces (oz) using exact international conversion constants.",
    howToUse: [
      "Enter the numeric mass value to convert.",
      "Select the source unit in From and the destination unit in To.",
      "Click Swap Units to reverse the conversion direction instantly.",
    ],
    formula: {
      title: "International Avoirdupois Mass Conversion",
      latex: "\\text{lbs} = \\frac{\\text{kg}}{0.45359237} \\approx \\text{kg} \\times 2.20462262",
      variables: [
        { symbol: "\\text{kg}", meaning: "Mass in SI kilograms.", unit: "kg" },
        {
          symbol: "\\text{lbs}",
          meaning: "Mass in international avoirdupois pounds.",
          unit: "lbs",
        },
      ],
      explanation:
        "Converts the source unit into kilograms using its exact SI mass factor, then divides by the target unit's kilogram factor.",
      assumptions:
        "Defined by the 1959 International Yard and Pound Agreement: 1 lb = 0.45359237 kg exactly.",
    },
    workedExamples: [
      {
        title: "Convert 10 Kilograms to Pounds",
        inputsSummary: "Value = 10 kg",
        steps: [
          "Step 1: Divide by exact pound mass in kg: 10 ÷ 0.45359237.",
          "Step 2: 10 ÷ 0.45359237 = 22.0462262 lbs.",
        ],
        answer: "22.0462262 lbs",
      },
    ],
    resultExplanation:
      "Displays the exact base-10 converted mass in your selected unit along with the target symbol.",
    referenceTable: {
      id: "kg-to-lbs-table",
      title: "Kilograms to Pounds Quick Reference",
      columns: ["Kilograms (kg)", "Pounds (lbs)", "Ounces (oz)"],
      initialRowsCount: 5,
      rows: [
        ["1 kg", "2.2046 lbs", "35.274 oz"],
        ["5 kg", "11.0231 lbs", "176.37 oz"],
        ["10 kg", "22.0462 lbs", "352.74 oz"],
        ["25 kg", "55.1156 lbs", "881.85 oz"],
        ["50 kg", "110.2311 lbs", "1,763.70 oz"],
        ["75 kg", "165.3467 lbs", "2,645.55 oz"],
        ["100 kg", "220.4623 lbs", "3,527.40 oz"],
      ],
    },
    limitations: [
      "Uses avoirdupois pounds (commercial mass), not troy pounds used for precious metals.",
      "Distinguish physical mass (kg/lb) from gravitational force (Newtons / pound-force) in engineering stress analysis.",
    ],
    faqs: [
      {
        question: "How many pounds are in 1 kilogram?",
        answer:
          "One kilogram equals approximately 2.20462262 avoirdupois pounds, derived from the exact treaty definition 1 lb = 0.45359237 kg.",
      },
      {
        question: "Can I convert pounds back to kilograms here?",
        answer: "Yes. Click Swap Units or choose Pounds (lbs) in From and Kilograms (kg) in To.",
      },
      {
        question: "What is the difference between mass and weight?",
        answer:
          "Mass measures matter (constant everywhere), while weight is gravitational force depending on local gravity; everyday commerce uses kg and lbs interchangeably for mass.",
      },
      {
        question: "Does this support grams and ounces as well?",
        answer:
          "Yes. Both grams (g) and avoirdupois ounces (oz) are available in the unit dropdowns.",
      },
      {
        question: "Are negative weights rejected?",
        answer: "Validation restricts input to finite decimal numbers using Decimal.js precision.",
      },
    ],
    references: [
      {
        label: "NIST Handbook 44 — Appendix C: General Tables of Units of Measurement",
        source: "National Institute of Standards and Technology",
        note: "Exact equivalence 1 avoirdupois pound = 0.45359237 kg.",
      },
    ],
    methodologyNote:
      "Evaluated via exact kilogram base factors using Decimal.js division and multiplication.",
  },

  "cm-to-inches": {
    id: "cm-to-inches",
    overview:
      "Convert length measurements between centimeters (cm), inches (in), millimeters (mm), and meters (m) using the exact international inch standard.",
    howToUse: [
      "Enter a length value.",
      "Choose source and target metric or imperial length units.",
      "Use Swap Units to switch conversion direction.",
    ],
    formula: {
      title: "International Inch to Centimeter Formula",
      latex:
        "\\text{inches} = \\frac{\\text{cm}}{2.54}, \\qquad \\text{cm} = \\text{inches} \\times 2.54",
      variables: [
        { symbol: "\\text{cm}", meaning: "Length in centimeters (0.01 m).", unit: "cm" },
        { symbol: "\\text{inches}", meaning: "Length in international inches.", unit: "in" },
      ],
      explanation:
        "Since 1959, one international inch is defined as exactly 2.54 centimeters (0.0254 meters).",
    },
    workedExamples: [
      {
        title: "Convert 100 cm to Inches",
        inputsSummary: "Value = 100 cm",
        steps: [
          "Step 1: Divide centimeters by 2.54: 100 ÷ 2.54.",
          "Step 2: Result = 39.37007874 inches.",
        ],
        answer: "39.37007874 in",
      },
    ],
    resultExplanation:
      "Gives exact metric-to-imperial conversion without truncated 0.39 approximations.",
    referenceTable: {
      id: "cm-to-in-table",
      title: "Centimeters to Inches Conversion Chart",
      columns: ["Centimeters (cm)", "Inches (in)", "Millimeters (mm)"],
      initialRowsCount: 5,
      rows: [
        ["1 cm", "0.3937 in", "10 mm"],
        ["10 cm", "3.9370 in", "100 mm"],
        ["25 cm", "9.8425 in", "250 mm"],
        ["50 cm", "19.6850 in", "500 mm"],
        ["100 cm", "39.3701 in", "1,000 mm"],
        ["150 cm", "59.0551 in", "1,500 mm"],
        ["200 cm", "78.7402 in", "2,000 mm"],
      ],
    },
    limitations: [
      "Uses the international inch (2.54 cm exactly), not historic regional survey inches.",
      "Check architectural tolerances before rounding dimensions for manufacturing.",
    ],
    faqs: [
      {
        question: "Exactly how many centimeters are in one inch?",
        answer: "One international inch is defined as exactly 2.54 centimeters.",
      },
      {
        question: "How many inches is 100 cm?",
        answer: "100 cm equals approximately 39.37 inches (1 meter).",
      },
      {
        question: "Can I convert millimeters or meters here?",
        answer: "Yes. Both mm and m are included in the From and To unit selectors.",
      },
      {
        question: "How do I convert height in centimeters to feet and inches?",
        answer:
          "Divide cm by 2.54 to get total inches, then divide by 12 for whole feet and remainder inches.",
      },
      {
        question: "Is 2.54 exact or rounded?",
        answer: "It is an exact international definition with zero approximation error.",
      },
    ],
    references: [
      {
        label: "1959 International Yard and Pound Agreement (NIST)",
        source: "National Institute of Standards and Technology",
      },
    ],
    methodologyNote: "Converts via exact meter base factors (1 in = 0.0254 m) in Decimal.js.",
  },

  "celsius-to-fahrenheit": {
    id: "celsius-to-fahrenheit",
    overview:
      "Convert absolute temperatures accurately between Celsius (°C), Fahrenheit (°F), and Kelvin (K) with physical zero-Kelvin protection.",
    howToUse: [
      "Enter a temperature value (negative temperatures are supported).",
      "Pick Celsius (°C), Fahrenheit (°F), or Kelvin (K) for source and target scales.",
      "Click Swap Units to invert the direction.",
    ],
    formula: {
      title: "Temperature Scale Conversion Equations",
      latex:
        "T_{\\text{°F}} = T_{\\text{°C}} \\times \\frac{9}{5} + 32, \\qquad T_{\\text{K}} = T_{\\text{°C}} + 273.15",
      variables: [
        { symbol: "T_{\\text{°C}}", meaning: "Temperature point in degrees Celsius.", unit: "°C" },
        {
          symbol: "T_{\\text{°F}}",
          meaning: "Temperature point in degrees Fahrenheit.",
          unit: "°F",
        },
        {
          symbol: "T_{\\text{K}}",
          meaning: "Thermodynamic absolute temperature in Kelvin.",
          unit: "K",
        },
      ],
      explanation:
        "Temperature scales do not share a zero point, so converting requires both scaling by 9/5 (or 5/9) and shifting by the 32° freezing offset or 273.15 absolute-zero offset.",
      assumptions:
        "Converts absolute temperature readings rather than relative temperature intervals (ΔT).",
    },
    workedExamples: [
      {
        title: "Convert 25 °C to Fahrenheit",
        inputsSummary: "T = 25 °C",
        steps: [
          "Step 1: Multiply Celsius by 9/5 (1.8): 25 × 1.8 = 45.",
          "Step 2: Add 32: 45 + 32 = 77 °F.",
        ],
        answer: "77 °F",
      },
    ],
    resultExplanation:
      "Outputs the exact temperature point on the target scale and prevents physically impossible temperatures below 0 Kelvin (−273.15 °C).",
    referenceTable: {
      id: "temperature-benchmarks",
      title: "Common Temperature Benchmarks",
      columns: ["Celsius (°C)", "Fahrenheit (°F)", "Kelvin (K)", "Reference Point"],
      rows: [
        ["−273.15 °C", "−459.67 °F", "0 K", "Absolute zero"],
        ["−40 °C", "−40 °F", "233.15 K", "Scale intersection"],
        ["0 °C", "32 °F", "273.15 K", "Water freezing point"],
        ["25 °C", "77 °F", "298.15 K", "Room / standard temperature"],
        ["37 °C", "98.6 °F", "310.15 K", "Typical human body temp"],
        ["100 °C", "212 °F", "373.15 K", "Water boiling point (1 atm)"],
      ],
    },
    limitations: [
      "Do not use this formula for temperature differences (a ΔT rise of 10 °C equals 18 °F, not 50 °F).",
      "Temperatures below 0 K (−273.15 °C / −459.67 °F) return a validation error.",
    ],
    faqs: [
      {
        question: "Why do Celsius and Fahrenheit both read −40 at the same temperature?",
        answer: "Solving C = C × 9/5 + 32 gives −4/5 C = 32, so C = −40 °C = −40 °F.",
      },
      {
        question:
          "Is there a difference between converting a temperature reading and a temperature change?",
        answer:
          "Yes. Reading conversion includes +32 (or −32), while change conversion only multiplies or divides by 9/5.",
      },
      {
        question: "Can I enter negative Celsius or Fahrenheit temperatures?",
        answer:
          "Yes, negative values down to absolute zero (−273.15 °C or −459.67 °F) are supported.",
      },
      {
        question: "Why does Kelvin not use a degree symbol?",
        answer:
          "By SI convention, Kelvin (K) is an absolute unit of thermodynamic temperature rather than a relative degree scale.",
      },
      {
        question: "Why do I get an error below −273.15 °C?",
        answer:
          "0 Kelvin (−273.15 °C) represents absolute zero, the lower bound of classical thermodynamic temperature.",
      },
    ],
    references: [
      {
        label: "BIPM SI Brochure — Kelvin Definition",
        source: "International Bureau of Weights and Measures (BIPM)",
      },
    ],
    methodologyNote:
      "Routes Celsius as the pivot using exact rational Decimal arithmetic (9/5 and 273.15).",
  },

  "feet-to-meters": {
    id: "feet-to-meters",
    overview:
      "Convert length and elevation between international feet (ft), meters (m), yards (yd), and inches (in).",
    howToUse: [
      "Type the measurement in feet or another length unit.",
      "Choose From and To units.",
      "Review the exact converted measurement.",
    ],
    formula: {
      title: "International Foot to Meter Conversion",
      latex:
        "\\text{meters} = \\text{feet} \\times 0.3048, \\qquad \\text{feet} = \\frac{\\text{meters}}{0.3048}",
      variables: [
        { symbol: "\\text{feet}", meaning: "Length in international feet.", unit: "ft" },
        { symbol: "\\text{meters}", meaning: "Length in SI meters.", unit: "m" },
      ],
      explanation: "One international foot equals exactly 0.3048 meters (12 inches × 2.54 cm).",
    },
    workedExamples: [
      {
        title: "Convert 10 Feet to Meters",
        inputsSummary: "Value = 10 ft",
        steps: ["Step 1: Multiply feet by 0.3048: 10 × 0.3048 = 3.048 m."],
        answer: "3.048 m",
      },
    ],
    resultExplanation: "Exact length conversion aligned to international SI metric standards.",
    referenceTable: {
      id: "ft-to-m-table",
      title: "Feet to Meters Reference Chart",
      columns: ["Feet (ft)", "Meters (m)", "Yards (yd)"],
      rows: [
        ["1 ft", "0.3048 m", "0.3333 yd"],
        ["5 ft", "1.524 m", "1.6667 yd"],
        ["10 ft", "3.048 m", "3.3333 yd"],
        ["50 ft", "15.24 m", "16.6667 yd"],
        ["100 ft", "30.48 m", "33.3333 yd"],
      ],
    },
    limitations: [
      "Uses the international foot (0.3048 m exactly), distinct from legacy US Survey Foot (1200/3937 m) phased out by NIST after 2022.",
    ],
    faqs: [
      {
        question: "How many meters are in 1 foot?",
        answer: "One international foot equals exactly 0.3048 meters.",
      },
      {
        question: "How many feet are in 1 meter?",
        answer: "1 meter ÷ 0.3048 equals approximately 3.2808399 feet.",
      },
      {
        question: "Does this support yards and inches too?",
        answer: "Yes, yards (0.9144 m) and inches (0.0254 m) are included.",
      },
      {
        question: "Is 0.3048 exact?",
        answer: "Yes, defined exactly under the 1959 International Yard and Pound Agreement.",
      },
      {
        question: "When would US Survey Feet differ?",
        answer:
          "Only in legacy geodetic land surveys over very long distances (approx. 2 parts per million); NIST retired the US survey foot in 2023.",
      },
    ],
    references: [
      {
        label: "NIST Deprecation of US Survey Foot (Federal Register 2020)",
        source: "National Institute of Standards and Technology",
      },
    ],
    methodologyNote: "Uses meter base factor 0.3048 m per foot via Decimal.js.",
  },

  "liters-to-gallons": {
    id: "liters-to-gallons",
    overview:
      "Convert liquid volume cleanly between liters (L), US liquid gallons (US gal), UK Imperial gallons (UK gal), and milliliters (mL).",
    howToUse: [
      "Enter a fluid volume amount.",
      "Carefully choose whether you mean US Liquid Gallons or UK Imperial Gallons.",
      "Read the converted volume immediately.",
    ],
    formula: {
      title: "US Liquid Gallon vs UK Imperial Gallon",
      latex: "\\text{US gal} = \\frac{L}{3.785411784}, \\qquad \\text{UK gal} = \\frac{L}{4.54609}",
      variables: [
        { symbol: "L", meaning: "Liquid volume in liters (1 dm³).", unit: "L" },
        {
          symbol: "\\text{US gal}",
          meaning: "US liquid gallon (231 cubic inches).",
          unit: "US gal",
        },
        {
          symbol: "\\text{UK gal}",
          meaning: "UK Imperial gallon (4.54609 L exact).",
          unit: "UK gal",
        },
      ],
      explanation:
        "Separates the two common gallon standards so fuel economy, water tank sizing, and cooking volumes never mix up ~3.785 L and ~4.546 L.",
    },
    workedExamples: [
      {
        title: "Convert 10 Liters to US Liquid Gallons",
        inputsSummary: "Value = 10 L",
        steps: [
          "Step 1: Divide liters by 3.785411784.",
          "Step 2: 10 ÷ 3.785411784 ≈ 2.64172052 US gal.",
        ],
        answer: "2.64172052 US gal",
      },
    ],
    resultExplanation:
      "Because an Imperial gallon is roughly 20% larger than a US liquid gallon, checking the exact label prevents sizing mistakes.",
    referenceTable: {
      id: "liters-gallons-table",
      title: "Liters vs US & UK Gallons Comparison",
      columns: ["Liters (L)", "US Liquid Gallons", "UK Imperial Gallons"],
      rows: [
        ["1 L", "0.2642 US gal", "0.2200 UK gal"],
        ["5 L", "1.3209 US gal", "1.0998 UK gal"],
        ["10 L", "2.6417 US gal", "2.1997 UK gal"],
        ["20 L", "5.2834 US gal", "4.3994 UK gal"],
        ["50 L", "13.2086 US gal", "10.9985 UK gal"],
      ],
    },
    criticalNotice:
      "Always verify US Liquid Gallon (3.7854 L, North America/Latin America) vs UK Imperial Gallon (4.5461 L, UK/Commonwealth fuel ratings).",
    limitations: [
      "Excludes the rare US dry gallon (4.40488 L).",
      "Thermal expansion can change actual liquid volume with temperature changes.",
    ],
    faqs: [
      {
        question: "Why is a US gallon smaller than a UK gallon?",
        answer:
          "The US liquid gallon (231 in³, ~3.785 L) follows pre-1824 British wine gallon standards, while the UK Imperial gallon (4.54609 L) was redefined in 1824.",
      },
      {
        question: "How many liters are in 1 US gallon?",
        answer: "Exactly 3.785411784 liters.",
      },
      {
        question: "How many liters are in 1 Imperial gallon?",
        answer: "Exactly 4.54609 liters.",
      },
      {
        question: "Can I convert milliliters (mL) to gallons?",
        answer: "Yes, Milliliters (mL) is included in both dropdown lists.",
      },
      {
        question: "How does this affect MPG fuel efficiency?",
        answer:
          "Because UK gallons hold 20% more fuel, a car rated at 50 UK MPG gets about 41.6 US MPG on identical fuel burn.",
      },
    ],
    references: [
      {
        label: "NIST Handbook 44 & UK Weights and Measures Act 1985",
        source: "NIST / UK Legislation",
      },
    ],
    methodologyNote: "Uses exact 3.785411784 L (US) and 4.54609 L (Imperial) factors.",
  },

  "km-to-miles": {
    id: "km-to-miles",
    overview:
      "Convert travel and geographic distances between kilometers (km), statute miles (mi), meters (m), and nautical miles (nmi).",
    howToUse: [
      "Enter a distance value.",
      "Choose From and To units (km, mi, m, nmi).",
      "Inspect the converted distance.",
    ],
    formula: {
      title: "Kilometers to Statute & Nautical Miles",
      latex:
        "\\text{mi} = \\frac{\\text{km} \\times 1000}{1609.344} \\approx \\text{km} \\times 0.62137119",
      variables: [
        { symbol: "\\text{km}", meaning: "Distance in kilometers (1,000 meters).", unit: "km" },
        {
          symbol: "\\text{mi}",
          meaning: "Distance in international statute miles (5,280 ft).",
          unit: "mi",
        },
      ],
      explanation:
        "One international statute mile is defined as 1,609.344 meters (1.609344 km); one international nautical mile equals 1,852 meters.",
    },
    workedExamples: [
      {
        title: "Convert 10 Kilometers to Miles",
        inputsSummary: "Value = 10 km",
        steps: [
          "Step 1: Convert km to meters: 10 × 1,000 = 10,000 m.",
          "Step 2: Divide by 1,609.344: 10,000 ÷ 1,609.344 = 6.21371192 miles.",
        ],
        answer: "6.21371192 mi",
      },
    ],
    resultExplanation:
      "Useful for comparing road distances, running race lengths (e.g., 5K/10K), and speed limits.",
    referenceTable: {
      id: "km-miles-table",
      title: "Popular Running & Travel Distances",
      columns: ["Kilometers (km)", "Miles (mi)", "Nautical Miles (nmi)"],
      rows: [
        ["1 km", "0.6214 mi", "0.5400 nmi"],
        ["5 km", "3.1069 mi", "2.6998 nmi"],
        ["10 km", "6.2137 mi", "5.3996 nmi"],
        ["42.195 km (Marathon)", "26.2188 mi", "22.7835 nmi"],
        ["100 km", "62.1371 mi", "53.9957 nmi"],
      ],
    },
    limitations: [
      "Distinguish road/land statute miles (1.609344 km) from maritime/aviation nautical miles (1.852 km).",
    ],
    faqs: [
      {
        question: "How many miles is a 10K race?",
        answer: "10 kilometers equals approximately 6.214 statute miles.",
      },
      {
        question: "How many kilometers equal 1 mile?",
        answer: "One international mile is exactly 1.609344 kilometers.",
      },
      {
        question: "What is a nautical mile?",
        answer:
          "Used in aviation and maritime navigation, 1 international nautical mile is defined as exactly 1,852 meters (~1.1508 statute miles).",
      },
      {
        question: "Can I use this for speed like km/h to mph?",
        answer:
          "Yes — because both units share the same per-hour denominator, 100 km/h equals 62.14 mph.",
      },
      {
        question: "Why is Fibonacci sometimes used to estimate km to miles?",
        answer:
          "Consecutive Fibonacci numbers approximate the golden ratio (~1.618), which sits close to 1.609 km per mile — useful mentally, though this tool computes the exact ratio.",
      },
    ],
    references: [
      {
        label: "NIST International Mile & BIPM Nautical Mile Definitions",
        source: "NIST / BIPM",
      },
    ],
    methodologyNote: "Converts via exact meter factors (1 mi = 1,609.344 m; 1 nmi = 1,852 m).",
  },

  "mb-to-gb": {
    id: "mb-to-gb",
    overview:
      "Convert digital storage cleanly while explicitly distinguishing SI decimal units (MB/GB, base 1000) from IEC binary units (MiB/GiB, base 1024).",
    howToUse: [
      "Enter a file or drive storage size.",
      "Select exact Decimal (MB/GB) or Binary (MiB/GiB) units in From and To.",
      "Review the converted storage amount.",
    ],
    formula: {
      title: "SI Decimal vs IEC Binary Storage Units",
      latex:
        "1\\text{ GB} = 10^9\\text{ B} = 1000\\text{ MB}, \\qquad 1\\text{ GiB} = 2^{30}\\text{ B} = 1024\\text{ MiB}",
      variables: [
        {
          symbol: "\\text{MB, GB}",
          meaning: "SI decimal powers of 1,000 (used by drive makers & networks).",
        },
        {
          symbol: "\\text{MiB, GiB}",
          meaning: "IEC binary powers of 1,024 (used by RAM & operating systems).",
        },
      ],
      explanation:
        "Converts every unit into raw bytes before dividing by the target byte definition, preventing the common ~7.37% GB-vs-GiB capacity confusion.",
    },
    workedExamples: [
      {
        title: "Convert 1,024 MB to GB vs 1,024 MiB to GiB",
        inputsSummary: "Value = 1,024",
        steps: [
          "Step 1 (SI Decimal): 1,024 MB × 10⁶ B ÷ 10⁹ B = 1.024 GB.",
          "Step 2 (IEC Binary): 1,024 MiB × 2²⁰ B ÷ 2³⁰ B = 1 GiB.",
        ],
        answer: "1.024 GB (Decimal) | 1 GiB (Binary)",
      },
    ],
    resultExplanation:
      "Explains why a 1,000 GB (1 TB) drive displays as ~931 GiB in Windows or macOS utilities that label binary units carelessly.",
    referenceTable: {
      id: "storage-units-table",
      title: "SI Decimal vs IEC Binary Storage Factors",
      columns: ["Unit", "Standard", "Exact Size in Bytes"],
      rows: [
        ["Megabyte (MB)", "SI Decimal", "1,000,000 B (10⁶)"],
        ["Mebibyte (MiB)", "IEC Binary", "1,048,576 B (2²⁰)"],
        ["Gigabyte (GB)", "SI Decimal", "1,000,000,000 B (10⁹)"],
        ["Gibibyte (GiB)", "IEC Binary", "1,073,741,824 B (2³⁰)"],
      ],
    },
    criticalNotice:
      "Pay close attention to MB/GB (base-1000 decimal) versus MiB/GiB (base-1024 binary) — selecting the wrong convention shifts values by ~4.9% at MB/MiB and ~7.4% at GB/GiB.",
    limitations: [
      "Measures bytes (B), not network bandwidth bits (Mbps/Gbps where 1 byte = 8 bits).",
    ],
    faqs: [
      {
        question: "How many MB are in 1 GB?",
        answer:
          "In official SI decimal notation used by SSD and HDD manufacturers, 1 GB = 1,000 MB. In IEC binary notation, 1 GiB = 1,024 MiB.",
      },
      {
        question: "Why does my 500 GB SSD show less free space on my computer?",
        answer:
          "Drive makers count in decimal GB (500 × 10⁹ bytes), which equals about 465.66 binary GiB (~465.7 'GB' in systems displaying base-1024 units).",
      },
      {
        question: "Can I convert between MB and GiB directly?",
        answer:
          "Yes. Because both map through exact byte counts, cross-converting SI decimal and IEC binary units works cleanly.",
      },
      {
        question: "Is MB the same as Mb?",
        answer:
          "No. Uppercase B denotes Bytes while lowercase b denotes bits (1 Byte = 8 bits). This converter measures Bytes.",
      },
      {
        question: "What standard defines MiB and GiB?",
        answer:
          "The International Electrotechnical Commission (IEC 80000-13) introduced mebi (Mi) and gibi (Gi) prefixes in 1998 to end base-1000 vs base-1024 ambiguity.",
      },
    ],
    references: [
      {
        label: "IEC 80000-13: Information Science and Technology Binary Prefixes",
        source: "International Electrotechnical Commission / NIST",
      },
    ],
    methodologyNote:
      "Converts via exact integer byte powers (10^6, 10^9, 2^20, 2^30) in Decimal.js.",
  },

  "hours-to-minutes": {
    id: "hours-to-minutes",
    overview:
      "Convert elapsed time durations accurately across hours (hr), minutes (min), seconds (s), and days (d).",
    howToUse: [
      "Enter a time duration (decimals like 2.5 hours are supported).",
      "Choose source and target time units.",
      "Review the exact converted duration.",
    ],
    formula: {
      title: "Standard Sexagesimal Time Conversion",
      latex:
        "\\text{Minutes} = \\text{Hours} \\times 60, \\qquad \\text{Seconds} = \\text{Hours} \\times 3600",
      variables: [
        { symbol: "\\text{Hours}", meaning: "Duration in decimal hours (60 min).", unit: "hr" },
        { symbol: "\\text{Minutes}", meaning: "Duration in minutes (60 s).", unit: "min" },
        { symbol: "\\text{Seconds}", meaning: "SI base duration unit.", unit: "s" },
      ],
      explanation:
        "Converts the source unit into exact SI seconds (1 min = 60 s, 1 hr = 3,600 s, 1 day = 86,400 s) and divides by target seconds.",
    },
    workedExamples: [
      {
        title: "Convert 2.5 Hours to Minutes",
        inputsSummary: "Value = 2.5 hours",
        steps: ["Step 1: Multiply hours by 60: 2.5 × 60 = 150 minutes."],
        answer: "150 min",
      },
    ],
    resultExplanation:
      "Converts decimal timesheets cleanly into whole minutes and seconds without base-60 rounding confusion.",
    referenceTable: {
      id: "hours-minutes-table",
      title: "Decimal Hours to Minutes Quick Reference",
      columns: ["Decimal Hours", "Minutes", "Hours : Minutes"],
      rows: [
        ["0.25 hr", "15 min", "0h 15m"],
        ["0.50 hr", "30 min", "0h 30m"],
        ["0.75 hr", "45 min", "0h 45m"],
        ["1.50 hr", "90 min", "1h 30m"],
        ["2.50 hr", "150 min", "2h 30m"],
        ["8.00 hr", "480 min", "8h 00m"],
      ],
    },
    limitations: [
      "1.5 hours equals 90 minutes (1 hour 30 minutes), not 1 hour 50 minutes.",
      "Uses fixed 86,400-second mean solar days without DST clock jumps or leap seconds.",
    ],
    faqs: [
      {
        question: "How many minutes is 2.5 hours?",
        answer: "2.5 × 60 equals 150 minutes (2 hours and 30 minutes).",
      },
      {
        question: "Why is 1.25 hours 1 hour 15 minutes instead of 1 hour 25 minutes?",
        answer: "An hour has 60 minutes, so 0.25 of an hour is 25% × 60 = 15 minutes.",
      },
      {
        question: "How many seconds are in a day?",
        answer: "24 × 3,600 equals 86,400 seconds per standard day.",
      },
      {
        question: "Does this convert minutes back to decimal hours?",
        answer: "Yes — select Minutes (min) in From and Hours (hr) in To (or click Swap Units).",
      },
      {
        question: "Are leap seconds or daylight saving shifts included?",
        answer:
          "No. Pure duration conversion treats every minute as 60 seconds and every day as 24 hours.",
      },
    ],
    references: [
      {
        label: "BIPM SI Brochure — Non-SI Units Accepted for Use with SI (min, h, d)",
        source: "International Bureau of Weights and Measures",
      },
    ],
    methodologyNote: "Converts via exact second factors (60, 3600, 86400) using Decimal.js.",
  },
};
