# THE RULE MACHINE
### Master Game Design Brief
**Version 0.1 — Proposed design**

*Observe. Experiment. Deduce.*

## 1. Executive summary
The Rule Machine is a browser-based mathematical investigation game set within a fictional mid-century analogue computing research laboratory. Players take on the role of a newly recruited research technician tasked with investigating mysterious machines. Each machine operates according to one or more hidden mathematical rules. By selecting inputs, observing outputs, recording evidence and testing hypotheses, players must determine how each machine works.

The game takes its initial mathematical inspiration from NRICH's *Charlie's Delightful Machine*, but expands the concept into an original, animated, progressively challenging mathematical world. The mathematics is not an activity that interrupts the game. Mathematical reasoning is the central gameplay mechanic. The experience should feel like a beautifully crafted independent puzzle game that happens to develop mathematical understanding.

## 2. Design principles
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
The Institute of Mathematical Machinery is a fictional experimental research establishment with technology inspired by analogue computing equipment of the 1950s–1970s. Its workshops contain peculiar machines whose original operating specifications have been lost, corrupted or never fully understood. The Institute employs researchers to investigate, classify and certify these machines.

The player begins as a trainee technician and gradually earns access to more sophisticated machinery and restricted research departments. The atmosphere should be intriguing, intelligent, welcoming and occasionally humorous, not sinister, militaristic or excessively childish. Narrative is communicated through the environment, equipment, research assignments, annotated manuals, correspondence and machine records. Avoid long introductory cutscenes and compulsory dialogue.

The player is a mathematical investigator, not a student completing exercises. Progress is measured through research capabilities rather than conventional school grades. Proposed ranks: Trainee Technician, Junior Operator, Research Technician, Systems Engineer, Senior Investigator, Research Fellow, Chief Scientist. Titles are provisional.

## 4. The core gameplay loop
**Observe → Experiment → Record → Conjecture → Verify → Refine → Certify**

Observe: receive an unfamiliar machine with visible input mechanisms, output systems and a research assignment. Communicate possible rule family and permitted domain where necessary; do not reveal the hidden rule.

Experiment: choose an input and feed it into the machine, which responds with short satisfying mechanical animations.

Record: automatically record the result in the laboratory notebook; preserve previous experiments for comparison.

Conjecture: construct a mathematical hypothesis explaining machine behaviour without unnecessary syntax difficulty.

Verify: evaluate the hypothesis against actual behaviour; provide meaningful diagnostics, potentially a counterexample.

Refine: reconsider evidence, perform further experiments and adjust the conjecture.

Certify: accept a mathematically equivalent rule; produce a report on reasoning, efficiency and independence; unlock further research.

## 5. The machine
The machine is the central character. It should be distinctive, mechanically convincing and satisfying to operate, not standard HTML buttons inside a decorative rectangle.

Physical construction: substantial enamelled metal chassis with rounded corners, recessed numerical input display, physical keypad or input dial, prominent mechanical RUN TEST control, illuminated indicator lamps, analogue meters and instrument gauges, miniature CRT, mechanical paper-tape printer, ventilation grilles, screws, engraved plates and internal wiring details, identifiable manufacturer/model/serial number.

Build independently animatable layers with consistent dimensions, lighting, perspective and materials.

| State | Visual and mechanical behaviour |
|---|---|
| Powering on | Lamps illuminate sequentially; displays warm up; gauges settle. |
| Idle | Subtle instrument movement and gentle electrical presence. |
| Input | Key presses, dial movement and numerical display changes. |
| Processing | Relays engage, indicators cycle and mechanisms move. |
| Output | Correct result illuminates; printer records experiment. |
| Invalid input | Restrained warning indicator and explanatory diagnostic. |
| Verification | Distinct diagnostic sequence evaluates hypothesis. |
| Counterexample | Warning lamp and printed evidence identify failed conjecture. |
| Certification | Satisfying mechanical sequence, official stamp and completion chime. |

Animation communicates state and causality; decorative movement must not obscure mathematical information or determine or alter a result. Repeated experiments must remain enjoyable rather than slow.

