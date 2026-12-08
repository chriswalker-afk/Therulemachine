# THE RULE MACHINE
### Master Game Design Brief
**Version 0.1 — Proposed design**

*Observe. Experiment. Deduce.*

---

## 1. Executive summary

The Rule Machine is a browser-based mathematical investigation game set within a fictional mid-century analogue computing research laboratory.

Players take on the role of a newly recruited research technician tasked with investigating mysterious machines. Each machine operates according to one or more hidden mathematical rules. By selecting inputs, observing outputs, recording evidence and testing hypotheses, players must determine how each machine works.

The game takes its initial mathematical inspiration from NRICH's *Charlie's Delightful Machine*, but expands the concept into an original, animated, progressively challenging mathematical world.

The mathematics is not an activity that interrupts the game. Mathematical reasoning is the central gameplay mechanic.

The experience should feel like a beautifully crafted independent puzzle game that happens to develop mathematical understanding.

## 2. Design principles

The following principles should govern every stage of development.

| Principle | Design requirement |
|---|---|
| Mathematics is the gameplay | Mathematical understanding directly improves a player's ability to succeed. |
| Diegetic interaction | Wherever possible, players interact with physical objects within the game world rather than generic interface controls. |
| Diegetic assistance | Instructions, hints and feedback belong within the fictional laboratory. |
| Discovery before explanation | Players investigate and develop conjectures before being given formal explanations. |
| Mathematical integrity | All mathematically valid solutions must be accepted. |
| Meaningful experimentation | Carefully selected experiments should be more useful than indiscriminate guessing. |
| Progressive scaffolding | Assistance gradually fades as players develop independence. |
| Original visual identity | Bespoke artwork, coherent visual design and purposeful animation throughout. |
| Low floor, high ceiling | Accessible to younger and less confident students, with substantial depth for advanced mathematicians. |
| Respectful feedback | Errors provide opportunities to investigate, not reasons to punish or embarrass players. |
| Accessible interaction | Mouse, touch and keyboard interaction must be supported. |
| Replayability | Content should extend beyond a fixed collection of puzzles. |
| Technical integrity | Mathematical logic must be independently testable and separated from visual presentation. |

The game must not become a conventional mathematics quiz dressed in retro artwork.

## 3. Setting and narrative

### The Institute

The game takes place in the fictional **Institute of Mathematical Machinery**, an experimental research establishment with technology inspired by the analogue computing equipment of the 1950s–1970s.

Its workshops contain peculiar machines whose original operating specifications have been lost, corrupted or never fully understood.

The Institute employs researchers to investigate, classify and certify these machines.

The player begins as a trainee technician and gradually earns access to more sophisticated machinery and restricted research departments.

The atmosphere should be intriguing, intelligent, welcoming and occasionally humorous. It should not become sinister, militaristic or excessively childish.

Narrative should be communicated through the environment, equipment, research assignments, annotated manuals, correspondence and machine records. Long introductory cutscenes and compulsory dialogue should be avoided.

### Player identity

The player is a mathematical investigator, not a student completing exercises.

Progress is measured through increasingly sophisticated research capabilities rather than conventional school grades.

Proposed ranks:

- Trainee Technician
- Junior Operator
- Research Technician
- Systems Engineer
- Senior Investigator
- Research Fellow
- Chief Scientist

These titles are provisional.

## 4. The core gameplay loop

Each investigation follows the same fundamental process.

**Observe → Experiment → Record → Conjecture → Verify → Refine → Certify**

### Observe

The player receives an unfamiliar machine with visible input mechanisms, output systems and a research assignment.

The machine's possible rule family and permitted input domain are communicated through its documentation where necessary.

The hidden rule itself is not revealed.

### Experiment

The player chooses an input and feeds it into the machine.

The machine responds through a short, satisfying sequence of mechanical animations.

### Record

The result is automatically recorded in the player's laboratory notebook.

All previous experiments remain available for comparison.

### Conjecture

The player constructs a mathematical hypothesis explaining the machine's behaviour.

The interface should allow players to express their thinking without unnecessary difficulty with mathematical syntax.

### Verify

The machine evaluates the proposed hypothesis against its actual behaviour.

