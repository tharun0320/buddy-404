# SOUND-DESIGN.md — Stage 5.3 Hybrid Hardware Audio & Disclosure

**Project:** 404: NOT FOUND  
**Controller:** [`site/assets/js/audio.js`](../site/assets/js/audio.js) (single `AudioContext`, silent by default, zero preloads before explicit opt-in)  
**Asset Directory:** `site/assets/audio/` (`18` mono MP3 files, `78,994 bytes` / `77.1 KiB` total)

---

## 1. Creative Direction & Architecture

Buddy's audio uses a **hybrid single-controller design**:

- **Recorded third-party CC0 hardware samples** for tactile, warm 1995 physical interactions (Cherry keyboard keystrokes, Amiga 600 3.5" floppy drive, mechanical lamp and power switches, telephone clicks, CRT static, and electronic device ambience).
- **Original Web Audio synthesis** retained for Buddy's warm restoration/startup/memory confirmation tones and Evergreen's clean, artificial sine-wave notifications — plus automatic synthesized fallback if any recording is still loading or unavailable.
- **Intentional silence** for `REASON.TXT` (Screen 16), Ending A (`17A`), and Ending D (`17D`).

### Performance & Loading Rules

- **Sound OFF by default:** No `AudioContext` is constructed and **0 bytes** of audio are fetched on initial load or when clicking *Stay with Buddy*.
- **Lazy, deduplicated decoding:** Only explicit activation of **Buddy Sound Card** creates the single `AudioContext` and lazily decodes `12` core samples (`42,272 B` / `41.3 KiB`). Scene-specific samples (`crt-static`, telephone, floppy) preload lazily as the visitor approaches those scenes. Each URL is fetched and decoded at most once per session.
- **Immediate mute & replay reset:** Turning Buddy Sound Card off immediately stops all active sources and ambience without fade and suspends the `AudioContext`. Replay and `?fresh` return to silent OFF defaults.

---

## 2. Recorded Audio Inventory & Licensing

All 18 production audio files are derived from directly downloadable **CC0 1.0 Universal** (`https://creativecommons.org/publicdomain/zero/1.0/`) recordings on OpenGameArt.org. Creators are credited voluntarily below. All files were processed locally via headless Microsoft Edge `OfflineAudioContext` and pure-JS `lamejs` into mono 44.1 kHz 96 kbps MP3 with DC-offset removal, trimmed silence, short fades, and peak normalization (zero clipping).

| Production file | Size | Original asset title | Creator | Exact source URL | License | Original file name | Modifications | Usage in project |
| :--- | ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `key-01.mp3` | 2,194 B | Keyboard Soundpack #1 [Typing and Single Keystrokes] | unicaegames | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes | CC0 1.0 | `Single Keys/keypress-002.wav` | Trimmed `0.032–0.165s`, 3ms/15ms fades, DC removed, peak normalized (`-3.5 dB`), mono 96kbps MP3 | Natural Buddy dialogue typing & terminal keystroke variation 1 |
| `key-02.mp3` | 2,194 B | Keyboard Soundpack #1 [Typing and Single Keystrokes] | unicaegames | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes | CC0 1.0 | `Single Keys/keypress-003.wav` | Trimmed `0.008–0.140s`, 3ms/15ms fades, DC removed, peak normalized (`-4.3 dB`), mono 96kbps MP3 | Natural Buddy dialogue typing & terminal keystroke variation 2 |
| `key-03.mp3` | 2,194 B | Keyboard Soundpack #1 [Typing and Single Keystrokes] | unicaegames | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes | CC0 1.0 | `Single Keys/keypress-005.wav` | Trimmed `0.020–0.160s`, 3ms/15ms fades, DC removed, peak normalized (`-3.5 dB`), mono 96kbps MP3 | Natural Buddy dialogue typing & terminal keystroke variation 3 |
| `key-04.mp3` | 1,881 B | Keyboard Soundpack #1 [Typing and Single Keystrokes] | unicaegames | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes | CC0 1.0 | `Single Keys/keypress-007.wav` | Trimmed `0.000–0.125s`, 3ms/15ms fades, DC removed, peak normalized (`-4.4 dB`), mono 96kbps MP3 | Natural Buddy dialogue typing & terminal keystroke variation 4 |
| `key-05.mp3` | 2,194 B | Keyboard Soundpack #1 [Typing and Single Keystrokes] | unicaegames | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes | CC0 1.0 | `Single Keys/keypress-011.wav` | Trimmed `0.040–0.180s`, 3ms/15ms fades, DC removed, peak normalized (`-2.8 dB`), mono 96kbps MP3 | Natural Buddy dialogue typing & terminal keystroke variation 5 (also lower-pitched for Backspace) |
| `enter.mp3` | 2,508 B | Keyboard Soundpack #1 [Typing and Single Keystrokes] | unicaegames | https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes | CC0 1.0 | `Single Keys/keypress-001.wav` | Trimmed `0.030–0.195s`, 3ms/20ms fades, DC removed, peak normalized (`-8.2 dB`), mono 96kbps MP3 | Heavier terminal `Enter` command confirmation |
| `mechanical-click.mp3` | 1,254 B | Click sounds(6) | pauliuw | https://opengameart.org/content/click-sounds6 | CC0 1.0 | `click_sound_4.mp3` | Trimmed `0.018–0.072s`, 2ms/10ms fades, DC removed, peak normalized (`-3.3 dB`), mono 96kbps MP3 | Terminal shortcut button click |
| `lamp-on.mp3` | 1,567 B | Light Switch Turn On And Off SFX | FunnyDude | https://opengameart.org/content/light-switch-turn-on-and-off-sfx-0 | CC0 1.0 | `light_switch_turn_on_0.mp3` | Trimmed `0.082–0.170s`, 2ms/15ms fades, clipping removed (`+0.3 dB` -> `-3.0 dB`), mono 96kbps MP3 | Desk lamp switched ON |
| `lamp-off.mp3` | 1,881 B | Light Switch Turn On And Off SFX | FunnyDude | https://opengameart.org/content/light-switch-turn-on-and-off-sfx-0 | CC0 1.0 | `light_switch_turn_off_0.mp3` | Trimmed `0.082–0.190s`, 2ms/15ms fades, DC removed, peak normalized (`-4.1 dB`), mono 96kbps MP3 | Desk lamp switched OFF |
| `crt-on.mp3` | 4,702 B | SFX - Circuit breaker | CleytonKauffman | https://opengameart.org/content/sfx-circuit-breaker | CC0 1.0 | `Circuit Breaker.ogg` | Trimmed `0.000–0.340s`, 3ms/35ms fades, downmixed to mono, normalized (`-2.8 dB`), 96kbps MP3 | Monitor power ON mechanical switch (paired with subtle synth warm-up) |
| `crt-off.mp3` | 3,135 B | Click sounds(6) | pauliuw | https://opengameart.org/content/click-sounds6 | CC0 1.0 | `click_sound_1.mp3` | Trimmed `0.018–0.235s`, 2ms/30ms fades, DC removed, peak normalized (`-3.0 dB`), mono 96kbps MP3 | Monitor standby/OFF switch (paired with subtle synth discharge) |
| `telephone-pickup.mp3` | 2,194 B | Click sounds(6) | pauliuw | https://opengameart.org/content/click-sounds6 | CC0 1.0 | `click_sound_2.mp3` | Trimmed `0.018–0.165s`, 2ms/20ms fades, DC removed, peak normalized (`-2.7 dB`), mono 96kbps MP3 | Entering Screen 12 Connection Manager (telephone pickup/click) |
| `telephone-disconnect.mp3` | 4,389 B | Equipment Click | LFA | https://opengameart.org/content/equipment-click | CC0 1.0 | `equipmentclick.wav` | Trimmed `0.540–0.860s`, 3ms/35ms fades, DC removed, peak normalized (`-2.8 dB`), mono 96kbps MP3 | Disconnecting Evergreen line on Screen 12 (paired with restrained line-release tone) |
| `floppy-select.mp3` | 3,448 B | Amiga 600 floppy drive sounds | asie | https://opengameart.org/content/amiga-600-floppy-drive-sounds | CC0 1.0 | `floppy_insert.ogg` | Trimmed `0.078–0.330s`, 4ms/25ms fades, DC removed, peak normalized (`-3.0 dB`), mono 96kbps MP3 | Selecting Buddy's backup floppy disk (Screen 14 -> 15) |
| `floppy-write.mp3` | 14,420 B | Amiga 600 floppy drive sounds | asie | https://opengameart.org/content/amiga-600-floppy-drive-sounds | CC0 1.0 | `floppy_access6.ogg` | Trimmed `0.080–1.240s`, 10ms/40ms fades, DC removed, peak normalized (`-2.4 dB`), mono 96kbps MP3 | Diskette drive head-seek during Screen 15 backup copying |
| `floppy-done.mp3` | 4,702 B | Amiga 600 floppy drive sounds | asie | https://opengameart.org/content/amiga-600-floppy-drive-sounds | CC0 1.0 | `floppy_eject.ogg` | Trimmed `0.018–0.365s`, 4ms/30ms fades, DC removed, peak normalized (`-3.2 dB`), mono 96kbps MP3 | Mechanical completion click when backup finishes |
| `crt-static.mp3` | 5,956 B | Static | xhunterko | https://opengameart.org/content/static | CC0 1.0 | `ScatterNoise1.mp3` | Trimmed `0.500–0.960s`, 350Hz HPF + 5.2kHz LPF, 15ms/80ms fades, normalized (`-4.6 dB`), mono 96kbps MP3 | Short CRT static burst during Evergreen interruption (Screen 05) and corruption (Screen 08) |
| `computer-hum.mp3` | 18,181 B | Electronic device loop | qubodup | https://opengameart.org/content/electronic-device-loop | CC0 1.0 | `qubodup-edev.flac` | 620Hz LPF, 0.25s seamless wrap crossfade, DC removed, normalized (`-5.6 dB`), mono 96kbps MP3 | Quiet looped 1995 computer room ambience |

### Note on Freesound Candidate Sources

The brief's seven Freesound candidates (all verified CC0 on their public pages) require Freesound account authentication for original-file downloads and were therefore **not** bypassed or scraped:

- Computer ambience: https://freesound.org/people/dav0r/sounds/381258/ (`d0 gentle Computer hum with hard drive access` by `dav0r`, CC0)
- Atari STE diskette drive: https://freesound.org/people/607freesound/sounds/550458/ (`Internal diskette drive reading` by `607freesound`, CC0)
- Rotary telephone pickup/hang-up: https://freesound.org/people/cookies%2Bpolicy/sounds/556491/ (`Rotary Phone Pick up and Hang up` by `cookies+policy`, CC0)
- Analog CRT static: https://freesound.org/people/grcekh/sounds/546047/ (`Analog CRT TV Electronic Static Noise` by `grcekh`, CC0)
- Mechanical light switch: https://freesound.org/people/qubodup/sounds/183994/ (`Light Switch On Off.flac` by `qubodup`, CC0)
- Power switch on: https://freesound.org/people/cookies%2Bpolicy/sounds/556627/ (`Power Switch On` by `cookies+policy`, CC0)
- Power switch off: https://freesound.org/people/cookies%2Bpolicy/sounds/556626/ (`Power Switch Off` by `cookies+policy`, CC0)

Directly downloadable CC0 hardware recordings from OpenGameArt.org fill every role cleanly today; if the owner later downloads any of the Freesound files with their own account, they can drop in as direct replacements for the corresponding `site/assets/audio/*.mp3` files.

---

## 3. Original Synthesized Cues vs. Recorded Samples

| Cue / Context | Source Type | Behaviour |
| :--- | :--- | :--- |
| Dialogue typing (`02`–`05`, `07`, `09`–`14`, `17B`, `17C`) | **Recorded** (`key-01..05.mp3`, synth fallback) | Grapheme-cluster-paced (`Intl.Segmenter`), ~6.6–8.5 keys/sec max, pitch `0.94–1.07×`, pauses on punctuation, silent under `prefers-reduced-motion`, stops immediately on line completion, language switch, scene change, or mute. |
| Terminal typing (`#terminal-input`) | **Recorded** (`key-01..05.mp3`, `enter.mp3`, `mechanical-click.mp3`) | Scoped to terminal input only; ignores `e.repeat` and paste bursts; Enter plays heavier `enter.mp3`; Backspace plays softer lower-pitched keystroke. |
| Room ambience | **Recorded** (`computer-hum.mp3`, synth fallback) | Warm 950 Hz low-passed seamless loop; full level (`1.0`) in Buddy scenes, lowered to `0.25` during Evergreen takeover (`06`, `08`) and `0.35` on weak signal (`09`), off on `REASON.TXT` and Endings A/D. |
| Monitor power ON / OFF | **Hybrid** (`crt-on.mp3` / `crt-off.mp3` + subtle synth sweep) | Mechanical switch click plus restrained CRT warm-up / discharge tone. |
| Desk lamp ON / OFF | **Recorded** (`lamp-on.mp3` / `lamp-off.mp3`) | Synchronized to actual lamp state. |
| Evergreen notification (`05`, `06`) | **Original synthesis** (two clean sines: `880 Hz` -> `1318.5 Hz`) | Deliberately sterile and artificial in contrast with Buddy's warm mechanical world. |
| Interruption & Corruption (`05`, `08`) | **Hybrid** (`crt-static.mp3` + restrained low sweep on `08`) | Brief, non-startling CRT static burst. |
| Telephone game (`12`) | **Hybrid** (`telephone-pickup.mp3`, `telephone-disconnect.mp3` + line-release tone) | Distinct pickup click on entry and disconnect clunk when severing Evergreen's line. |
| Memory repair (`13`) | **Original synthesis** (`memory-repair` 2-note chime, `memory-complete` 3-note chime) | Plays only on damaged blocks (blocks 1–5 -> repair tone, 6th -> completion tone); healthy and repeated repaired clicks are silent. |
| Floppy backup (`15`) | **Recorded** (`floppy-select.mp3`, `floppy-write.mp3`, `floppy-done.mp3`) | Authentic Amiga 600 insertion, head-seek motor timed to existing copy steps, and completion click when copying finishes. |
| `REASON.TXT` (`16`) | **Complete silence** | Ambience off, `activeSources: 0`, all cues suppressed. |
| Endings A (`17A`) & D (`17D`) | **Complete silence** | Ambience off, `activeSources: 0`. |
| Ending B (`17B`) | **Original synthesis** (`restore`, warm 4-note triangle arpeggio) | Restored morning warmth. |
| Ending C (`17C`) | **Original synthesis** (`startup`, neutral 2-note triangle chime) | Clean fresh boot as a stranger. |

---

## 4. Listening Review Status

- **Automated & technical verification completed:** All 18 MP3 files verified clean (zero clipping, decoded peak `-2.4` to `-8.2 dBFS`), decoded cleanly in headless Edge and Firefox, graceful fallback in WebKit, and full automated regression suite passing.
- **Human listening review:** **Pending.** Automated headless testing cannot substitute for subjective speaker and headphone listening checks (balance, harshness, ambience warmth, and emotional pacing).
