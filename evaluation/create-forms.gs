/**
 * TravelBuddy usability evaluation – builds Google Forms + response sheets.
 *
 * How to run:
 *   1. Go to https://script.google.com  →  New project
 *   2. Paste this whole file in, replacing the sample code
 *   3. Pick a function and click Run, then allow the permissions:
 *        createAll            → Participant questionnaire + Observer sheet
 *        createHeuristicForm  → Heuristic evaluation workbook
 *   4. Open the Execution log for the form links
 *
 * Every form asks for 2 tasks: a "Task 1" page where the person picks one of
 * the 6 tasks (only that task's questions are shown), then "Task 2" the same way.
 * No emails or names are collected; people are identified by ID only (P1, E1...).
 */

const SUS = [
  'I think that I would like to use this app frequently.',
  'I found the app unnecessarily complex.',
  'I thought the app was easy to use.',
  'I think that I would need the support of a technical person to be able to use this app.',
  'I found the various functions in this app were well integrated.',
  'I thought there was too much inconsistency in this app.',
  'I would imagine that most people would learn to use this app very quickly.',
  'I found the app very cumbersome to use.',
  'I felt very confident using the app.',
  'I needed to learn a lot of things before I could get going with this app.',
];

/**
 * Adds "Task 1" and "Task 2" pickers. Picking a task jumps to that task's
 * section only; after it, the form skips to the next picker (or to `endPage`).
 * addSection(round, task, idx) must add a page break + questions and return the page break.
 * Returns { firstPicker } so the caller can jump to it.
 */
function addTaskRounds_(form, addSection, makeEndPage) {
  const rounds = [1, 2].map((round) => {
    const page = form.addPageBreakItem()
      .setTitle(`Task ${round}`)
      .setHelpText(round === 1 ? 'Pick the task you were given.' : 'Pick your second task (different from Task 1).');
    const picker = form.addMultipleChoiceItem()
      .setTitle(`Which task are you doing as Task ${round}?`)
      .setRequired(true);
    const sections = HE_TASKS.map((t, i) => addSection(round, t, i));
    return { page, picker, sections };
  });
  const endPage = makeEndPage();

  rounds.forEach((r, ri) => {
    r.picker.setChoices(HE_TASKS.map((t, i) => r.picker.createChoice(`${i + 1}. ${t.title}`, r.sections[i])));
    const next = ri === 0 ? rounds[1].page : endPage;
    // A page break's "go to" applies when leaving the section just before it,
    // so this makes every task section (except the last, which flows on) skip ahead.
    for (let i = 1; i < r.sections.length; i++) r.sections[i].setGoToPage(next);
  });
  return { firstPicker: rounds[0].page };
}

function taskPage_(form, round, task, idx) {
  return form.addPageBreakItem()
    .setTitle(`Task ${round}: ${idx + 1}. ${task.title}`)
    .setHelpText(`Task: ${task.steps}`);
}

function createAll() {
  const sheet = SpreadsheetApp.create('TravelBuddy evaluation – responses');
  const participant = createParticipantForm_(sheet);
  const observer = createObserverForm_(sheet);

  Logger.log('PARTICIPANT form (share this): ' + participant.getPublishedUrl());
  Logger.log('Participant form (edit): ' + participant.getEditUrl());
  Logger.log('OBSERVER form (team only): ' + observer.getPublishedUrl());
  Logger.log('Observer form (edit): ' + observer.getEditUrl());
  Logger.log('Responses sheet: ' + sheet.getUrl());
}

function idItem_(form) {
  form.addTextItem()
    .setTitle('Participant ID')
    .setHelpText('Given to you by the facilitator, e.g. P3. Do not enter your name.')
    .setRequired(true);
}

// Which 5 of the 10 heuristic statements (0-based, see HE_TASKS[i].checks) participants rate per task.
const PARTICIPANT_PICKS = [
  [0, 2, 5, 7, 8], // Search: status, control, recall, minimalist, error recovery
  [0, 1, 2, 4, 9], // Organize: status, match, control, error prevention, help
  [0, 2, 4, 5, 9], // Join: status, control, error prevention, recall, help
  [0, 2, 4, 5, 8], // Full trip: status, control, error prevention, recall, error recovery
  [0, 2, 3, 6, 7], // Discover: status, control, consistency, efficiency, minimalist
  [0, 2, 4, 6, 9], // Chat: status, control, error prevention, efficiency, help
];

