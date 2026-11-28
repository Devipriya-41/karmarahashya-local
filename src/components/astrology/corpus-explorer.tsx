"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Badge } from "@/shared/ui/badge";
import { Input } from "@/shared/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { BHAVA_ROUTING_DEFINITIONS } from "@/lib/astrology/routing";
import { BookOpen, ShieldCheck, Search, Scroll, Sparkles } from "lucide-react";

const CANONICAL_AUTHORITIES = [
  {
    num: 1,
    name: "Bṛhat Parāśara Horā Śāstra (BPHS)",
    author: "Maharṣi Parāśara",
    domain: "Foundational bedrock — 12 Bhāvas, Graha Kārakas, Rāja/Dhana Yogas, Adhyāya 83 Śāpa Yogas, Vimśottarī Daśā timing.",
  },
  {
    num: 2,
    name: "Bṛhat Jātaka",
    author: "Varāhamihira (Chowkhamba Edition)",
    domain: "Seven planetary dignities, Navāṃśa D9 verification ('Rāśi is the seed, Navāṃśa is the fruit'), Chapter 10 Karmajīva (career).",
  },
  {
    num: 3,
    name: "Phaladīpikā",
    author: "Mantreśvara",
    domain: "Bhāva Phala (results of houses 1-12), practical manifestations of health, wealth, transits (Gocara), and timing.",
  },
  {
    num: 4,
    name: "Praśna Mārga",
    author: "Panakkattu Namboodiri (Kerala)",
    domain: "Supreme authority on horary synthesis, Pitṛ Doṣa root causes, Kula Devatā Śāpa, Māndi diagnostics, past-life karma.",
  },
  {
    num: 5,
    name: "Daivajña Kāmadhenu",
    author: "Classical Sanskrit Compendium",
    domain: "Horary discernment, hidden motivations, afflictions of breath and mind, omens (Śakuna).",
  },
  {
    num: 6,
    name: "Importance of Maandi in Astrology",
    author: "Jothidha Pandit Allur V. Venkatraman Iyer",
    domain: "The classical 30-Ghaṭikā day/night table for instant astronomical calculation of Māndi from local sunrise/sunset.",
  },
  {
    num: 7,
    name: "Jyothisha Gurunathan",
    author: "Chirayinkeezhu M. Neelakanta Pillai",
    domain: "Anatomical body mapping for scars/injuries, Vayassu Phalam (age-wise physical vulnerability), 10-Porutham compatibility.",
  },
  {
    num: 8,
    name: "Jyothisha Brahmarahasyam",
    author: "M. Neelakanta Pillai",
    domain: "The cardinal rule of house sustenance ('Yo yo bhāvaḥ svāmi-dṛṣṭo...'), 6th vs 8th house root causes, flame omens.",
  },
  {
    num: 9,
    name: "Amshi Narayana Pillai's Treatise",
    author: "Amshi Narayana Pillai",
    domain: "Planetary humors (Vāta, Pitta, Kapha), metals, dietary vibrations, and geographical rulerships (Deśa Vibhāga).",
  },
];

