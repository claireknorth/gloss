export type Paragraph = {
  id: string;
  text: string;
};

export type Doc = {
  id: string;
  label: string;
  kicker: string;
  title: string;
  dek: string;
  paragraphs: Paragraph[];
};

export const documents: Doc[] = [
  {
    id: "oxygen",
    label: "The Oxygen Bargain",
    kicker: "An essay",
    title: "The Oxygen Bargain",
    dek: "A bacterium learned to live on a poison. Everything that breathes is still paying the bill.",
    paragraphs: [
      {
        id: "oxygen-1",
        text: "About two billion years ago the oceans changed color. Cyanobacteria, cells too small to see, had found a way to live on sunlight and water, and the waste from that trick was oxygen. The gas seeped into the sea, then into the air, and it did not arrive as a gift.",
      },
      {
        id: "oxygen-2",
        text: "To most of the life already here, oxygen pulled electrons off the molecules a cell is made of. Membranes tore. Chemistry that had been stable in a world without the gas came apart. Geologists call the long aftermath the Great Oxidation Event. Biologists sometimes call it a catastrophe, which is a fair name for a poison that won.",
      },
      {
        id: "oxygen-3",
        text: "One lineage did not merely survive the poison. It hired the poison. A larger cell engulfed a smaller one, a bacterium already handy with oxygen, and failed to digest it. The guest stayed. Over an unthinkable stretch of generations the guest lost the genes it no longer needed and kept the ones its host could not live without. That arrangement is endosymbiosis, and it is why you have mitochondria.",
      },
      {
        id: "oxygen-4",
        text: "A mitochondrion is not a metaphor for energy. It is a remnant cell with its own small genome, its own ribosomes, and a double membrane that still looks like the wall of something that used to be free. When a textbook calls the mitochondrion the powerhouse of the cell, it is being cute about a former bacterium that never left.",
      },
      {
        id: "oxygen-5",
        text: "Inside that remnant, food is finished off by oxidative phosphorylation. Electrons are passed along a chain of proteins in the inner membrane, and the energy of that fall is used to pump protons out. The protons come back through a turbine, ATP synthase, and the turning snaps a phosphate onto ADP. The result is ATP, the small molecule cells spend whenever they do work: a step, a thought, the repair of a typo in a protein.",
      },
      {
        id: "oxygen-6",
        text: "The bargain has a leak. A few of those electrons slip and meet oxygen too early, and the meeting makes reactive oxygen species, the free radicals that nick DNA and stiffen proteins as a cell ages. You cannot have the turbine without the leak. Breathing is the purchase of usable energy at the price of slow chemical damage, paid every minute you are alive.",
      },
      {
        id: "oxygen-7",
        text: "This is also why a hard run makes your muscles burn and why you cannot hold your breath through it. When the oxygen supply lags the demand, muscle falls back on a faster route that ends in lactate. The burn is not the oxygen. The burn is what the cell does while it waits for the old guest to catch up.",
      },
      {
        id: "oxygen-8",
        text: "So a breath is not a simple refill. It is the latest settlement of a contract signed in an ocean that no longer exists, between a host that could not handle the new air and a bacterium that could. You are the fine print, still being executed.",
      },
    ],
  },
  {
    id: "clause",
    label: "Residual copies",
    kicker: "A contract",
    title: "Residual copies",
    dek: "Clause 7 of a made-up services agreement, the paragraph people initial without reading.",
    paragraphs: [
      {
        id: "clause-1",
        text: "This Data Handling Schedule is part of the Master Services Agreement between Northwind Archive and the Customer. If this Schedule conflicts with the Agreement on a question of data, this Schedule controls. Words defined in the Agreement have the same meaning here.",
      },
      {
        id: "clause-2",
        text: "7.1 Customer grants Northwind a non-exclusive, worldwide license to process Customer Data solely to perform the Services, to prevent or address fraud, security, or technical problems, and to create Aggregated Telemetry. Northwind shall not sell Customer Data or use it to train a general-purpose model.",
      },
      {
        id: "clause-3",
        text: "7.2 Aggregated Telemetry means usage statistics that do not identify a natural person and cannot reasonably be used, alone or with other data Northwind holds, to re-identify one. A count of documents opened in a week is Aggregated Telemetry. A count that is one, tied to an account, is not.",
      },
      {
        id: "clause-4",
        text: "7.3 On termination, Northwind will, at Customer's written direction, delete or return Customer Data within thirty days, except for Residual Copies. Residual Copies are copies that persist in backups, logs, or disaster-recovery systems and are not reasonably separable from other customers' data. Northwind shall not use Residual Copies for any purpose except to restore service or to meet a legal hold, and shall delete them on the ordinary cycle of the system that holds them.",
      },
      {
        id: "clause-5",
        text: "7.4 Failure to delete Residual Copies on that ordinary cycle is not, by itself, a material breach, provided Northwind is not using the copies and cures the failure within fifteen days of written notice. A material breach is a failure that goes to the root of this Schedule: selling Customer Data, using it outside section 7.1, or refusing to delete data that is not a Residual Copy.",
      },
      {
        id: "clause-6",
        text: "7.5 Northwind will indemnify Customer against third-party claims arising from Northwind's breach of this Schedule, except to the extent the claim is caused by Customer Data that Customer had no right to provide. Indemnify, here, means Northwind will defend the claim and pay the damages and reasonable legal fees finally awarded, or the amount of a settlement Northwind approves.",
      },
    ],
  },
  {
    id: "letter",
    label: "A positive test",
    kicker: "A letter",
    title: "On a positive test",
    dek: "From a physician to a friend who has just been told a rare screen came back positive.",
    paragraphs: [
      {
        id: "letter-1",
        text: "You asked me to tell you straight what a positive result means, and you asked me not to soothe you with adjectives. I will try. The disease this screen looks for is uncommon. In people like you, about one in a thousand actually has it. That number is the base rate, and it does more work than the headline on the lab sheet.",
      },
      {
        id: "letter-2",
        text: "The lab sheet says the test's sensitivity is 99 percent. Sensitivity is the share of sick people the test catches. If a hundred people with the disease take it, about ninety-nine light up positive, and one walks away falsely cleared. That number says almost nothing about you, because you do not yet know that you are sick. You know that you are positive.",
      },
      {
        id: "letter-3",
        text: "The sheet also says the specificity is 95 percent. Specificity is the share of healthy people the test correctly clears. Five healthy people in a hundred will be told they might be sick. This is the false positive, and it is the whole problem, because healthy people are nearly all the people.",
      },
      {
        id: "letter-4",
        text: "Do the count in a town of a thousand, which is a useful size because it matches the base rate. One person has the disease, and the test will very likely flag them. Of the nine hundred and ninety-nine who do not, five percent will also be flagged: about fifty people. So a positive result lands on roughly fifty-one people, and only one of them is ill. Your chance, after this single positive, is closer to one in fifty than to ninety-nine in a hundred.",
      },
      {
        id: "letter-5",
        text: "That one-in-fifty is a posterior. The one-in-a-thousand you walked in with is the prior. The test did not replace the prior. It updated it. Bayes' rule is just the discipline of doing that update instead of staring at the sensitivity and calling it your odds.",
      },
      {
        id: "letter-6",
        text: "None of this means the result is a shrug. One in fifty is a reason to do a second, more specific test, not a reason to spend the week as if the first number on the sheet were a sentence. Bring the sheet to the appointment. Ask what they believe the prior is for you in particular, because age and history can move it. And if anyone quotes you the sensitivity as if it were the chance you are sick, they have skipped the town.",
      },
    ],
  },
];

export function getDocument(id: string): Doc {
  return documents.find((doc) => doc.id === id) ?? documents[0];
}
