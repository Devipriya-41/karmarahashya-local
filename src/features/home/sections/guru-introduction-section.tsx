import {
  RasiPhalaToolsGrid,
  TodaysRasiPhalaSection,
} from "./todays-rasi-phala-section";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export function GuruIntroductionSection() {
  return (
    <section id="tools" className="mx-auto w-full max-w-[1106px] scroll-mt-24">
      <div className="grid items-center gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div
          className="rounded-lg border border-[#CFE3D2] bg-[#FFFEFA] p-6 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:p-8"
          style={{ fontFamily: SERIF_FONT }}
        >
          <h2 className="text-base font-bold uppercase leading-snug tracking-[0.06em] text-[#C8321D] sm:text-lg">
            THIS WEBSITE IS POWERED BY KANCHANAPITHAM.COM UNDER THE DIRECT TEACHINGS OF SHRI
            CHIDAKASHA BHAIRAVA
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#30231E] sm:text-base">
            <p>
              Shri Rtu Satya Krodha Vighraha Chidakāśa Bhairavanātha is the Pīṭhādhipati of
              Kanchana Pīṭham in Trichy, Tamil Nadu. He began his spiritual journey on 5 November
              2004 with the blessings of his Śrī Guru. He is an upāsaka of Kālikā and Mahākāla, and
              has given his life to studying, preserving and teaching Mantra, Tantra, Yantra and
              Jyotiṣa.
            </p>

            <p>
              Under Śrī Śivāsambhavānandanātha Mahārāj he learned Śrī Vidyā, Śaiva Vidyā, many
              Bhairava Vidyās, Siddha Vidyā, Rasa Vidyā, and a wide range of Tāntrika vidyās and
              prayogas. His path to Kālikā Vidyā came through the blessings of Śrī
              Atmānandanātha Mahārāj. From the revered Śrī Vēlayudham Mahārāj he learned the
              Kalladikode Māntrika and Malayāra Māntrika sampradāyas.
            </p>

            <p>
              Karmarahasya is one of the initiatives of our Dharma Shiksha Parishad. Its purpose is
              to revive our tradition in today’s modern devotional world.
            </p>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div
            aria-hidden="true"
            className="aspect-[3/4] w-full max-w-[320px] rounded-md border border-[#D9A94F] bg-gradient-to-b from-[#F7F3E9] to-[#EFE9DA]"
          />
          <p
            className="mt-3 text-center text-sm font-medium text-[#30231E]"
            style={{ fontFamily: SERIF_FONT }}
          >
            Shri Chidakāśa Bhairava
          </p>
        </div>
      </div>
    </section>
  );
}

const BLOCK = "space-y-4";
const HEADING =
  "text-left text-lg font-bold uppercase leading-snug tracking-[0.06em] text-[#C8321D] sm:text-xl";
const SANSKRIT =
  "text-center text-sm leading-relaxed text-[#C8321D] sm:text-base";
const TRANSLITERATION =
  "text-center text-sm leading-relaxed text-[#30231E] sm:text-base";
const BODY =
  "text-left text-sm leading-relaxed text-[#30231E] sm:text-base";

