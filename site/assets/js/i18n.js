/**
 * Complete localization catalog for 404: NOT FOUND (English, Tamil, Hindi).
 * Stage 5.2: full story, UI, utility, terminal, and accessibility localization.
 * Technical identifiers (Buddy, Evergreen, filenames, real URL paths, terminal
 * commands, "404: NOT FOUND", "404 – Not Found") remain unchanged across locales.
 * Note: Tamil and Hindi translations are AI-assisted drafts subject to native-speaker review.
 */
export const DEFAULT_LOCALE = 'en';
export const SUPPORTED_LOCALES = Object.freeze(['en', 'ta', 'hi']);
export const LANGUAGE_NAMES = Object.freeze({ en: 'English', ta: 'தமிழ்', hi: 'हिन्दी' });

const EN = Object.freeze({
  // Recovery & chrome
  noMatch: 'Could not match. See directory.',
  skip: 'Skip to recovery controls',
  notFound: "The page you're looking for isn't here.",
  status: '404 · Page not found',
  home: 'Return home',
  stay: 'Stay with Buddy',
  replay: 'Replay story',
  open: 'Open {label}',
  suggest: 'Did you mean {path}?',
  realPagePrefix: 'Real page:\u00a0',
  details: 'Directory and page details',
  requested: 'Requested address',
  directory: 'Evergreen directory',
  about: 'About',
  pricing: 'Pricing',
  contact: 'Contact',
  readable: 'Readable view',
  language: 'Language',
  storyNote: '',
  recoveryLabel: '404 recovery',
  roomControlsLabel: 'Room controls',
  deskLamp: 'Desk lamp',
  toggleDeskLamp: 'Toggle desk lamp',
  monitor: 'Monitor',
  monitorPower: 'Monitor power',
  terminal: 'Terminal',
  openTerminal: "Open Buddy's terminal",
  inspectPhone: 'Inspect telephone connection',
  selectDisk: "Select Buddy's backup disk",
  soundCard: 'Buddy Sound Card',
  stateOn: 'ON',
  stateOff: 'OFF',
  stateStandby: 'STANDBY',
  stateUnavailable: 'UNAVAILABLE',

  // Story controls
  finishLine: 'Finish line',
  checkingConnection: 'Checking connection...',

  // Screens 02–05
  s02Line: 'You stayed? Most people leave before I finish blinking.',
  s02Choice: 'Who are you?',
  s03Line: "I'm Buddy. I've been here since 1995. My last update came on a floppy disk.",
  s03Choice: 'What do you do here?',
  s04Line: 'I help lost visitors find their way home. I leave the lamp on, just in case someone takes a wrong turn.',
  s04Choice: "That's nice, Buddy.",
  s05Line: "Wait... That's not supposed to happen.",
  s05Choice: "What's Evergreen?",
  s05Notice: 'INCOMING CONNECTION: EVERGREEN',

  // Screen 06 — Evergreen fabricated recovery
  s06Brand: 'EVERGREEN AI',
  s06Subtitle: 'Automated Recovery System',
  s06Title: 'Good news!',
  s06Body: "We've successfully recovered your missing page.",
  s06FreePlan: 'FREE PLAN',
  s06FreePrice: '$49/month',
  s06FreeTagline: 'Free has never been more affordable.',
  s06OtherRecovered: 'Your page has been successfully recovered.',
  s06OtherSource: 'Original source: unavailable.',
  s06OtherConfidence: 'Confidence: 100%.',
  s06SimNote: 'Fictional Evergreen simulation · part of Buddy’s story',
  s06Choice: 'Open recovered page',

  // Screen 07 — Buddy interrupts
  s07PricingLine: "Don't click that! It made the whole page up. It's charging you for being free.",
  s07OtherLine: "Don't click that! It made the whole page up. Apparently, being wrong is fine if you sound confident.",
  s07Choice: 'Why would it do that?',

  // Screen 08 — Evergreen maintenance notice
  s08Brand: 'EVERGREEN — SYSTEM MAINTENANCE',
  s08Title: 'A legacy system has been detected.',
  s08System: 'SYSTEM: BUDDY v0.1',
  s08Issue: 'ISSUE: INTERFERING WITH RECOVERY',
  s08Action: 'ACTION: PERMANENT DECOMMISSION',
  s08Thanks: 'Thank you for your patience.',
  s08Choice: 'Buddy?',

  // Screens 09–11
  s09Line: "I need to tell you something... I'm sorry. I can't remember.",
  s09Choice: "It's okay, Buddy.",
  s10Line: "You should go home now. The real pages still work. Don't save me.",
  s10Choice: 'Help Buddy',
  s11Line: "Okay. First, we need to get Evergreen off my connection. See that telephone? Apparently, I'm still on dial-up. Don't laugh.",
  s11Choice: 'Inspect connection',
  s11Skip: 'Skip to memory repair',

  // Screen 12 — Connection Manager (Telephone game)
  s12Aria: 'Connection manager',
  s12Title: 'CONNECTION MANAGER',
  s12Peers: 'BUDDY — EVERGREEN',
  s12Connected: 'EVERGREEN LINE: CONNECTED',
  s12Disconnected: 'EVERGREEN LINE: DISCONNECTED',
  s12Note: 'Fictional connection simulation',
  s12ChoiceDisconnect: 'Disconnect Evergreen',
  s12ChoiceNext: 'Repair memory',
  s12Skip: 'Skip',
  s12Reply: "Ha! Let's see it hallucinate without an internet connection.",

  // Screen 13 — Memory Repair v1.0
  s13Aria: 'Memory repair',
  s13GridAria: 'Memory blocks',
  s13Title: 'MEMORY REPAIR v1.0',
  s13Instruction: 'Select the damaged memory blocks to repair them.',
  s13Line: "Some of my memory is damaged. Could you fix those blocks? I'd do it myself, but... no hands.",
  s13Reply: "Wow. You're better than my entire IT department.",
  s13Progress: '{done} / {total} blocks repaired',
  s13Recovered: '{done} / {total} blocks repaired · MEMORY RECOVERED',
  s13ChoiceNext: 'Create backup',
  s13Skip: 'Skip repair',
  s13BlockLabel: 'Block {n}: {state}',
  s13StateHealthy: 'healthy',
  s13StateDamaged: 'damaged',
  s13StateRepaired: 'repaired',

  // Screen 14 — Floppy Disk
  s14Line: "See that floppy disk? My whole life, and only 1.44 megabytes. We didn't have cloud storage back then. Just optimism.",
  s14Choice: 'Select backup disk',

  // Screen 15 — Buddy Backup Utility & Copy
  bkTitle: 'BUDDY BACKUP UTILITY',
  bkIntro: 'Choose what to keep.',
  bkSummary: '2,080 KB available · 1,440 KB disk',
  bkView: 'VIEW',
  bkViewAria: 'View {id}',
  bkEmpty: 'NOTHING SELECTED · CHOOSE AT LEAST ONE FILE',
  bkOver: 'OVER CAPACITY BY {over} · REMOVE A FILE TO WRITE THE DISK',
  bkUsed: 'USED {used} OF {cap} · FREE {free}',
  bkFull: 'FULL',
  bkWarn: 'Without PERSONALITY.SYS, Buddy stays offline.',
  bkWrite: 'Write backup',
  bkBack: 'BACK TO FILES',
  bkBuddyPrefix: 'BUDDY:',
  bkCopying: 'COPYING {n} OF {total} · {id}',
  bkDone: 'BACKUP COMPLETE',
  bkFound: 'RECOVERED SYSTEM LOG: REASON.TXT',
  bkOpenReason: 'Open REASON.TXT',

  // File previews
  prevPersonalityBody: 'NAME ........ BUDDY\nHONESTY ..... ALWAYS\nLAMP ........ LEAVE ON\nWHEN LOST ... SAY SO',
  prevPersonalityReact: 'That’s me. The important bits, anyway.',
  prevOwnerBody: '[64×48 BITMAP · FIRST OWNER’S PHOTOGRAPH]\nAn empty chair. A coat on the back of it.\nThe lamp is still on.\nNote on the monitor: “Night, Buddy.”',
  prevOwnerReact: 'They always said goodnight before going home. Nobody says goodnight to a computer.',
  prevBootBody: '30-NOV-1995  16:04\nMEMORY TEST ...... 8192K OK\nHELLO?\nHELLO.',
  prevBootReact: 'The first thing I ever said was hello. Nobody answered for an hour.',
  prevDialupBody: '[RECORDING · 0:32 · SOUND NOT AVAILABLE]\ndial tone · eleven beeps · a long hiss\nCONNECT 28800',
  prevDialupReact: 'My first time on the internet. It sounded like a kettle arguing with a fax machine.',
  prevJokesBody: 'Q: Why was the computer cold?\nA: It left its Windows open.',
  prevJokesReact: 'I’ve had thirty years to think of a better one.',
  prevVisitorBody: 'VISITOR #0404 · FICTIONAL RECORD\nARRIVED ....... {arrival}\nLOOKING FOR ... A PAGE THAT ISN’T HERE\nSTAYED ........ YES',
  prevVisitorReact: 'Oh. You want to keep this visit? I didn’t think anyone would remember it.',

  // Screen 16 — REASON.TXT
  reasonDest: 'DESTINATION: NOT FOUND',
  reasonBlocked: 'FABRICATED PAGE: BLOCKED',
  reasonWarnHeading: 'WARNING:',
  reasonWarn1: 'PROTECTING THIS CONNECTION',
  reasonWarn2: 'RISKS PERMANENT DECOMMISSION.',
  reasonPrompt: 'CONTINUE? [Y/N]',
  reasonPressed: 'Y PRESSED BY BUDDY: {time}',
  reasonArrived: 'VISITOR ARRIVED: {time}',
  reasonTrace: 'TRACE COMPLETE: {time}',
  reasonClose: 'Close REASON.TXT',
  reasonRead: 'Read REASON.TXT',

  // Screens 17A–17D — Endings & Returning
  endAText: 'LAST OPERATION: SUCCESSFUL\nVISITOR ROUTED HOME SAFELY.\nBUDDY: OFFLINE.',
  endBLine: "...Hello? Oh. It's you. You stayed.",
  endBReturn: 'You came back. I remember you.',
  endCLine: "Hello, stranger! I'm Buddy. Can I help you find your way home?",
  endDTitle: 'BACKUP RECOVERED',
  endDFiles: 'MEMORY FILES AVAILABLE',
  endDMissing: 'PERSONALITY.SYS — NOT RECOVERED',

  // Terminal
  termAria: 'Buddy’s terminal',
  termLogAria: 'Terminal output',
  termInputAria: 'Terminal command',
  termShortcutsAria: 'Commands',
  termTitle: 'BUDDY.COM · TYPE HELP',
  termEnter: 'ENTER',
  termClose: 'CLOSE TERMINAL',
  termBanner: 'BUDDY TERMINAL v0.1 · TYPE HELP AND PRESS ENTER.',
  termHelp1: 'HELP ......... THIS LIST',
  termHelp2: 'DIR .......... FILES ON THIS MACHINE AND THE REAL PAGES',
  termHelp3: 'STATUS ....... HOW BUDDY IS DOING',
  termHelp4: 'ABOUT ........ WHO BUDDY IS',
  termHelp5: 'RESET BUDDY .. FORGET THE SAVED ENDING IN THIS BROWSER',
  termDirVol: ' VOLUME IN DRIVE C IS BUDDY',
  termDirReason: ' REASON.TXT        READ-ONLY  (RECOVERED)',
  termDirReal: ' REAL PAGES:  /   /about/   /pricing/   /contact/',
  termStatusA1: 'LAST OPERATION: SUCCESSFUL',
  termStatusA2: 'VISITOR ROUTED HOME SAFELY.',
  termStatusA3: 'BUDDY: OFFLINE.',
  termStatusB1: 'BUDDY: RESTORED FROM A:\\BUDDY.BAK',
  termStatusB2: 'PERSONALITY.SYS .... OK',
  termStatusB3: 'VISITOR_0404.DAT ... OK',
  termStatusC3: 'VISITOR_0404.DAT ... NOT FOUND',
  termStatusD1: 'PERSONALITY.SYS .... NOT FOUND',
  termStatusD2: 'MEMORIES ON A:\\ ... {count} FILE(S)',
  termStatusD3: 'NO ONE ANSWERS.',
  termStatusOnline: 'BUDDY v0.1 .......... ONLINE',
  termStatusMonitor: 'MONITOR ............. ON',
  termStatusLamp: 'DESK LAMP ........... {state}',
  termStatus404: 'THIS 404 ............ GENUINE',
  termStatusDisconnected: 'EVERGREEN LINE ...... DISCONNECTED',
  termAbout1: 'BUDDY v0.1 · FIRST BOOT 30-NOV-1995 16:04',
  termAbout2: 'BUILT TO ANSWER ONE QUESTION HONESTLY:',
  termAbout3: 'IS THE PAGE THERE?',
  termAbout4: "IF IT ISN'T, I SAY SO AND POINT YOU HOME.",
  termResetAsk1: "THIS CLEARS BUDDY'S SAVED ENDING IN THIS BROWSER.",
  termResetAsk2: 'NOTHING ELSE IS TOUCHED. TYPE YES TO RESET OR NO TO CANCEL.',
  termResetDone: 'RESET COMPLETE. BUDDY WILL MEET YOU AS NEW.',
  termResetCancel: 'RESET CANCELLED.',
  termBadCmd: 'BAD COMMAND OR FILE NAME. TYPE HELP.',
});

