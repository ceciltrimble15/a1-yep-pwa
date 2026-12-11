export const HERITAGE_SOURCE_LESSON = {
  id: 'who-wrote-the-label',
  name: 'Who Wrote the Label?',
  title: 'What an old record can—and can’t—tell us',
  category: 'Black American Roots · Source Lab',
  years: '1705 Virginia · family history today',
  ageBands: ['14-17', '18-24'],
  contentNote: 'This lesson quotes one outdated racial label used in a colonial law. It is not a word to use for yourself or anyone else.',
  hook: 'An official record can tell you what someone was called without telling you who they were. Let’s see what one law actually says.',
  scenes: [
    {
      title: 'Read the rule, not just the label',
      scene: 'ledger',
      narration: 'In 1705, Virginia lawmakers used the same legal category, “mulatto,” for the child of an Indian and for specified descendants of Black people. Historian Jack D. Forbes used this law to show why a colonial label alone cannot tell you a person’s ancestry. The law tells us how Virginia classified people at that time.',
      question: 'Who wrote the rule, and what did they decide the label would mean?',
    },
    {
      title: 'Make room for the family’s voice',
      scene: 'ledger',
      narration: 'A family’s own account and a government record can tell different parts of a story. Some Black American families have Native ancestry as well as African ancestry. The records of the Atlantic slave trade document Africans being forcibly brought here, but they do not tell every family’s story. Families with deep roots here can share a Black American identity without having the same family history.',
      question: 'What could another record or a family account tell you that this law cannot?',
    },
  ],
  factChecks: [
    { claim: 'Virginia used the same legal label for people of different ancestries in a 1705 statute.', citation: 'Virginia General Assembly, October 1705, chapter IV.' },
    { claim: 'Forbes warns against reading old racial labels as if they had one fixed modern meaning.', citation: 'Jack D. Forbes, Africans and Native Americans, introduction, 1993 edition.' },
  ],
  sources: [
    { label: 'Primary source: Virginia’s 1705 statute (chapter IV)', url: 'https://www.virtualjamestown.org/laws1.html' },
    { label: 'Historian’s analysis: Jack D. Forbes on changing labels', url: 'https://www.uib.no/sites/w3.uib.no/files/attachments/forbes_1-africans_and_native_americans.pdf#page=6' },
    { label: 'Archive: Black Cincinnatians in the 20th Century (oral histories)', url: 'https://www.libraries.uc.edu/libraries/arb/collections/university-archives/ua-collections.html' },
    { label: 'Research database: Trans-Atlantic voyages and source records', url: 'https://legacy.slavevoyages.org/voyage/database' },
  ],
  adultReadings: [
    { title: 'Jack D. Forbes', boundary: 'His analysis of the Virginia law is checkable against the statute. His discussion of possible earlier contact is a separate question.', linkLabel: 'Read Forbes’s introduction', url: 'https://www.uib.no/sites/w3.uib.no/files/attachments/forbes_1-africans_and_native_americans.pdf#page=6' },
    { title: 'RaDine Amen-ra', boundary: 'The publisher frames the handbook as a recovery of Black American heritage before European arrival. That description identifies the book’s argument; it does not verify the argument.', linkLabel: 'See the publisher’s description', url: 'https://061021.fiaah.org/departments/department-of-economic-development/quantum-leap-s-l-c-publications/' },
    { title: 'Kerry Davis', boundary: 'Davis points to a 1612 account by William Strachey on his website. The e-book edition was not verified for this lesson; a reading of the original account would have to establish whom it describes.', linkLabel: 'See Davis’s own account', url: 'https://africanamericansaintafrican.com/' },
    { title: 'Foundational Black American (FBA)', boundary: 'One published FBA definition centers descent from Black people enslaved and emancipated in the United States. This is a community’s description of identity, not an individual genealogy or a government eligibility rule.', linkLabel: 'Read that published FBA definition', url: 'https://officialfba.com/legal-disclaimer' },
  ],
  challenge: {
    question: 'If you find that label on a Virginia record, what can you conclude from the label alone?',
    choices: [
      { id: 'one-lineage', label: 'It identifies the person’s exact family ancestry.', correct: false, feedback: 'The law could put different ancestries under the same label. Find another source before drawing a conclusion.' },
      { id: 'record-only', label: 'It shows how the record classified them; I need more evidence about their family.', correct: true, feedback: 'Right. You’ve separated what the document records from what it cannot tell you about the person.' },
      { id: 'discard', label: 'The record has nothing to teach us.', correct: false, feedback: 'It can tell us how the government classified people, even when it cannot settle family history.' },
    ],
  },
  reflection: 'What does the law tell you? What can’t it tell you? Name one other source you could check.',
  pathwayDirections: {
    '14-17': 'Use the statute to write one supported claim, one limit, and one question for an archivist or mentor. Use the public example, not your own family records.',
    '18-24': 'Compare the statute with Forbes’s interpretation. Explain what the statute establishes, what remains uncertain, and how an oral history could add context. Cite both sources.',
  },
};

export function canOpenHeritagePathway(ageBand) {
  return HERITAGE_SOURCE_LESSON.ageBands.includes(ageBand);
}
