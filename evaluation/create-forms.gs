/**
 * TravelBuddy usability evaluation – builds two Google Forms + a response sheet.
 *
 * How to run:
 *   1. Go to https://script.google.com  →  New project
 *   2. Paste this whole file in, replacing the sample code
 *   3. Click Run (function: createAll) and allow the permissions
 *   4. Open View → Logs (or Execution log) for the form links
 *
 * Form 1 – Participant form: consent, per-task ratings (SEQ + confidence), SUS, debrief.
 * Form 2 – Observer sheet: time on task, success, errors, help requests, notes.
 * No emails or names are collected; participants are identified by ID only (P1, P2...).
 */

const TASKS = [
  'Task 1: Sign up and find where trips, messages and notifications are.',
  'Task 2: Find a day trip under $80 this month, open Quebec City, check who is going and your cost, then join.',
  'Task 3: Try to join Mont-Tremblant (full), join the waitlist, then leave it.',
  'Task 4: In Discover, open a trip story, check its itinerary and budget, tap a tag, filter similar trips, then use "Find trips to" that place.',
  'Task 5: Open the group chat for a trip you joined and send a message.',
];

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

  // One page per task
  const firstTaskPage = form.addPageBreakItem().setTitle(TASKS[0]);
  consent.setChoices([
    consent.createChoice('I agree', firstTaskPage),
    consent.createChoice('I do not agree', FormApp.PageNavigationType.SUBMIT),
  ]);
  TASKS.forEach((task, i) => {
    if (i > 0) form.addPageBreakItem().setTitle(task);
    form.addScaleItem()
      .setTitle('Overall, how easy or difficult was this task?')
      .setBounds(1, 7)
      .setLabels('Very difficult', 'Very easy')
      .setRequired(true);
    form.addScaleItem()
      .setTitle('How confident are you that you completed the task correctly?')
      .setBounds(1, 5)
      .setLabels('Not at all confident', 'Very confident')
      .setRequired(true);
    form.addParagraphTextItem().setTitle('Anything confusing or frustrating? (optional)');
  });

  // SUS
  form.addPageBreakItem()
    .setTitle('About the app overall')
    .setHelpText('Choose the option that best matches how you feel right now.');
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

  const number = FormApp.createTextValidation()
    .setHelpText('Enter a number')
    .requireNumberGreaterThanOrEqualTo(0)
    .build();

  TASKS.forEach((task) => {
    form.addPageBreakItem().setTitle(task);
    form.addTextItem().setTitle('Time on task (seconds)').setValidation(number).setRequired(true);
    form.addMultipleChoiceItem()
      .setTitle('Outcome')
      .setChoiceValues(['Success', 'Partial (needed a hint)', 'Fail / gave up'])
      .setRequired(true);
    form.addTextItem().setTitle('Number of errors (wrong clicks, dead ends, back button)').setValidation(number);
    form.addTextItem().setTitle('Number of clicks to complete').setValidation(number);
    form.addTextItem().setTitle('Number of help requests').setValidation(number);
    form.addParagraphTextItem().setTitle('Observations and think-aloud quotes');
  });

  form.addPageBreakItem().setTitle('Session wrap-up');
  form.addParagraphTextItem().setTitle('Biggest usability issues seen in this session');

  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  return form;
}

/* ------------------------------------------------------------------ */
/* Heuristic evaluation workbook (for the evaluators)                  */
/* Run: select createHeuristicForm → Run. One response per task.       */
/* ------------------------------------------------------------------ */

const HE_TASKS = [
  'Task 1: Search for a trip in Quebec City (Nov 14, max budget $120, day trip, interest: food)',
  'Task 2: Organize a new trip (create a trip to Mont-Tremblant, customize itinerary, cost and participants, then confirm)',
  'Task 3: Find and join a trip (day trip under $150 this month, open Quebec City, check who is going and your share, then join)',
  'Task 4: Handle a full trip (try to join Mont-Saint-Hilaire, join the waitlist, then leave it)',
  'Task 5: Use Discover (open a trip story, check itinerary and budget, tap a tag, filter similar trips, then "Find trips to" that place)',
  'Task 6: Talk to the group (find the chat for a trip you joined and send a message)',
];