export function CorpusExplorer() {
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredBhavas = BHAVA_ROUTING_DEFINITIONS.filter(
    (b) =>
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.theme.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.keywords.some((k) => k.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <Card className="border-border/60 bg-card/60 backdrop-blur-md">
      <CardHeader className="border-b border-border/40 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Scroll className="size-5 text-amber-500" />
              <CardTitle className="text-base font-serif">
                Canonical Astrology Knowledge Corpus
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Locked source canon: 9 classical authorities, 7 universal laws, and 12-Bhāva routing matrix
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs bg-amber-500/10 text-amber-500 border-amber-500/30">
            Locked & Inviolable
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-5">
        <Tabs defaultValue="authorities" className="space-y-5">
          <TabsList className="bg-muted/60 p-1">
            <TabsTrigger value="authorities" className="text-xs px-3">
              The 9 Locked Authorities
            </TabsTrigger>
            <TabsTrigger value="routing" className="text-xs px-3">
              12-Bhāva Routing Matrix
            </TabsTrigger>
            <TabsTrigger value="laws" className="text-xs px-3">
              The 7 Universal Laws
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: The 9 Authorities */}
          <TabsContent value="authorities" className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {CANONICAL_AUTHORITIES.map((auth) => (
                <div
                  key={auth.num}
                  className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-2 hover:border-amber-500/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      Authority #{auth.num}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="font-serif font-medium text-sm text-foreground">
                      {auth.name}
                    </h4>
                    <p className="text-[11px] text-amber-600 dark:text-amber-400 font-mono">
                      {auth.author}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {auth.domain}
                  </p>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Tab 2: 12-Bhāva Routing Matrix */}
          <TabsContent value="routing" className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="size-4 absolute left-3 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search life topics (e.g. career, visa, marriage)..."
                value={searchTerm}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                className="pl-9 text-xs h-9"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredBhavas.map((def) => (
                <div
                  key={def.house}
                  className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-semibold text-sm text-foreground">
                      House {def.house}: {def.name}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      Kārakas: {def.keyGrahaKarakas.join(", ")}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-300">
                    {def.theme}
                  </p>
                  <div className="text-[11px] text-muted-foreground">
                    <strong>Supporting Bhāvas:</strong> {def.supportingBhavas.join(", ")}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    <strong>Classical Rule:</strong> {def.classicalRule}
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {def.keywords.map((kw, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground font-mono"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Tab 3: The 7 Universal Laws */}
          <TabsContent value="laws" className="space-y-3">
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground flex items-center gap-2">
                  <span>Law 1: The Kendra–Trikoṇa Covenant (RULE_16)</span>
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  Kendras (1, 4, 7, 10) constitute Lord Viṣṇu&apos;s worldly pillars. Trikoṇas (1, 5, 9) constitute Devī Lakṣmī&apos;s reservoirs of Pūrva Puṇya and divine grace. Lagna is concurrently both Kendra and Trikoṇa.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground">
                  Law 2: Graha Dignity & Pañcadhā Maitrī (RULE_18)
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  Seven dignities from Ucca (Exalted) to Nīca (Debilitated). Five-fold compound relationship relative to Lagneśa (Adhi-Mitra to Adhi-Śatru) combining natural and temporal friendship.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground">
                  Law 3: The Four Sacred Maitrī Bhāva Pillars (RULE_19)
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  Pillar 1: Bhāveśa–Occupant relation. Pillar 2: Bhavat Bhāvam distance (5/9 grace vs 6/8 friction). Pillar 3: Lagneśa–Saptameśa marital rapport. Pillar 4: 11th House as Mitra Bhāva.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground">
                  Law 4: Viśeṣa Dṛṣṭi / Special Aspects (RULE_15)
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  Saturn casts full aspects on 3rd, 7th, 10th. Mars on 4th, 7th, 8th. Jupiter and Rahu/Ketu on 5th, 7th, 9th houses.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground">
                  Law 5: House Sustenance (RULE_11)
                </h4>
                <p className="text-muted-foreground leading-relaxed italic">
                  &ldquo;Yo yo bhāvaḥ svāmi-dṛṣṭo yutaḥ vā saumyaiḥ vā tasya puṣṭiḥ...&rdquo; A house flourishes if aspected/occupied by its own lord or benefics. It decays if only enemy malefics aspect it without the lord&apos;s protective gaze.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground">
                  Law 6: Sovereign Dignity Overriding Nodal Clichés (RULE_21)
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  Exalted or own-sign planets forming Pañca Mahāpuruṣa Yogas do not become spoiled merely by association with Rahu or Ketu.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/40 bg-muted/20 space-y-1.5">
                <h4 className="font-serif font-medium text-sm text-foreground">
                  Law 7: Trika Discrimination: 6th vs 8th (RULE_23)
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  6th House governs solvable friction, competition, and litigation overcome by effort. 8th House governs uncontrollable karmic transformation requiring spiritual surrender.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
