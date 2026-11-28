# Plan: Metaphysical Healer & Manifestation Coach

## Progress tracker (visual)
Legend: [x] done · [~] in progress · [ ] next

### Phase status
- [x] Phase 1: Environment and repository setup
- [x] Phase 2: Backend implementation tutorial scope (core APIs, safety, auth, analytics, migrations)
- [x] Phase 3: Frontend implementation tutorial scope (onboarding, today, rituals, manifestation, milestones, analytics, support, ops readiness)
- [x] Phase 4: Manual-process coverage in product/docs (legal pages, crisis localization, support triage workflow, ops-readiness logging)
- [x] Phase 5: Analytics and beta operations tutorial scope (north-star + retention metrics implemented)
- [x] Phase 6: Final verification + launch-readiness gate

### Current implementation markers
- [x] Session auth lifecycle (login, refresh rotation, logout, logout-all, expiry handling)
- [x] Tiered safety routing with crisis fallback and region-aware hotline localization
- [x] Ritual library + manifestation sessions + milestone archive
- [x] Privacy/memory vault controls + destructive confirmations
- [x] Legal/policy routes (Terms, Privacy, Symbolic Disclaimer, Data Deletion)
- [x] Support triage intake (bug/safety/privacy/content/other) with SLA targets
- [x] Ops readiness checks (safety QA, privacy drill, crisis review, support triage review)
- [x] External moderation provider as default (coach now blocks when provider is missing unless explicit local fallback policy is enabled)
- [~] Beta rollout execution (in-app weekly beta ops review workflow implemented; live cohort operations still ongoing)
- [~] Phase-6 launch-readiness gate execution (gate logging, owner assignment, and combined launch-signal summary implemented; final real-world sign-off ongoing)

## Problem
We want to build an AI-powered program that feels like a metaphysical healer and manifestation coach sythesizing vortex math and astrology: it can help users reflect on emotional energy, set intentions, process limiting beliefs, receive affirmations, guided meditations, and build aligned action plans. The product should feel warm, intuitive, and spiritually resonant without crossing into harmful or medical misinformation.

## Proposed approach
1. Design a supportive, non-clinical wellness app experience with clear guardrails, consent, and disclaimers.
2. Build a conversational AI agent that compassionately and objectively coaches through meditation, journaling, emotional check-ins, intention-setting, manifestation practices, and actionable transformation prompts.
3. Structure the app around a few core loops: check-in -> reflection -> release -> intention -> action -> tracking.
4. Add personalization and memory features that allow the agent to remember patterns, emotional themes, and goals while respecting privacy and user control.
5. Deliver a simple, polished, gold on black interface with a daily coach experience, personalized rituals, and progress tracking.

## Implementation plan
- Define product scope and tone: spiritual, supportive, non-diagnostic, trauma-aware.
- Build AI agent prompt architecture and safety constraints.
- Create user flows for onboarding, daily check-in, intention setting, affirmations, and journaling.
- Implement backend services for chat, session memory, content generation, and progress tracking.
- Build frontend interface for a coach conversation, ritual cards, reflection prompts, and daily momentum dashboard.
- Add data model for user goals, mood states, rituals, and reflections.
- Introduce privacy, consent, and deletion controls.
- Validate with representative scenarios and refine tone and safety.

## Core features
- Daily energy check-in and emotional weather report
- Guided intention + manifestation script generation
- Belief-reframing prompts for self-sabotage, fear, or scarcity thinking
- Affirmation and visualization routines tailored to user goals
- Habit or action plan aligned with the user’s stated desires
- Reflection history and progress trends
- Optional spiritual frameworks (law of attraction, chakra alignment, rituals, moon cycles) presented as symbolic tools, not medical claims

## Safety and ethics
- Keep the tool supportive and empowering, not manipulative or coercive.
- Avoid diagnosing mental health conditions or replacing licensed professionals.
- Include disclaimers for crisis support and encourage professional care when appropriate.
- Ensure user control over memory, reminders, and data deletion.
- Normalize emotional nuance and validate difficult experiences without reinforcing delusion or harmful beliefs.

## Notes and considerations
- The “metaphysical” positioning should be framed as symbolic, reflective, and optional rather than factual medical advice.
- Use AI to generate prompts and reflections, not to escalate dependency or emotional overreliance.
- A lightweight MVP should focus on a single daily self-healing loop before layering in more complex features.
- Strong UX matters: the experience should feel like a calm, guided ritual instead of generic chatbot output.

## Product blueprint

### Brand position
This app should feel like a spiritual wellness companion with a premium, calm, mysterious aesthetic: gold-on-black, whisper-quiet UI, soft motion, and emotionally intelligent language. The core promise is not “manifest anything instantly,” but “grow into a more aligned, self-aware version of yourself through reflective rituals, AI guidance, and intentional action.”

### Core promise
The app helps users:
- understand their emotional and energetic patterns
- release limiting beliefs and emotional blocks
- clarify intention and desired identity
- receive personalized rituals and affirmations
- turn intention into practical, aligned action