Where the hypothesis is incorrect, the player receives meaningful diagnostic information, potentially including a counterexample.

### Refine

The player reconsiders the evidence, performs further experiments and adjusts their conjecture.

### Certify

When a mathematically equivalent rule is submitted, the machine is certified.

The player receives an investigation report summarising their mathematical reasoning, experiment efficiency and independence.

A successful certification unlocks further research opportunities.

## 5. The machine

The machine is the central character of the game.

It should be visually distinctive, mechanically convincing and satisfying to operate.

It must not look like a collection of standard HTML buttons placed inside a decorative rectangle.

### Physical construction

The initial machine should feature:

- A substantial enamelled metal chassis with rounded corners.
- A recessed numerical input display.
- A physical numerical keypad or input dial.
- A prominent mechanical RUN TEST control.
- Illuminated indicator lamps.
- Analogue meters and instrument gauges.
- A miniature cathode-ray display.
- A mechanical paper-tape printer.
- Ventilation grilles, screws, engraved plates and internal wiring details.
- An identifiable manufacturer, model number and serial number.

The machine should be built from independently animatable visual layers.

Individual components should have consistent physical dimensions, lighting, perspective and material treatment.

### Machine states

| State | Visual and mechanical behaviour |
|---|---|
| Powering on | Lamps illuminate sequentially; displays warm up; gauges settle. |
| Idle | Subtle instrument movement and a gentle electrical presence. |
| Input | Key presses, dial movement and numerical display changes. |
| Processing | Relays engage, indicators cycle and mechanisms move. |
| Output | The correct result illuminates; the printer records the experiment. |
| Invalid input | A restrained warning indicator and an explanatory diagnostic message. |
| Verification | A distinct diagnostic sequence evaluates the proposed rule. |
| Counterexample | A warning lamp and printed evidence identify the failed conjecture. |
| Certification | A satisfying mechanical sequence, official stamp and completion chime. |

Animation must communicate state and causality. Decorative movement must not obscure mathematical information.

An animation must never determine or alter the mathematical result.

Repeated experiments should remain enjoyable rather than becoming slow or tedious.

## 6. Mathematical machine families

The game should eventually support several distinct types of machine.

| Machine family | Behaviour | Mathematical content |
|---|---|---|
| Classifier | Accepts or rejects an input | Number properties, inequalities |
| Multi-lamp analyser | Several independent lamps respond | Multiple properties, logic |
| Sorter | Directs an input into one of several destinations | Classification, remainders |
| Transformer | Produces a numerical output | Algebra, functions |
| Sequence generator | Produces a term or successive terms | Sequences, recurrence |
| Coordinate machine | Transforms points | Geometry, vectors, transformations |
| Composite machine | Passes an output through further machinery | Composite and inverse functions |
| Conditional machine | Changes behaviour according to its input | Piecewise functions, inequalities |
| Network | Multiple interconnected machines operate together | Systems, constraints and advanced reasoning |

The initial release should concentrate on classification and multi-lamp analyser machines. Later families should introduce genuinely new forms of investigation, rather than merely changing the appearance of the same mechanic.

## 7. Mathematical progression

The curriculum should not be presented to players as a school syllabus. Mathematical content should be introduced through different departments, machinery and research assignments.

| Department | Mathematical focus |
|---|---|
| Induction Bay | Odd and even numbers; basic comparisons |
| Number Properties Laboratory | Multiples, factors, primes, squares and cubes |
| Classification Department | Combined properties and set membership |
| Remainder Research | Divisibility, remainders and modular arithmetic |
| Logical Systems | AND, OR, NOT and compound conditions |
| Function Laboratory | Linear and quadratic functions |
| Sequence Research | Arithmetic, geometric and recursive sequences |
| Coordinate Systems | Coordinate geometry and transformations |
| Composite Systems | Composite functions and inverse functions |
| Advanced Research | Piecewise functions, domains and sophisticated investigations |

Early investigations should be accessible to upper-primary and KS3 students. The architecture should support progression through IGCSE mathematics and into A level and IB mathematics.

### Example investigation

Machine RM-014 has three indicator lamps.

