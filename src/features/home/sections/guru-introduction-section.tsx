const SERIF_FONT = "Georgia, 'Times New Roman', serif";

export function GuruIntroductionSection() {
  return (
    <section className="mx-auto w-full max-w-[1106px]">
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
