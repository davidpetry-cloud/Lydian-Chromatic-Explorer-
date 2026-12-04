# A gentler drone: short design

Approved by David on 2026-12-04 ("yes, build it"), options 1, 2 and 3 of the
list in conversation. Why: "the drone can be annoying for users … make sure
users don't get frightened by the drone staying on".

1. **Soft start.** A held drone fades in over 1 s (`DRONE_FADE_IN`) instead
   of the organ's 0.02 s attack.
   - The pad keeps its own 1.5 s swell (the longer of the two wins).
   - Piano and bass drones are struck and die away, so they keep their
     natural attack.
   - In a lead, only the first chord's drone fades in; later chords change
     at the bar line as now. *My call:* a fade at every chord would blur
     the change.
2. **"Hold the drone underneath" is off by default.** Ticking it is
   remembered (`lce.holdDrone`, via `prefs.js`). The Drone button still
   plays a drone by itself.
3. **Stop is always reachable.**
   - While anything plays (any view, any owner), a bar pinned to the bottom
     of the screen shows "Playing: …" and a Stop button. It hides when the
     sound stops, and the page gets bottom padding while it shows.
   - **Esc** stops all sound anywhere in the app.
   - The Stop buttons carry `aria-keyshortcuts="Escape"`, and the bar says
     "Esc also stops".

All existing protections stay: Stop after, the 20-minute idle stop, the
hidden-tab stop and the volume control. CLAUDE.md applies: no inline code
or styles, tokens only, storage via `prefs.js`, WCAG 2.2 AA (320 px
reflow, focus visible, nothing covered).

**Added the same day (David):** the synth pad is now the default drone
sound, instead of the organ: it swells in over 1.5 s, which is gentler
still. A saved choice still wins.

**Also the same day (David):** "Stop after" defaults to **2 bars**, not 8
(about 5 s at the default tempo). 4, 6, 8 bars and "until Stop" remain, and
a saved choice still wins.

**Decided after #25 (David):** the soft start is for a press from silence
only. A restart while something plays (a chord change, a MIDI chord, a new
setting) comes straight back without a dip.
