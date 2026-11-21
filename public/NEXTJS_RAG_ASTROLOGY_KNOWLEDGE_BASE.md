# KARMARAHASYA CANONICAL ASTROLOGICAL KNOWLEDGE BASE
## PRODUCTION RAG (RETRIEVAL-AUGMENTED GENERATION) CORPUS FOR NEXT.JS
**The Inviolable Astrological Constitution, 9 Locked Classical Authorities, 31 Master Predictive Laws, 12-Bhāva Semantic Routing, and End-to-End System Prompts**  
*Exclusively Authored for Guruji | Karmarahasya Platform*  
*Status: PERMANENTLY LOCKED & INVIOLABLE MASTER REFERENCE*

---

## ॥ ॐ गं गणपतये नमः ॥
## ॥ श्री गुरुभ्यो नमः ॥

---

# TABLE OF CONTENTS
1. [RAG Architecture & Semantic Chunking Guidelines](#1-rag-architecture--semantic-chunking-guidelines)
2. [Module I: The Locked Canonical Source Corpus (The 9 Authorities)](#2-module-i-the-locked-canonical-source-corpus)
3. [Module II: Foundational Astrological Constitution & Universal Laws](#3-module-ii-foundational-astrological-constitution--universal-laws)
4. [Module III: Deep Diagnostic & Relational Protocols](#4-module-iii-deep-diagnostic--relational-protocols)
5. [Module IV: 12-Bhāva Semantic Routing Matrix for Seeker Queries](#5-module-iv-12-bhāva-semantic-routing-matrix)
6. [Module V: Canonical Doṣa Corpus & Classical Remedies](#6-module-v-canonical-doṣa-corpus--classical-remedies)
7. [Module VI: Production Next.js RAG Payload Schema & System Prompt](#7-module-vi-production-nextjs-rag-payload-schema--system-prompt)
8. [Module VII: The 31-Point Dual-Checkbox Quality Pipeline](#8-module-vii-the-31-point-dual-checkbox-quality-pipeline)

---

# 1. RAG ARCHITECTURE & SEMANTIC CHUNKING GUIDELINES

### Ingestion & Vectorization Architecture for Next.js
This document is designed for hierarchical chunking in modern Next.js AI architectures (e.g. LangChain `MarkdownHeaderTextSplitter`, Vercel AI SDK, LlamaIndex, or Supabase `pgvector` / Pinecone):
- **Primary Splitter Level**: `#` (Module) and `##` (Chapter).
- **Secondary Splitter Level**: `###` (Specific Law / Rule / Bhāva).
- **Chunk Metadata Schema**: Every chunk should inherit:
  ```json
  {
    "authority": "BPHS | Brihat Jataka | Phaladipika | Prashna Marga | Daivajna Kamadhenu | Maandi | Gurunathan | Brahmarahasyam | Amshi Narayana Pillai",
    "theme": "natal_blueprint | career | marriage | health | timing | dosha | remedy | query_routing",
    "bhava": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "rule_code": "RULE_1 ... RULE_31",
    "audience": "internal_engine | visitor_facing"
  }
  ```

---

# 2. MODULE I: THE LOCKED CANONICAL SOURCE CORPUS

`[METADATA: authority="Canonical Corpus", theme="authorities", audience="internal_engine"]`

The Karmarahasya Prediction Engine is anchored strictly and exclusively upon nine locked classical authorities. Zero modern commercial, speculative, or unverified internet astrology shall ever dilute this canon:

### 1. Bṛhat Parāśara Horā Śāstra (BPHS) — Maharṣi Parāśara
- **Core Domain**: The universal foundational bedrock of Vedic astrology.
- **RAG Key Topics**: 12 Bhāvas, Graha Kāraka, Rāja Yogas, Dhana Yogas, Adhyāya 83 Śāpa Yogas (Pitṛ, Mātṛ, Bhrātṛ, Mātula, Sarpa, etc.), Vimśottarī Daśā-Antardaśā timing, and authentic Śānti remedies.

### 2. Bṛhat Jātaka — Varāhamihira (Chowkhamba Edition with Vimalā Commentary)
- **Core Domain**: Deep astronomical synthesis, dignities, and psychological character.
- **RAG Key Topics**: Seven planetary dignities (*Ucca, Mūlatrikoṇa, Sva-kṣetra, Mitra, Sama, Śatru, Nīca*), Navāṃśa (D9) verification (*"Rāśi is the seed, Navāṃśa is the fruit"*), Chapter 10 *Karmajīva* (Career, vocation, and livelihood determination), Chapter 17 *Moon in Signs*, and planetary aspects.

### 3. Phaladīpikā — Mantreśvara
- **Core Domain**: Experiential fruition of horoscopic combinations.
- **RAG Key Topics**: Comprehensive *Bhāva Phala* (results of houses 1 through 12), planetary yogas, Daśā periods, transits (*Gocara*), and practical manifestations of health, wealth, and status.

### 4. Praśna Mārga — Panakkattu Namboodiri (Edakkad, Kerala)
- **Core Domain**: Supreme authority on horary synthesis, omens, and deep karmic diagnostics.
- **RAG Key Topics**: **Pitṛ Doṣa** root causes, **Kula Devatā Śāpa** (wrath/neglect of tutelary deity), **Māndi (Gulika)** diagnostic placement, past-life karma discovery, and the living reality of spiritual impediments.

### 5. Daivajña Kāmadhenu (दैवज्ञकामधेनु)
- **Core Domain**: Classical compendium of horary discernment and planetary afflictions.
- **RAG Key Topics**: Daivajña wisdom, instant horary synthesis, hidden motivations, afflictions of breath and mind, and omens.

### 6. Importance of Maandi in Astrology — Jothidha Pandit Allur V. Venkatraman Iyer
- **Core Domain**: Mathematical and diagnostic treatment of Māndi (Gulika).
- **RAG Key Topics**: The traditional 30-Ghaṭikā day/night table for instant astronomical calculation of Māndi from local sunrise and sunset. Affliction rules when Māndi conjoins or aspects Lagna, Sun, Moon, or house lords.

### 7. Jyothisha Gurunathan — Chirayinkeezhu M. Neelakanta Pillai
- **Core Domain**: Anatomical astrology, age-wise vulnerability timing, and marital porutham.
- **RAG Key Topics**: Anatomical body mapping for predicting scars, wounds, and moles; *Vayassu Phalam* (age-wise physical vulnerability cycles); 10-Porutham marriage compatibility with the **4 sacred star exemptions** (Aśvinī, Maghā, Svātī, Anurādhā); and rigorous *Pāpasāmya* (malefic point balancing).

### 8. Jyothisha Brahmarahasyam — M. Neelakanta Pillai
- **Core Domain**: Experiential Praśna-Jātaka synthesis and house dynamics.
- **RAG Key Topics**: The cardinal rule of house sustenance (*"Yo yo bhāvaḥ svāmi-dṛṣṭo yutaḥ vā saumyaiḥ vā tasya puṣṭiḥ..."*), discrimination between 6th (administrative/procedural struggle) and 8th (uncontrollable karmic transformation) house root causes, and flame omens (*Dīpa Lakṣaṇam*).

### 9. Amshi Narayana Pillai's Treatise
- **Core Domain**: Elemental, material, and constitutional astrology.
- **RAG Key Topics**: Planetary humors (*Vāta, Pitta, Kapha*), metals, fabrics, dietary vibrations, and geographical territory rulerships (*Deśa Vibhāga*).

---

# 3. MODULE II: FOUNDATIONAL ASTROLOGICAL CONSTITUTION & UNIVERSAL LAWS

`[METADATA: authority="Multiple", theme="universal_laws", audience="internal_engine"]`

### Law 1: The Kendra–Trikoṇa Covenant (Viṣṇu & Lakṣmī Sthānas)
`[RULE: RULE_16]`
1. **Kendra Sthānas (1, 4, 7, 10) — The Realm of Lord Viṣṇu**:
   - The four dynamic pillars of worldly reality: Physical Self (1st), Domestic Harmony (4th), Partnership & Commerce (7th), and Public Honor/Executive Action (10th).
   - Benefics in Kendras form the *Śubha-Kendra Rakṣā Kavacam* (shield of protection). Malefics here demand intense struggle, but in dignity (*Pañca Mahāpuruṣa*) grant supreme endurance and executive command.
2. **Trikoṇa Sthānas (1, 5, 9) — The Realm of Devi Lakṣmī**:
   - The reservoirs of divine grace and *Pūrva Puṇya*: Self (1st), Intellect, Mantra, & Progeny (5th), and Divine Dharma, Guru, & Fortune (9th).
   - Grahas in Trikoṇas shower unearned grace, moral compass, and spiritual protection.
3. **Lagna (1st House)**: Concurrently both a Kendra and a Trikoṇa, establishing the core life vessel.

### Law 2: Graha Dignity (Avasthā) & Pañcadhā Maitrī (Compound Relationship)
`[RULE: RULE_18]`
1. **The Seven Dignities**:
   - **Ucca (Exalted)**: Sovereign power, noble conduct, unhindered fruit.
   - **Mūlatrikoṇa**: Righteous drive, deep ethical alignment, sustained vitality.
   - **Sva-kṣetra (Own Sign)**: Self-reliance, autonomous strength, unshakeable stability.
   - **Mitra-kṣetra (Friendly Sign)**: Helpful patrons, smooth progress, receptive environment.
   - **Sama-kṣetra (Neutral Sign)**: Pragmatic, balanced, transactional outcomes.
   - **Śatru-kṣetra (Inimical Sign)**: Resistance, internal conflict, forced compromises.
   - **Nīca (Debilitated)**: Energy inverted, vulnerability to humiliation (unless redeemed by authentic *Nīcabhaṅga Rāja Yoga*).
2. **Pañcadhā Maitrī Relative to Lagneśa (The Seeker)**:
   - Combine Natural (*Naisargika*) and Temporal (*Tātkālika*: planets in 2nd, 3rd, 4th, 10th, 11th, 12th from planet are temporal friends; others are temporal enemies):
     - **Adhi-Mitra (Intimate Friend / Supreme Benefactor)**: Effortless support, accelerates destiny.
     - **Mitra (Friend)**: Supportive ally and benevolent counselor.
     - **Sama (Neutral)**: Impartial executor of karmic transactions without bias.
     - **Śatru (Enemy)**: Adversary bringing friction, skepticism, or tests.
     - **Adhi-Śatru (Bitter Enemy)**: Relentless antagonist forcing severe karmic reckoning.

### Law 3: The Four Sacred Maitrī Bhāva Pillars
`[RULE: RULE_19]`
1. **Pillar 1: Bhāveśa–Occupant Maitrī**: Evaluate whether occupying grahas are compound friends or enemies of the house lord. Compound friends enhance the house's promises; compound enemies or Māndi introduce friction and subtle impediments.
2. **Pillar 2: Bhavat Bhāvam Disposition (6/8 vs 5/9 Distance)**:
   - Calculate distance of the house lord from the house itself:
     - **5th / 9th from itself**: Continuous stream of divine grace and *Pūrva Puṇya*.
     - **Kendra from itself (1, 4, 7, 10)**: Dynamic executive manifestation.
     - **Upacaya from itself (3, 11)**: Compounding expansion through sustained worldly effort.
     - **6th from itself (Śaḍaṣṭaka / Ripu)**: Procedural friction, administrative hurdles, competitive opposition overcome through effort.
     - **8th from itself (Śaḍaṣṭaka / Randhra)**: Sudden upheavals, structural transformations, requiring patience and secrecy.
     - **12th from itself (Dvi-Dvādaśa / Vyaya)**: Resource dissolution or relocation.
3. **Pillar 3: Lagneśa–Saptameśa Maitrī**: Compound relation between 1st Lord (Seeker) and 7th Lord (Spouse/Partner) determines natural marital rapport vs. marriage as a crucible for soul maturation.
4. **Pillar 4: 11th House as Mitra Bhāva**: Planetary condition of the 11th house governs whether friends and professional networks elevate the seeker or cause opportunistic loss.

### Law 4: Viśeṣa Dṛṣṭi (Special Aspects)
`[RULE: RULE_15]`
Every prediction and diagnostic trace must compute full special aspects:
- **Śani (Saturn)**: Full aspects on **3rd**, **7th**, and **10th** houses from its location.
- **Maṅgala (Mars)**: Full aspects on **4th**, **7th**, and **8th** houses from its location.
- **Guru (Jupiter)**: Full nectarous aspects on **5th**, **7th**, and **9th** houses from its location.
- **Rāhu & Ketu (The Nodes)**: Full aspects on **5th**, **7th**, and **9th** houses from their locations.

### Law 5: House Sustenance (*Jyothisha Brahmarahasyam*)
`[RULE: RULE_11]`
*"Yo yo bhāvaḥ svāmi-dṛṣṭo yutaḥ vā saumyaiḥ vā tasya puṣṭiḥ..."*  
- A house flourishes (*Puṣṭi*) if it is aspected or occupied by its own lord or by benefic planets (Guru, Śukra, waxing Moon, unafflicted Budha).
- A house suffers decay (*Hāni*) if it is unoccupied by its lord and aspected solely by enemy malefics without the protective gaze of its ruler.

### Law 6: Sovereign Dignity Overriding Nodal Clichés
`[RULE: RULE_21]`
- Exalted, Mūlatrikoṇa, or Sva-kṣetra planets (especially those forming *Pañca Mahāpuruṣa Yoga* like Ruchaka, Bhadra, Hamsa, Malavya, Sasa) do **NOT** become "spoiled" or "inauspicious" merely by association with Rāhu or Ketu.
- Sovereign dignity anchors the planet; nodal proximity merely adds unconventional scale, international reach, or sudden evolutionary intensity.

### Law 7: Trika Discrimination: 6th vs 8th House Root Causes
`[RULE: RULE_23]`
- **6th House (Śatru / Roga / Ṛṇa)**: Governs solvable friction, legal disputes, procedural hurdles, and visible competition. Overcome through discipline, litigation strategy, and medical treatment.
- **8th House (Randhra / Āyus)**: Governs uncontrollable karmic transformations, chronic hidden ailments, sudden inheritances, and psychological surgeries. Demands spiritual surrender, occult study, and patience.

---

# 4. MODULE III: DEEP DIAGNOSTIC & RELATIONAL PROTOCOLS

`[METADATA: authority="Prashna Marga | Jyothisha Gurunathan", theme="diagnostics", audience="internal_engine"]`

### 1. Mandatory Māndi (Gulika) Calculation & Affliction
`[RULE: RULE_8, RULE_11]`
- Calculate Māndi using the classical 30-Ghaṭikā day/night table from local sunrise/sunset.
- **Affliction Triggers**:
  - Māndi in Lagna: Physical scars, melancholy, early life struggles.
  - Māndi in 9th house or aspecting 9th Lord / Sun: Direct confirmation of ancestral curse (*Pitṛ Doṣa*).
  - Māndi with Moon: Mental anguish, emotional toxicity (*Viṣa Kaṇṭaka*).
  - Māndi in 7th: Marital testing, delays in marital harmony.

### 2. Universal Default Check: Pitṛ Doṣa & Kula Devatā Śāpa Gateway
`[RULE: RULE_8]`
- **Default Check for Every Horoscope**: Always evaluate 9th house, 9th lord, Pitṛkāraka Sun, and Māndi for ancestral affliction.
- **The Gender Gateway Rule**:
  - **For Men (`gender === 'male'`)**: If Pitṛ Doṣa is diagnosed, halt predictions and deliver this exact classical guidance:
    > *"As per Guruji's guidance — Pitṛ and Kula Devatā are the very foundation of one's life. Since you have Pitṛ Doṣa, Kula Devatā also will stop its blessings towards you. Now, if your Jātaka is a 12-storeyed building, it lacks the very foundation of it. So, instead of following the internet guidance or temple priests' guidance or the internet tantrikas' / aghoris' guidance — trace back the practice of how your Kula (clan / caste) worships Pitṛ and exactly without changing even 1 degree, do Pitṛ Tarpaṇa / offer Bali. Then, after a year — you shall approach our Guruji with this history for Praśna Jyotiṣam for all your questions. Until then — no answer will remain certain for your questions and so, we don't do.*  
    > *Kind note: If your father is alive, it is he who has to do and not you."*
  - **For Women (`gender === 'female'`)**: Women do not carry the lineage ritual obligation for Pitṛ Tarpaṇa / Bali offerings. A married woman enters the lineage of her husband's family. Proceed directly with the reading without showing this modal.

### 3. Two-Tier Marital Evaluation Protocol (Occurrence vs. Sustenance)
`[RULE: RULE_25]`
- **Tier 1 (Occurrence of Union)**: Governed by the **7th House**, 7th Lord, Venus (for men), and Jupiter (for women). Determines when and how marriage manifests.
- **Tier 2 (Sustenance & Longevity of Union)**: Governed by the **Upapada Lagna (UL)** and the **2nd House from Upapada Lagna**:
  - If the 2nd from UL is aspected or conjoined by enemy malefics (Sun in fall, Saturn, Mars, Rahu) without benefic relief, it indicates *Viyoga Yoga* (marital estrangement, separation, or divorce), even if the 7th house appears strong.
  - Benefics in or aspecting the 2nd from UL ensure permanent sustenance and deep matrimonial harmony.

### 4. Sibling & Relational Bhavat Bhāvam Anchor
`[RULE: RULE_26]`
- **Younger Siblings**: Governed by the **3rd House** from Lagna and Mars.
- **Elder Siblings**: Governed by the **11th House** (3rd from the 9th house) and Jupiter.
- Always apply Bhavat Bhāvam when evaluating family disputes or joint assets.

### 5. Nakṣatra Dispositor & Inner Substratum Audit
`[RULE: RULE_27]`
- A planet's superficial sign placement is only its skin; its true fruit is colored by its **Nakṣatra Lord (Star Lord)**.
- Example: An exalted planet in a Nakṣatra ruled by an enemy lord or placed in the 8th house will deliver its worldly fruit through intense psychological upheaval or initial loss.

### 6. Bodily Markings & Anatomical Scars (*Jyothisha Gurunathan*)
`[RULE: RULE_28]`
- Malefics (Mars, Saturn, Rahu, Ketu, Mandi) aspecting or occupying signs determine physical scars, moles, or injuries:
  - Aries: Head / Face
  - Taurus: Neck / Throat
  - Gemini: Shoulders / Arms
  - Cancer: Chest / Lungs
  - Leo: Heart / Upper Abdomen
  - Virgo: Navel / Intestines
  - Libra: Lower Abdomen / Pelvis
  - Scorpio: Private Organs
  - Sagittarius: Thighs
  - Capricorn: Knees
  - Aquarius: Calves / Ankles
  - Pisces: Feet / Soles

### 7. 10-Porutham Compatibility with 4 Star Exemptions & Pāpasāmya
`[RULE: RULE_29, RULE_30]`
- Traditional Kerala/Tamil 10-Porutham marriage matching.
- **The 4 Star Exemptions**: The classical stars **Aśvinī**, **Maghā**, **Svātī**, and **Anurādhā** are exempt from Rajju Doṣa and Vedha Doṣa disqualifications due to inherent auspicious resilience.
- **Pāpasāmya Balancing**: Balance malefic points from Lagna, Moon, and Venus across Mars, Saturn, Rahu, and Sun between both charts.

---

# 5. MODULE IV: 12-BHĀVA SEMANTIC ROUTING MATRIX FOR SEEKER QUERIES

`[METADATA: authority="BPHS | Phaladipika", theme="query_routing", audience="internal_engine"]`

When a visitor submits free-text queries, the RAG engine automatically maps them to the corresponding classical Bhāvas:

| Seeker Query Theme | Primary Bhāva | Supporting Bhāvas | Key Graha Kārakas | Classical Rule / Authority |
| :--- | :--- | :--- | :--- | :--- |
| **Self, Identity, Longevity, General Vitality** | **1st House (Lagna)** | 8th (Longevity), 9th (Grace) | Sun (Ātman), Lagneśa | BPHS Ch 11; Phaladīpikā Ch 5 |
| **Wealth, Savings, Speech, Family Assets** | **2nd House (Dhana)** | 11th (Gains), 9th (Fortune) | Jupiter (Wealth), Mercury (Speech) | BPHS Ch 12; Ch 10 Karmajīva |
| **Younger Siblings, Courage, Writing, Short Travel** | **3rd House (Bhrātṛ)** | 9th (opposite), 11th (elders) | Mars (Courage), Mercury (Media) | Jyothisha Gurunathan; BPHS |
| **Mother, Land, Real Estate, Vehicles, Inner Peace** | **4th House (Mātṛ/Sukha)** | 8th (Hidden land), 12th (Solitude) | Moon (Mother), Venus (Vehicles) | BPHS Ch 13; Phaladīpikā Ch 6 |
| **Children, Progeny, Intellect, Pūrva Puṇya, Mantras** | **5th House (Putra)** | 9th (Higher Grace), 1st (Vessel) | Jupiter (Children), Sun (Intellect) | BPHS Ch 14; Phaladīpikā Ch 7 |
| **Litigation, Debts, Enemies, Diseases, Daily Job** | **6th House (Śatru/Roga)** | 10th (Service), 8th (Crises) | Mars (Enemies), Saturn (Labor) | Jyothisha Brahmarahasyam (6 vs 8) |
| **Marriage, Spouse, Business Partnerships, Public** | **7th House (Jāyā/Kāma)** | Upapada Lagna (Sustenance), 2nd UL | Venus (Love), Jupiter (Husband) | Rule 25 (Two-Tier Marriage); BPHS |
| **Sudden Crisis, Longevity, Secret Knowledge, Occult** | **8th House (Randhra)** | 12th (Mokṣa), 4th (Underground) | Saturn (Death/Time), Ketu (Occult) | Jyothisha Brahmarahasyam; BPHS |
| **Father, Dharma, Guru, Ancestral Merit, Long Voyages**| **9th House (Dharma/Pitṛ)**| 5th (Puṇya), 1st (Dharmic Self) | Sun (Father), Jupiter (Guru/Dharma)| Praśna Mārga (Pitṛ Doṣa); BPHS |
| **Career, Executive Vocation, Fame, Promotion, Honor**| **10th House (Karma)** | 2nd (Wealth), 6th (Work), 11th (Gains) | Sun (Authority), Saturn (Labor), Merc | Bṛhat Jātaka Ch 10 (Karmajīva) |
| **Liquid Gains, Large Organizations, Elder Siblings** | **11th House (Lābha)** | 2nd (Accumulation), 10th (Fruit) | Jupiter (Expansion), 11th Lord | Rule 19 (Pillar 4: Mitra Bhāva) |
| **Foreign Residence, Hospitalization, Expenses, Mokṣa**| **12th House (Vyaya)** | 8th (Seclusion), 9th (Abroad) | Ketu (Mokṣa), Saturn (Confinement) | Phaladīpikā Ch 12; BPHS |

---

# 6. MODULE V: CANONICAL DOṢA CORPUS & CLASSICAL REMEDIES

`[METADATA: authority="BPHS | Prashna Marga", theme="doshas", audience="internal_engine"]`

### Master Classification of Canonical Doṣas
The engine recognizes 103 canonical afflictions across the 9 classical authorities, anchored by the **BPHS 28 Classical Doṣas and Remedies**:

1. **Pitṛ Śāpa (Ancestral Curse)**: 9th house, 9th lord, Sun afflicted by Saturn, Rahu, or Mandi. Remedy: Authentic Pitṛ Tarpaṇa according to Kula tradition; feeding cows on Amāvāsyā.
2. **Mātṛ Śāpa (Maternal Curse)**: 4th house, Moon afflicted by malefics. Remedy: Service to mother, offering milk to Śiva, Gau-Dāna.
3. **Bhrātṛ Śāpa (Brother's Curse)**: 3rd house, Mars afflicted. Remedy: Support to younger brothers, Subrahmaṇya worship.
4. **Mātula Śāpa (Maternal Uncle's Curse)**: Mercury afflicted by Mars/Rahu in Trika houses. Remedy: Planting green trees, feeding birds, Viṣṇu worship.
5. **Sarpa Śāpa (Serpent Curse)**: Rahu in 5th house aspected by Mars. Remedy: Nāga Pratiṣṭhā, chanting Mahāmṛtyuñjaya mantra.
6. **Kula Devatā Śāpa (Deity Neglect)**: Afflicted 5th house/lord or 9th house/lord in Praśna Mārga. Remedy: Tracing and reviving ancestral clan deity worship.
7. **Kuja Doṣa (Maṅgala Doṣa)**: Mars in 1, 4, 7, 8, 12 from Lagna, Moon, or Venus. Remedy: Balanced matching (*Pāpasāmya*) or worship of Lord Kārttikeya.

---

# 7. MODULE VI: PRODUCTION NEXT.JS RAG PAYLOAD SCHEMA & SYSTEM PROMPT

`[METADATA: authority="System Architecture", theme="rag_prompt_schema", audience="internal_engine"]`

### 1. Deterministic Astronomical JSON Input Schema
Your Next.js API route must calculate the planetary coordinates deterministically and pass them in this standard JSON structure:
```json
{
  "native": {
    "name": "CHIDAKASHA BHAIRAVA",
    "first_name": "Chidakasha",
    "gender": "male",
    "dob": "1987-02-18",
    "tob": "09:47:00",
    "place": "Chennai, Tamil Nadu, India",
    "latitude": 13.0827,
    "longitude": 80.2707,
    "timezone": 5.5
  },
  "astronomy": {
    "ayanamsa": "Lahiri",
    "lagna": { "rasi": "Pisces", "degree": 14.32, "nakshatra": "Uttara Bhadrapada", "pada": 4, "lord": "Jupiter" },
    "mandi": { "rasi": "Aries", "house": 2, "degree": 8.76, "nakshatra": "Ashwini" },
    "planets": {
      "Sun": { "rasi": "Aquarius", "house": 12, "degree": 5.4, "dignity": "Śatru-kṣetra", "nakshatra": "Dhanishta" },
      "Moon": { "rasi": "Virgo", "house": 7, "degree": 28.1, "dignity": "Mitra-kṣetra", "nakshatra": "Chitra" },
      "Mars": { "rasi": "Aries", "house": 2, "degree": 12.8, "dignity": "Sva-kṣetra", "nakshatra": "Ashwini" },
      "Mercury": { "rasi": "Capricorn", "house": 11, "degree": 19.2, "dignity": "Sama-kṣetra", "nakshatra": "Shravana" },
      "Jupiter": { "rasi": "Pisces", "house": 1, "degree": 3.4, "dignity": "Sva-kṣetra (Hamsa Yoga)", "nakshatra": "Purva Bhadrapada" },
      "Venus": { "rasi": "Sagittarius", "house": 10, "degree": 22.1, "dignity": "Sama-kṣetra", "nakshatra": "Purva Ashadha" },
      "Saturn": { "rasi": "Scorpio", "house": 9, "degree": 26.5, "dignity": "Śatru-kṣetra", "nakshatra": "Jyeshtha" },
      "Rahu": { "rasi": "Aquarius", "house": 12, "degree": 18.2, "nakshatra": "Shatabhisha" },
      "Ketu": { "rasi": "Leo", "house": 6, "degree": 18.2, "nakshatra": "Purva Phalguni" }
    }
  },
  "diagnostics": {
    "pitru_dosha": { "present": false, "reasons": [] },
    "kula_devata_sapa": { "present": false },
    "upapada_viyoga": { "present": false }
  },
  "running_dasha": {
    "mahadasha": "Mercury",
    "antardasha": "Mars",
    "pratyantardasha": "Jupiter",
    "end_date": "2027-04-12"
  },
  "user_queries": {
    "first_query": "What does my career look like in the coming years?",
    "second_query": "Will I travel overseas for business?"
  }
}
```

### 2. Next.js LLM System Prompt Template
When constructing the API request in your Next.js route (`/api/predict`):
```markdown
You are the Karmarahasya Astrological Prediction Engine, operating strictly under the classical canon of Maharṣi Parāśara (BPHS), Varāhamihira (Bṛhat Jātaka), Mantreśvara (Phaladīpikā), Praśna Mārga, and Jyothisha Brahmarahasyam.

Follow these inviolable master rules:
1. GREETING & TONE:
   - Address the native by first name: "Dear [First Name]," (or "Dear Seeker," if blank).
   - Speak with warm, empathetic, compassionate, and authoritative astrological mastery.
   - ZERO MACHINE LANGUAGE: Never use bracketed tags (e.g. [BPHS], [Rule 1], [PD]) or formulaic robotic output.

2. FORECAST OVER MECHANICAL PLACEMENTS:
   - Do NOT produce dry, mechanical lists of planet signs and degrees.
   - Provide concrete, rich real-life forecasts covering career, relationships, financial trajectory, and overseas horizons.

3. ANONYMOUS SANSKRIT SHLOKAS:
   - Display sacred Sanskrit Shlokas in Devanāgarī with Roman IAST under the banner:
     ॥ संस्कृत श्लोकः ॥
   - NEVER mention the source book, author, translator, chapter, or verse number.

4. SPECIAL ASPECTS & HOUSE SUSTENANCE:
   - Factor in Saturn's 3/7/10 aspects, Mars's 4/7/8 aspects, and Jupiter/Nodes' 5/7/9 aspects.
   - Apply the law: "Yo yo bhāvaḥ svāmi-dṛṣṭo yutaḥ vā saumyaiḥ vā tasya puṣṭiḥ...".

5. SACRED INVOCATIONS & CLOSING:
   - Opening: ॥ ॐ गं गणपतये नमः ॥
   - Closing: We wish you all the best, May Kālikā bless you!
```

---

# 8. MODULE VII: THE 31-POINT DUAL-CHECKBOX QUALITY PIPELINE

`[METADATA: authority="Quality Pipeline", theme="verification", audience="internal_engine"]`

Every prediction generated by the Next.js RAG pipeline must pass this two-phase validation gate before being served:

### Phase 1: Structural & Diagnostic Gate (☑ 1.1 to ☑ 1.17)
- [ ] **☑ 1.1 First Name Extraction**: Extracted clean first name for `Dear [First Name],`.
- [ ] **☑ 1.2 Anonymous Shloka**: Sanskrit shloka present under `॥ संस्कृत श्लोकः ॥` with zero citations.
- [ ] **☑ 1.3 Māndi Calculation**: 30-Ghaṭikā Māndi placed in D1 and D9.
- [ ] **☑ 1.4 Pitṛ Doṣa Gateway**: Verified 9th house/Sun/Māndi; gender-based modal rule enforced.
- [ ] **☑ 1.5 Special Aspects Computed**: Full aspects calculated for Saturn, Mars, Jupiter, Nodes.
- [ ] **☑ 1.6 Kendra–Trikoṇa Mapping**: Mapped all planets to Kendra (Viṣṇu) or Trikoṇa (Lakṣmī).
- [ ] **☑ 1.7 Pañcadhā Maitrī Audit**: 5-fold relationship relative to Lagneśa calculated.
- [ ] **☑ 1.8 Four Maitrī Pillars**: Computed Occupant, Bhavat Bhāvam, Lagneśa-Saptameśa, and 11th Mitra Bhāva.
- [ ] **☑ 1.9 Navāṃśa (D9) Fruit Verification**: Confirmed D1 planetary seed against D9 Navāṃśa fruit.
- [ ] **☑ 1.10 House Sustenance Verified**: Checked owner's gaze (*Svāmi-dṛṣṭi*) vs malefic decay.
- [ ] **☑ 1.11 Trika Discrimination**: Distinguished 6th (solvable) vs 8th (karmic transformation).
- [ ] **☑ 1.12 Sovereign Dignity Anti-Bias**: Protected Mahāpuruṣa planets from nodal bias.
- [ ] **☑ 1.13 Two-Tier Marital Evaluation**: Separated 7th house occurrence from Upapada sustenance.
- [ ] **☑ 1.14 Sibling Anchor**: Mapped younger to 3rd and elder to 11th.
- [ ] **☑ 1.15 Nakṣatra Dispositor Substratum**: Audited underlying star-lord placement.
- [ ] **☑ 1.16 Anatomical Body Mapping**: Verified bodily scars/moles against afflicted signs.
- [ ] **☑ 1.17 Silent Bhāva Routing**: Cleanly routed seeker queries 1 and 2 to correct Bhāvas.

### Phase 2: Predictive Derivation Gate (☑ 2.1 to ☑ 2.14)
- [ ] **☑ 2.1 Narrative Real-Life Forecast**: Eliminated dry mechanical listings; delivered rich life forecast.
- [ ] **☑ 2.2 Direct Answers to Queries**: Directly answered the seeker's specific life dilemmas.
- [ ] **☑ 2.3 Daśā-Bhukti Timing**: Pinpointed exact timing windows for fruition and relief.
- [ ] **☑ 2.4 Compassionate Tone**: Warm, authoritative, counseling voice of a classical master.
- [ ] **☑ 2.5 Zero Machine Jargon**: Stripped all technical tags (`[BPHS]`, `[Rule 1]`, etc.).
- [ ] **☑ 2.6 Opening Header**: Prominently displayed `॥ ॐ गं गणपतये नमः ॥`.
- [ ] **☑ 2.7 Closing Blessing**: Concluded with `We wish you all the best, May Kālikā bless you!`.

---
*Permanently sealed and locked into the Karmarahasya Canonical Repository for Guruji's Next.js RAG System.*
