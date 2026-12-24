/*
 * Chapter V · Office of the Chief Executive of Christmas (spec 8.5, 3.4, 3.5; CRITIC #16, #30, #33, #44, #45).
 * Rendered copy uses typographic apostrophes and quotes. No dashes, no emoji.
 * Owner: room-wishes-office.
 */

export type NiceAnswer = 'yes' | 'mostly' | 'define' | 'no-comment';

export const NAME_MAX = 24;

export const OFFICE_COPY = {
  chapter: 'Chapter V · Santa’s Office',
  pageTitle: 'Santa’s Office',
  plate: { name: 'S. Claus', role: 'Chief Executive of Christmas', knock: 'Please knock' },
  /** Entry script +3.0 s: the plate is proof-corrected for 2 s. */
  plateFix: { name: 'S. CLAUSE', note: '(terms apply)' },
  title: 'Naughty or Nice?',
  subtitle: 'An official, legally meaningless determination.',

  hours: { head: 'Office Hours', open: 'OPEN', closed: 'CLOSED', openLine: 'Knock and wait.', closedLine: 'Back after Christmas.' },
  portraitLabel: 'A portrait of Santa. His eyes follow you around the room.',
  windowLabel: 'The study window. It is snowing, on paper.',
  clockLabel: 'The mantel clock says one minute to midnight. It always does.',

  /** Santa's note on the blotter (spec 3.5 treatment). */
  santaNote: {
    letterhead: 'From the Desk of S. Claus',
    body: 'Fill in Form NC-1 and leave it on the blotter. I will check it twice, as is tradition.',
    signature: 'S. Claus',
  },

  form: {
    number: 'FORM NC-1',
    agency: 'Office of the Chief Executive of Christmas',
    copyLine: 'Naughty or Nice Determination',
    title: 'Naughty or Nice Determination',
    officeUse: 'Office use only',
    officeUseNote: 'Checked: twice',
    fields: {
      name: {
        no: '1',
        /** CRITIC #16: no real names. */
        label: 'Name for the certificate (a made-up one is best)',
        placeholder: 'e.g. The Last Clicker',
        focusPlaceholder: 'Santa already knows',
      },
      cookies: { no: '2', label: 'Christmas cookies eaten', placeholder: '0' },
      procrastinated: {
        no: '3',
        label: 'Times you procrastinated',
        placeholder: 'a whole number',
        focusPlaceholder: 'Fill this in later.',
        later: 'Later.',
      },
      nice: {
        no: '4',
        label: 'Have you been nice?',
        options: [
          { value: 'yes', label: 'Yes, obviously' },
          { value: 'mostly', label: 'Mostly' },
          { value: 'define', label: 'Define nice' },
          { value: 'no-comment', label: 'No comment' },
        ] as { value: NiceAnswer; label: string }[],
      },
    },
    required: 'Santa needs this.',
    missingLead: 'Still to fill in:',
    missingNames: { name: 'your name', cookies: 'cookies eaten', nice: 'how nice you were' },
    notANumber: 'Numbers only. Santa counts in cookies.',
    /** OF2 picky validation: the first submitted cookie count is rejected once. */
    picky: 'Santa doesn’t believe you. Enter it again, slower.',
    ok: 'OK',
    submit: 'SUBMIT TO SANTA',
    submitLabel: 'Submit to Santa',
    again: 'File another form',
  },

  /** The intercom telegram when the form is first focused (once per visit). */
  intercomTelegram: 'SANTA IS IN A MEETING STOP WITH HIMSELF STOP ABOUT YOU STOP',
  intercomLabel: 'Intercom',
  /** Stamp carousel: VOID across the form for 1.2 s, then red pencil. */
  voidStamp: 'VOID',
  justKidding: 'Just kidding.',

  /** L03: Santa reading (spec 8.5 step 2, 10.12). */
  loader: {
    title: 'Checking the list. Twice.',
    climbLines: ['Scanning chimney records...', 'Interviewing the reindeer...', 'Cross-referencing cookie crumbs...', 'Forwarding your case to the elves...'],
    checklist: ['Scanning chimney records...', 'Interviewing the reindeer...', 'Cross-referencing cookie crumbs...', 'Forwarding your case to the elves...'],
    hangLines: ['Santa is on page 99 of 100.', 'Santa fell asleep.', 'Santa woke up and started again.'],
    asleepLine: 'Santa fell asleep.',
    resultLine: 'Checked. Twice.',
    cancel: 'Cancel',
    cancelLabel: 'Cancel the check. Your form keeps its answers.',
    stopwatch: (s: string) => `TIME AT 99%: ${s} S`,
  },

  /** Step 3: the reindeer test (CRITIC #33 rewrite of the first failure). */
  captcha: {
    form: 'FORM NC-2',
    agency: 'Reindeer Exclusion Unit',
    title: 'Prove you are not a reindeer',
    instruction: 'Select all squares with chimneys',
    verify: 'VERIFY',
    verifyLabel: 'Verify the squares',
    fail: 'Incorrect. You are clearly a reindeer. Try again.',
    pass: 'Close enough.',
    tiles: [
      'A chimney pot',
      'A smoking chimney',
      'A factory chimney',
      'Santa’s boot in a chimney',
      'A chimney with stockings',
      'A chimney cake',
      'A sweep’s brush',
      'A dollhouse chimney',
      'A chimney on the moon',
    ],
  },

  /** Step 4: the certificate. */
  certificate: {
    head: 'Certificate of Niceness',
    agency: 'Issued by the Office of the Chief Executive of Christmas',
    certifies: 'This certifies that',
    found: (nice: number) => `has been found ${nice}% nice and ${100 - nice}% suspicious.`,
    verdict: 'CERTIFIED NICE-ISH',
    signature: 'S. Claus',
    signatureRole: 'Chief Executive of Christmas',
    serial: 'Determination No. 0098',
    defaultName: 'The Last Clicker',
    frame: 'FRAME IT',
    frameLabel: 'Frame it',
    framed: 'Framed. Santa hung it next to the others.',
    appeal: 'APPEAL THE VERDICT',
    appealLabel: 'Appeal the verdict',
    appealUp: (nice: number) => `Appeal noted. ${nice}% nice.`,
    appealMax: '99% nice. The last 1% requires a cookie.',
    startNice: 87,
  },
  /** P07 after the verdict. */
  afterLetter: { body: 'P.S. Did you remember to be nice?', actions: ['YES', 'DEFINE NICE'] },

  trays: { in: 'IN', out: 'OUT' },
  ledger: { cover: 'THE LIST', sub: 'Checked twice · since 1725', naughty: 'Naughty', nice: 'Nice' },

  /** Entry script lines (spec 8.5; CRITIC #44 variants). */
  entryTinsel: ['Santa’s Office. Wipe your feet.', 'Shoes off. The rug is older than you.', 'Whisper. He’s reading.'],
} as const;
