import type { DocNotes } from "../../shared/sample";

export const notes: Record<string, DocNotes> = {
  oxygen: {
    passages: {
      "oxygen-1":
        "The essay opens on the moment oxygen became common. Cyanobacteria released it as waste from living on sunlight and water, and for the life already in the oceans that waste was not a kindness. The color of the sea is the clue that the air itself was changing.",
      "oxygen-2":
        "Oxygen was dangerous because it steals electrons, which rips up the fats and proteins a cell is built from. The Great Oxidation Event is the long geological name for that change. Calling it a catastrophe is the biological view: a poison spread, and most of the old ways of living lost.",
      "oxygen-3":
        "Endosymbiosis, here, is a swallowing that did not end in digestion. A larger cell kept a bacterium that could handle oxygen, and over a vast stretch of time that bacterium became the mitochondrion. The host got a way to live in the new air. The guest gave up the freedom of living alone.",
      "oxygen-4":
        "A mitochondrion is a leftover cell, not a figure of speech. It still has its own small genome and a double membrane, the sort of wall a free-living bacterium would have had. The powerhouse line in textbooks is a joke about that leftover, which never moved out.",
      "oxygen-5":
        "This is the machinery the bargain runs on. Electrons fall along proteins in the inner membrane, protons are pumped out, and they return through ATP synthase, which makes ATP. ATP is what the cell actually spends to move, think, and repair itself. Oxidative phosphorylation is that whole sequence, not a vague word for energy.",
      "oxygen-6":
        "The same electron chain that makes ATP leaks. A few electrons hit oxygen too soon and make reactive oxygen species, which damage DNA and proteins. The essay's point is that the damage is not a side quest. Usable energy and slow chemical wear come from the same reaction.",
      "oxygen-7":
        "When oxygen cannot keep up, muscle switches to a faster pathway that produces lactate. The burn shows up with that backup, while the mitochondrion catches up. The essay is careful not to say that oxygen itself is what hurts.",
      "oxygen-8":
        "The closing turn: a breath is the present tense of a very old arrangement. The host cell could not stand the oxygen. The bacterium could, and it stayed. What you are doing when you inhale is still that settlement.",
    },
    terms: [
      {
        keys: ["cyanobacteria"],
        note: "Cyanobacteria are the microbes that learned to photosynthesize the way plants do, releasing oxygen as waste. In this essay they are the ones who changed the oceans. They are not the bacterium that became the mitochondrion. That was a different guest, taken in later, that could stand the oxygen the cyanobacteria had set loose.",
      },
      {
        keys: ["great oxidation"],
        note: "The Great Oxidation Event is the long rise of oxygen in the air and oceans, starting a little more than two billion years ago. Rocks record it. For the cells already alive, it was less a sunrise than a chemical accident they had to survive.",
      },
      {
        keys: ["endosymbiosis"],
        note: "Endosymbiosis is one cell living inside another, for good. Here a larger cell swallowed a bacterium that could use oxygen and did not digest it. The guest became the mitochondrion. The word is the name of the hire, not a metaphor for teamwork.",
      },
      {
        keys: ["mitochondria", "mitochondrion"],
        note: "A mitochondrion is a remnant bacterium inside your cells. It keeps a small genome of its own and a double membrane. Its work is to finish food in the presence of oxygen and produce ATP. The essay wants the word to mean that leftover cell, not a poetic stand-in for energy.",
      },
      {
        keys: ["powerhouse"],
        note: "Calling a mitochondrion the powerhouse of the cell is a classroom joke about a former bacterium. It is a small remnant cell inside your cells, with its own DNA and a membrane that still looks like the wall of something that used to live on its own. Its job is to finish food in oxygen and hand the cell ATP.",
      },
      {
        keys: ["oxidative phosphorylation"],
        note: "Oxidative phosphorylation is how mitochondria cash out food. Electrons move along proteins in the inner membrane, and that fall is used to pump protons out. The protons return through ATP synthase, and the turning sticks a phosphate onto ADP to make ATP. In this essay it is the actual machinery of the oxygen bargain.",
      },
      {
        keys: ["atp synthase"],
        note: "ATP synthase is the turbine in the inner membrane of the mitochondrion. Protons flow back in through it, it spins, and the spin attaches a phosphate to ADP. The product is ATP. The essay's turbine is this protein, not a picture.",
      },
      {
        keys: ["atp"],
        note: "ATP is adenosine triphosphate, the molecule cells spend to do work. Muscles, nerves, and the repair of proteins all pay in ATP. Here it is the currency the mitochondrion mints when oxygen is available, which is why the essay calls it the thing a thought costs.",
      },
      {
        keys: ["reactive oxygen", "free radicals"],
        note: "Reactive oxygen species are oxygen-containing molecules that steal electrons from whatever is nearby, including DNA and proteins. They form when electrons in the mitochondrial chain meet oxygen too early. The essay calls that leak the price of the bargain: you do not get the ATP without some of this damage.",
      },
      {
        keys: ["lactate"],
        note: "Lactate is what muscle makes when it breaks down sugar without waiting for the mitochondria. That route is faster and messier, and it shows up when you are working harder than your oxygen supply. The burn in the essay is this backup, not oxygen hurting the tissue.",
      },
    ],
  },
  clause: {
    passages: {
      "clause-1":
        "This sentence says which paper wins. On a question of data, the schedule beats the master agreement. Defined words keep the meanings they already have, so later sections can use Customer and Services without defining them again.",
      "clause-2":
        "Section 7.1 is the permission slip. Northwind may handle the customer's data only to do the work, to deal with fraud or security trouble, and to make aggregated telemetry. Selling the data, or using it to train a general model, is outside the permission.",
      "clause-3":
        "Aggregated telemetry is allowed only when it cannot point back to a person. A weekly count of documents is the example that qualifies. A count of one, attached to an account, does not, because that is just a person with the name rubbed off badly.",
      "clause-4":
        "When the contract ends, the customer's data is deleted or returned within thirty days. Residual copies are the exception: backups and logs that cannot be pulled apart from other customers' data. Those copies may only be used to restore service or to meet a legal hold, and they are deleted when that system normally deletes things.",
      "clause-5":
        "Missing the ordinary deletion cycle for a residual copy is not, on its own, a material breach, if Northwind is not using the copy and fixes it within fifteen days of notice. A material breach is reserved for the serious failures: selling the data, using it outside 7.1, or refusing to delete data that is not a residual copy.",
      "clause-6":
        "Indemnify here is a specific promise, not a polite offer. If a third party sues the customer because Northwind broke this schedule, Northwind defends the case and pays the damages finally awarded, or a settlement it agrees to. It does not pay for trouble caused by data the customer had no right to hand over.",
    },
    terms: [
      {
        keys: ["solely"],
        note: "Solely, in 7.1, is the fence around the license. Northwind may process the data only for the listed reasons: performing the services, handling fraud or security problems, and making aggregated telemetry. A purpose that is not on that list is not allowed, even if it would be useful.",
      },
      {
        keys: ["aggregated telemetry"],
        note: "Aggregated telemetry is usage statistics that do not name a person and cannot reasonably be turned back into one, even combined with other data Northwind has. A weekly count of opened documents qualifies. A count of one tied to an account does not. The phrase is a defined term, so the everyday meaning of telemetry does not widen it.",
      },
      {
        keys: ["residual copies"],
        note: "Residual copies are the leftovers in backups, logs, and disaster-recovery systems that cannot reasonably be separated from other customers' data. They are the exception to the thirty-day deletion. They are not a spare set Northwind may keep using. The only permitted uses are restoring service and complying with a legal hold.",
      },
      {
        keys: ["material breach"],
        note: "A material breach, in this schedule, is a failure that goes to the root of the deal: selling the customer's data, using it outside section 7.1, or refusing to delete data that is not a residual copy. Being late to delete a residual copy on the system's ordinary cycle is not, by itself, material, if the copy is not being used and the delay is cured within fifteen days of notice.",
      },
      {
        keys: ["indemnify"],
        note: "To indemnify, here, means Northwind will defend the customer against a third-party claim that comes from Northwind breaking this schedule, and will pay the damages and reasonable legal fees finally awarded, or a settlement Northwind approves. It does not cover a claim caused by data the customer had no right to provide.",
      },
      {
        keys: ["legal hold"],
        note: "A legal hold is an instruction to keep records because a dispute, investigation, or case may need them. In 7.3 it is one of only two reasons Northwind may touch a residual copy. The other is restoring service. A hold is not a general excuse to keep using the data.",
      },
    ],
  },
  letter: {
    passages: {
      "letter-1":
        "The letter starts with the number that matters before any test: in people like the reader, about one in a thousand has the disease. That is the base rate. The writer is warning that the percentage printed largest on the lab sheet is not the chance of being sick.",
      "letter-2":
        "Sensitivity of 99 percent means the test catches about 99 of 100 people who already have the disease. It does not mean a positive result is 99 percent likely to be right. The friend knows they are positive. They do not yet know they are sick, so sensitivity is the wrong column.",
      "letter-3":
        "Specificity of 95 percent means 95 of 100 healthy people are correctly cleared, so about 5 in 100 healthy people are flagged. Those flags are false positives. Because almost everyone is healthy, those mistakes outnumber the true cases.",
      "letter-4":
        "The town makes the base rate visible. In a thousand people, one is sick and will probably be flagged. About fifty healthy people will be flagged too. A positive result is then one ill person among about fifty-one flags, closer to one in fifty than to the 99 percent on the sheet.",
      "letter-5":
        "The prior is the one-in-a-thousand chance before the test. The posterior is the roughly one-in-fifty chance after a positive. Bayes' rule is the update from the first number to the second. The test changes the odds. It does not throw the starting odds away.",
      "letter-6":
        "One in fifty is still a reason to test again with something more specific. It is not a reason to treat the sensitivity figure as a sentence. The practical advice is to bring the sheet, ask what prior fits this particular person, and distrust anyone who quotes sensitivity as if it were the chance of being ill.",
    },
    terms: [
      {
        keys: ["base rate"],
        note: "The base rate is how common the disease is before this test result. Here it is about one in a thousand people like the reader. It is the number the letter says does more work than the headline on the lab sheet, because a rare disease makes false alarms louder than true ones.",
      },
      {
        keys: ["sensitivity"],
        note: "Sensitivity is the share of sick people the test catches. At 99 percent, about one sick person in a hundred is missed. It is not the chance that a positive result means you are sick. That second question also depends on how rare the disease is, and on how often healthy people are flagged.",
      },
      {
        keys: ["specificity"],
        note: "Specificity is the share of healthy people the test correctly clears. At 95 percent, five healthy people in a hundred are told they might be sick. The letter's point is that those five, multiplied by a town full of healthy people, swamp the single true case.",
      },
      {
        keys: ["false positive"],
        note: "A false positive is a healthy person the test flags as possibly sick. With 95 percent specificity, that happens to about one healthy person in twenty. For a disease this rare, false positives are most of the positive results.",
      },
      {
        keys: ["prior"],
        note: "The prior is the probability before the new evidence. In the letter it is the one-in-a-thousand chance of having the disease, given who the reader is, before looking at this positive result. Age and history can move it, which is why the last paragraph says to ask what prior fits this particular person.",
      },
      {
        keys: ["posterior"],
        note: "The posterior is the probability after the evidence. Here a positive result moves the chance from about one in a thousand to about one in fifty. It is the updated number, not the 99 percent sensitivity printed on the sheet.",
      },
      {
        keys: ["bayes"],
        note: "Bayes' rule is how to update a starting probability when new evidence arrives. The letter uses it as a discipline: take the prior, account for how often the test is wrong in both directions, and only then read the result. Staring at sensitivity and calling it your odds skips that arithmetic.",
      },
    ],
  },
};
