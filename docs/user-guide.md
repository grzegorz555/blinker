---
type: Guide
title: Blinker user guide
description: How to use Blinker day to day, for caregivers and the author; what each tab does, the signals, the first setup and what to do when something goes wrong.
tags: [guide, product]
status: stable
generated:
  by: agent:claude-opus-5-5
  at: 2026-11-21
---

# What Blinker does

Blinker takes over the partner's role at a paper letter board. The phone or tablet watches the face of the person
using it, counts the signals, picks the column and then the row, and says the chosen letter aloud. Letters build a
sentence, which Blinker reads aloud when asked to. Everything happens on the device: no account, no internet needed
after the first visit, and no picture of the face is ever sent or kept.

> Blinker is not a medical device. Keep the paper board within reach as a fallback.

# First setup (once per device)

1. Open Blinker in the browser on the phone or tablet that will be used for talking (the address is in the
   [README](../README.md)).
2. Add it to the home screen ("Add to Home screen" / "Install app"). From then on it opens like an app and works
   offline. Data stays with that browser on that device: a different browser or address starts empty.
3. Ustawienia (Settings) → Głos (Voice): press "Posłuchaj" (Listen). If Blinker says there is no Polish voice on the
   device, install one in the system speech settings.
4. On the first visit Liczenie (Counting) asks for the camera ("Sterowanie kamerą w Liczeniu" (Camera control in
   Counting) is on by default): allow it. If you refuse, the signal buttons still work and the camera can be allowed
   later in the browser's site settings.
5. Kalibracja (Calibration): go through the steps once together, at a comfortable pace (about 2 minutes), then
   "Zapisz kalibrację" (Save the calibration). Until then Blinker uses default thresholds and shows a hint to
   calibrate.
6. Put the device on a stand, facing the face as for talking, with the face well lit.

# The signals

| Signal | What the person does | In Liczenie (Counting) |
| --- | --- | --- |
| Blink | A strong, deliberate blink (ordinary blinks are ignored) | +1 to the number |
| Hand | A quick turn of the head to the left or the right hand and straight back | +5 to the number |
| Nod | Head down and up | Without a number: a space between words; a second nod after the space asks "Przeczytać na głos?" (Read it aloud?), and a third reads |
| Shake | Head left and right | Undo: removes the last letter; while counting, the number starts again from 1 |

Left and right are always the person's own. A pause after the blinks takes the column; a pause after the row adds the
letter, and only that letter is said. Blinking again starts the next letter. After reading aloud Blinker asks "Nowe
zdanie?" (New sentence?): a nod clears the sentence, a shake keeps it. A short tone confirms each signal the camera
saw. A rising three-note chime means the column is taken: the row can be given now.

# The tabs

| Tab | What it is for |
| --- | --- |
| **Liczenie (Counting)** | The main screen: the board, the sentence in big letters above it, a short status line with the prompt and the count. The chip at the top says whether the camera sees the face. "Kamera" (Camera) turns the camera off and on by hand, "Pauza" (Pause) stops counting. Buttons below the board: "Cofnij literę" (Undo letter), "Spacja" (Space), "Wyczyść" (Clear, asks first), "Przeczytaj" (Read aloud). A tap on a letter adds it at once. |
| **Zdania (Sentences)** | Every sentence read aloud, grouped by day. "Powiedz jeszcze raz" (Say again) repeats one; you can delete one or all. The history can be turned off in the settings. "Ulubione zwroty" (Favorite phrases): frequent phrases, typed or added from the history with the star; move them with "W górę" (Up) and "W dół" (Down). |
| **Tablice (Boards)** | The built-in board, or a board imported from a `.json` file (checked on the device; errors are shown in text). Preview and delete. |
| **Kalibracja (Calibration)** | A step-by-step wizard that learns the signals: at rest, strong blinks, the left hand, a nod, a shake, the right hand. Each step is said aloud and shows "Wykryto n z k" (Detected n of k). Only numbers are saved, never a picture. |
| **Ustawienia (Settings)** | The pause before the next step, the nod confirmation, the chime before the row, spoken questions, signal buttons and keyboard shortcuts, hints, speech rate and voice, the camera (on or off, preview, a tone per signal, front or rear), language and theme, "Ulubione zwroty" (Favorite phrases, off by default), the sentence history, "Kopia w pliku" (Backup file), and "Usuń wszystkie dane" (Delete all data). Diagnostyka (Diagnostics) is linked from here. |
| **Diagnostyka (Diagnostics)** | For checking and tuning: live eye values and head angles, frames per second, the signals Blinker detects. "Kopiuj wyniki" (Copy the results) copies a text summary (numbers only). |
| **Info (O Blinkerze, About Blinker)** | The last tab: what Blinker is for, how counting works (the column, then the row), the five signals and privacy, with links to Kalibracja (Calibration) and Ustawienia (Settings). |

