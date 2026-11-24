import { RasiPhalaToolsGrid } from "./rasi-phala-tools-grid";
import { TodaysRasiPhalaSection } from "./todays-rasi-phala-section";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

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