| Input | Lamp A | Lamp B | Lamp C |
|---|---|---|---|
| 4 | ON | OFF | ON |
| 6 | ON | ON | OFF |
| 9 | OFF | ON | ON |
| 12 | ON | ON | OFF |

The player might conjecture:

- Lamp A identifies even numbers.
- Lamp B identifies multiples of three.
- Lamp C identifies square numbers.

However, these observations alone are not sufficient to establish that these are the actual rules.

Testing 25, 15 or 8 could provide useful additional evidence.

The player must learn to distinguish between a rule that fits the observations and one that explains the machine's complete behaviour within the specified mathematical scope.

## 8. Mathematical integrity and fair puzzle generation

The mathematical engine is the foundation of the game.

Every machine must have an explicit, internally represented mathematical rule and an explicitly defined input domain.

For generated investigations, the engine must ensure that:

- The machine is mathematically valid.
- Its behaviour is deterministic.
- Its hidden rule is distinguishable from competing non-equivalent rules within the stated hypothesis family.
- There is a constructive sequence of experiments sufficient to identify the rule.
- Any experiment budget permits at least one successful investigation strategy.
- No necessary knowledge is introduced before being taught or made available.

### Equivalent solutions

The game must accept mathematical equivalence rather than require a single predetermined expression.

For example, within an appropriate domain:

- Multiples of two and even numbers are equivalent.
- Divisibility by both two and three is equivalent to divisibility by six.
- Algebraically equivalent expressions must be accepted.

Where practical, equivalence should be established through exact mathematical methods. For bounded domains, exhaustive comparison may be used. Testing a few arbitrary inputs must not be treated as proof of equivalence over an unlimited domain.

Unsupported or unverified expressions must not be falsely labelled mathematically incorrect.

### Evidence and proof

The game must explicitly distinguish between:

1. A hypothesis consistent with the experiments performed.
2. A hypothesis uniquely determined within the permitted rule family.
3. A hypothesis certified as mathematically equivalent to the actual rule.

This distinction is essential.

A finite collection of observations cannot, in general, uniquely identify an unrestricted mathematical function. Function investigations must therefore specify suitable families, constraints or domains.

The game should help develop mathematical reasoning rather than accidentally teach that a few successful examples constitute proof.

## 9. The research notebook

The notebook is a central gameplay tool, not an optional decorative feature.

It should resemble a physical laboratory logbook with cream paper, indexed sections, handwritten annotations, typewritten records and official stamps.

It contains:

- The current research assignment.
- A permanent record of experiments.
- Input and output tables.
- Current hypotheses.
- Previous rejected hypotheses.
- Counterexamples.
- Discovered mathematical principles.
- Investigation reports.
- Unlocked reference materials.

Players should be able to compare, sort and inspect evidence.

At more advanced levels, they may use graph paper, coordinate plots, sequence tables and function diagrams.

The notebook must never automatically reveal a rule before the player has deduced or deliberately requested it.

Teacher projection layouts should make the notebook particularly readable.

## 10. Diegetic help

All assistance should originate from within the Institute.

### The chief engineer

A recurring senior engineer provides optional guidance through a desk intercom and annotated research notes.

The character should be knowledgeable, concise and slightly humorous without becoming intrusive.

The engineer acts as a mentor rather than an answer dispenser.

The character's name and visual identity will be established during art direction.

### Graduated assistance

| Level | Purpose | Example |
|---|---|---|
| 1 — Observation | Direct attention towards relevant evidence | “Look again at the inputs that illuminated Lamp B.” |
| 2 — Strategy | Encourage a useful reasoning approach | “Try two numbers with one property in common.” |
| 3 — Mathematical tool | Remind the player of relevant knowledge | “Numbers divisible by six are also divisible by two and three.” |
| 4 — Guided experiment | Suggest a particularly useful experiment | “Compare the responses to 6 and 9.” |
| 5 — Worked explanation | Explicitly teach the rule | “This lamp activates precisely when…” |

Assistance should be responsive to the actual machine, the player's experiment history and their current hypothesis.

Hints should not inadvertently disclose later discoveries, other machine rules or unrelated solutions.

Using assistance must never prevent a player from progressing through the game. However, the research record should distinguish independent investigations from assisted investigations.

Players should be able to demonstrate independent mastery through a fresh investigation afterwards.

