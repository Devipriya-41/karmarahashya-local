export interface AnonymousShloka {
  primaryBhava: number;
  devanagari: string;
  iast: string;
  meaning: string;
}

export const CANONICAL_SHLOKAS: Record<number, AnonymousShloka> = {
  1: {
    primaryBhava: 1,
    devanagari: `यो यो भावः स्वामिदृष्टो युतो वा सौम्यैर्वा तस्य पुष्टिर्विधेया ।
पापैर्दृष्टो हीनवीर्यो विनाशं धत्ते सर्वं लग्नभावे विशेषात् ॥`,
    iast: `yo yo bhāvaḥ svāmidṛṣṭo yuto vā saumayairvā tasya puṣṭirvidheyā |
pāpairdṛṣṭo hīnavīryo vināśaṃ dhatte sarvaṃ lagnabhāve viśeṣāt ||`,
    meaning:
      "Whichever house is aspected or occupied by its own sovereign lord or by benefics attains flourishing strength and vitality; when aspected solely by malefics bereft of its lord's grace, it undergoes decay, particularly in the foundational vessel of Lagna.",
  },
  2: {
    primaryBhava: 2,
    devanagari: `धनेशे बलसंपन्ने लाभेशेन समन्विते ।
शुभग्रहेण संदृष्टे धनवृद्धिरनुत्तमा ॥`,
    iast: `dhaneśe balasaṃpanne lābheśena samanvite |
śubhagraheṇa saṃdṛṣṭe dhanavṛddhiranuttamā ||`,
    meaning:
      "When the Lord of the Second House is endowed with vital strength, joined with the Lord of Gains, and blessed by the gaze of natural benefics, sustained prosperity and family treasury expand effortlessly.",
  },
  3: {
    primaryBhava: 3,
    devanagari: `विक्रमे भौमसंयुक्ते भ्रातृवृद्धिश्च जायते ।
धैर्यं शौर्यं पराक्रम्य जयं प्राप्नोति सर्वदा ॥`,
    iast: `vikrame bhaumasaṃyukte bhrātṛvṛddhiśca jāyate |
dhairyaṃ śauryaṃ parākramya jayaṃ prāpnoti sarvadā ||`,
    meaning:
      "When valorous energies animate the Third House, siblings thrive and the native acts with resolute courage, initiative, and ultimate triumph over obstacles.",
  },
  4: {
    primaryBhava: 4,
    devanagari: `सुखे सौम्यग्रहोपेते मातृस्थानं प्रपुष्यति ।
वाहनं गृहसौख्यं च प्राप्नोति विमलं यशः ॥`,
    iast: `sukhe saumyagrahopete mātṛsthānaṃ papuṣyati |
vāhanaṃ gṛhasaukhyaṃ ca prāpnoti vimalaṃ yaśaḥ ||`,
    meaning:
      "When benefics occupy the Fourth House of inner serenity, maternal blessings flourish, granting land, real estate, elegant conveyances, and unblemished peace of mind.",
  },
  5: {
    primaryBhava: 5,
    devanagari: `पञ्चमे गुरुसंयुक्ते धीमन्तो धीरचेतसः ।
पूर्वपुण्यप्रभावेन विद्या बुद्धिः प्रजायते ॥`,
    iast: `pañcame gurusaṃyukte dhīmanto dhīracetasaḥ |
pūrvapuṇyaprabhāvena vidyā buddhiḥ prajāyate ||`,
    meaning:
      "By the grace of divine presence in the Fifth House, ancient karmic merits awaken, bestowing refined intellect, righteous progeny, and spiritual insight.",
  },
  6: {
    primaryBhava: 6,
    devanagari: `षष्ठे पापे स्थिते वीर्ये शत्रुनाशः प्रजायते ।
रोगश्चोपशमं याति कार्यसिद्धिश्च शाश्वती ॥`,
    iast: `ṣaṣṭhe pāpe sthite vīrye śatrunāśaḥ prajāyate |
rogaścopaśamaṃ yāti kāryasiddhiśca śāśvatī ||`,
    meaning:
      "Potent planets placed in the Sixth House dissolve competing adversaries, alleviate physical ailments, and convert administrative friction into enduring professional mastery.",
  },
  7: {
    primaryBhava: 7,
    devanagari: `कलत्रे शुभदृष्टे तु दम्पत्योः प्रीतिवर्धना ।
उपपदस्य बलेनैव सम्बन्धे स्थिरता भवेत् ॥`,
    iast: `kalatre śubhadṛṣṭe tu dampatyoḥ prītivardhanā |
upapadasya balenaiva sambandhe sthiratā bhavet ||`,
    meaning:
      "When the Seventh House is graced by benefic vision, mutual love and marital harmony deepen; through the enduring foundation of Upapada, the sacred union remains unshakable.",
  },
  8: {
    primaryBhava: 8,
    devanagari: `रन्ध्रे शान्तिपरा भूत्वा दुरितं संप्रशाम्यति ।
आयुर्दायप्रभावेन गूढविद्या प्रकाशते ॥`,
    iast: `randhre śāntiparā bhūtvā duritaṃ saṃpraśāmyati |
āyurdāyaprabhāvena gūḍhavidyā prakāśate ||`,
    meaning:
      "By surrendering to patient spiritual equanimity in the Eighth House, turbulent karmic transformations subside, protecting longevity and revealing occult wisdom.",
  },
  9: {
    primaryBhava: 9,
    devanagari: `धर्मे सूर्ये गुरौ वापि पितृपुण्यं प्रवर्धते ।
देवब्राह्मणभक्तिश्च भाग्यवृद्धिः पदे पदे ॥`,
    iast: `dharme sūrye gurau vāpi pitṛpuṇyaṃ pravardhate |
devabrāhmaṇabhaktiśca bhāgyavṛddhiḥ pade pade ||`,
    meaning:
      "When divine light sanctifies the Ninth House, ancestral blessings flow abundantly, cultivating righteous conduct and elevating destiny at every step.",
  },
  10: {
    primaryBhava: 10,
    devanagari: `कर्मण्येव बले प्राप्ते नृपमान्यो नरो भवेत् ।
कीर्तिश्च विपुला लोके राज्यकार्यप्रसिद्धिदा ॥`,
    iast: `karmaṇyeva bale prāpte nṛpamānyo naro bhavet |
kīrtiśca vipulā loke rājyakāryaprasiddhidā ||`,
    meaning:
      "When the Tenth House of public action receives sovereign dignity, the individual commands leadership, universal respect, executive success, and widespread renown.",
  },
  11: {
    primaryBhava: 11,
    devanagari: `एकादशे शुभैर्युक्ते लाभानां नास्ति संशयः ।
मित्रवर्गस्य साहाय्यात् सर्वकार्याणि सिध्यति ॥`,
    iast: `ekādaśe śubhhairyukte lābhānāṃ nāsti saṃśayaḥ |
mitravargasya sāhāyyāt sarvakāryāṇi sidhyati ||`,
    meaning:
      "When the Eleventh House is fortified by benefics, steady gains and financial realization are assured, supported by loyal friends and benevolent networks.",
  },
  12: {
    primaryBhava: 12,
    devanagari: `व्यये शुभग्रहे वाऽपि देशान्तरनिवासकृत् ।
मोक्षमार्गे मतिश्चैव त्यागशीलः सदा शुचिः ॥`,
    iast: `vyaye śubhagrahe vā'pi deśāntaranivāsakṛt |
mokṣamārge matiścaiva tyāgaśīlaḥ sadā śuciḥ ||`,
    meaning:
      "When the Twelfth House is activated with auspicious grace, it guides the native toward overseas horizons, noble generosity, spiritual seclusion, and inner liberation.",
  },
};

/**
 * Returns the classical anonymous shloka banner strictly compliant with Rule 3:
 * Header: ॥ संस्कृत श्लोकः ॥
 * No mentions of author, book, chapter, or verse.
 */
export function formatAnonymousShloka(bhavaNumber: number): string {
  const shloka = CANONICAL_SHLOKAS[bhavaNumber] || CANONICAL_SHLOKAS[1];
  return `॥ संस्कृत श्लोकः ॥\n\n${shloka.devanagari}\n\n*${shloka.iast}*\n\n> *${shloka.meaning}*`;
}