On a phone the tabs are at the bottom; on a wider screen they are on the left. The current tab has a filled icon and a bold label.

After an operation (an imported board, a deleted sentence, a saved backup) a short message at the bottom confirms
it for 5 seconds. After deleting one sentence or one board it offers "Cofnij" (Undo) for 8 seconds. A bar along its
bottom edge shows the time left; touching or focusing the message stops it, and the message stays until you let go.
✕ closes it at once. Errors stay on the page under the button until you try again.

# Favorite phrases

Off by default. Add frequent phrases in Zdania (Sentences), then turn on "Podpowiadaj ulubione zwroty" (Suggest
favorite phrases) in Ustawienia (Settings). When the letters spelled from the start of a sentence fit exactly one
phrase (two letters at least), Blinker waits for "Pauza przed podpowiedzią" (Pause before a suggestion, 2.5 s), then
asks it aloud and shows it above the board: "Zmień pozycję?" (Change my position?).

- A nod takes the whole phrase, and Blinker asks "Przeczytać na głos?" (Read it aloud?). A shake there keeps the
  phrase to add to it; one more shake brings back the letters.
- A shake refuses the phrase: the letters stay, and that phrase is not offered again in this sentence.
- A blink goes on spelling. A tap on the phrase above the board takes it, like a nod.

# When something goes wrong

| Problem | What to do |
| --- | --- |
| "Brak twarzy" (No face) | Move the stand so the whole face is in view; add light from the front; avoid a bright window behind the person. |
| It misses blinks or counts extra | Run Kalibracja (Calibration) again in the usual light. Check the levels in Diagnostyka (Diagnostics). |
| No sound | Check the volume and the silent switch; Ustawienia (Settings) → "Posłuchaj" (Listen). |
| The camera does not start | "Bez zgody" (No permission): tap it for help. If the browser can ask again, press "Spróbuj ponownie" (Try again) and choose "Zezwól" (Allow). If it blocks the camera, follow the steps on this device; the camera starts by itself once allowed, otherwise reload the page (in the installed app: close Blinker and open it again). Otherwise close other apps that use the camera; "Kamera" (Camera) in Liczenie (Counting) starts it again. |
| A wrong letter | A shake removes it; "Cofnij literę" (Undo letter) does the same by tap. Nothing is said aloud without a confirmation. |
| Start over on this device | Ustawienia (Settings) → "Usuń wszystkie dane" (Delete all data), after a confirmation. |
| A new device, or the browser data was cleared | On the old device: Ustawienia (Settings) → "Zapisz kopię" (Save a backup). On the new one: "Wczytaj kopię" (Restore a backup) with that file. Save a backup after each calibration. |

The camera is used only while Blinker is on screen: it stops when you switch apps or lock the screen and starts again
when you come back.

# Privacy

Camera frames are analysed on the device and never leave it. Settings, boards, the calibration (numbers only) and
the sentence history are kept only in this browser on this device. A backup file ("Zapisz kopię" (Save a backup))
holds the calibration, and the sentences only when "Dołącz historię zdań" (Include the sentence history) is ticked;
keep it to yourself. See [security conventions](conventions/security.md).
