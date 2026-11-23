import {
  ChevronDown,
  Flame,
  MapPin,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";

const SERIF_FONT = "Georgia, 'Times New Roman', serif";

// Static panchanga snapshot for 21 November 2026, Chennai.
// Replace these values with a live panchanga source when the API is available.
const PANCHANGA_DATE_LABEL = new Intl.DateTimeFormat("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
}).format(new Date(2026, 10, 21));

const PANCHANGA_ROWS = [
  { label: "Vāra", value: "Saturday (Śanivāra)" },
  {
    label: "Tithi",
    value:
      "Śukla Ekādaśī until 06:31 AM, Śukla Dvādaśī until 04:56 AM, 22 Nov (early tomorrow, before sunrise), then Śukla Trayodaśī",
  },
  {
    label: "Nakṣatra",
    value:
      "Uttara Bhādrapadā until 06:50 AM, Revatī until 05:54 AM, 22 Nov (early tomorrow, before sunrise), then Aśvinī",
  },
  {
    label: "Yoga",
    value:
      "Siddhi until 02:31 AM, 22 Nov (early tomorrow, before sunrise), then Vyatīpāta",
  },
  {
    label: "Karaṇa",
    value:
      "Viṣṭi until 06:31 AM, Bava until 05:49 PM, Bālava until 04:56 AM, 22 Nov (early tomorrow, before sunrise), then Kaulava",
  },
];

type TimeTone = "auspicious" | "inauspicious" | "neutral";

const TIME_ROWS: { label: string; value: string; tone: TimeTone }[] = [
  {
    label: "Auspicious time (Amṛta Yoga)",
    value: "None today",
    tone: "auspicious",
  },
  {
    label: "Inauspicious time (Prabalāriṣṭa / Maraṇa Yoga)",
    value: "06:10 AM to 06:50 AM",
    tone: "inauspicious",
  },
  {
    label: "Abhijit Muhūrta",
    value: "11:32 AM to 12:18 PM",
    tone: "auspicious",
  },
  {
    label: "Rāhu Kāla",
    value: "09:02 AM to 10:29 AM",
    tone: "inauspicious",
  },
  {
    label: "Yamagaṇḍa Kāla",
    value: "01:21 PM to 02:47 PM",
    tone: "inauspicious",
  },
  {
    label: "Gulika Kāla",
    value: "06:10 AM to 07:36 AM",
    tone: "inauspicious",
  },
  {
    label: "Dur Muhūrta",
    value: "06:10 AM to 06:56 AM, 06:56 AM to 07:42 AM",
    tone: "inauspicious",
  },
  {
    label: "Varjya Kāla",
    value: "06:22 PM to 07:55 PM",
    tone: "neutral",
  },
];

const labelToneClass = (tone: TimeTone) => {
  if (tone === "auspicious") return "text-[#2F6B4F]";
  if (tone === "inauspicious") return "text-[#C8321D]";
  return "text-[#30231E]";
};

function SacredSparkle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.5c.45 5.15 2.85 7.55 8 8-5.15.45-7.55 2.85-8 8-.45-5.15-2.85-7.55-8-8 5.15-.45 7.55-2.85 8-8Z" />
    </svg>
  );
}