// [name, short description, checklist questions]
const HEURISTICS = [
  ['Visibility of system status',
   'Users should always know what is happening, with timely feedback after each action.',
   ['It was always clear which screen / step I was on.',
    'The app gave quick, clear feedback after my actions (e.g. join, leave, send, save).',
    'The state of the trip was clear (spots left, full, waitlisted, joined, finalized).',
    'I could tell when something was loading or had been saved.']],
  ['Match between system and the real world',
   'The app should use words and concepts students already know, in a natural order.',
   ['The wording was familiar (no jargon or unclear terms).',
    'Icons and controls worked the way I expected from other apps.',
    'Costs, dates, times and places were shown the way I would expect.',
    'Information appeared in a logical order for planning a trip.']],
  ['User control and freedom',
   'Users need an easy way out of actions they started by mistake.',
   ['I could go back a step without losing what I entered.',
    'It was easy to find how to exit or cancel.',
    'I could undo or reverse an action (e.g. leave a trip, leave a waitlist).',
    'I never felt stuck or trapped in a flow.']],
  ['Consistency and standards',
   'The same words, visuals and actions should mean the same thing everywhere.',
   ['Buttons, labels and colours meant the same thing on every screen.',
    'The app followed common conventions from other travel or social apps.',
    'Similar actions looked and behaved the same way.',
    'Web and mobile felt like the same app (if you used both).']],
  ['Error prevention',
   'The design should stop mistakes before they happen.',
   ['The app stopped me from entering invalid values (dates, costs, group size).',
    'I was warned or asked to confirm before risky or costly actions.',
    'It was hard to pick the wrong trip or option by accident.',
    'Unavailable options were clearly disabled or explained.']],
  ['Recognition rather than recall',
   'Users should not have to remember information from one screen to the next.',
   ['My search filters and budget were kept as I moved between screens.',
    'The key info I needed (cost, date, who is going) stayed visible.',
    'Options were visible instead of hidden or needing to be remembered.',
    'Help or hints appeared where I needed them.']],
  ['Flexibility and efficiency of use',
   'The app should work for new users and offer shortcuts for frequent ones.',
   ['There were shortcuts for common actions (prefilled search, quick filters, "Find trips to").',
    'I could complete the task in few steps.',
    'Content felt personalized to me (budget, interests).',
    'Touch gestures or keyboard use worked where expected.']],
  ['Aesthetic and minimalist design',
   'Screens should show only what is relevant, so the important things stand out.',
   ['Screens focused on what I needed for this task.',
    'There was no distracting or unnecessary content.',
    'The most important info (cost, date, spots) stood out.',
    'The layout was easy to scan.']],
  ['Help users recognize, diagnose and recover from errors',
   'Error messages should be in plain language, say what went wrong and suggest a fix.',
   ['Error or blocked messages were easy to notice.',
    'Messages explained in plain language what went wrong.',
    'Messages told me how to fix the problem or what to do next.',
    'I could recover from errors without starting over.']],
  ['Help and documentation',
   'Ideally no explanation is needed, but help should be easy to find when it is.',
   ['I did not need extra help to complete the task.',
    'When I was unsure, help or explanations were easy to find.',
    'Help appeared in context, at the moment I needed it.',
    'The cost-splitting rule was explained where I committed to a trip.']],
];

function createHeuristicForm() {
  const form = FormApp.create('TravelBuddy – Heuristic evaluation workbook');
  form.setDescription(
    'MSE 343 Group 17. Based on Jakob Nielsen\'s 10 usability heuristics ' +
    '(nngroup.com/articles/ten-usability-heuristics).\n\n' +
    'Do one task, then fill in this form for that task. Submit a new response for each task.\n' +
    'For each heuristic: answer the checklist, list any issues you found, rate the worst one, and suggest a fix.\n\n' +
    'Severity: 0 = not a problem, 1 = cosmetic, 2 = minor, 3 = major, 4 = catastrophe (must fix).'
  );
  form.setCollectEmail(false);
  form.setProgressBar(true);

  // Header: Evaluator / Date / Product / Task
  form.addTextItem().setTitle('Evaluator ID').setHelpText('E1, E2, ... No names.').setRequired(true);
  form.addDateItem().setTitle('Date').setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Product')
    .setChoiceValues(['TravelBuddy web app', 'TravelBuddy mobile app'])
    .setRequired(true);
  form.addMultipleChoiceItem()
    .setTitle('Which task did you do?')
    .setChoiceValues(HE_TASKS)
    .setRequired(true);

  // About the task (same for every task)
  form.addPageBreakItem().setTitle('About this task');
  form.addMultipleChoiceItem()
    .setTitle('Did you complete the task?')
    .setChoiceValues(['Yes, easily', 'Yes, with some difficulty', 'Only partly', 'No, I gave up'])
    .setRequired(true);
  form.addScaleItem()
    .setTitle('Overall, how easy was this task?')
    .setBounds(1, 7).setLabels('Very difficult', 'Very easy').setRequired(true);
  form.addScaleItem()
    .setTitle('How confident are you that you completed it correctly?')
    .setBounds(1, 5).setLabels('Not confident', 'Very confident').setRequired(true);
  form.addTextItem()
    .setTitle('About how long did the task take? (minutes)')
    .setValidation(FormApp.createTextValidation().requireNumberGreaterThanOrEqualTo(0).build());
  form.addParagraphTextItem().setTitle('Where did you hesitate or get stuck, if anywhere?');

  // 10 heuristics, same questions for every task
  HEURISTICS.forEach(([name, desc, checks], i) => {
    form.addPageBreakItem().setTitle(`${i + 1}. ${name}`).setHelpText(desc);
    form.addGridItem()
      .setTitle('For this task, how much do you agree?')
      .setRows(checks)
      .setColumns(['Yes', 'Partly', 'No', 'N/A'])
      .setRequired(true);
    form.addParagraphTextItem()
      .setTitle('Issues')
      .setHelpText('One per line: which screen, and what goes wrong. Leave blank if none.');
    form.addMultipleChoiceItem()
      .setTitle('Severity of the worst issue')
      .setChoiceValues(['0 – No issue', '1 – Cosmetic', '2 – Minor', '3 – Major', '4 – Catastrophe'])
      .setRequired(true);
    form.addParagraphTextItem()
      .setTitle('Recommendations')
      .setHelpText('How would you fix each issue?');
  });

  // Wrap-up
  form.addPageBreakItem().setTitle('Overall');
  form.addParagraphTextItem().setTitle('Top 3 problems for this task, most severe first');
  form.addParagraphTextItem().setTitle('What works well and should be kept?');
  form.addParagraphTextItem().setTitle('Any other comments?');

  form.setConfirmationMessage('Thanks! Submit another response for your next task.');
  const sheet = SpreadsheetApp.create('TravelBuddy heuristic evaluation – responses');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Heuristic form (share with evaluators): ' + form.getPublishedUrl());
  Logger.log('Heuristic form (edit): ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + sheet.getUrl());
}