## 11. Diegetic feedback

Conventional pop-ups saying “Correct!” or “Wrong!” should be avoided.

Feedback should instead be communicated through machine instrumentation, printer output, the research notebook and the chief engineer.

| Situation | Possible feedback |
|---|---|
| Experiment completed | Printed input and output record |
| Repeated experiment | “IDENTICAL TEST ALREADY RECORDED” |
| Invalid input | “INPUT OUTSIDE OPERATING RANGE” |
| Hypothesis matches current evidence | “CONSISTENT WITH OBSERVED DATA” |
| Further evidence is required | “CLASSIFICATION INCONCLUSIVE” |
| Hypothesis is contradicted | Printed counterexample |
| Equivalent rule verified | “OPERATING PRINCIPLE CERTIFIED” |
| Efficient investigation | Official commendation in research report |

Feedback should explain the mathematical significance of an event where possible.

For example, a counterexample is more educationally valuable than simply rejecting an incorrect hypothesis.

Diagnostic wording must accurately reflect what the mathematical engine has established.

No information should be communicated exclusively through colour or sound.

## 12. Hypothesis construction

The game must provide a natural means of expressing mathematical ideas.

For early classification machines, this may take the form of physical rule cards assembled on a hypothesis board.

For example:

**MULTIPLE OF [3] — AND — NOT — MULTIPLE OF [5]**

Players may combine cards using logical connectors.

The board should resemble a research instrument rather than a multiple-choice quiz.

As the player progresses, the hypothesis construction system can introduce:

- Inequality controls.
- Mathematical expression editors.
- Function notation.
- Graphical representations.
- Domain restrictions.
- Compound statements.

The available mathematical language must be sufficiently expressive to represent every intended valid solution.

The hypothesis interface should assess mathematical reasoning, not proficiency with a particular input syntax.

## 13. Investigation strategy and scoring

A player's mathematical reasoning should influence the efficiency of an investigation.

### Experiment allowances

Some assignments may provide a limited number of research credits or experimental cycles.

These limits should encourage thoughtful experiment selection rather than create unnecessary pressure.

The game should initially allow unrestricted experimentation. Limited-experiment investigations should be introduced once players understand the basic mechanic.

### Informative experiments

Where a finite hypothesis space is defined, the engine can measure how many remaining candidate rules an experiment eliminates.

A well-chosen experiment distinguishes between competing hypotheses.

A less informative experiment may reproduce information that is already known.

For younger players, this distinction should be communicated qualitatively rather than through abstract information-theory terminology.

### Research reports

Each completed investigation should report:

- Whether the machine was successfully certified.
- Number of distinct experiments.
- Evidence gathered.
- Hypotheses tested.
- Counterexamples investigated.
- Degree of assistance.
- Optional efficiency commendations.

Time-based scoring should not be enabled by default.

Students should not be penalised for thinking carefully, taking notes or reading mathematical explanations.

## 14. Game modes

### Campaign

A structured progression through the Institute's departments.

New machine families, mathematical ideas and research tools are gradually introduced.

Progression should involve meaningful mathematical discoveries rather than repetitive accumulation of experience points.

### Open Laboratory

Players generate investigations from unlocked mathematical topics and machine families.

Options may include difficulty, permitted rule families, input range and experiment allowance.

Generated machines should be reproducible from a seed.

### Daily Investigation

An optional shared daily puzzle that is identical for all players.

Scores should emphasise mathematical efficiency rather than completion speed.

### Demonstration Laboratory

Designed for teachers to use during whole-class discussion.

The teacher can choose or configure a hidden machine and invite students to suggest experiments and conjectures.

Large displays, clear evidence tables and controlled revelation of rules should be supported.

### Training Laboratory

An unrestricted environment for exploring known rules, testing mathematical ideas and practising particular skills without affecting campaign progress.

Training and campaign mastery records must remain separate.

## 15. Visual identity

### Art direction

**Mid-century industrial analogue computing.**

The visual world should draw inspiration from vintage electronic laboratory instruments, radio equipment, scientific apparatus, mechanical calculators and early computing machinery.

The visual treatment should combine industrial materials, carefully crafted typography, rich mechanical detail and warm ambient lighting.