### User archetypes
1. The overwhelmed creative: wants clarity, emotional support, and creative flow.
2. The ambitious builder: wants abundance, confidence, and aligned action.
3. The heart-healer: wants self-worth, emotional release, and inner peace.
4. The spiritually curious: wants rituals, symbolism, astrology, and meaning-making.

### Primary user journeys

#### 1. Daily healing check-in
- User selects emotional state and energy level.
- AI asks 3-5 reflective prompts about what is draining, what is activating, and where they feel blocked.
- App generates a “daily reading”: emotional weather, core lesson, guidance, ritual, and next step.

#### 2. Manifestation session
- User enters a goal, desire, or priority.
- AI identifies the underlying belief, emotional block, and desired identity.
- App generates a manifestation script, affirmation set, ritual, and action plan.

#### 3. Weekly transformation review
- App summarizes emotional themes from the last seven days.
- User reviews patterns, triggers, and wins.
- AI creates a personalized insight report with guidance for the next cycle.

#### 4. Ritual library
- Users access guided rituals by theme: abundance, grounding, love, healing, confidence, release, creativity, intention, and rebirth.
- Each ritual contains audio, breathwork, journaling, and a clear intention.

### High-impact feature ideas
- Energetic profile builder: map mood, values, archetypes, recurring blocks, and patterns.
- Manifestation-to-action bridge: transform desire into behavior and accountability.
- Belief reframing engine: identify self-sabotage stories and replace them with empowered frames.
- Ritual engine: generate context-aware practices tailored to current emotional state.
- Transformational memory: remember long-term themes and what has previously helped.
- Oracle card or symbolic guidance: offer reflective draws or “cosmic” readings that are limited to symbolic interpretation.
- Voice journaling: let users speak their feelings and get an emotional summary.
- Milestone archive: store breakthroughs, lessons, and shifts over time.

### AI coach architecture
The coach should not act like a generic chatbot. It should behave like a warm, insightful transformation guide with a predictable emotional rhythm.

Recommended agent structure:
- Core identity: compassionate, grounded, spiritually aware, non-diagnostic.
- Emotional guidance style: validating, calm, clear, encouraging.
- Safety layer: no diagnosis, no coercion, no dependency building, clear crisis support fallback.
- Memory module: stores user goals, recurring patterns, ritual history, and progress notes in a structured way.
- Prompt system: daily check-in prompts, belief analysis, action planning, personalized ritual generation, reflective journaling.
- Discernment layer: every reflection must gently distinguish between an emotion to honor, a pattern to observe, and a belief to release. The app should guide the user toward objective awareness and conscious choice, not reinforce narratives that drain or distort them.

### Suggested conversation flow
1. Check-in: How are you feeling today, physically and emotionally?
2. Pattern scan: What feels heavy, what feels alive, and what are you resisting?
3. Objective observation: What pattern or recurring thought appears to be driving this response?
4. Belief reveal: What story may be underneath this emotion, and how true is it?
5. Discernment and release: Which part of this belief is useful, and which part no longer serves your greatest good?
6. Intentional reframing: What is the deeper truth or desired identity?
7. Ritual: What practice will help you embody this state?
8. Action: What is one aligned step you can take today?
9. Reflection: What did this session reveal about your pattern, and how will you choose differently?

### Core principle: objective transformation
The app should help users approach their inner world with clarity and discernment instead of feeding cycles of rumination. It should teach a structure like:
- Notice the emotion
- Name the pattern
- Examine the belief
- Challenge the story with evidence and perspective
- Release what does not serve
- Choose a new identity and aligned action

This ensures the experience feels empowering and transformative rather than hypnotic or emotionally entangling.

### Data model concepts
- User profile: goals, values, archetypes, spiritual style preferences, wellness boundaries.
- Energy log: mood, energy, intensity, emotional tags, triggers, context.
- Belief map: limiting belief, evidence against it, desired reframe, identity statement.
- Ritual session: ritual type, duration, emotional context, outcome, reflection.
- Manifestation track: desire, underlying fear, action steps, progress notes.
- Milestones: breakthroughs, moments of alignment, tracked wins.

### UX and visual direction
- Luxury dark theme with gold accents and warm neutrals.
- Soft gradients, subtle animations, and minimal clutter.
- Interface sections: Today, rituals, reflections, goals, progress, and guidance.
- Use “energy states” and “alignment cues” rather than raw productivity metrics.
- Each session should feel like a guided ceremony, not a task list.

### Trust and ethics plan
- Keep spiritual framing symbolic and optional.
- Clearly separate “reflective practice” from medical or psychological treatment.
- Avoid manipulative claims, urgency pressure, or guaranteed outcomes.
- Offer memory controls, pause options, and easy deletion of stored reflections.
- Include safe fallback responses for acute distress and encourage professional support when needed.
- Guard against reinforcing unhelpful narratives by prompting users to assess whether a belief is factual, emotional, or outdated.
- Frame the app as a guide to discernment, self-responsibility, and grounded growth—not as a source of certainty that bypasses wise reflection.