function createParticipantForm_(sheet) {
  const form = FormApp.create('TravelBuddy – Participant questionnaire');
  form.setDescription(
    'MSE 343 Group 17 usability study. Your answers are anonymous and identified only by a participant ID. ' +
    'Responses are stored in a folder only our group can access and are deleted at the end of the term.'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);
  form.setAllowResponseEdits(false);

  // Consent
  form.addSectionHeaderItem().setTitle('Consent');
  const consent = form.addMultipleChoiceItem()
    .setTitle('I have read the consent form and agree to take part. I understand my screen will be recorded and I can stop at any time.')
    .setRequired(true);
  idItem_(form);

  // Task 1 / Task 2, each picked from the 6 tasks
  const { firstPicker } = addTaskRounds_(form, (round, task, idx) => {
    const page = taskPage_(form, round, task, idx);
    form.addScaleItem()
      .setTitle('Overall, how easy or difficult was this task?')
      .setBounds(1, 5).setLabels('Very difficult', 'Very easy').setRequired(true);
    form.addScaleItem()
      .setTitle('How confident are you that you completed the task correctly?')
      .setBounds(1, 5).setLabels('Not at all confident', 'Very confident').setRequired(true);
    form.addMultipleChoiceItem()
      .setTitle('Did you complete the task?')
      .setChoiceValues(['Yes, easily', 'Yes, with some difficulty', 'Only partly', 'No, I gave up'])
      .setRequired(true);

    // 5 statements per task, each tied to one of Nielsen's heuristics (from the workbook).
    // Separate questions (not a grid) so the full statement is readable.
    PARTICIPANT_PICKS[idx].forEach((h) => {
      form.addScaleItem()
        .setTitle(task.checks[h])
        .setHelpText(`H${h + 1} ${HEURISTIC_NAMES[h]}`)
        .setBounds(1, 5)
        .setLabels('Strongly disagree', 'Strongly agree')
        .setRequired(true);
    });

    form.addParagraphTextItem()
      .setTitle('What problems did you run into, and on which screen? (optional)');
    form.addParagraphTextItem()
      .setTitle('How would you change the app to fix them? (optional)');
    form.addParagraphTextItem()
      .setTitle('What worked well in this task? (optional)');
    return page;
  }, () => form.addPageBreakItem()
    .setTitle('About the app overall')
    .setHelpText('Choose the option that best matches how you feel right now.'));

  consent.setChoices([
    consent.createChoice('I agree', firstPicker),
    consent.createChoice('I do not agree', FormApp.PageNavigationType.SUBMIT),
  ]);

  // SUS (on the "About the app overall" page)
  form.addGridItem()
    .setTitle('System Usability Scale')
    .setRows(SUS)
    .setColumns(['1 – Strongly disagree', '2', '3', '4', '5 – Strongly agree'])
    .setRequired(true);

  // Debrief
  form.addPageBreakItem().setTitle('Final questions');
  form.addParagraphTextItem().setTitle('What was the hardest or most confusing part?');
  form.addParagraphTextItem().setTitle('What did you like most?');
  form.addParagraphTextItem().setTitle('What one thing would you change?');
  form.addMultipleChoiceItem()
    .setTitle('Would you use TravelBuddy to find a trip?')
    .setChoiceValues(['Yes', 'Maybe', 'No']);
  form.addMultipleChoiceItem()
    .setTitle('Have you been on a group trip with people you met at university?')
    .setChoiceValues(['Yes', 'No']);

  form.setConfirmationMessage('Thank you for taking part!');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  return form;
}

function createObserverForm_(sheet) {
  const form = FormApp.create('TravelBuddy – Observer sheet (team only)');
  form.setDescription(
    'Filled in by the note-taker during each session. Use participant IDs only, never names. ' +
    'Time each task from when the participant starts until they reach the goal screen.'
  );
  form.setCollectEmail(false);

  idItem_(form);
  form.addMultipleChoiceItem()
    .setTitle('Device')
    .setChoiceValues(['Web (laptop)', 'Mobile app'])
    .setRequired(true);

  const number = () => FormApp.createTextValidation()
    .setHelpText('Enter a number')
    .requireNumberGreaterThanOrEqualTo(0)
    .build();

  addTaskRounds_(form, (round, task, idx) => {
    const page = taskPage_(form, round, task, idx);
    form.addTextItem().setTitle('Time on task (seconds)').setValidation(number()).setRequired(true);
    form.addMultipleChoiceItem()
      .setTitle('Outcome')
      .setChoiceValues(['Success', 'Partial (needed a hint)', 'Fail / gave up'])
      .setRequired(true);
    form.addTextItem().setTitle('Number of errors (wrong clicks, dead ends, back button)').setValidation(number());
    form.addTextItem().setTitle('Number of clicks to complete').setValidation(number());
    form.addTextItem().setTitle('Number of help requests').setValidation(number());
    form.addParagraphTextItem().setTitle('Observations and think-aloud quotes');
    return page;
  }, () => form.addPageBreakItem().setTitle('Session wrap-up'));

  form.addParagraphTextItem().setTitle('Biggest usability issues seen in this session');

  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  return form;
}