export function JyotishaKnowledgeSection() {
  return (
    <section className="mx-auto w-full max-w-[1200px]" style={{ fontFamily: SERIF_FONT }}>
      <div className="space-y-8">
        <article className={BLOCK}>
          <h2 className={HEADING}>JYOTISHA AS A LAMP IN THE DARKNESS</h2>
          <p className={SANSKRIT}>
            <span className="block">
              कर्मार्जितं पूर्वभवे सदादि यत्तस्य पक्तिं समभिव्यनक्ति ।
            </span>
            <span className="block">
              सूर्यादयो रात्रिदिवं जनानां दीपो यथा वस्तु तमःप्रविष्टम् ॥
            </span>
          </p>
          <p className={TRANSLITERATION}>
            karmārjitarh pūrvabhave sadādi yattasya paktirh samabhivyanakti |
            <br />
            sūryādayo rātridivam janānām dīpo yathā vastu tamahpraviṣṭam ||
          </p>
          <span className="font-semibold text-[#231815] mb-2">Meaning:</span>
          <p className={BODY} >
            &quot;Just as a burning lamp brought into a dark room reveals the objects that already exist there, the planets (Sun and others) day and night simply illuminate the ripening of good and difficult karma accumulated from prior actions.&quot;
          </p>
          <span className="font-semibold text-[#231815] mb-2">Key Takeaway for the seekers:</span>
          <p className={BODY}>
            {" "}
            Planets do not create or inflict misfortunes on you; like a bright lamp, they merely illuminate the karmic seeds you have already sown, showing when and how they ripen so you can prepare wisely.


          </p>
        </article>

        <article className={`${BLOCK} border-t border-[#E8A79A]/60 pt-8`}>
          <h2 className={HEADING}>THE EYE OF ALL WISDOM (VEDĀṄGA CAKṢUḤ)</h2>
          <p className={SANSKRIT}>
            <span className="block">
              शब्दशास्त्रं मुखं ज्यौतिषं चक्षुषी श्रोत्रमुक्तं निरुक्तं च कल्पः करौ ।
            </span>
            <span className="block">
              वेदाः किलेदं विहितं तु कर्म ज्योतिष मुख्यता चाङ्गमध्येऽस्य तेनोच्यते ।
            </span>
            <span className="block">
              संयुतोऽपीतरैः कर्णानासादिभिः चक्षुषाङ्गेन हीनो न किञ्चित्करः ॥
            </span>
          </p>
          <p className={TRANSLITERATION}>
            śabdaśāstram mukham jyautiṣam cakṣuṣi śrotramuktam niruktam ca kalpaḥ karau |
            <br />
            vedāḥ kiledaṃ vihitam tu karma jyotiṣa mukhyatāṅgamadhye&apos;sya tenocyate |
            <br />
            saṃyuto&apos;pitāraḥ karṇanāsādibhiḥ cakṣuṣāṅgena hīno na kiñcitkaraḥ ||
          </p>
          <span className="font-semibold text-[#231815] mb-2">Meaning:</span>
          <p className={BODY}>
            &quot;Grammar is the face, rituals are the hands, but Jyotisha is the eyes of the Veda.
            All wisdom exists to guide righteous action, but without eyes, even a person endowed
            with ears, hands, and feet cannot see where they walk or what they do. Therefore,
            Jyotisha holds the supreme place as the eye of vision.&quot;
          </p>
           <span className="font-semibold text-[#231815] mb-2">Key Takeaway for the seekers:</span>
          <p className={BODY}>
            {" "}
            Astrology gives you foresight and inner vision so you do not stumble blindly through
            career, family, health, and relationship choices.
          </p>
        </article>

        <article className={`${BLOCK} border-t border-[#E8A79A]/60 pt-8`}>
          <h2 className={HEADING}>THE CROWN JEWEL OF KNOWLEDGE</h2>
          <p className={SANSKRIT}>
            <span className="block">यथा शिखा मयूराणां नागानां मणयो यथा ।</span>
            <span className="block">तद्वद् वेदाङ्गशास्त्राणां ज्योतिषं मूर्धनि स्थितम् ॥</span>
          </p>
          <p className={TRANSLITERATION}>
            yathā śikhā mayūrāṇām nāgānām maṇayo yathā |
            <br />
            tadvad vedāṅgaśāstrāṇām jyotiṣam mūrdhani sthitam ||
          </p>
          <span className="font-semibold text-[#231815] mb-2">Meaning:</span>
          <p className={BODY}>
            &quot;Like the regal crest atop the peacock’s head, like the luminous gem glowing on the serpent’s crown, so does Jyotisha stand at the very pinnacle of all sacred sciences.&quot;
          </p>
        </article>

        <article className={`${BLOCK} border-t border-[#E8A79A]/60 pt-8`}>
          <h2 className={HEADING}>WHY DO WE SUFFER, AND CAN IT BE CHANGED?</h2>
          <p className={BODY}>
            <span className="font-bold">Not All Karma is Fixed:</span>
          </p>
          <p className={BODY}>Classical texts divide karma into two types:</p>
          <ol className="list-decimal space-y-2 pl-6 text-left text-sm leading-relaxed text-[#30231E] sm:text-base">
            <li>Dṛḍha Karma (deeply rooted, inevitable experiences).</li>
            <li>
              Adṛḍha Karma (flexible tendencies and obstacles that can be completely softened,
              harmonized, or overcome through prayer, charity/dāna, disciplined living, and
              conscious right action).
            </li>
          </ol>
          <p className={BODY}>
            <span className="font-bold">The True Role of Remedies:</span>
          </p>
          <p className={BODY}>
            The purpose of remedies is not magical escape, but cultivating inner spiritual strength,
            propitiating divine grace, and transforming your state of mind.
          </p>
        </article>

        <article className={`${BLOCK} border-t border-[#E8A79A]/60 pt-8`}>
          <h2 className={HEADING}>WHO IS ELIGIBLE TO SEEK JYOTISHA VIDYA?</h2>
          <p className={SANSKRIT}>
            <span className="block">
              ज्ञानान्विताय सुहृदे शुभदाय शुद्ध-धीमत्कथासु निपुणाय गुरोः प्रियाय ।
            </span>
            <span className="block">
              ज्योतिर्विदां प्रवचनाय विनीतभाव-युक्ताय शास्त्रमिदमर्थवदुच्यतेऽत्र ॥
            </span>
          </p>
          <p className={BODY}>
            &quot;This sacred science (Jyotisha) is revealed for those who seek wisdom with
            benevolence (śubhadāya), purity of intellect (śuddhadhi), devotion to the Guru, and
            humility—to bring meaningful light into human life.&quot;
          </p>
        </article>

        <article className={`${BLOCK} border-t border-[#E8A79A]/60 pt-8`}>
          <h2 className={HEADING}>ARE OUR TROUBLES A PUNISHMENT FROM THE PLANETS?</h2>
          <p className={BODY}>
            &quot;The movement of the planets is the divine instrument through which the universe
            delivers the ripening of our own past good actions and challenging deeds—not as
            punishment, but for the soul’s learning and spiritual evolution.&quot;
          </p>
        </article>

        <div id="rashi-phala" className="scroll-mt-24">
          <TodaysRasiPhalaSection />
        </div>

        <RasiPhalaToolsGrid />
      </div>
    </section>
  );
}