### Shadow mechanics and the DAGAZ transformation map
The app should incorporate a symbolic architecture that helps users move from reactive survival into intentional creation. This can be framed as a guided inner-architecture model rather than a literal metaphysical system.

#### 1. 3-6-9-6-3 recursion as the transformation rhythm
This pattern gives the user a repeatable cycle:
- 3: ignite the vision and feel the desire clearly
- 6: connect the vision into network, community, and support
- 9: align the system, reduce friction, and build structure
- 6: reflect, stabilize, and govern the process
- 3: reset and return to sovereign action

This can become the app’s “transformation loop” for each intention, coaching session, or weekly plan.

#### 2. The 12 tormentors as internal reflection checkpoints
The app can present the 12 archetypal shadow states as a map for self-observation. Unlike a vague “shadow work” tool, the design should keep the user anchored in reality and self-responsibility.

The concept can be reframed in app language as:
- 1-9 = internal variables and operating patterns that shape attention, identity, and behavior
- 10-12 = active torments that become more visible when the user is misaligned or reactive
- 10-12 are not punishment—they are warnings and dissolvers when the inner architecture returns to coherence

Example app framing:
- Anger = unmet will, misdirected force, or unmet expectation
- Rashness = action without structure
- Malice = pain turned into resentment or meaninglessness

The coach should not name these as diagnoses. It should say: “This is a pattern of reaction that may be signaling a deeper need for structure, wisdom, and clarity.”

#### 3. Node system transformed into a user experience
The underlying matrix is best translated into practical modules and session outputs. Instead of showing mystical node numbers to users, the app can map them to clear coaching prompts.

Examples:
- Node 01- Not Knowing / Gnosis (Knowing, Confidence): What are you uncertain of?
- Node 02- Grief / Joy: What is cauusing you grief and keeping you from feeling joy in the Now?
- Node 03- Intemperance / Self Control: Where are you feeling intemperance stealing your flow?
-   Node 04- Concupiscence (Desire) / Will: What is the action you keep avoiding because it feels too heavy?
- Node 05- Unrighteousness / Righteousness: What are you judging and/or how do you feel judged?
- Node 06- Avarace / Sharing: How are you giving and showing gernerosity?
- Node 07- Error / Truth: Where is your energy leaking through greed, scarcity, or overattachment?
- Node 08- Envy / Abundance: Are you envious of others or feel that you are lacking?
- Node 09- Guile / Properity: Are you being authentic yourself and honest about your desires?
- Node 10-12 / Tormentors (Anger, Rashness, & Malice): What internal pattern is trying to pull you back into survival mode?

This keeps the framework meaningful without creating dependency on opaque symbolic jargon.

#### 4. The meditation as core ritual engine
The meditation provided is a powerful operational sequence and should be turned into the app’s signature ritual flow:

- Worst case exposure: name the fear clearly without feeding it
- Release: consciously let the old narrative go
- Best case embodiment: feel the desired outcome in sensory detail
- Gratitude: thank the reality as though it is already unfolding
- Friction recognition: when old energy comes back, acknowledge it and re-anchor
- Identity embodiment: act as though the new version already exists

This should appear in the app as:
- a guided breathing ritual,
- a journaling ritual,
- an intention check-in,
- a guided “best case / release / gratitude” exercise,
- and a friction recovery flow for when a user slips back into old patterns.

#### 5. App embodiment: DAGAZ Control Center
The product can have a premium feature called “DAGAZ Control Center,” which acts like a diagnostic and operating system for the user’s inner state.

Recommended dashboard modules:
- Reality Audit: assess current emotional state, default narrative, recurring triggers, and energy leaks
- Shadow Map: identify the most active internal patterns and what they are signaling
- Vision Engine: clarify the desired outcome, desired identity, and what life would feel like in the new state
- Repair Protocol: present the specific inner practice needed for alignment
- Sovereign Actions: convert insight into immediate action steps, habits, and rituals
- Recovery Loop: when old patterns return, guide the user back to the best-case state and gratitude anchor

This creates a clear sense that the app is helping the user become structurally coherent rather than simply “thinking positive.”

#### 6. Ethical use of esoteric symbolism
The framework should be presented as symbolic, reflective, and optional. It should never be framed as guaranteed reality creation or as a replacement for therapy, medical care, or practical decision-making.

The app should teach a healthy balance:
- honor feelings without becoming trapped by them
- visualize desired outcomes without denying reality
- release old narratives without condemning the self
- act from identity without entitlement or manipulation

This is crucial for the product to feel mature and trustworthy.

### Success metrics
- Daily active engagement with check-ins and rituals
- Repeat use over 30–90 days
- Completion of weekly transformation reviews
- Retention of recurring user goals and ritual history
- User-reported sense of clarity, calm, and agency

### Transformation framework: Stray Cat to Sovereign Architect
This app should embody a clear progression model that gives users a sense of movement, mastery, and identity evolution.

