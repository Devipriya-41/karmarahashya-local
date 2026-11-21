import { calculateAstronomicalData } from "./astronomy";
import { runDeepDiagnostics } from "./diagnostics";
import { routeSeekerQuery } from "./routing";
import { generateCanonicalPrediction } from "../rag/astrology-generator";

async function runTest() {
  console.log("=== TEST 1: Male Seeker with Afflicted 9th House (Pitṛ Doṣa) ===");
  const maleNative = {
    name: "Chidakasha Bhairava",
    firstName: "Chidakasha",
    gender: "male" as const,
    dob: "1987-02-18",
    tob: "09:47:00",
    place: "Chennai, India",
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 5.5,
  };
  const astroMale = calculateAstronomicalData(maleNative);
  // Force 9th house affliction for test verification
  astroMale.mandi.house = 9;

  const diagMale = runDeepDiagnostics(
    maleNative.gender,
    astroMale.lagna,
    astroMale.mandi,
    astroMale.planets,
    astroMale.upapadaLagna
  );
  const chartDataMale = {
    native: maleNative,
    astronomy: astroMale,
    diagnostics: diagMale,
    runningDasha: astroMale.runningDasha,
    userQueries: { firstQuery: "Will I travel overseas for business?" },
  };
  const routedMale = [routeSeekerQuery(chartDataMale.userQueries.firstQuery)];
  const predMale = await generateCanonicalPrediction(chartDataMale, routedMale);

  console.log("Male Pitru Present:", chartDataMale.diagnostics.pitruDosha.present);
  console.log("Male Pitru Reasons:", chartDataMale.diagnostics.pitruDosha.reasons);
  console.log("Male Pitru Halt Enforced:", predMale.pitruDoshaHalt);
  console.log("Guruji Guidance Heading:", predMale.pitruModalGuidance?.slice(0, 35));

  console.log("\n=== TEST 2: Female Seeker with same affliction (Gender Gateway Bypass) ===");
  const femaleNative = {
    ...maleNative,
    gender: "female" as const,
    name: "Chidakasha Sundari",
    firstName: "Chidakasha",
  };
  const diagFemale = runDeepDiagnostics(
    femaleNative.gender,
    astroMale.lagna,
    astroMale.mandi,
    astroMale.planets,
    astroMale.upapadaLagna
  );
  const chartDataFemale = {
    native: femaleNative,
    astronomy: astroMale,
    diagnostics: diagFemale,
    runningDasha: astroMale.runningDasha,
    userQueries: { firstQuery: "Will I travel overseas for business?" },
  };
  const predFemale = await generateCanonicalPrediction(chartDataFemale, routedMale);

  console.log("Female Pitru Present:", chartDataFemale.diagnostics.pitruDosha.present);
  console.log("Female Pitru Halt (Must be false):", predFemale.pitruDoshaHalt);
  console.log("Prediction Delivered:", predFemale.rawPrediction.length > 200);
  console.log("QA Score:", predFemale.qaResult.score + "%");
  console.log("All 31 QA Gates Passed:", predFemale.qaResult.allPassed);
}

runTest().catch(console.error);