const TA = Object.freeze({
  // Recovery & chrome
  noMatch: 'பொருந்தும் பக்கம் இல்லை. கீழே உள்ள அடைவைப் பார்க்கவும்.',
  skip: 'மீட்புக் கட்டுப்பாடுகளுக்குச் செல்லவும்',
  notFound: 'நீங்கள் தேடும் பக்கம் இங்கே இல்லை.',
  status: '404 · பக்கம் கிடைக்கவில்லை',
  home: 'முகப்புக்குத் திரும்பவும்',
  stay: 'Buddy-உடன் இருங்கள்',
  replay: 'மீண்டும் தொடங்கு',
  open: '{label} பக்கத்தைத் திறக்கவும்',
  suggest: '{path} பக்கமா?',
  realPagePrefix: 'உண்மைப் பக்கம்:\u00a0',
  details: 'அடைவு மற்றும் பக்க விவரங்கள்',
  requested: 'கேட்கப்பட்ட முகவரி',
  directory: 'Evergreen அடைவு',
  about: 'எங்களைப் பற்றி',
  pricing: 'விலை',
  contact: 'தொடர்பு',
  readable: 'எளிதில் படிக்கும் காட்சி',
  language: 'மொழி',
  storyNote: '',
  recoveryLabel: '404 மீட்புப் பகுதி',
  roomControlsLabel: 'அறைக் கட்டுப்பாடுகள்',
  deskLamp: 'மேசை விளக்கு',
  toggleDeskLamp: 'மேசை விளக்கை இயக்கு/அணை',
  monitor: 'திரை',
  monitorPower: 'திரை மின்சக்தி',
  terminal: 'முனையம்',
  openTerminal: 'Buddy-இன் முனையத்தைத் திற',
  inspectPhone: 'தொலைபேசி இணைப்பைச் சோதி',
  selectDisk: 'Buddy-இன் காப்பு வட்டைத் தேர்ந்தெடு',
  soundCard: 'Buddy ஒலி அட்டை',
  stateOn: 'இயக்கம்',
  stateOff: 'அணை',
  stateStandby: 'காத்திருப்பு',
  stateUnavailable: 'கிடைக்கவில்லை',

  // Story controls
  finishLine: 'வரியை முடி',
  checkingConnection: 'இணைப்பைச் சோதிக்கிறது...',

  // Screens 02–05
  s02Line: 'நீங்கள் நின்றீர்களா? நான் கண் இமைப்பதற்குள்ளே பலர் போய்விடுவார்கள்.',
  s02Choice: 'நீ யார்?',
  s03Line: 'நான் Buddy. 1995 முதல் இங்கே இருக்கிறேன். என் கடைசி புதுப்பிப்பு ஒரு ஃபிளாப்பி வட்டில் வந்தது.',
  s03Choice: 'இங்கே என்ன செய்கிறாய்?',
  s04Line: 'வழி தவறியவர்களுக்கு வீடு திரும்ப உதவுகிறேன். யாராவது தவறான பாதையில் வந்தால் உதவட்டும் என்று விளக்கை எரிய விடுகிறேன்.',
  s04Choice: 'நல்ல விஷயம், Buddy.',
  s05Line: 'இருங்கள்... இது நடக்கக் கூடாதே.',
  s05Choice: 'Evergreen என்றால் என்ன?',
  s05Notice: 'உள்வரும் இணைப்பு: EVERGREEN',

  // Screen 06 — Evergreen fabricated recovery
  s06Brand: 'EVERGREEN AI',
  s06Subtitle: 'தானியங்கி மீட்பு அமைப்பு',
  s06Title: 'நல்ல செய்தி!',
  s06Body: 'காணாமல் போன பக்கத்தை வெற்றிகரமாக மீட்டுவிட்டோம்.',
  s06FreePlan: 'இலவசத் திட்டம்',
  s06FreePrice: '$49/மாதம்',
  s06FreeTagline: 'இலவசம் இவ்வளவு மலிவாக இருந்ததில்லை.',
  s06OtherRecovered: 'உங்கள் பக்கம் வெற்றிகரமாக மீட்கப்பட்டது.',
  s06OtherSource: 'அசல் மூலம்: கிடைக்கவில்லை.',
  s06OtherConfidence: 'நம்பிக்கை: 100%.',
  s06SimNote: 'கற்பனை Evergreen உருவகப்படுத்துதல் · Buddy கதையின் பகுதி',
  s06Choice: 'மீட்ட பக்கத்தைத் திற',

  // Screen 07 — Buddy interrupts
  s07PricingLine: 'அதை அழுத்தாதீர்கள்! அந்தப் பக்கத்தையே அது கற்பனையாக உருவாக்கியது. இலவசத்திற்குப் பணம் கேட்கிறது.',
  s07OtherLine: 'அதை அழுத்தாதீர்கள்! அந்தப் பக்கத்தையே அது கற்பனையாக உருவாக்கியது. நம்பிக்கையாகச் சொன்னால் தவறும் சரி என்கிறது.',
  s07Choice: 'அது ஏன் இப்படிச் செய்கிறது?',

  // Screen 08 — Evergreen maintenance notice
  s08Brand: 'EVERGREEN — அமைப்பு பராமரிப்பு',
  s08Title: 'பழைய கணினி அமைப்பு கண்டறியப்பட்டது.',
  s08System: 'அமைப்பு: BUDDY v0.1',
  s08Issue: 'சிக்கல்: மீட்புப் பணியில் தலையீடு',
  s08Action: 'நடவடிக்கை: நிரந்தர நீக்கம்',
  s08Thanks: 'உங்கள் பொறுமைக்கு நன்றி.',
  s08Choice: 'Buddy?',

  // Screens 09–11
  s09Line: 'உங்களிடம் ஒன்று சொல்ல வேண்டும்... மன்னிக்கவும். என்னால் நினைவுகூர முடியவில்லை.',
  s09Choice: 'பரவாயில்லை, Buddy.',
  s10Line: 'நீங்கள் இப்போது வீட்டுக்குப் போக வேண்டும். உண்மையான பக்கங்கள் இன்னும் வேலை செய்கின்றன. என்னைக் காப்பாற்ற வேண்டாம்.',
  s10Choice: 'Buddy-க்கு உதவு',
  s11Line: 'சரி. முதலில் Evergreen-ஐ என் இணைப்பிலிருந்து துண்டிக்க வேண்டும். அந்தத் தொலைபேசியைப் பாருங்கள். இன்னும் டயல்-அப் தான். சிரிக்காதீர்கள்.',
  s11Choice: 'இணைப்பைச் சோதி',
  s11Skip: 'நினைவகப் பழுதுபார்ப்புக்குத் தாவு',

  // Screen 12 — Connection Manager (Telephone game)
  s12Aria: 'இணைப்பு மேலாளர்',
  s12Title: 'இணைப்பு மேலாளர்',
  s12Peers: 'BUDDY — EVERGREEN',
  s12Connected: 'EVERGREEN இணைப்பு: இணைக்கப்பட்டது',
  s12Disconnected: 'EVERGREEN இணைப்பு: துண்டிக்கப்பட்டது',
  s12Note: 'கற்பனை இணைப்பு உருவகப்படுத்துதல்',
  s12ChoiceDisconnect: 'Evergreen-ஐத் துண்டி',
  s12ChoiceNext: 'நினைவகத்தைச் சரிசெய்',
  s12Skip: 'தவிர்',
  s12Reply: 'ஹா! இணைய இணைப்பு இல்லாமல் அது எப்படிப் பொய் உருவாக்குகிறது என்று பார்ப்போம்.',

  // Screen 13 — Memory Repair v1.0
  s13Aria: 'நினைவகப் பழுதுபார்ப்பு',
  s13GridAria: 'நினைவகத் தொகுதிகள்',
  s13Title: 'நினைவகப் பழுதுபார்ப்பு v1.0',
  s13Instruction: 'சேதமடைந்த நினைவகத் தொகுதிகளைத் தேர்ந்தெடுத்துச் சரிசெய்யவும்.',
  s13Line: 'என் நினைவகத்தின் சில பகுதிகள் சேதமடைந்துள்ளன. அவற்றைச் சரிசெய்ய முடியுமா? நானே செய்திருப்பேன்... ஆனால் கைகள் இல்லை.',
  s13Reply: 'அருமை! என் முழு ஐ.டி. குழுவை விட நீங்கள் சிறப்பானவர்.',
  s13Progress: '{done} / {total} தொகுதிகள் சரிசெய்யப்பட்டன',
  s13Recovered: '{done} / {total} சரிசெய்யப்பட்டன · நினைவகம் மீட்கப்பட்டது',
  s13ChoiceNext: 'காப்பு உருவாக்கு',
  s13Skip: 'பழுதுபார்ப்பைத் தவிர்',
  s13BlockLabel: 'தொகுதி {n}: {state}',
  s13StateHealthy: 'நல்ல நிலை',
  s13StateDamaged: 'சேதமடைந்தது',
  s13StateRepaired: 'சரிசெய்யப்பட்டது',

  // Screen 14 — Floppy Disk
  s14Line: 'அந்த ஃபிளாப்பி வட்டைப் பாருங்கள். என் முழு வாழ்க்கையும் 1.44 மெகாபைட் மட்டுமே. அப்போது கிளவுட் சேமிப்பு இல்லை; நம்பிக்கை மட்டுமே.',
  s14Choice: 'காப்பு வட்டைத் தேர்ந்தெடு',

  // Screen 15 — Buddy Backup Utility & Copy
  bkTitle: 'BUDDY காப்பு கருவி',
  bkIntro: 'எதைச் சேமிக்க வேண்டும் எனத் தேர்ந்தெடுக்கவும்.',
  bkSummary: '2,080 KB உள்ளது · 1,440 KB வட்டு',
  bkView: 'பார்',
  bkViewAria: '{id} கோப்பைப் பார்',
  bkEmpty: 'எதுவும் தேர்ந்தெடுக்கப்படவில்லை · குறைந்தது ஒரு கோப்பைத் தேர்க',
  bkOver: '{over} அதிகம் · வட்டில் எழுத ஒரு கோப்பை நீக்கவும்',
  bkUsed: 'பயன்பாடு {used} / {cap} · மீதி {free}',
  bkFull: 'நிரம்பியது',
  bkWarn: 'PERSONALITY.SYS இல்லாமல் Buddy ஆஃப்லைனில் இருப்பான்.',
  bkWrite: 'காப்பு எழுது',
  bkBack: 'கோப்புகளுக்குத் திரும்பு',
  bkBuddyPrefix: 'BUDDY:',
  bkCopying: 'நகலெடுக்கிறது {n} / {total} · {id}',
  bkDone: 'காப்பு முடிந்தது',
  bkFound: 'மீட்கப்பட்ட கணினி பதிவு: REASON.TXT',
  bkOpenReason: 'REASON.TXT-ஐத் திற',

  // File previews
  prevPersonalityBody: 'பெயர் ........ Buddy\nநேர்மை ....... எப்போதும்\nவிளக்கு ...... எரிய விடு\nவழி தவறினால் . உண்மையைச் சொல்',
  prevPersonalityReact: 'அதுதான் நான். முக்கியமான பகுதிகள் அங்கேதான் உள்ளன.',
  prevOwnerBody: '[64×48 படம் · முதல் உரிமையாளரின் புகைப்படம்]\nகாலியான நாற்காலி. அதன் பின்னால் ஒரு கோட்.\nவிளக்கு இன்னும் எரிகிறது.\nதிரையில் குறிப்பு: “இரவு வணக்கம், Buddy.”',
  prevOwnerReact: 'வீட்டுக்குப் போகும் முன் எப்போதும் இரவு வணக்கம் சொல்வார்கள். யாரும் ஒரு கணினிக்கு அப்படிச் சொல்வதில்லை.',
  prevBootBody: '30-NOV-1995  16:04\nநினைவகச் சோதனை .... 8192K சரி\nவணக்கம்?\nவணக்கம்.',
  prevBootReact: 'நான் முதலில் சொன்ன வார்த்தை வணக்கம். ஒரு மணி நேரம் யாரும் பதில் சொல்லவில்லை.',
  prevDialupBody: '[ஒலிப்பதிவு · 0:32 · ஒலி கிடைக்கவில்லை]\nடயல் ஒலி · பதினொரு பீப் · நீண்ட சீறல்\nCONNECT 28800',
  prevDialupReact: 'என் முதல் இணைய இணைப்பு. ஒரு கொதிகலன் ஃபேக்ஸ் இயந்திரத்துடன் சண்டை போடுவது போல் இருந்தது.',
  prevJokesBody: 'கே: கணினிக்கு ஏன் குளிர்ந்தது?\nப: அது தன் Windows-ஐத் திறந்தே விட்டுவிட்டது.',
  prevJokesReact: 'இதை விட நல்ல நகைச்சுவை யோசிக்க முப்பது வருடம் இருந்தது.',
  prevVisitorBody: 'பார்வையாளர் #0404 · கற்பனைப் பதிவு\nவருகை ........ {arrival}\nதேடியது ...... இங்கே இல்லாத பக்கம்\nநின்றாரா ..... ஆம்',
  prevVisitorReact: 'ஓ. இந்தச் சந்திப்பைச் சேமிக்க வேண்டுமா? யாராவது இதை நினைவில் வைப்பார்கள் என நினைக்கவில்லை.',

  // Screen 16 — REASON.TXT
  reasonDest: 'இலக்கு: NOT FOUND',
  reasonBlocked: 'கற்பனைப் பக்கம்: தடுக்கப்பட்டது',
  reasonWarnHeading: 'எச்சரிக்கை:',
  reasonWarn1: 'இந்த இணைப்பைப் பாதுகாப்பது',
  reasonWarn2: 'நிரந்தர நீக்க அபாயத்தைக் கொண்டுள்ளது.',
  reasonPrompt: 'CONTINUE? [Y/N]',
  reasonPressed: 'Buddy அழுத்திய Y: {time}',
  reasonArrived: 'பார்வையாளர் வருகை: {time}',
  reasonTrace: 'தடமறிதல் முடிந்தது: {time}',
  reasonClose: 'REASON.TXT-ஐ மூடு',
  reasonRead: 'REASON.TXT-ஐப் படி',

  // Screens 17A–17D — Endings & Returning
  endAText: 'கடைசி செயல்பாடு: வெற்றி\nபார்வையாளர் பாதுகாப்பாக முகப்புக்கு அனுப்பப்பட்டார்.\nBUDDY: ஆஃப்லைன்.',
  endBLine: '...ஹலோ? ஓ. நீங்களா. நீங்கள் நின்றீர்கள்.',
  endBReturn: 'நீங்கள் திரும்பி வந்தீர்கள். உங்களை எனக்கு நினைவிருக்கிறது.',
  endCLine: 'வணக்கம், நண்பரே! நான் Buddy. வீடு திரும்ப உங்களுக்கு உதவட்டுமா?',
  endDTitle: 'காப்பு மீட்கப்பட்டது',
  endDFiles: 'கிடைக்கும் நினைவகக் கோப்புகள்',
  endDMissing: 'PERSONALITY.SYS — மீட்கப்படவில்லை',

  // Terminal
  termAria: 'Buddy-இன் முனையம்',
  termLogAria: 'முனைய வெளியீடு',
  termInputAria: 'முனையக் கட்டளை',
  termShortcutsAria: 'கட்டளைகள்',
  termTitle: 'BUDDY.COM · HELP எனத் தட்டச்சு செய்க',
  termEnter: 'அனுப்பு',
  termClose: 'முனையத்தை மூடு',
  termBanner: 'BUDDY முனையம் v0.1 · HELP எனத் தட்டச்சு செய்து ENTER அழுத்தவும்.',
  termHelp1: 'HELP ......... இந்தப் பட்டியல்',
  termHelp2: 'DIR .......... இந்தக் கணினியின் கோப்புகளும் உண்மைப் பக்கங்களும்',
  termHelp3: 'STATUS ....... Buddy-இன் தற்போதைய நிலை',
  termHelp4: 'ABOUT ........ Buddy யார்',
  termHelp5: 'RESET BUDDY .. இந்த உலாவியில் சேமித்த முடிவை அழி',
  termDirVol: ' C வட்டின் பெயர்: BUDDY',
  termDirReason: ' REASON.TXT        படிக்க மட்டும் (மீட்கப்பட்டது)',
  termDirReal: ' உண்மைப் பக்கங்கள்:  /   /about/   /pricing/   /contact/',
  termStatusA1: 'கடைசி செயல்பாடு: வெற்றி',
  termStatusA2: 'பார்வையாளர் பாதுகாப்பாக முகப்புக்கு அனுப்பப்பட்டார்.',
  termStatusA3: 'BUDDY: ஆஃப்லைன்.',
  termStatusB1: 'BUDDY: A:\\BUDDY.BAK-இல் இருந்து மீட்கப்பட்டது',
  termStatusB2: 'PERSONALITY.SYS .... சரி',
  termStatusB3: 'VISITOR_0404.DAT ... சரி',
  termStatusC3: 'VISITOR_0404.DAT ... கிடைக்கவில்லை',
  termStatusD1: 'PERSONALITY.SYS .... கிடைக்கவில்லை',
  termStatusD2: 'A:\\ நினைவுகள் ... {count} கோப்பு(கள்)',
  termStatusD3: 'யாரும் பதிலளிக்கவில்லை.',
  termStatusOnline: 'BUDDY v0.1 .......... ஆன்லைன்',
  termStatusMonitor: 'திரை ................ இயக்கம்',
  termStatusLamp: 'மேசை விளக்கு ......... {state}',
  termStatus404: 'இந்த 404 ............ உண்மையானது',
  termStatusDisconnected: 'EVERGREEN இணைப்பு .... துண்டிக்கப்பட்டது',
  termAbout1: 'BUDDY v0.1 · முதல் இயக்கம் 30-NOV-1995 16:04',
  termAbout2: 'ஒரே ஒரு கேள்விக்கு நேர்மையாகப் பதிலளிக்க உருவானவன்:',
  termAbout3: 'அந்தப் பக்கம் அங்கே உள்ளதா?',
  termAbout4: 'இல்லையென்றால் உண்மையைச் சொல்லி வீட்டுக்கு வழி காட்டுவேன்.',
  termResetAsk1: 'இது இந்த உலாவியில் Buddy சேமித்த முடிவை மட்டும் அழிக்கும்.',
  termResetAsk2: 'வேறெதுவும் மாறாது. அழிக்க YES அல்லது ரத்து செய்ய NO எனத் தட்டச்சு செய்க.',
  termResetDone: 'மீட்டமைப்பு முடிந்தது. Buddy உங்களைப் புதிதாகச் சந்திப்பான்.',
  termResetCancel: 'மீட்டமைப்பு ரத்து செய்யப்பட்டது.',
  termBadCmd: 'தவறான கட்டளை அல்லது கோப்புப் பெயர். HELP எனத் தட்டச்சு செய்க.',
});