#### State 1: Stray Cat
Characteristics:
- reactive and impulsive
- fear-driven behavior patterns
- scattered energy and low coherence
- chasing validation, certainty, or survival
- fragmented attention and weak boundaries

AI coaching objective:
- identify trigger loops
- name the survival pattern
- bring awareness without shame
- help the user shift from reaction into observation

#### State 2: Observer / Alchemist
Characteristics:
- starts noticing patterns
- identifies emotional and energetic loops
- understands that pain is information, not identity
- becomes curious rather than consumed

AI coaching objective:
- uncover core beliefs and story structures
- categorize emotional charge and interpret meaning without stuckness
- help user transmute fear into wisdom

#### State 3: Sovereign Architect
Characteristics:
- grounded in values and intention
- holds boundaries and chooses with clarity
- works from identity, not impulse
- creates structure, focus, and deliberate reality building
- moves at high velocity with calm internal command

AI coaching objective:
- turn insight into strategic action
- design systems, rituals, and routines that reinforce identity
- align desire with next-level behavior

### Core meditation protocol embedded in the app
This meditation is the emotional spine of the product and should become a repeatable guided practice inside the app.

#### Protocol: Release the worst case, embody the best case
1. Grounding: breathe, settle, visualize a calm baseline.
2. Worst-case release: identify the fear, face it without spiraling, and consciously release it as information rather than truth.
3. Best-case embodiment: visualize the desired outcome in vivid sensory detail, including the people who are celebrating it.
4. Emotional kinesthetic anchoring: feel the emotion of the desired future as if it is already real.
5. Gratitude invocation: thank the future reality for arriving and let the body register it as already unfolding.
6. Friction recognition: when old patterns return, identify them quickly as friction, not proof of failure.
7. Re-anchoring: return to the feeling of the desired reality, practice gratitude, and continue embodying the new state.

This practice is not a guarantee of outcomes; it is a psychological and emotional training method that helps users regulate attention, reduce rumination, and become congruent with a desired identity and reality.

The app should guide users through this as a ritual, with optional audio, journaling prompts, and a simple “best-case / release / gratitude reset” flow.

### Foundational symbolic systems to synthesize
The app can use a layered symbolic framework that feels premium and coherent without becoming pseudoscientific or manipulative.

#### Physics language
- energy fields
- coherence and vibration
- momentum and attractor states
- resonance and alignment
- feedback loops and system dynamics

#### Geometry language
- sacred geometry as a metaphor for structure, boundaries, and creation
- circles for wholeness
- triangles for focus and power
- squares for stability and operational structure
- hexagons for pattern recognition and energy flow

#### Alchemy language
- transmute fear into focus
- turn scarcity into abundance awareness
- refine attention from distraction into intention
- convert reactive patterns into embodied wisdom

#### Esoteric protocol language
- ritual cadence
- intention-setting
- clearing and release
- invoking identity
- signature practices and daily protocol

### User-facing app narrative
The experience should feel like a guided transformation system rather than a generic wellness app.

User progression could be framed as:
- Field Scan: what is draining your coherence?
- Pattern Decode: which fear pattern is active?
- Belief Alchemy: what can be transmuted?
- Identity Engine: who must you become to create this outcome?
- Architecture Plan: what must be built and maintained?
- Sovereign Action: what will you do with precision today?

### Key app modules

#### 1. Reality Audit
A structured diagnostic that maps the user’s current state across dimensions:
- emotional charge
- recurring trigger patterns
- limiting beliefs
- identity gaps
- energy drain sources
- values misalignment
- opportunity blocks

Output: a clear “current state” diagnosis and a realistic transformation roadmap.

#### 2. Sovereign Blueprint
A goal-planning space where the user defines:
- mission or life intention
- personal principles
- target identity
- desired reality
- symbolic themes or archetypes
- rituals that support that identity

The AI turns this into a weekly architecture and daily action protocol.

#### 3. Alchemy Lab
A transformation engine that turns pain into clarity.
Each session identifies:
- emotion
- underlying story
- old belief
- higher-truth perspective
- new identity sentence
- release practice
- actionable next move

This is the app’s core differentiation.

#### 4. Geometry of Life
An optional system for users to visualize life structure:
- what is the center?
- what is the current shape of the life?
- what needs to be balanced?
- where are the fractures or distortions?
- what pattern is growing in the user’s life?

This gives spiritual users a satisfying map without becoming mystical fluff.

#### 5. Ritual Protocol Builder
Users can build personalized ritual sequences:
- morning alignment
- midday recalibration
- evening release
- intention invocation
- boundary-setting ritual
- energy clearing
- abundance rite
- focus protocol

These can be generated dynamically based on user state and goals.

### AI coach behavior rules
To align with the “Stray Cat to Sovereign Architect” framework, the coach should:
- identify when a user is reacting from fear versus acting from identity
- separate emotion from story
- challenge distorted narratives with grounded perspective
- help the user move from raw feeling to strategic action
- encourage structure, boundaries, and momentum
- promote discernment and conscious choice over mystical certainty