The website must not resemble a generic educational platform or a conventional dashboard with a superficial retro skin.

### Proposed palette

| Material or purpose | Colour |
|---|---|
| Laboratory background | Deep petrol blue — #172A32 |
| Main machine enamel | Muted sage — #8A9C89 |
| Dark instrument panels | Charcoal — #263238 |
| Notebook paper | Warm ivory — #F0E5CB |
| Brass details | Aged brass — #B99A60 |
| Primary display illumination | Phosphor green — #8ED3A1 |
| Active instrumentation | Amber — #E7AD54 |
| Warning illumination | Muted red — #C65C50 |

The palette may be adjusted during visual prototyping.

### Typography

Use an industrial display typeface for equipment labels and headings, a highly legible sans-serif for longer instructions, and monospaced typography for machine outputs.

Authenticity must never come at the expense of mathematical readability.

### Materials

Enamel, Bakelite, brushed steel, glass, paper, rubber, brass and dark wood should form a consistent material language throughout the Institute.

### Artwork production

Original artwork should be deliberately designed as modular, reusable components.

Static chassis elements, moving instruments, lamp housings, switch states, print mechanisms and environmental layers should be separable.

Approved master assets must be preserved, with runtime derivatives documented and traceable.

Machine outputs and interactive mathematical elements should use actual live rendering rather than baked-in artwork.

## 16. Website-wide visual language

The retro aesthetic must extend to every part of the site.

| Conventional website element | In-world equivalent |
|---|---|
| Homepage | Institute entrance or reception |
| Navigation | Department directory and instrument controls |
| Level selection | Filing cabinet of research assignments |
| Player profile | Research personnel file |
| Progress screen | Qualifications and certification record |
| Help | Operator's manual and engineer's intercom |
| Settings | Control cabinet |
| Results screen | Investigation report |
| Daily puzzle | Newly delivered research assignment |
| Achievement | Official certificate, stamp or commendation |

The result should feel like a single coherent environment.

Standard accessible browser controls may still be used underneath the visual treatment. Diegetic design must not interfere with basic usability.

## 17. Animation and sound

Animation should be one of the game's defining qualities.

The machine must have an identifiable personality expressed through its movement, lights, mechanical response and sound.

Suggested sound sources include relay clicks, switch toggles, printer mechanisms, electrical hums, mechanical counters and short certification chimes.

Sound must be optional.

Animations should be interruptible or safely completable, and repeated interactions must not result in duplicated experiments, lost records or inconsistent state.

A reduced-motion mode must preserve every piece of information and all gameplay functionality.

There should be no persistent distracting movement within the research notebook or mathematical work areas.

The game should remain fully usable in a classroom with sound disabled.

## 18. Responsive design and accessibility

Responsive design must be treated as a fundamental design constraint from the beginning.

The game should support:

- Desktop and laptop screens.
- Classroom projection.
- Tablets.
- Mobile portrait.
- Mobile landscape.

The machine, input controls, outputs and research evidence must remain usable at compact screen sizes.

Particular attention must be paid to 844 × 390 landscape and 390 × 844 portrait layouts.

The design should recompose naturally at different viewport sizes rather than simply shrink a desktop scene.

All essential interactions must support mouse, touch and keyboard input. Dragging must have an accessible alternative.

Interactive controls should have appropriately sized targets, normally at least 44 × 44 CSS pixels.

Visible focus states, sufficient contrast, meaningful accessible labels, accessible mathematical notation, reduced-motion support and non-colour-dependent feedback are required.

## 19. Technical architecture

The proposed implementation is a lightweight browser-based application suitable for deployment through GitHub Pages or equivalent static hosting.

### Mathematical engine

Responsible for rule representation, exact evaluation, equivalence, puzzle generation, candidate elimination, constructive solution witnesses and mathematical validation.

### Investigation engine

Responsible for experiments, hypothesis submission, feedback, assistance, resource allowances, progression and investigation reports.

### Presentation layer

Responsible for artwork, animation, sound, responsive layout and accessible interactions.

### Persistence layer

Responsible for player settings, campaign progress, discoveries, research records and resumable investigations.

The saved state must be versioned and validated.