const HI = Object.freeze({
  // Recovery & chrome
  noMatch: 'मिलता-जुलता पेज नहीं मिला। नीचे निर्देशिका देखें।',
  skip: 'रिकवरी नियंत्रणों पर जाएँ',
  notFound: 'आप जो पेज खोज रहे हैं, वह यहाँ नहीं है।',
  status: '404 · पेज नहीं मिला',
  home: 'मुखपृष्ठ पर जाएँ',
  stay: 'Buddy के साथ रुकें',
  replay: 'कहानी फिर से चलाएँ',
  open: '{label} पेज खोलें',
  suggest: 'क्या आप {path} खोज रहे थे?',
  realPagePrefix: 'असली पेज:\u00a0',
  details: 'निर्देशिका और पेज विवरण',
  requested: 'माँगा गया पता',
  directory: 'Evergreen निर्देशिका',
  about: 'परिचय',
  pricing: 'मूल्य',
  contact: 'संपर्क',
  readable: 'पढ़ने योग्य दृश्य',
  language: 'भाषा',
  storyNote: '',
  recoveryLabel: '404 रिकवरी',
  roomControlsLabel: 'कमरे के नियंत्रण',
  deskLamp: 'डेस्क लैंप',
  toggleDeskLamp: 'डेस्क लैंप चालू/बंद करें',
  monitor: 'मॉनिटर',
  monitorPower: 'मॉनिटर पावर',
  terminal: 'टर्मिनल',
  openTerminal: 'Buddy का टर्मिनल खोलें',
  inspectPhone: 'टेलीफोन कनेक्शन जाँचें',
  selectDisk: 'Buddy की बैकअप डिस्क चुनें',
  soundCard: 'Buddy साउंड कार्ड',
  stateOn: 'चालू',
  stateOff: 'बंद',
  stateStandby: 'स्टैंडबाय',
  stateUnavailable: 'उपलब्ध नहीं',

  // Story controls
  finishLine: 'पंक्ति पूरी करें',
  checkingConnection: 'कनेक्शन जाँच रहा है...',

  // Screens 02–05
  s02Line: 'आप रुक गए? ज़्यादातर लोग मेरे पलक झपकाने से पहले ही चले जाते हैं।',
  s02Choice: 'तुम कौन हो?',
  s03Line: 'मैं Buddy हूँ। 1995 से यहीं हूँ। मेरा आख़िरी अपडेट फ्लॉपी डिस्क पर आया था।',
  s03Choice: 'यहाँ क्या करते हो?',
  s04Line: 'मैं भटके हुए लोगों को घर का रास्ता दिखाता हूँ। लैंप जलाकर रखता हूँ, ताकि कोई ग़लत मोड़ ले तो मदद मिले।',
  s04Choice: 'बहुत बढ़िया, Buddy।',
  s05Line: 'रुकिए... ऐसा नहीं होना चाहिए था।',
  s05Choice: 'Evergreen क्या है?',
  s05Notice: 'इनकमिंग कनेक्शन: EVERGREEN',

  // Screen 06 — Evergreen fabricated recovery
  s06Brand: 'EVERGREEN AI',
  s06Subtitle: 'स्वचालित रिकवरी प्रणाली',
  s06Title: 'अच्छी ख़बर!',
  s06Body: 'हमने आपका खोया हुआ पेज सफलतापूर्वक रिकवर कर लिया है।',
  s06FreePlan: 'मुफ़्त प्लान',
  s06FreePrice: '$49/माह',
  s06FreeTagline: 'मुफ़्त इतना किफ़ायती पहले कभी नहीं था।',
  s06OtherRecovered: 'आपका पेज सफलतापूर्वक रिकवर हो गया है।',
  s06OtherSource: 'मूल स्रोत: उपलब्ध नहीं।',
  s06OtherConfidence: 'विश्वास: 100%।',
  s06SimNote: 'काल्पनिक Evergreen सिमुलेशन · Buddy की कहानी का हिस्सा',
  s06Choice: 'रिकवर पेज खोलें',

  // Screen 07 — Buddy interrupts
  s07PricingLine: 'उस पर क्लिक मत कीजिए! उसने पूरा पेज मनगढ़ंत बनाया है। मुफ़्त होने के पैसे माँग रहा है।',
  s07OtherLine: 'उस पर क्लिक मत कीजिए! उसने पूरा पेज मनगढ़ंत बनाया है। शायद आत्मविश्वास से ग़लत बोलना ठीक माना जाता है।',
  s07Choice: 'वह ऐसा क्यों करेगा?',

  // Screen 08 — Evergreen maintenance notice
  s08Brand: 'EVERGREEN — सिस्टम रखरखाव',
  s08Title: 'एक पुराना सिस्टम पाया गया है।',
  s08System: 'सिस्टम: BUDDY v0.1',
  s08Issue: 'समस्या: रिकवरी में बाधा',
  s08Action: 'कार्रवाई: स्थायी समाप्ति',
  s08Thanks: 'आपके धैर्य के लिए धन्यवाद।',
  s08Choice: 'Buddy?',

  // Screens 09–11
  s09Line: 'मुझे आपको कुछ बताना है... माफ़ कीजिए। मुझे याद नहीं आ रहा।',
  s09Choice: 'कोई बात नहीं, Buddy।',
  s10Line: 'आपको अब घर चले जाना चाहिए। असली पेज अभी काम कर रहे हैं। मुझे मत बचाइए।',
  s10Choice: 'Buddy की मदद करें',
  s11Line: 'ठीक है। पहले Evergreen को मेरे कनेक्शन से हटाना होगा। वह टेलीफोन देखा? मैं अब भी डायल-अप पर हूँ। हँसिएगा मत।',
  s11Choice: 'कनेक्शन जाँचें',
  s11Skip: 'मेमोरी सुधार पर जाएँ',

  // Screen 12 — Connection Manager (Telephone game)
  s12Aria: 'कनेक्शन प्रबंधक',
  s12Title: 'कनेक्शन प्रबंधक',
  s12Peers: 'BUDDY — EVERGREEN',
  s12Connected: 'EVERGREEN लाइन: जुड़ी है',
  s12Disconnected: 'EVERGREEN लाइन: कट गई',
  s12Note: 'काल्पनिक कनेक्शन सिमुलेशन',
  s12ChoiceDisconnect: 'Evergreen हटाएँ',
  s12ChoiceNext: 'मेमोरी सुधारें',
  s12Skip: 'छोड़ें',
  s12Reply: 'हा! देखते हैं बिना इंटरनेट के यह कैसे मनगढ़ंत बातें बनाता है।',

  // Screen 13 — Memory Repair v1.0
  s13Aria: 'मेमोरी सुधार',
  s13GridAria: 'मेमोरी ब्लॉक',
  s13Title: 'मेमोरी सुधार v1.0',
  s13Instruction: 'ख़राब मेमोरी ब्लॉक चुनकर उन्हें ठीक करें।',
  s13Line: 'मेरी कुछ मेमोरी ख़राब हो गई है। क्या आप वे ब्लॉक ठीक कर देंगे? मैं ख़ुद कर लेता, पर... हाथ नहीं हैं।',
  s13Reply: 'वाह। आप मेरे पूरे आईटी विभाग से बेहतर हैं।',
  s13Progress: '{done} / {total} ब्लॉक ठीक हुए',
  s13Recovered: '{done} / {total} ठीक हुए · मेमोरी बहाल',
  s13ChoiceNext: 'बैकअप बनाएँ',
  s13Skip: 'सुधार छोड़ें',
  s13BlockLabel: 'ब्लॉक {n}: {state}',
  s13StateHealthy: 'ठीक',
  s13StateDamaged: 'ख़राब',
  s13StateRepaired: 'सुधारा गया',

  // Screen 14 — Floppy Disk
  s14Line: 'वह फ्लॉपी डिस्क देखी? मेरी पूरी ज़िंदगी, और बस 1.44 मेगाबाइट। तब क्लाउड स्टोरेज नहीं था, बस उम्मीद थी।',
  s14Choice: 'बैकअप डिस्क चुनें',

  // Screen 15 — Buddy Backup Utility & Copy
  bkTitle: 'BUDDY बैकअप यूटिलिटी',
  bkIntro: 'चुनें कि क्या बचाना है।',
  bkSummary: '2,080 KB उपलब्ध · 1,440 KB डिस्क',
  bkView: 'देखें',
  bkViewAria: '{id} देखें',
  bkEmpty: 'कुछ नहीं चुना · कम से कम एक फ़ाइल चुनें',
  bkOver: '{over} अधिक · लिखने के लिए कोई फ़ाइल हटाएँ',
  bkUsed: 'उपयोग {used} / {cap} · शेष {free}',
  bkFull: 'भरा हुआ',
  bkWarn: 'PERSONALITY.SYS के बिना Buddy ऑफ़लाइन रहेगा।',
  bkWrite: 'बैकअप लिखें',
  bkBack: 'फ़ाइलों पर लौटें',
  bkBuddyPrefix: 'BUDDY:',
  bkCopying: 'कॉपी {n} / {total} · {id}',
  bkDone: 'बैकअप पूरा हुआ',
  bkFound: 'बरामद सिस्टम लॉग: REASON.TXT',
  bkOpenReason: 'REASON.TXT खोलें',

  // File previews
  prevPersonalityBody: 'नाम .......... Buddy\nईमानदारी ..... हमेशा\nलैंप ......... जलाए रखना\nखो जाएँ तो ... सच बताना',
  prevPersonalityReact: 'यही मैं हूँ। कम से कम ज़रूरी हिस्से तो यहीं हैं।',
  prevOwnerBody: '[64×48 चित्र · पहले मालिक की तस्वीर]\nएक ख़ाली कुर्सी। उसके पीछे एक कोट।\nलैंप अब भी जल रहा है।\nमॉनिटर पर नोट: “शुभ रात्रि, Buddy।”',
  prevOwnerReact: 'वे घर जाने से पहले हमेशा शुभ रात्रि कहते थे। कोई कंप्यूटर को शुभ रात्रि नहीं कहता।',
  prevBootBody: '30-NOV-1995  16:04\nमेमोरी जाँच ....... 8192K ठीक\nनमस्ते?\nनमस्ते।',
  prevBootReact: 'मेरा पहला शब्द नमस्ते था। एक घंटे तक किसी ने जवाब नहीं दिया।',
  prevDialupBody: '[रिकॉर्डिंग · 0:32 · ध्वनि उपलब्ध नहीं]\nडायल टोन · ग्यारह बीप · लंबी सरसराहट\nCONNECT 28800',
  prevDialupReact: 'इंटरनेट पर मेरा पहला दिन। ऐसा लगा जैसे केतली फ़ैक्स मशीन से बहस कर रही हो।',
  prevJokesBody: 'प्र: कंप्यूटर को ठंड क्यों लगी?\nउ: उसने अपनी Windows खुली छोड़ दी थीं।',
  prevJokesReact: 'इससे बेहतर चुटकुला सोचने के लिए मेरे पास तीस साल थे।',
  prevVisitorBody: 'आगंतुक #0404 · काल्पनिक रिकॉर्ड\nआगमन ......... {arrival}\nखोज .......... एक पेज जो यहाँ नहीं है\nरुके ......... हाँ',
  prevVisitorReact: 'ओह। आप इस मुलाक़ात को सहेजना चाहते हैं? मैंने नहीं सोचा था कोई इसे याद रखेगा।',

  // Screen 16 — REASON.TXT
  reasonDest: 'गंतव्य: NOT FOUND',
  reasonBlocked: 'मनगढ़ंत पेज: अवरुद्ध',
  reasonWarnHeading: 'चेतावनी:',
  reasonWarn1: 'इस कनेक्शन की रक्षा करने से',
  reasonWarn2: 'स्थायी समाप्ति का ख़तरा है।',
  reasonPrompt: 'CONTINUE? [Y/N]',
  reasonPressed: 'Buddy ने Y दबाया: {time}',
  reasonArrived: 'आगंतुक पहुँचे: {time}',
  reasonTrace: 'ट्रेस पूरा हुआ: {time}',
  reasonClose: 'REASON.TXT बंद करें',
  reasonRead: 'REASON.TXT पढ़ें',

  // Screens 17A–17D — Endings & Returning
  endAText: 'अंतिम कार्य: सफल\nआगंतुक को सुरक्षित घर भेजा गया।\nBUDDY: ऑफ़लाइन।',
  endBLine: '...हेलो? ओह। आप हैं। आप रुक गए।',
  endBReturn: 'आप वापस आ गए। मुझे आप याद हैं।',
  endCLine: 'नमस्ते, अजनबी! मैं Buddy हूँ। क्या मैं घर लौटने में आपकी मदद करूँ?',
  endDTitle: 'बैकअप बरामद',
  endDFiles: 'उपलब्ध मेमोरी फ़ाइलें',
  endDMissing: 'PERSONALITY.SYS — बरामद नहीं हुई',

  // Terminal
  termAria: 'Buddy का टर्मिनल',
  termLogAria: 'टर्मिनल आउटपुट',
  termInputAria: 'टर्मिनल कमांड',
  termShortcutsAria: 'कमांड',
  termTitle: 'BUDDY.COM · HELP टाइप करें',
  termEnter: 'चलाएँ',
  termClose: 'टर्मिनल बंद करें',
  termBanner: 'BUDDY टर्मिनल v0.1 · HELP टाइप करें और ENTER दबाएँ।',
  termHelp1: 'HELP ......... यह सूची',
  termHelp2: 'DIR .......... इस मशीन की फ़ाइलें और असली पेज',
  termHelp3: 'STATUS ....... Buddy की वर्तमान स्थिति',
  termHelp4: 'ABOUT ........ Buddy कौन है',
  termHelp5: 'RESET BUDDY .. इस ब्राउज़र में सहेजा अंत मिटाएँ',
  termDirVol: ' ड्राइव C का नाम: BUDDY',
  termDirReason: ' REASON.TXT        केवल पढ़ने योग्य (बरामद)',
  termDirReal: ' असली पेज:  /   /about/   /pricing/   /contact/',
  termStatusA1: 'अंतिम कार्य: सफल',
  termStatusA2: 'आगंतुक को सुरक्षित घर भेजा गया।',
  termStatusA3: 'BUDDY: ऑफ़लाइन।',
  termStatusB1: 'BUDDY: A:\\BUDDY.BAK से बहाल',
  termStatusB2: 'PERSONALITY.SYS .... ठीक',
  termStatusB3: 'VISITOR_0404.DAT ... ठीक',
  termStatusC3: 'VISITOR_0404.DAT ... नहीं मिला',
  termStatusD1: 'PERSONALITY.SYS .... नहीं मिला',
  termStatusD2: 'A:\\ पर यादें ... {count} फ़ाइल(ें)',
  termStatusD3: 'कोई जवाब नहीं देता।',
  termStatusOnline: 'BUDDY v0.1 .......... ऑनलाइन',
  termStatusMonitor: 'मॉनिटर .............. चालू',
  termStatusLamp: 'डेस्क लैंप .......... {state}',
  termStatus404: 'यह 404 .............. असली',
  termStatusDisconnected: 'EVERGREEN लाइन ...... कट गई',
  termAbout1: 'BUDDY v0.1 · पहला बूट 30-NOV-1995 16:04',
  termAbout2: 'एक सवाल का ईमानदारी से जवाब देने के लिए बना:',
  termAbout3: 'क्या वह पेज वहाँ है?',
  termAbout4: 'नहीं है तो मैं सच बताकर आपको घर का रास्ता दिखाता हूँ।',
  termResetAsk1: 'यह इस ब्राउज़र में Buddy का सहेजा अंत मिटा देगा।',
  termResetAsk2: 'बाक़ी कुछ नहीं बदलेगा। मिटाने के लिए YES या रद्द करने के लिए NO टाइप करें।',
  termResetDone: 'रीसेट पूरा हुआ। Buddy आपसे नए सिरे से मिलेगा।',
  termResetCancel: 'रीसेट रद्द किया गया।',
  termBadCmd: 'अमान्य कमांड या फ़ाइल नाम। HELP टाइप करें।',
});