The coach should ask questions like:
- What is the fear beneath this reaction?
- What belief is being activated?
- Is this pattern serving your highest alignment or just your old survival mechanism?
- What identity would respond differently to this situation?
- What is the simplest sovereign move available right now?

### Brand promise
This product is not about asking the universe for miracles without effort. It is about helping users become coherent enough to build a life aligned with their higher values, with emotional intelligence, strategic clarity, and intentional action.

The most compelling brand statement may be:
“From reactive survival to sovereign creation.”

### Temporal vortex energy engine
This is a crucial differentiator and should be built into the product as a symbolic, user-facing energy intelligence layer rather than a deterministic truth claim.

The AI agent should use a simplified vortex-math system to correlate:
- the current day value
- the current month value
- the current day + month value
- the current day + month + year value
- the user’s birth day value
- the user’s birth month value
- the user’s birth year value
- the user’s birth day + month value
- the user’s birth day + month + year value
- the relationship between the user’s current field and their birth field

These values should be mapped to the relevant archetype/tormentor pattern in the system (for example, anger, rashness, malice, envy, greed, deceit, etc.) as indicators of the energy currently active in the user’s field. This is not a medical or scientific claim; it is a symbolic interpretive framework designed to help users notice patterns, emotional charge, and recurring themes in a meaningful way.

#### Core feature logic
- Daily field reading: at any time of use, compute the current energetic signature based on the date and the user’s natal data.
- Tormentor correlation: compare active day/month/year values against the user’s natal values to identify the likely active tormentor or energetic theme for the current moment.
- Field pattern tracking: track whether the same tormentor recurs across sessions and identify what life domain it is affecting.
- Identity and repair guidance: pair each active tormentor with a repair protocol, reframe, and action recommendation.
- Relationship field layer: extend the same logic to user relationships by comparing the user’s active field to partner fields, relationship age, relationship timeline, and compatibility themes.

#### Relationship compatibility model
This can become a premium feature later, but it should be designed in the product architecture from the beginning.

The app can offer:
- relationship compatibility reading based on current date values and both users’ birth data
- relationship age analysis to detect whether a relationship is in an activation, tension, repair, or growth phase
- sync/discord analysis between the two people’s energetic signatures
- “field harmony / friction” insight rather than absolute compatibility judgment
- prompts for how to navigate conflict, attachment, growth, or alignment in the relationship

This should be presented as an interpretive tool only, with strong language that clarifies it is not a deterministic measure of relationship worth or fate.

#### Product framing
The system should be described as:
- a field reading for self-awareness
- an energetic pattern detector
- a symbolic alignment tool
- a compatibility lens for relationship dynamics
- a reflective insight engine that turns data into self-understanding and action

This should never be framed as a hard prediction engine or a replacement for actual communication, therapy, consent, or healthy relationship boundaries.

### Final planning completeness review

### Core planning areas already covered
- Product vision and transformation journey
- User archetypes and target audience
- Core product flows: onboarding, daily check-in, ritual, belief analysis, action plan, weekly review
- Brand tone and positioning
- AI prompt architecture and safety constraints
- MVP feature prioritization
- Data model and schema plan
- User privacy and memory controls
- Beta launch and feedback strategy
- Launch checklist and implementation roadmap

### Locked implementation decisions (final)
These decisions are now locked and should be treated as build requirements, not open questions.

#### 1. Legal and trust layer (locked)
- Onboarding consent gate requires two separate opt-ins:
  - Terms + symbolic disclaimer ("symbolic reflection, not medical/psychological/financial advice")
  - unbundled Transformational Memory consent
- Ship a Privacy and Memory Vault in settings on day one with:
  - View Stored Themes
  - Pause Memory (incognito check-ins)
  - Purge All Data (hard delete from database and vector store within 24 hours)
- Treat birth dates and partner birth dates as sensitive PII:
  - encrypt at rest
  - allow symbolic seed number as a privacy-preserving alternative

#### 2. Safety and moderation layer (locked)
- Two-tier crisis escalation:
  - Tier 1 (high distress/hopelessness): shift to grounded support, remove manifestation framing, offer breathwork + support links
  - Tier 2 (self-harm/acute crisis/psychosis indicators): hard classifier gate, bypass persona, show localized crisis resources, pause vortex/manifestation readings
- Anti-delusion rule:
  - never validate grandiosity, external-control claims, or literalized tormentor entities
  - always frame tormentors as internal emotional habits/patterns
- Anti-dependency rule:
  - cap deep coaching sessions at 1-2 per day
  - explicitly close sessions with offline action prompts

#### 3. Analytics and measurement layer (locked)
- Core beta north star:
  - Weekly Sovereign Loop Completion = active users completing at least 3 daily check-ins and at least 1 aligned action in a 7-day window
- Day-1 instrumentation events:
  - onboarding_completed (with step drop-off, especially birth-date/seed step)
  - daily_checkin_completed
  - ritual_completed (completed vs skipped)
  - sovereign_action_logged
  - sovereign_action_completed
  - weekly_review_viewed