## 6. Mathematical machine families
| Family | Behaviour | Mathematics |
|---|---|---|
| Classifier | Accepts or rejects input | Number properties, inequalities |
| Multi-lamp analyser | Independent lamps respond | Multiple properties, logic |
| Sorter | Routes input to destinations | Classification, remainders |
| Transformer | Numerical output | Algebra, functions |
| Sequence generator | Term or successive terms | Sequences, recurrence |
| Coordinate machine | Transforms points | Geometry, vectors, transformations |
| Composite machine | Passes output through machinery | Composite and inverse functions |
| Conditional machine | Input-dependent behaviour | Piecewise functions, inequalities |
| Network | Interconnected machines | Systems, constraints, advanced reasoning |

Initial release concentrates on classification and multi-lamp analysers. Later families introduce genuinely new investigation mechanics rather than cosmetic changes.

## 7. Mathematical progression
Present mathematics through departments, machinery and research assignments, not a school syllabus.

| Department | Mathematical focus |
|---|---|
| Induction Bay | Odd/even; basic comparisons |
| Number Properties Laboratory | Multiples, factors, primes, squares, cubes |
| Classification Department | Combined properties and set membership |
| Remainder Research | Divisibility, remainders, modular arithmetic |
| Logical Systems | AND, OR, NOT, compound conditions |
| Function Laboratory | Linear and quadratic functions |
| Sequence Research | Arithmetic, geometric, recursive sequences |
| Coordinate Systems | Coordinate geometry and transformations |
| Composite Systems | Composite and inverse functions |
| Advanced Research | Piecewise functions, domains, sophisticated investigations |

Early investigations accessible to upper-primary and KS3; progression through IGCSE into A level and IB.

Example RM-014:
| Input | Lamp A | Lamp B | Lamp C |
|---|---|---|---|
| 4 | ON | OFF | ON |
| 6 | ON | ON | OFF |
| 9 | OFF | ON | ON |
| 12 | ON | ON | OFF |

Conjectures: A even; B multiples of three; C squares. Observations alone do not establish actual rules. Testing 25, 15 or 8 could provide useful evidence. Distinguish fitting observations from explaining complete behaviour within specified scope.

## 8. Mathematical integrity and fair puzzle generation
Every machine must have an explicit internally represented rule and input domain. Generated investigations must be valid, deterministic, distinguishable from non-equivalent candidates in the stated hypothesis family, have constructive experiment witnesses and permit successful investigation within any budget. Do not require untaught or unavailable knowledge.

Accept equivalence, not a single expression: multiples of two = even; divisible by two and three = divisible by six; algebraically equivalent expressions. Use exact methods or exhaustive bounded-domain comparison. Arbitrary samples are not proof over unlimited domains. Unsupported or unverified expressions must not be falsely labelled incorrect.

Distinguish (1) consistent with experiments, (2) uniquely determined within permitted family, (3) certified mathematically equivalent to actual rule. Finite observations cannot uniquely identify unrestricted functions; specify suitable families, constraints or domains. Never teach that a few examples constitute proof.

## 9. Research notebook
A central tool resembling a physical laboratory logbook with cream paper, indexed sections, handwritten annotations, typewritten records and official stamps. Contains assignment, permanent experiment record, input/output tables, current hypotheses, previous rejected hypotheses, counterexamples, discovered principles, reports and unlocked references.

Allow comparison, sorting and inspection of evidence. Advanced levels may use graph paper, coordinate plots, sequence tables and function diagrams. Never automatically reveal a rule before deduction or deliberate request. Teacher projection layouts must make notebook readable.

## 10. Diegetic help
All assistance originates from the Institute. A recurring senior engineer provides optional guidance through desk intercom and annotated research notes. Knowledgeable, concise, slightly humorous; not intrusive or an answer dispenser. Name and visual identity established during art direction.

| Level | Purpose | Example |
|---|---|---|
| 1 Observation | Direct attention | “Look again at the inputs that illuminated Lamp B.” |
| 2 Strategy | Useful reasoning approach | “Try two numbers with one property in common.” |
| 3 Mathematical tool | Relevant knowledge | “Numbers divisible by six are also divisible by two and three.” |
| 4 Guided experiment | Useful experiment | “Compare the responses to 6 and 9.” |
| 5 Worked explanation | Explicit teaching | “This lamp activates precisely when…” |

Assistance responds to actual machine, experiment history and hypothesis. No leakage of later discoveries, other rules or unrelated solutions. Assistance never blocks progression; distinguish independent from assisted investigations. Offer fresh independent mastery afterwards.