/* ------------------------------------------------------------------ */
/* Heuristic evaluation workbook (for the evaluators)                  */
/* Each evaluator does 2 tasks. Section "Task 1" lets them pick one of */
/* 6 tasks and branches to that task's tailored questions; "Task 2"    */
/* does the same. Run: select createHeuristicForm → Run.               */
/* ------------------------------------------------------------------ */

const HEURISTIC_NAMES = [
  'Visibility of system status',
  'Match between system and real world',
  'User control and freedom',
  'Consistency and standards',
  'Error prevention',
  'Recognition rather than recall',
  'Flexibility and efficiency of use',
  'Aesthetic and minimalist design',
  'Help users recognize, diagnose and recover from errors',
  'Help and documentation',
];

// One tailored statement per heuristic (same order as HEURISTIC_NAMES).
const HE_TASKS = [
  {
    title: 'Search for a trip in Quebec City',
    steps: 'Search for a trip to Quebec City on Nov 14, max budget $120, day trip, interest: food.',
    checks: [
      'After searching, it was clear how many trips matched and which filters were applied.',
      'Filter names (duration, experience, budget) used words I understood.',
      'I could change or clear a filter without starting over.',
      'Filters and trip cards looked and worked the same on every screen.',
      'The app stopped me from entering an invalid date or budget.',
      'My date, budget and interest stayed visible on the results page.',
      'My budget was prefilled, which saved me steps.',
      'Trip cards showed the key info (price, date, spots left) without clutter.',
      'If nothing matched, the app explained why and suggested what to change.',
      'I understood what the per-person estimate includes without outside help.',
    ],
  },
  {
    title: 'Organize a new trip',
    steps: 'Create a trip to Mont-Tremblant: customize the itinerary, cost and participants, then confirm.',
    checks: [
      'It was clear which step I was on and how many steps were left.',
      'Terms like "group total", "min/max participants" and "per-person share" were clear.',
      'I could go back to an earlier step without losing what I entered.',
      'Steps, buttons and fields looked consistent throughout.',
      'The app prevented invalid input (e.g. past dates, min larger than max, negative cost).',
      'I could review all details before publishing without remembering earlier steps.',
      'Adding itinerary items and costs was quick.',
      'Each step showed only what was needed for that step.',
      'When something was missing or wrong, the message said what and how to fix it.',
      'It was clear how the per-person cost is calculated.',
    ],
  },
  {
    title: 'Find and join a trip',
    steps: 'Search for a day trip under $150 this month, open Quebec City, check who is going and what your share is, then join it.',
    checks: [
      'After joining, it was clear I was in (confirmation, My trips, chat unlocked).',
      'The cost breakdown used clear, familiar terms.',
      'I could leave the trip afterwards if I changed my mind.',
      'The Join button looked and behaved like other main buttons.',
      'I saw my share and was asked to confirm before joining.',
      'Who is going and my share were visible without hunting for them.',
      'Getting from search to joining took few steps.',
      'The trip page was easy to scan; the important info stood out.',
      'Any problem while joining was clearly explained.',
      'The rule for how my share changes when people join or leave was explained.',
    ],
  },
  {
    title: 'Handle a full trip',
    steps: 'Try to join Mont-Saint-Hilaire, join the waitlist, then leave it.',
    checks: [
      'It was clear the trip was full and how many people were ahead of me.',
      '"Waitlist" and related labels were clear.',
      'Leaving the waitlist was easy to find and do.',
      'The waitlist button and status matched other statuses in the app.',
      'I could not accidentally "join" a full trip as if there was a spot.',
      'My waitlist status was visible on the trip page and in My trips.',
      'Joining and leaving the waitlist took only one or two taps.',
      'The full-trip status was shown clearly without clutter.',
      'The app explained what happens if a spot opens up.',
      'I understood how the waitlist works without needing help.',
    ],
  },
  {
    title: 'Use Discover',
    steps: 'Open a trip story, look at the itinerary and budget, tap a tag, filter the similar trips, then use "Find trips to" that place.',
    checks: [
      'It was clear what happened when I tapped a tag.',
      'Story labels (itinerary, budget, tags) used familiar words.',
      'I could close the tag view or go back to the feed easily.',
      'Stories behaved like familiar social apps (like, save, swipe photos).',
      'It was hard to like, share or comment by accident.',
      'The tag or place I picked stayed visible while filtering.',
      '"Find trips to" took me straight to relevant search results.',
      'The feed was engaging but not cluttered.',
      'If no similar trips matched my filters, the app told me what to change.',
      'It was clear what Discover is for and how it connects to joining trips.',
    ],
  },
  {
    title: 'Talk to the group',
    steps: 'Find the chat for a trip you joined and send a message.',
    checks: [
      'It was clear that my message was sent.',
      'Chat labels and icons were familiar.',
      'I could get back to the trip or to other chats easily.',
      'The chat looked and worked like other messaging apps.',
      'It was clear which trip\'s chat I was in, so I would not message the wrong group.',
      'Trip details (date, meeting point) were easy to see from the chat.',
      'Finding the chat for a joined trip was quick.',
      'The chat screen had no unnecessary elements.',
      'If a chat was locked or a message failed, the reason was explained.',
      'It was clear why some chats are locked until you join.',
    ],
  },
];