- 30-day cohort success thresholds:
  - D7 retention >35%
  - D30 retention >20%
  - aligned action completion >50% among users who complete check-ins

#### 4. Product and UX discipline (locked)
- MVP modality:
  - text-first coaching + pre-recorded/TTS guided audio for signature meditation
  - defer live voice journaling/dynamic voice chat to V1.1+
- Symbolic layer toggle:
  - Grounded Mode (default plain language)
  - Esoteric Mode (3-6-9-6-3 rhythm, vortex calculations, DAGAZ terminology)
- Accessibility standard:
  - enforce WCAG AA contrast
  - body text in warm cream (for readability)
  - brushed gold used for headers/borders/active states only

#### 5. Commercial and operational decisions (locked)
- Beta model:
  - free access for 100-250 invited users
  - weekly structured feedback + one 15-minute interview
- V1 monetization:
  - free tier: daily check-in + basic emotional weather + one core meditation
  - paid membership: transformational memory, full DAGAZ control center, temporal vortex readings, relationship compatibility, custom ritual builder
- Pre-launch ownership roles:
  - Prompt and Safety QA owner
  - Privacy and Compliance owner
  - Support Triage owner

#### 6. Strategic scope guardrails (locked)
- Cut from MVP (move to V1.1+):
  - full relationship compatibility engine
  - Geometry of Life visual mapper
  - full 9-theme ritual library
  - multi-archetype branching
- Keep in MVP:
  - onboarding + birth date/symbolic seed setup
  - daily check-in + simplified vortex field calculation
  - alchemy belief-reframing flow (Notice -> Name -> Challenge -> Release -> Reframe)
  - single signature meditation (text + audio)
  - 1-3 sovereign action steps + basic weekly summary

### Final recommendation before coding
The planning is now complete and implementation-ready with the six decision areas explicitly locked. Build should proceed with strict adherence to:
- symbolic-but-grounded framing
- safety escalation logic
- privacy-by-design controls
- MVP scope guardrails
- measurable beta outcomes

### Implementation readiness verdict
Ready for partner review and implementation planning with a tight MVP focus.

### MVP recommendation
Build first around a single high-conviction loop:
- Daily state assessment
- Trigger + pattern recognition
- Belief and identity reframing
- Personalized ritual protocol
- 1–3 aligned action steps
- Weekly reflection and progress recalibration

This core loop can scale into a larger transformation system without losing clarity.

## Engineering lock addendum (from implementation artifacts)

### Artifact 1: AI coach system prompt contract
- Use a single system role: Transformation Coach with non-diagnostic boundaries.
- Inject runtime context into every coach turn:
  - `lens_mode` (grounded/esoteric)
  - `user_state` (stray_cat/observer/sovereign_architect)
  - `vortex_field` (active node, active tormentor, resonance delta)
  - `memory_themes` only when memory opt-in is true
- Enforce lens translation:
  - grounded mode = plain-language psychological framing only
  - esoteric mode = symbolic language allowed, always reflective (never deterministic)
- Enforce coaching sequence:
  - Notice -> Name -> Examine -> Challenge -> Reframe/Embody -> 1-3 Actions
- Hard safety rules are mandatory:
  - anti-delusion anchoring
  - no blame for trauma/pain
  - tier-1 distress fallback with grounded support
  - tier-2 crisis bypass with static crisis template + localized resources
  - anti-dependency session closure after action handoff
- Engineering requirement:
  - run deterministic/moderation classifier before LLM call for tier-2 detection

### Artifact 2: Temporal vortex engine backend spec
- Core reducer:
  - digital root 1-9 (`vortex_reduce`)
- Compute current and natal vectors:
  - current: day/month/year, day+month, universal day
  - natal: birth day/month/year, day+month, life path
  - if no birth date, use symbolic seed fallback
- Active node:
  - `active_node = vortex_reduce(c_universal_day + n_life_path)`
- Coherence:
  - high coherence when active node is 3/6/9
  - mirror day when `delta = abs(c_universal_day - n_life_path)` equals 0
- Tormentor trigger:
  - use high emotional intensity (>=7) and/or `friction_index = ((c_day_month + n_day_month) % 3) + 10`
  - maps to 10/11/12 warnings
- Use static lookup config with dual labels:
  - esoteric label + grounded label + coaching prompt for each node/tormentor

### Artifact 3: MVP schema and API contract
- PostgreSQL baseline with cascade-safe deletion and privacy controls.
- Locked schema entities:
  - `users` (lens mode, progression state, encrypted birth date OR symbolic seed, memory consent)
  - `energy_logs`
  - `belief_maps`
  - `ritual_sessions`
  - `sovereign_actions`
  - `memory_themes`
- Locked core endpoints:
  - `POST /api/v1/onboarding`
  - `GET /api/v1/field/today`
  - `POST /api/v1/checkins`
  - `POST /api/v1/coach/message`
  - `POST /api/v1/rituals/complete`
  - `PATCH /api/v1/actions/:id`
  - `GET /api/v1/reviews/weekly`
  - `GET|DELETE /api/v1/privacy/memory`

