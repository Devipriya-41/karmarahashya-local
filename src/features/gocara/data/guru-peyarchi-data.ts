export interface GuruTransitEvent {
  date: string;
  event: string;
}

export interface GuruPeyarchiSign {
  name: string;
  anchor: string;
}

export const GURU_PEYARCHI_INTRO =
  "Guru Peyarchi (Guru Gocara, Guru’s transit) is the passage of Guru from one rāśi to the next, about once a year. Its effect on you is read from the house Guru occupies counted from your Candra sign.";

export const GURU_PEYARCHI_TRANSIT_TEXT =
  "Today Guru is in Simha, since 31 Oct 2026, 12:50 PM. In this transit it entered Karka, its sign of exaltation, on 2 June 2026. On 31 October 2026 it runs ahead into Simha for a short while, turns retrograde there on 13 December 2026, and returns to Karka on 25 January 2027. It turns direct in Karka on 13 April 2027 and enters Simha on 26 June 2027, then runs ahead into Kanya on 26 November 2027. Twice it comes too close to Sūrya (combust): from 14 July 2026 to 13 August 2026 and from 16 August 2027 to 15 September 2027.";

export const GURU_PEYARCHI_LOCATION_NOTE =
  "Dates and times are for Chennai, India (Asia/Kolkata, UTC+5:30).";

export const GURU_PEYARCHI_LATEST_MOVEMENT =
  "Latest transit movement: Guru runs ahead into Simha for a short while (31 Oct 2026).";

export const GURU_TRANSIT_EVENTS: GuruTransitEvent[] = [
  {
    date: "2 Jun 2026, 02:25 AM",
    event: "Guru enters Karka, its sign of exaltation (Guru Peyarchi 2026)",
  },
  {
    date: "14 Jul 2026, 06:03 PM",
    event: "Guru comes too close to Sūrya (combust)",
  },
  {
    date: "13 Aug 2026, 03:53 PM",
    event: "Guru moves far enough from Sūrya (combustion ends)",
  },
  {
    date: "31 Oct 2026, 12:50 PM",
    event: "Guru runs ahead into Simha for a short while",
  },
  {
    date: "13 Dec 2026, 06:25 AM",
    event: "Guru turns retrograde in Simha",
  },
  {
    date: "25 Jan 2027, 12:52 AM",
    event: "Guru returns to Karka, retrograde",
  },
  {
    date: "13 Apr 2027, 07:40 AM",
    event: "Guru turns direct in Karka",
  },
  {
    date: "26 Jun 2027, 05:43 AM",
    event: "Guru enters Simha (Guru Peyarchi 2027)",
  },
  {
    date: "16 Aug 2027, 07:43 PM",
    event: "Guru comes too close to Sūrya (combust)",
  },
  {
    date: "15 Sep 2027, 03:13 AM",
    event: "Guru moves far enough from Sūrya (combustion ends)",
  },
  {
    date: "26 Nov 2027, 07:17 PM",
    event: "Guru runs ahead into Kanya for a short while",
  },
];

export const GURU_PEYARCHI_SIGNS: GuruPeyarchiSign[] = [
  { name: "Meṣa", anchor: "guru-phala-mesa" },
  { name: "Vṛṣabha", anchor: "guru-phala-vrsabha" },
  { name: "Mithuna", anchor: "guru-phala-mithuna" },
  { name: "Karka", anchor: "guru-phala-karka" },
  { name: "Siṃha", anchor: "guru-phala-simha" },
  { name: "Kanyā", anchor: "guru-phala-kanya" },
  { name: "Tulā", anchor: "guru-phala-tula" },
  { name: "Vṛścika", anchor: "guru-phala-vrscika" },
  { name: "Dhanus", anchor: "guru-phala-dhanus" },
  { name: "Makara", anchor: "guru-phala-makara" },
  { name: "Kumbha", anchor: "guru-phala-kumbha" },
  { name: "Mīna", anchor: "guru-phala-mina" },
];
