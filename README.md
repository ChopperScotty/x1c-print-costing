# X1 Carbon print costing

A one-page calculator that works out what a 3D print costs on a Bambu Lab X1 Carbon:
filament, electricity, machine use, failed-print allowance, hands-on time and extras,
with sell prices at 10%, 15% and 20% markup.

- `index.html` is the whole app. It is the file that gets served.
- `src/` holds the parts it is built from. After editing them, run `node src/build.js`
  and copy `src/X1-Carbon-print-costing.html` over `index.html`. The build also checks the maths
  and exits non-zero if a check fails.

Rates, filament prices and the print log are stored in the browser on each device.
Nothing is sent anywhere.

## Put it on an iPad or iPhone

Open the page address in Safari, tap Share, then Add to Home Screen.