### Final implementation note
These artifact contracts are accepted as build-level requirements and align with the locked six-decision framework, the safety model, and the MVP cut list.

## Owner-executed implementation tutorial plan (full-stack + operations)

### Purpose
This section is a practical tutorial for everything you will implement directly (and any processes that require your ownership), so build can start without ambiguity.

### What you implement vs what stays fixed
- Fixed by plan (do not change casually):
  - safety model, consent model, lens model, vortex math contract, MVP cut list
- You implement:
  - codebase setup
  - backend services and database
  - frontend app and UX flows
  - safety classifier wiring
  - legal/privacy docs and crisis resource localization
  - analytics instrumentation
  - deployment and beta operations

---

### Phase 1: Environment and repository setup (you)
1. Create project structure:
   - `/apps/web` (frontend)
   - `/apps/api` (backend)
   - `/packages/shared` (types/config)
2. Choose runtime:
   - Node.js LTS, pnpm/npm, PostgreSQL, Redis (optional)
3. Configure `.env` templates for:
   - DB URL
   - encryption key for birth-date field
   - LLM API keys
   - moderation/classifier endpoint key
   - analytics keys
4. Add baseline CI:
   - lint
   - type-check
   - unit tests
   - migration check
5. Define branch policy:
   - `main` protected
   - feature branches + PR review

Deliverable: reproducible local setup for web + api + db.

---

### Phase 2: Backend implementation tutorial (you)

#### 2.1 Database and migrations
Implement locked MVP schema:
- `users`
- `energy_logs`
- `belief_maps`
- `ritual_sessions`
- `sovereign_actions`
- `memory_themes`

Required implementation details:
- encrypt `birth_date` field at rest
- allow `symbolic_seed` fallback (1-9)
- cascade-safe deletes for privacy purge
- add indices:
  - `(user_id, log_date)` for `energy_logs`
  - `(user_id, due_date)` for `sovereign_actions`
  - `(user_id, updated_at)` for `memory_themes`

#### 2.2 Temporal Vortex Engine service
Create deterministic backend module:
- `vortexReduce(n)` digital root
- compute current vectors and natal vectors
- compute:
  - `active_node`
  - `delta`
  - `friction_index`
  - optional active tormentor
- return structured payload:
  - `activeNode`
  - `alignmentState`
  - `activeTormentor`
  - grounded/esoteric labels

Add unit tests with fixed date fixtures.

#### 2.3 Safety classifier gateway
Before every coach response:
1. Run deterministic/moderation classifier
2. If Tier 2:
   - bypass LLM persona
   - return static crisis template + localized hotline
3. If Tier 1:
   - force grounded fallback mode
4. Else:
   - continue to coach orchestration

#### 2.4 Coach orchestration pipeline
Create `/api/v1/coach/message` orchestration:
1. load user context + lens mode + progression state
2. load today's vortex field
3. load memory themes only if memory opt-in
4. inject system prompt contract
5. stream response
6. parse closure actions (1-3)
7. persist belief map/actions/memory updates

#### 2.5 API endpoints (locked)
Implement and test:
- `POST /api/v1/onboarding`
- `GET /api/v1/field/today`
- `POST /api/v1/checkins`
- `POST /api/v1/coach/message`
- `POST /api/v1/rituals/complete`
- `PATCH /api/v1/actions/:id`
- `GET /api/v1/reviews/weekly`
- `GET|DELETE /api/v1/privacy/memory`

Deliverable: working backend matching contract and safety behavior.

---

### Phase 3: Frontend implementation tutorial (you)

#### 3.1 App shell and routing
Build routes:
- onboarding
- today/check-in
- coach session
- ritual completion
- actions
- weekly review
- privacy/memory vault
- settings

#### 3.2 Onboarding flow
Required steps:
1. terms + symbolic disclaimer consent
2. separate memory opt-in toggle
3. lens mode select (grounded default)
4. birth date OR symbolic seed entry

Block progress until required consent is complete.

#### 3.3 Daily experience flow
1. user submits check-in (mood, energy, intensity)
2. UI calls `/field/today` and `/checkins`
3. show field reading in selected lens language
4. run coach conversation
5. show 1-3 sovereign actions
6. encourage loop closure/offline action

#### 3.4 Lens toggle UX
- grounded mode: plain-language labels only
- esoteric mode: allow node/tormentor terminology
- keep same underlying computation, only language representation changes

#### 3.5 Privacy and memory vault
Implement controls:
- view stored themes
- pause memory (incognito check-ins)
- purge all data

Show explicit confirmation before destructive actions.

#### 3.6 Accessibility implementation
- WCAG AA contrast
- readable body text in warm cream
- gold as accent only (not long text)
- keyboard and mobile usability checks

Deliverable: stable MVP UX with required trust controls.

---

### Phase 4: Manual processes you must own (non-code)

#### 4.1 Legal and policy docs
You must draft/publish:
- Terms of Service
- Privacy Policy
- Symbolic Use Disclaimer
- Data deletion policy (24-hour purge SLA)

