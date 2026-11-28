// Original starter resources, written for Padhai and shared under CC BY 4.0.
export const documents = [
  {
    id: "periodic-properties",
    title: "Periodic Table & Periodic Properties",
    subject: "Chemistry",
    level: "Class 11",
    exam: "JEE",
    type: "Study notes",
    pages: 6,
    minutes: 12,
    color: "sage",
    symbol: "atomic",
    label: "THE CHEMISTRY EDITION",
    subtitle: "Patterns. Properties. Possibilities.",
    author: "Padhai Editorial",
    description:
      "Understand the periodic table, effective nuclear charge, atomic radius and the exceptions that matter.",
    sections: [
      [
        "A little order in the elements",
        "The modern periodic law states that the physical and chemical properties of elements are periodic functions of their atomic numbers. The table has 7 periods and 18 groups. Elements in a group often have similar valence-shell configurations and related chemical behaviour.",
      ],
      [
        "Effective nuclear charge",
        "An outer electron experiences attraction from the nucleus and repulsion from other electrons. A useful qualitative model is Z effective = Z − shielding. Across a period, increasing nuclear charge generally pulls the valence electrons closer. Shielding depends on orbital penetration; for electrons in the same shell, penetration follows s > p > d > f.",
      ],
      [
        "Atomic and ionic radii",
        "Atomic radius generally decreases from left to right and increases down a group. Cations are smaller than their parent atoms; anions are larger. Within an isoelectronic series, the ion with more protons has the smaller radius. For ten-electron ions: N³⁻ > O²⁻ > F⁻ > Na⁺ > Mg²⁺ > Al³⁺.",
      ],
      [
        "Ionisation enthalpy: know the exceptions",
        "First ionisation enthalpy generally increases across a period and decreases down a group. Boron has a lower first ionisation enthalpy than beryllium because its removed electron occupies a higher-energy 2p orbital. Oxygen has a lower value than nitrogen because pairing in one 2p orbital increases electron repulsion.",
      ],
      [
        "Electron gain enthalpy",
        "Adding an electron to an isolated gaseous atom can release energy. Chlorine has a more negative first electron gain enthalpy than fluorine: the compact 2p shell of fluorine creates greater electron–electron repulsion. Remember that “more negative” is not the same as a larger signed numerical value.",
      ],
      [
        "Check your understanding",
        "1. Why is Na⁺ smaller than Na? 2. Which is smaller, Mg²⁺ or F⁻? 3. Why does oxygen have a lower first ionisation enthalpy than nitrogen? Answers: losing the outer shell reduces size; Mg²⁺ has more protons for the same electron count; electron pairing in oxygen increases repulsion.",
      ],
    ],
  },
  {
    id: "laws-of-motion",
    title: "Laws of Motion: A Clear Starting Point",
    subject: "Physics",
    level: "Class 11",
    exam: "JEE",
    type: "Study notes",
    pages: 4,
    minutes: 8,
    color: "peach",
    symbol: "motion",
    label: "PHYSICS, SIMPLIFIED",
    subtitle: "Make your next move.",
    author: "Padhai Editorial",
    description:
      "Free-body diagrams, Newton’s laws and friction, explained one step at a time.",
    sections: [
      [
        "Start with a system",
        "Choose the object or group of objects you want to study. A free-body diagram shows external forces on that system, not forces exerted by it. Draw weight downward, normal force perpendicular to the contact surface and tension along a taut string.",
      ],
      [
        "Three laws, one framework",
        "In an inertial frame, zero net force means constant velocity. For a body of constant mass, the vector sum of external forces equals mass times acceleration: ΣF = ma. Action and reaction are equal and opposite but act on different bodies, so they do not cancel on a single free-body diagram.",
      ],
      [
        "Friction is responsive",
        "Static friction adjusts up to its limiting magnitude μsN. It is not always equal to μsN. Kinetic friction is approximately μkN and opposes relative sliding. On an incline without other applied forces, N = mg cos θ.",
      ],
      [
        "Try a problem",
        "A 2 kg block rests on a smooth horizontal surface. A horizontal force of 6 N acts on it. Its acceleration is F/m = 3 m/s². If a 2 N opposing friction force is introduced, the net force becomes 4 N and acceleration becomes 2 m/s².",
      ],
    ],
  },
  {
    id: "calculus-essentials",
    title: "The Little Guide to Calculus",
    subject: "Mathematics",
    level: "Class 12",
    exam: "JEE",
    type: "Quick revision",
    pages: 4,
    minutes: 9,
    color: "lavender",
    symbol: "calculus",
    label: "MATHEMATICS MADE CLEAR",
    subtitle: "Small changes. Big ideas.",
    author: "Padhai Editorial",
    description:
      "Build intuition for limits, derivatives and integration with a compact revision guide.",
    sections: [
      [
        "The idea of a limit",
        "A limit describes the value a function approaches as its input approaches a point. The function need not be defined at that point. For example, (x² − 1)/(x − 1) approaches 2 as x approaches 1, even though the original expression is undefined at 1.",
      ],
      [
        "Derivatives measure change",
        "The derivative is the limit of the difference quotient [f(x+h) − f(x)]/h as h approaches zero, when that limit exists. For xⁿ the derivative is nxⁿ⁻¹. The product rule is (uv)′ = u′v + uv′. The chain rule is essential for composite functions.",
      ],
      [
        "Integrals accumulate",
        "An antiderivative F satisfies F′ = f. Indefinite integrals include an arbitrary constant C. A definite integral represents signed accumulation. If F is an antiderivative of continuous f, the integral from a to b is F(b) − F(a).",
      ],
      [
        "A quick self-check",
        "The derivative of (3x+1)² is 6(3x+1), by the chain rule. An antiderivative of 2x is x²+C. The definite integral of 2x from 0 to 3 is 9. Keep the distinction between an antiderivative family and a definite numerical result clear.",
      ],
    ],
  },
  {
    id: "cell-biology",
    title: "Cell Biology: The Building Blocks",
    subject: "Biology",
    level: "Class 11",
    exam: "NEET",
    type: "Study notes",
    pages: 3,
    minutes: 7,
    color: "sand",
    symbol: "cell",
    label: "A CLOSER LOOK AT LIFE",
    subtitle: "A whole world within.",
    author: "Padhai Editorial",
    description:
      "A concise introduction to cell structure, organelles and membrane transport.",
    sections: [
      [
        "The cell theory",
        "Living organisms consist of one or more cells. The cell is the basic structural and functional unit of life. New cells arise from pre-existing cells. Prokaryotes lack a membrane-bound nucleus; eukaryotes possess a nucleus and other membrane-bound organelles.",
      ],
      [
        "Inside a eukaryotic cell",
        "The nucleus stores most genetic information. Ribosomes synthesize proteins. The endoplasmic reticulum and Golgi apparatus help process and transport cellular products. Mitochondria support aerobic ATP production. Plant cells also have chloroplasts, a cellulose cell wall and usually a large central vacuole.",
      ],
      [
        "Across the membrane",
        "Simple diffusion follows a concentration gradient without direct energy input. Facilitated diffusion uses membrane proteins. Active transport requires energy to move substances against an electrochemical gradient. Osmosis is the net movement of water across a selectively permeable membrane driven by a water-potential difference.",
      ],
    ],
  },
  {
    id: "chemical-bonding",
    title: "Chemical Bonding, Without the Confusion",
    subject: "Chemistry",
    level: "Class 11",
    exam: "NEET",
    type: "Quick revision",
    pages: 3,
    minutes: 6,
    color: "rose",
    symbol: "bond",
    label: "BETTER TOGETHER",
    subtitle: "The science of connection.",
    author: "Padhai Editorial",
    description:
      "Ionic and covalent bonds, molecular geometry and polarity at a glance.",
    sections: [
      [
        "Why bonds form",
        "A stable bonded arrangement has lower energy than the relevant separated atoms under the same conditions. Ionic bonding involves electrostatic attraction between oppositely charged ions. Covalent bonding involves shared electron density between atoms. Real bonds can have mixed ionic and covalent character.",
      ],
      [
        "Shapes from electron pairs",
        "VSEPR theory uses repulsions between electron domains to predict many simple molecular shapes. Methane is tetrahedral. Ammonia is trigonal pyramidal. Water is bent. Lone pairs generally repel bonding pairs more strongly, affecting bond angles.",
      ],
      [
        "Polarity is a vector story",
        "A polar bond does not guarantee a polar molecule. Carbon dioxide has polar C=O bonds but its linear symmetric geometry cancels the bond dipoles. Water has a bent shape and a net dipole moment. Always consider both bond polarity and molecular geometry.",
      ],
    ],
  },
  {
    id: "algebra-practice",
    title: "Quadratic Equations: Practice & Solutions",
    subject: "Mathematics",
    level: "Class 10",
    exam: "CBSE",
    type: "Practice set",
    pages: 3,
    minutes: 10,
    color: "blue",
    symbol: "algebra",
    label: "A LITTLE PRACTICE, EVERY DAY",
    subtitle: "Find your own solution.",
    author: "Padhai Editorial",
    description:
      "An original mini practice set with worked solutions for quadratic equations.",
    sections: [
      [
        "Your toolkit",
        "A quadratic equation has the form ax²+bx+c=0 with a≠0. Its roots are [−b ± √(b²−4ac)]/(2a). The discriminant D=b²−4ac determines the nature of its roots: two distinct real roots if D>0, equal real roots if D=0 and no real roots if D<0.",
      ],
      [
        "Try before you check",
        "1. Solve x²−5x+6=0. 2. Find the roots of 2x²−8=0. 3. Determine the nature of the roots of x²+2x+5=0. 4. Find a quadratic with roots 2 and −3.",
      ],
      [
        "Worked solutions",
        "1. Factor (x−2)(x−3)=0, so x=2 or 3. 2. x²=4, so x=±2. 3. D=4−20=−16, so there are no real roots. 4. (x−2)(x+3)=0 gives x²+x−6=0. Any nonzero constant multiple of this equation has the same roots.",
      ],
    ],
  },
  {
    id: "electricity",
    title: "Electricity: Concepts to Circuits",
    subject: "Physics",
    level: "Class 10",
    exam: "CBSE",
    type: "Study notes",
    pages: 3,
    minutes: 6,
    color: "peach",
    symbol: "electric",
    label: "SPARK YOUR CURIOSITY",
    subtitle: "Let the ideas flow.",
    author: "Padhai Editorial",
    description:
      "Current, resistance, Ohm’s law and simple circuit calculations.",
    sections: [
      [
        "Charge on the move",
        "Electric current is the rate of flow of charge: I=Q/t. Conventional current is defined in the direction positive charge would move. Potential difference is energy transferred per unit charge: V=W/Q. The SI units are ampere and volt respectively.",
      ],
      [
        "Resistance and circuits",
        "For an ohmic conductor under constant physical conditions, V=IR. Series resistances add: R=R₁+R₂. For parallel branches, 1/R=1/R₁+1/R₂. In series the current is shared by all components; in parallel each branch has the same potential difference.",
      ],
      [
        "Power in practice",
        "Electrical power P=VI. For a resistor this can be written I²R or V²/R. A 6 Ω resistor connected across an ideal 12 V supply carries 2 A and dissipates 24 W. Energy consumed in 10 seconds is Pt=240 J.",
      ],
    ],
  },
  {
    id: "study-smarter",
    title: "A Student’s Guide to Studying Smarter",
    subject: "Study skills",
    level: "All levels",
    exam: "CBSE",
    type: "Guide",
    pages: 3,
    minutes: 5,
    color: "sage",
    symbol: "study",
    label: "LESS OVERWHELM. MORE PROGRESS.",
    subtitle: "Make room for learning.",
    author: "Padhai Editorial",
    description:
      "A simple, practical routine for active recall, spaced practice and focused revision.",
    sections: [
      [
        "Recall, do not just reread",
        "After reading a short section, close your notes and write what you remember. Compare your answer with the source and correct gaps. Turn headings into questions. Testing yourself makes it easier to notice what you understand and what still needs work.",
      ],
      [
        "Space it out",
        "Return to a topic over multiple days instead of doing all practice in one sitting. A starting schedule could be the next day, a few days later and the following week. Adjust intervals based on how well you can recall the topic; there is no single perfect schedule.",
      ],
      [
        "A realistic daily routine",
        "Choose one specific goal, put distractions away and work for a manageable focus block. Take a short break, then solve a few questions without notes. Finish by recording one difficulty to revisit. Protect sleep and rest; consistent learning is more sustainable than all-night cramming.",
      ],
    ],
  },
].map((doc, index) => ({
  ...doc,
  createdAt: `2026-11-${String(28 - index).padStart(2, "0")}`,
  license: "CC BY 4.0",
  format: "READ",
  featured: index < 4,
}));