function addTaskSection_(form, round, task, idx) {
  const page = form.addPageBreakItem()
    .setTitle(`Task ${round}: ${idx + 1}. ${task.title}`)
    .setHelpText(`Task: ${task.steps}\n\nDo the task first, then answer the questions below.`);

  form.addMultipleChoiceItem()
    .setTitle('Did you complete the task?')
    .setChoiceValues(['Yes, easily', 'Yes, with some difficulty', 'Only partly', 'No, I gave up'])
    .setRequired(true);
  form.addScaleItem()
    .setTitle('Overall, how easy was this task?')
    .setBounds(1, 5).setLabels('Very difficult', 'Very easy').setRequired(true);
  form.addScaleItem()
    .setTitle('How confident are you that you completed it correctly?')
    .setBounds(1, 5).setLabels('Not confident', 'Very confident').setRequired(true);
  form.addTextItem()
    .setTitle('About how long did the task take? (minutes)')
    .setValidation(FormApp.createTextValidation().requireNumberGreaterThanOrEqualTo(0).build());

  form.addGridItem()
    .setTitle('Heuristic checklist: how much do you agree?')
    .setHelpText('Each statement checks one of Nielsen\'s 10 heuristics for this task.')
    .setRows(task.checks.map((c, i) => `H${i + 1} ${HEURISTIC_NAMES[i]}: ${c}`))
    .setColumns(['Yes', 'Partly', 'No', 'N/A'])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Issues')
    .setHelpText('One per line: which screen, what goes wrong, and which heuristic (H1–H10). Leave blank if none.');
  form.addGridItem()
    .setTitle('Severity of issues for each heuristic')
    .setHelpText('0 = no issue, 1 = cosmetic, 2 = minor, 3 = major, 4 = catastrophe (must fix).')
    .setRows(HEURISTIC_NAMES.map((h, i) => `H${i + 1} ${h}`))
    .setColumns(['0', '1', '2', '3', '4'])
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('Recommendations')
    .setHelpText('How would you fix each issue? Match them to the issues above.');
  form.addParagraphTextItem().setTitle('What worked well in this task?');
  return page;
}

function createHeuristicForm() {
  const form = FormApp.create('TravelBuddy – Heuristic evaluation workbook');
  form.setDescription(
    'MSE 343 Group 17. Based on Jakob Nielsen\'s 10 usability heuristics ' +
    '(nngroup.com/articles/ten-usability-heuristics).\n\n' +
    'You will evaluate 2 tasks. For each one: pick the task, do it in the app, then answer the questions ' +
    'tailored to that task, list any issues, rate their severity and suggest fixes.'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);

  // Header: Evaluator / Date / Product
  form.addTextItem().setTitle('Evaluator ID').setHelpText('E1, E2, ... No names.').setRequired(true);
  form.addDateItem().setTitle('Date').setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Product')
    .setChoiceValues(['TravelBuddy web app', 'TravelBuddy mobile app'])
    .setRequired(true);

  // Task 1 / Task 2, each picked from the 6 tasks, with tailored questions
  addTaskRounds_(form, (round, task, idx) => addTaskSection_(form, round, task, idx),
    () => form.addPageBreakItem().setTitle('Overall'));
  form.addParagraphTextItem().setTitle('Top 3 problems across both tasks, most severe first');
  form.addParagraphTextItem().setTitle('Any other comments?');

  form.setConfirmationMessage('Thanks for your evaluation!');
  const sheet = SpreadsheetApp.create('TravelBuddy heuristic evaluation – responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Heuristic form (share with evaluators): ' + form.getPublishedUrl());
  Logger.log('Heuristic form (edit): ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + sheet.getUrl());
}