## 11. Diegetic feedback
Avoid generic Correct/Wrong popups. Use machine instrumentation, printer, notebook and engineer.

| Situation | Feedback |
|---|---|
| Experiment completed | Printed input/output record |
| Repeat | IDENTICAL TEST ALREADY RECORDED |
| Invalid | INPUT OUTSIDE OPERATING RANGE |
| Hypothesis fits evidence | CONSISTENT WITH OBSERVED DATA |
| More evidence required | CLASSIFICATION INCONCLUSIVE |
| Contradicted hypothesis | Printed counterexample |
| Equivalent rule verified | OPERATING PRINCIPLE CERTIFIED |
| Efficient investigation | Official report commendation |

Explain mathematical significance; diagnostics must accurately reflect what engine established. No information exclusively through colour or sound.

## 12. Hypothesis construction
Physical rule cards on a hypothesis board, e.g. MULTIPLE OF [3] — AND — NOT — MULTIPLE OF [5]. Combine via logical connectors; resemble a research instrument rather than multiple-choice quiz. Later add inequalities, expression editors, function notation, graphical representations, domain restrictions and compound statements. Language must express every intended valid solution. Assess reasoning, not syntax proficiency.

## 13. Investigation strategy and scoring
Some assignments may limit research credits or experimental cycles to encourage thoughtful experiments, not pressure. Start unrestricted; introduce limits only after understanding basic mechanics.

For finite hypothesis spaces measure candidate elimination. Informative experiments distinguish competing hypotheses; less informative repeat known information. Communicate qualitatively to younger players.

Reports record certification, distinct experiments, evidence, hypotheses, counterexamples, assistance and optional efficiency commendations. No default time scoring or penalty for thinking, notes or reading explanations.

## 14. Game modes
Campaign: structured departmental progression; new families, ideas and tools; meaningful discoveries not repetitive XP.
Open Laboratory: generate from unlocked topics/families; difficulty, permitted families, range and allowance; reproducible seeds.
Daily Investigation: optional shared puzzle, efficiency not speed.
Demonstration Laboratory: teacher chooses/configures hidden machine; class proposes tests and conjectures; large displays, readable tables, controlled revelation.
Training Laboratory: unrestricted exploration of known rules and skills; separate mastery from campaign.

## 15. Visual identity
Mid-century industrial analogue computing. Inspiration: vintage electronic instruments, radio equipment, scientific apparatus, mechanical calculators and early computing. Industrial materials, crafted typography, rich mechanical detail, warm ambient lighting. No generic education dashboard or superficial retro skin.

| Purpose | Colour |
|---|---|
| Laboratory | Deep petrol blue #172A32 |
| Enamel | Muted sage #8A9C89 |
| Instrument panels | Charcoal #263238 |
| Paper | Warm ivory #F0E5CB |
| Brass | Aged brass #B99A60 |
| Primary display | Phosphor green #8ED3A1 |
| Active instrumentation | Amber #E7AD54 |
| Warning | Muted red #C65C50 |

Palette adjustable during prototyping. Industrial display typeface, legible sans for instructions, monospace outputs. Authenticity must not compromise mathematical readability. Consistent enamel, Bakelite, brushed steel, glass, paper, rubber, brass, dark wood.

Original modular reusable art: separable chassis, instruments, housings, switch states, printer and environment. Preserve approved masters and traceable runtime derivatives. Live mathematical rendering, not baked-in artwork.

## 16. Website-wide visual language
| Conventional element | In-world equivalent |
|---|---|
| Homepage | Institute entrance/reception |
| Navigation | Department directory/instrument controls |
| Level selection | Filing cabinet of assignments |
| Profile | Research personnel file |
| Progress | Qualifications/certification record |
| Help | Manual/intercom |
| Settings | Control cabinet |
| Results | Investigation report |
| Daily puzzle | Newly delivered assignment |
| Achievement | Certificate, stamp or commendation |

Single coherent environment. Standard accessible browser controls underneath; diegesis must not interfere with usability.

## 17. Animation and sound
Defining qualities: identifiable personality through movement, lights, mechanical response and sound. Relay clicks, switches, printer mechanisms, electrical hum, counters, short certification chimes. Sound optional. Interruptible or safely completable animations; repeated interactions must not duplicate experiments, lose records or create inconsistent state. Reduced motion preserves information/functionality. No persistent distracting motion in notebook/work areas. Fully usable in silent classrooms.