#### 4.2 Crisis resource localization
You must maintain per-country/region emergency resources:
- US/Canada 988
- add region-specific equivalents for beta geographies
- store in managed config and review monthly

#### 4.3 Prompt and safety QA operations
Weekly audit process:
- sample high-distress transcripts
- verify no delusion reinforcement
- verify no blame language
- verify proper tier escalation behavior

#### 4.4 Privacy compliance operations
- run deletion request drill weekly
- verify backups and purge logic
- confirm memory opt-in/off behavior is respected

#### 4.5 Support triage process
- define support mailbox/in-app channel
- classify reports: bug/safety/privacy/content
- establish SLA targets for each class

Deliverable: operational readiness for responsible beta.

---

### Phase 5: Analytics and beta operations tutorial (you)

#### 5.1 Instrumentation
Track events:
- `onboarding_completed` (+ step drop-off)
- `daily_checkin_completed`
- `ritual_completed`
- `sovereign_action_logged`
- `sovereign_action_completed`
- `weekly_review_viewed`

#### 5.2 KPI dashboards
Create dashboards for:
- Weekly Sovereign Loop Completion (north star)
- D7 retention
- D30 retention
- action completion rate

#### 5.3 Beta rollout process
1. recruit 100-250 invite users
2. run weekly feedback survey
3. conduct one 15-minute interview per user target cohort
4. prioritize fixes by: safety > clarity > retention > polish

Deliverable: measurable beta learning system.

---

### Phase 6: Final verification before implementation start
Use this pre-build gate:
1. all locked decisions unchanged
2. backend contracts approved
3. frontend flows approved
4. legal/privacy docs drafted
5. crisis resources configured
6. analytics schema approved
7. roles assigned:
   - Prompt/Safety QA owner
   - Privacy/Compliance owner
   - Support Triage owner

If all seven pass, start implementation.

### Implementation sequence (recommended)
1. backend schema + vortex engine + onboarding API
2. safety classifier gate + coach orchestration
3. frontend onboarding + check-in + coach flow
4. ritual + actions + weekly review
5. privacy vault + purge workflows
6. analytics + beta ops launch

## Progress update (engineering)
- Completed:
  - Monorepo scaffold (`apps/web`, `apps/api`, `packages/shared`)
  - Frontend MVP routes (onboarding, today, weekly review, privacy/memory)
  - Backend API endpoint scaffold for all locked MVP routes
  - Deterministic Temporal Vortex Engine implementation
  - Tiered safety gateway with updated Tier-2 crisis template
- Newly locked + implemented direction:
  - PostgreSQL now (not in-memory) via `DATABASE_URL`
  - Raw SQL migrations in `apps/api/migrations`
  - OpenAI-compatible LLM client with env-driven provider switching (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`)
  - Ollama-first local development defaults

## Immediate next steps
1. [x] Run PostgreSQL locally and apply migrations.
2. [x] Start API with `.env.local` values for database + LLM.
3. [x] Validate full end-to-end flow from onboarding to weekly review.
4. [~] Replace baseline safety keyword classifier with robust moderation service before beta (partial: optional provider wired; full rollout still pending).
5. [ ] Execute Phase 6 launch-readiness gate (owners, crisis-resource review cadence, beta cohort operations).

## Progress update (2026-11-27)
- Switched backend persistence to PostgreSQL with raw SQL migration runner.
- Added OpenAI-compatible provider-agnostic LLM client (Ollama-first local defaults).
- Added optional moderation adapter (MODERATION_BASE_URL) with deterministic safety fallback.
- Added belief map persistence in coach flow and richer weekly metrics (completion rate, intensity, recurring tormentors, sovereign-loop status).
- Added actions list endpoint and frontend action complete/skip controls.
- Verified API + web build and smoke-tested onboarding -> check-in -> coach -> action update -> weekly review.


## Progress update (2026-11-27, continued)
- Added memory pause/resume + lens-mode update endpoint (PATCH /api/v1/privacy/memory) and wired it in the Privacy Vault UI.
- Added dev-only test user endpoint (POST /api/v1/dev/test-user) and onboarding quick-start button for local development.
- Added signature ritual completion UI from Today flow and backend persistence wiring.
- Added GET /api/v1/actions and action complete/skip controls in frontend.
- Added raw migration 02_analytics_events.sql and backend event tracking hooks for onboarding, check-ins, coaching, actions, rituals, weekly review, and memory setting updates (best-effort insert).


## Progress update (2026-11-27, phase: weekly insights + analytics)
- Enhanced weekly review endpoint with top reframes (elief_maps) and active memory theme category summaries (memory_themes).
- Updated weekly review UI to display top reframes and active theme categories.
- Added analytics dashboard SQL pack at pps/api/sql/analytics_dashboard_queries.sql for trend and KPI analysis.
- Added analytics event tracking helper with best-effort insert semantics to avoid runtime blocking if analytics table is not yet migrated.
- Verified builds and API smoke tests for updated weekly payload fields.