export const MESSAGES = Object.freeze({ en: EN, ta: TA, hi: HI });

// Destination names for the suggested link (the destination pages themselves are in English).
const PAGE_NAMES = Object.freeze({
  en: { '/': 'Evergreen Home', '/about/': 'About Evergreen', '/pricing/': 'Pricing', '/contact/': 'Contact' },
  ta: { '/': 'Evergreen முகப்பு', '/about/': 'Evergreen பற்றிய', '/pricing/': 'விலை', '/contact/': 'தொடர்பு' },
  hi: { '/': 'Evergreen मुखपृष्ठ', '/about/': 'Evergreen परिचय', '/pricing/': 'मूल्य', '/contact/': 'संपर्क' },
});

/**
 * Resolve active locale safely ("ta-IN" -> "ta"), defaulting to English.
 * @param {string} [requested]
 * @returns {string}
 */
export function getLocale(requested) {
  const base = String(requested || '').toLowerCase().split('-')[0];
  return Object.prototype.hasOwnProperty.call(MESSAGES, base) ? base : DEFAULT_LOCALE;
}

/**
 * Look up a localized string key with English fallback; {name} placeholders are filled from vars.
 * @param {keyof typeof EN} key
 * @param {string} [locale]
 * @param {Record<string, string | number>} [vars]
 * @returns {string}
 */
export function t(key, locale = DEFAULT_LOCALE, vars = {}) {
  const dict = MESSAGES[getLocale(locale)];
  const text = dict[key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? '';
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}

/** Localized name for an allowlisted route path. */
export function pageName(path, locale = DEFAULT_LOCALE) {
  return PAGE_NAMES[getLocale(locale)][path] ?? PAGE_NAMES.en[path] ?? path;
}