## 18. Responsive design and accessibility
Desktop/laptop, projection, tablet, mobile portrait and landscape. Machine, controls, output and evidence usable compactly, especially 844 × 390 and 390 × 844. Recompose, do not merely shrink desktop. Mouse, touch, keyboard; alternatives to dragging. Targets normally at least 44 × 44 CSS pixels; visible focus, contrast, accessible labels and mathematical notation, reduced motion, non-colour-dependent feedback.

## 19. Technical architecture
Lightweight browser app suitable for GitHub Pages/static hosting.
Mathematical engine: rule representation, exact evaluation, equivalence, generation, candidate elimination, constructive witnesses and validation.
Investigation engine: experiments, hypotheses, feedback, assistance, allowances, progression and reports.
Presentation: artwork, animation, sound, responsive and accessible interactions.
Persistence: settings, campaign, discoveries, records and resumable investigations; versioned validated state; safe handling of interrupted/corrupt/incompatible saves without silent data loss.

Math independent of animation, DOM, time and visual coordinates. Atomic state changes; invalid inputs and duplicates must not consume resources or corrupt records. Client-side rules technically inspectable through developer tools; prevent accidental leakage in normal play, not claim secure examination conditions.

## 20. Quality assurance and acceptance
Mathematical testing: evaluation, equivalence, boundaries, compound conditions, deterministic generation, distinguishability, solvability.
Gameplay: complete journeys, alternate solutions, graduated assistance, revision, independent mastery, save/resume, invalid-operation rejection.
Responsive: automated journeys at five viewports including compact portrait/landscape.
Visual: inspect original-resolution screenshots for hierarchy, art, readability, clipping, overflow, targets and animation.
Accessibility: keyboard, touch, reduced motion, focus, non-colour communication.
Regression: preserve approved art, mathematics and gates.
Deployment: HTTPS, asset checksums, independent verification.
Automated testing alone insufficient for visual acceptance. New artwork and significant visual changes require approval before accepted production design.

## 21. Proposed development roadmap
| Stage | Deliverable |
|---|---|
| PR00 | Repository, documentation, architecture and acceptance infrastructure |
| PR01 | Original identity, machine artwork and responsive composition prototype |
| PR02 | Interactive controls, animation state system and sound |
| PR03 | Exact engine and deterministic classification rules |
| PR04 | First complete playable investigation |
| PR05 | Notebook and experiment history |
| PR06 | Hypothesis construction, equivalence and counterexamples |
| PR07 | Engineer, graduated assistance and training |
| PR08 | Induction Bay campaign and progression |
| PR09 | Seeded generator and solvability verification |
| PR10 | Multi-lamp machines and compound conditions |
| PR11 | Reports, efficiency and mastery |
| PR12 | Open Laboratory and teacher demonstration |
| PR13 | Saves and recovery |
| PR14 | Visual, accessibility, performance and classroom readiness |
| PR15+ | Further families and departments |

Explicit criteria, reproducible evidence and persistent handover checkpoints at every stage. Roadmap provisional.

## 22. Initial release scope
One beautifully animated machine, multiple lamps, functional notebook, usable hypothesis construction, optional diegetic assistance, short introductory campaign and substantial replayable mathematically validated investigations. Exclude advanced function machines, networks, multiplayer, accounts and elaborate narrative. Depth and quality over breadth.

## 23. Source inspiration and originality
Acknowledge NRICH's Charlie's Delightful Machine while developing original artwork, code, narrative, machine designs, generated investigations and progression. Reuse of original NRICH materials subject to permissions/licensing.

## 24. Definition of success
Players voluntarily continue because mathematical discovery is satisfying. Students ask: What is the most useful number to test? Can I eliminate several possibilities with one experiment? Does the hypothesis explain all evidence? Can I find a counterexample? Are rules equivalent? What can I establish with certainty?

Not just improved recall: curiosity, strategic experimentation, reasoning and intellectual independence.

**The player should feel like a mathematician.**

> Repository transcription: preserves the 24 sections, substantive requirements and examples of the conversation brief; wording and formatting have been compacted in places. Proposed creative choices remain provisional.
