export interface HoraTimingRow {
  number: number;
  lord: string;
  from: string;
  to: string;
}

export interface CountryOption {
  code: string;
  label: string;
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  { code: "IN", label: "IN India" },
  { code: "US", label: "US United States" },
  { code: "GB", label: "GB United Kingdom" },
  { code: "CA", label: "CA Canada" },
  { code: "AU", label: "AU Australia" },
  { code: "AE", label: "AE United Arab Emirates" },
  { code: "SG", label: "SG Singapore" },
  { code: "MY", label: "MY Malaysia" },
  { code: "SA", label: "SA Saudi Arabia" },
  { code: "QA", label: "QA Qatar" },
  { code: "KW", label: "KW Kuwait" },
  { code: "OM", label: "OM Oman" },
  { code: "BH", label: "BH Bahrain" },
  { code: "DE", label: "DE Germany" },
  { code: "FR", label: "FR France" },
  { code: "NL", label: "NL Netherlands" },
  { code: "CH", label: "CH Switzerland" },
  { code: "IE", label: "IE Ireland" },
  { code: "NZ", label: "NZ New Zealand" },
  { code: "ZA", label: "ZA South Africa" },
  { code: "LK", label: "LK Sri Lanka" },
  { code: "NP", label: "NP Nepal" },
  { code: "BD", label: "BD Bangladesh" },
  { code: "ID", label: "ID Indonesia" },
  { code: "TH", label: "TH Thailand" },
  { code: "JP", label: "JP Japan" },
];

export const DAY_HORA_ROWS: HoraTimingRow[] = [
  { number: 1, lord: "Maṅgala", from: "06:11", to: "07:11" },
  { number: 2, lord: "Sūrya", from: "07:11", to: "08:11" },
  { number: 3, lord: "Śukra", from: "08:11", to: "09:11" },
  { number: 4, lord: "Budha", from: "09:11", to: "10:11" },
  { number: 5, lord: "Candra", from: "10:11", to: "11:11" },
  { number: 6, lord: "Śani", from: "11:11", to: "12:11" },
  { number: 7, lord: "Guru", from: "12:11", to: "13:11" },
  { number: 8, lord: "Maṅgala", from: "13:11", to: "14:11" },
  { number: 9, lord: "Sūrya", from: "14:11", to: "15:11" },
  { number: 10, lord: "Śukra", from: "15:11", to: "16:11" },
  { number: 11, lord: "Budha", from: "16:11", to: "17:11" },
  { number: 12, lord: "Candra", from: "17:11", to: "18:11" },
];

export const NIGHT_HORA_ROWS: HoraTimingRow[] = [
  { number: 13, lord: "Śani", from: "18:11", to: "19:12" },
  { number: 14, lord: "Guru", from: "19:12", to: "20:12" },
  { number: 15, lord: "Maṅgala", from: "20:12", to: "21:11" },
  { number: 16, lord: "Sūrya", from: "21:11", to: "22:12" },
  { number: 17, lord: "Śukra", from: "22:12", to: "23:12" },
  { number: 18, lord: "Budha", from: "23:12", to: "00:12" },
  { number: 19, lord: "Candra", from: "00:12", to: "01:12" },
  { number: 20, lord: "Śani", from: "01:12", to: "02:12" },
  { number: 21, lord: "Guru", from: "02:12", to: "03:12" },
  { number: 22, lord: "Maṅgala", from: "03:12", to: "04:12" },
  { number: 23, lord: "Sūrya", from: "04:12", to: "05:12" },
  { number: 24, lord: "Śukra", from: "05:12", to: "06:12" },
];

export const CURRENT_HORA_TEXT = "Hora now: Guru until 13:11";

export const LAGNA_TEXT =
  "Lagna rising now: Kumbha 20° 51′ 27″, Purva Bhādrapada pāda 1 · turns to Mīna at 13:36";

export const DAY_TEXT =
  "Maṅgalavāra (Tuesday) · sunrise 06:11, sunset 17:39 · Chennai, India · UTC+5:30";

export const BLESSING_TEXT = "May divine light guide your day · May Kālika bless you!";

export const CALCULATION_NOTE =
  "Twelve horas from true local sunrise to sunset and twelve from sunset to the next sunrise, for the place shown. Sidereal positions by the Lahiri ayanāṁśa with a 58-arcsecond correction calibrated to standard Lahiri pañcāṅga timings; planet positions checked against NASA JPL Horizons.";