Interrupted, corrupt or incompatible saves must be handled safely without silently destroying valid progress.

The mathematical engine must not depend on animations, DOM state, elapsed animation time or visual coordinates.

All game-changing operations must be atomic. Invalid inputs and duplicate submissions must not consume resources or corrupt the investigation.

Since this is initially a client-side educational game, hidden rules may technically be inspectable through developer tools. The design should prevent accidental answer leakage during normal play rather than claim secure examination conditions.

## 20. Quality assurance and acceptance

The project should follow the rigorous development and acceptance approach established in previous games.

Every major implementation stage must include:

**Mathematical testing:** Exact rule evaluation, mathematical equivalence, boundary cases, compound conditions, deterministic generation, distinguishability and solvability.

**Gameplay testing:** Complete investigation journeys, alternate valid solutions, graduated assistance, hypothesis revision, independent mastery, save/resume and invalid-operation rejection.

**Responsive testing:** Automated browser journeys across five agreed viewports, including compact portrait and landscape.

**Visual inspection:** Original-resolution screenshots inspected for hierarchy, artwork quality, readability, clipping, overflow, interaction targets and animation states.

**Accessibility testing:** Keyboard-only journeys, touch interaction, reduced motion, focus management and non-colour-dependent communication.

**Regression testing:** Previously approved artwork, mathematical behaviour and acceptance gates must be preserved.

**Deployment verification:** Production HTTPS, deployed asset checksums and independent verification of the published build.

Automated tests alone are not sufficient grounds for visual acceptance.

New artwork and significant visual changes should be presented for approval before being incorporated into the accepted production design.

## 21. Proposed development roadmap

| Stage | Deliverable |
|---|---|
| PR00 | Repository, design documentation, architecture and acceptance infrastructure |
| PR01 | Original visual identity, machine artwork and responsive composition prototype |
| PR02 | Interactive machine controls, animation state system and sound |
| PR03 | Exact mathematical engine and deterministic classification rules |
| PR04 | First complete playable investigation |
| PR05 | Research notebook and experiment history |
| PR06 | Hypothesis construction, equivalence and counterexamples |
| PR07 | Chief engineer, graduated assistance and training investigations |
| PR08 | Induction Bay campaign and initial progression |
| PR09 | Seeded investigation generator and mathematical solvability verification |
| PR10 | Multi-lamp machines and compound conditions |
| PR11 | Research reports, efficiency measures and mastery records |
| PR12 | Open Laboratory and teacher demonstration mode |
| PR13 | Persistent saves and recovery |
| PR14 | Full visual, accessibility, performance and classroom-readiness acceptance |
| PR15+ | Further machine families and mathematical departments |

Each stage should have explicit acceptance criteria, reproducible evidence and persistent handover checkpoints.

The roadmap is provisional. Stages should be refined as the visual prototype and mathematical model develop.

## 22. Initial release scope

The first complete release should concentrate on a small number of deeply polished mechanics.

It should include one beautifully animated machine, multiple indicator lamps, a fully functional research notebook, a usable hypothesis construction system, optional diegetic assistance, a short introductory campaign and a substantial replayable collection of mathematically validated investigations.

Advanced function machines, complex machine networks, multiplayer, online accounts and elaborate narrative systems are deliberately excluded from the initial release.

Depth and quality should take priority over breadth.

## 23. Source inspiration and originality

The initial mathematical inspiration is NRICH's *Charlie's Delightful Machine*.

The project should acknowledge this inspiration while developing original artwork, code, narrative, machine designs, generated investigations and progression systems.

Any reuse of original NRICH materials should be subject to the relevant permissions and licensing conditions.

## 24. Definition of success

The project succeeds when players voluntarily continue investigating machines because they find mathematical discovery satisfying.

Students should begin to ask questions such as:

- What would be the most useful number to test?
- Can I eliminate several possible rules with one experiment?
- Does this hypothesis explain all my evidence?
- Can I find a counterexample?
- Are these two rules actually equivalent?
- What can I establish with certainty?

The ultimate objective is not simply improved recall of mathematical facts.

It is the development of curiosity, strategic experimentation, mathematical reasoning and intellectual independence.

**The player should feel like a mathematician.**
