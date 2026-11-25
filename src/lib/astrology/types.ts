export type Gender = "male" | "female" | "other";

export type RasiSign =
  | "Aries"
  | "Taurus"
  | "Gemini"
  | "Cancer"
  | "Leo"
  | "Virgo"
  | "Libra"
  | "Scorpio"
  | "Sagittarius"
  | "Capricorn"
  | "Aquarius"
  | "Pisces";

export type GrahaName =
  | "Sun"
  | "Moon"
  | "Mars"
  | "Mercury"
  | "Jupiter"
  | "Venus"
  | "Saturn"
  | "Rahu"
  | "Ketu";

export type DignityLevel =
  | "Ucca (Exalted)"
  | "Mūlatrikoṇa"
  | "Sva-kṣetra (Own Sign)"
  | "Mitra-kṣetra (Friendly Sign)"
  | "Sama-kṣetra (Neutral Sign)"
  | "Śatru-kṣetra (Inimical Sign)"
  | "Nīca (Debilitated)";

export type PanchadhaMaitri =
  | "Adhi-Mitra (Intimate Friend)"
  | "Mitra (Friend)"
  | "Sama (Neutral)"
  | "Śatru (Enemy)"
  | "Adhi-Śatru (Bitter Enemy)";

export interface NativeProfile {
  name: string;
  firstName: string;
  gender: Gender;
  dob: string; // YYYY-MM-DD
  tob: string; // HH:mm:ss
  place: string;
  latitude: number;
  longitude: number;
  timezone: number; // e.g. 5.5 for IST
}

export interface LagnaPosition {
  rasi: RasiSign;
  degree: number;
  nakshatra: string;
  pada: number;
  lord: GrahaName;
}

export interface MandiPosition {
  rasi: RasiSign;
  house: number;
  degree: number;
  nakshatra: string;
  pada: number;
  ghatika: number;
}

export interface PlanetPosition {
  rasi: RasiSign;
  house: number;
  degree: number;
  dignity: DignityLevel;
  nakshatra: string;
  pada: number;
  starLord: GrahaName;
  isRetrograde?: boolean;
  navamsaRasi: RasiSign;
  maitriWithLagnesha: PanchadhaMaitri;
  specialAspectsOnHouses: number[];
}

export interface RunningDasha {
  mahadasha: GrahaName;
  antardasha: GrahaName;
  pratyantardasha: GrahaName;
  startDate: string;
  endDate: string;
}

export interface AstrologicalDiagnostics {
  pitruDosha: {
    present: boolean;
    reasons: string[];
    haltForMale: boolean;
    guidanceMessage?: string;
  };
  kulaDevataSapa: {
    present: boolean;
    reasons: string[];
  };
  upapadaViyoga: {
    present: boolean;
    upapadaRasi: RasiSign;
    secondFromULRasi: RasiSign;
    afflictingGrahas: GrahaName[];
    isSeparationRisk: boolean;
  };
  kujaDosha: {
    present: boolean;
    house: number;
    exemptions: string[];
  };
  anatomicalScars: Array<{
    bodyPart: string;
    sign: RasiSign;
    afflictingGrahas: string[];
  }>;
  houseSustenance: Array<{
    house: number;
    status: "Flourishing (Puṣṭi)" | "Decaying (Hāni)" | "Balanced";
    reasons: string;
  }>;
}

export interface TransitSnapshot {
  targetDate: string;
  jupiter: {
    rasi: RasiSign;
    degree: number;
    houseFromLagna: number;
    houseFromMoon: number;
  };
  saturn: {
    rasi: RasiSign;
    degree: number;
    houseFromLagna: number;
    houseFromMoon: number;
    isSaturnReturn?: boolean;
  };
}

export interface AstrologicalChartData {
  native: NativeProfile;
  astronomy: {
    ayanamsa: string;
    lagna: LagnaPosition;
    mandi: MandiPosition;
    planets: Record<GrahaName, PlanetPosition>;
    upapadaLagna: {
      rasi: RasiSign;
      house: number;
    };
    transits?: TransitSnapshot;
    futureTransits?: TransitSnapshot[];
    neechaBhanga?: Array<{
      planet: GrahaName;
      sign: RasiSign;
      house: number;
      reasons: string[];
    }>;
  };
  diagnostics: AstrologicalDiagnostics;
  runningDasha: RunningDasha;
  userQueries: {
    firstQuery: string;
    secondQuery?: string;
  };
}

export interface BhavaRoute {
  seekerQuery: string;
  primaryBhava: number;
  supportingBhavas: number[];
  keyGrahaKarakas: GrahaName[];
  classicalRule: string;
  authority: string;
}

export interface QACheckItem {
  id: string; // e.g. "1.1", "2.1"
  phase: 1 | 2;
  title: string;
  passed: boolean;
  description: string;
  details?: string;
}

export interface QAPipelineResult {
  allPassed: boolean;
  phase1Passed: boolean;
  phase2Passed: boolean;
  score: number; // percentage e.g. 100%
  checks: QACheckItem[];
}

export interface CanonicalPredictionPayload {
  astrologyData: AstrologicalChartData;
  routedBhavas: BhavaRoute[];
  retrievedContexts: Array<{
    authority: string;
    theme: string;
    ruleCode?: string;
    content: string;
  }>;
  rawPrediction: string;
  qaResult: QAPipelineResult;
  pitruDoshaHalt: boolean;
  pitruModalGuidance?: string;
}