export function SacredWindowCard() {
  return (
    <section
      aria-labelledby="sacred-window-heading"
      className="mx-auto w-full max-w-[1106px] rounded-xl border border-[#E8A79A] bg-gradient-to-br from-[#F7FBF4] to-[#EAF5E7] p-4 shadow-[0_10px_30px_-18px_rgba(48,35,30,0.35)] sm:p-6"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center gap-2 text-[#C8321D]">
          <SacredSparkle className="size-4 shrink-0" />
          <h2
            id="sacred-window-heading"
            className="text-base font-bold uppercase tracking-[0.08em] sm:text-lg"
          >
            TODAY&apos;S SACRED WINDOW
          </h2>
        </div>
        <p className="text-sm text-[#30231E]">{PANCHANGA_DATE_LABEL}</p>
      </div>

      <div className="mt-3 flex flex-col gap-3 border-b border-[#E8A79A]/70 pb-3 text-sm lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-4 lg:gap-y-2">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[#30231E]">
          <MapPin
            className="mr-0.5 size-4 shrink-0 text-[#C8321D]"
            aria-hidden="true"
          />
          <span>Chennai, India</span>
          <span aria-hidden="true" className="text-[#A8968A]">
            ·
          </span>
          <span className="text-[#6B5A4E]">Asia/Kolkata</span>
          <span aria-hidden="true" className="text-[#A8968A]">
            ·
          </span>
          <span className="text-[#6B5A4E]">UTC+5:30</span>
        </div>

        <button
          type="button"
          className="self-start rounded-full border border-[#C8321D]/50 px-3 py-1 text-[13px] font-semibold text-[#C8321D] transition-colors hover:bg-[#C8321D]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8321D] lg:self-auto"
        >
          Change location
        </button>

        <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
          <label htmlFor="daylight-saving" className="text-sm text-[#30231E]">
            Daylight saving:
          </label>
          <div className="relative">
            <select
              id="daylight-saving"
              defaultValue="auto"
              className="w-[270px] appearance-none rounded-md border border-[#C8321D] bg-white/80 py-1.5 pl-3 pr-8 text-sm text-[#30231E] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#C8321D]/25"
            >
              <option value="auto">Auto (follow local clock rules)</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#6B5A4E]"
              aria-hidden="true"
            />
          </div>
          <p className="text-xs text-[#6B5A4E]">
            This place does not use daylight saving.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-10 lg:gap-14">
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.12em] text-[#8A3A2A]">
            PAÑCĀṄGA
          </h3>
          <dl>
            {PANCHANGA_ROWS.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[64px_1fr] items-baseline gap-x-3 py-1.5 sm:grid-cols-[84px_1fr]"
              >
                <dt className="text-sm text-[#C8321D]">{row.label}</dt>
                <dd className="text-sm font-medium leading-5 text-[#30231E]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-[0.12em] text-[#8A3A2A]">
            TIMES OF THE DAY
          </h3>
          <dl>
            {TIME_ROWS.map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-0.5 py-1.5 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-4"
              >
                <dt className={`text-sm leading-5 ${labelToneClass(row.tone)}`}>
                  {row.label}
                </dt>
                <dd className="text-sm font-medium leading-5 text-[#30231E] sm:text-right">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-4 border-t border-dotted border-[#C8321D]/40 pt-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-[#30231E]">
            <span className="inline-flex items-center gap-1.5">
              <Sunrise className="size-4 text-[#C8321D]" aria-hidden="true" />
              Sunrise 06:10 AM
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sunset className="size-4 text-[#C8321D]" aria-hidden="true" />
              Sunset 05:39 PM
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sun className="size-4 text-[#C8321D]" aria-hidden="true" />
              Next sunrise 06:11 AM, 22 Nov
            </span>
          </div>
          <p className="text-sm text-[#C8321D]">
            May divine light guide your day · May Kālikā bless you!
          </p>
        </div>
      </div>
    </section>
  );
}

export function NitiShastraCard() {
  return (
    <section
      className="mx-auto w-full max-w-[1106px] rounded-2xl border border-[#CFE3D2] bg-[#F6FBF5] p-4 shadow-[0_10px_30px_-20px_rgba(48,35,30,0.28)] sm:p-5"
      style={{ fontFamily: SERIF_FONT }}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Flame className="size-3.5 shrink-0 text-[#C8321D]" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-[0.1em] text-[#C8321D] sm:text-base">
            NĪTI ŚĀSTRA · DAILY REFLECTION
          </h2>
          <span className="text-xs text-[#2F6B4F]">Adhyāya 2 · Śloka 3</span>
        </div>

        <button
          type="button"
          className="self-start rounded-full border border-[#2F6B4F]/40 px-3 py-1 text-xs font-semibold text-[#2F6B4F] transition-colors hover:bg-[#2F6B4F]/5 sm:self-auto"
        >
          Another Shloka
        </button>
      </div>

      <p className="mt-4 text-base font-medium leading-relaxed text-[#C8321D] sm:text-xl">
        आपदर्थे धनं रक्षेद् दारान् रक्षेद् धनैरपि। आत्मानं सततं रक्षेद् दारैरपि धनैरपि॥
      </p>

      <p className="mt-2 text-xs leading-relaxed text-[#30231E] sm:text-sm">
        Learning, charity, noble conduct, knowledge and humility — these qualities are especially praiseworthy in a person.
      </p>

      <div className="mt-4 border-t border-dotted border-[#C8321D]/30 pt-3 text-right">
        <p className="text-xs font-semibold text-[#C8321D] sm:text-sm">Śubham Bhavatu</p>
      </div>
    </section>
  );
}
