Aviation Preflight Pro — Full Remake

How to run:
1. Unzip this folder.
2. Open index.html in Chrome/Edge/Safari.
3. To host: go to netlify.com/drop and drag the unzipped folder onto the page.
4. After hosting, open the link on your phone and Add to Home Screen.

Tabs included:
- Dashboard with Preflight section and ForeFlight CSV import
- IMSAFE with illness days, stress hours, alcohol hours, sleep debt, and GO/CAUTION/NO-GO logic
- NWKRAFT with AviationWeather.gov link and notes under each section
- Logbook with total time, SEL, MEL, turbine, PIC, solo, SIC, XC, instrument, simulated instrument, simulator, night, dual received/given, day/night landings
- Currency with airport dropdown, approach type, multiple approaches, and current/expiring/not current status
- Nav Log with automatic wind, leg time, fuel to leg, and fuel remaining calculations
- E6B calculator with weather, preflight, and in-flight calculations
- Data backup/export/import

ForeFlight Import:
Export CSV from ForeFlight and upload on the Dashboard tab. Common column names are mapped automatically.

Airport dropdown:
This app includes a large built-in list of common U.S. airports plus Custom/Other. A truly complete FAA airport database can be added later from a CSV database.

Important:
This is for training and personal risk management only. Always comply with FARs, POH/AFM, official weather briefings, instructor/company SOPs, and good aeronautical decision making.


Performance Warnings:
- Enter runway available, POH takeoff/landing distance, and safety buffer.
- Green/OK means buffered required distance fits with margin.
- Yellow/CAUTION means it fits but margin is tight.
- Red/NO-GO means buffered required distance exceeds runway available.
- Use POH/AFM performance charts for the actual values. This app does not replace aircraft performance charts.

All-Upgrades Added:
- One-Tap Preflight Mode guided workflow.
- Hard stop alerts and risk acknowledgment.
- Auto weather pull using AviationWeather.gov METAR/TAF JSON endpoints.
- Pilot Brain recommendations from weather, fuel, and performance flags.
- Fuel Reality Check with VFR/IFR reserve logic.
- Fatigue/IMSAFE trend tracking.
- Log This Flight button from Nav Log.
- Location capture for preflight context.
- Performance enhancer for weight, field elevation, and OAT.
- Mission Mode / rotation tracker.


Eating Update:
- IMSAFE Emotion was changed to Eating.
- Hours since last eaten:
  - More than 4 hours = CAUTION.
  - More than 6 hours = NO-GO with “go get a snack.”

Location + Button Full Fix:
- Start Preflight now has working guided steps.
- Fetch Weather now works through the NWS latest station observation endpoint.
- Location button now requests GPS and finds the nearest observation station through the NWS API, then displays the latest raw METAR/observation when available.
- GPS usually requires HTTPS. Host on Netlify for best results.

Ops Update:
- Added previous/next arrows on each tab.
- Illness now uses days from being sick: <=2 days caution, >=3 days go.
- Added FAA NAS Status link, UTC check time stamp, and ATC checkboxes.
- Changed Alternates to Alternate/Airspace.
- Added dedicated Performance tab with automatic pressure altitude, density altitude, adjusted distances, and runway warnings.
- Currency airport entry now supports typing/search via datalist; date input opens native calendar picker.
- E6B calculations now write into inline readonly boxes; added barometric pressure/altimeter inputs.
- Mission includes sun-angle calculator, slider, SunCalc.org link, and GPS location autofill when available.
- Added printable operations preflight sheet.

Cockpit UI Update:
- Header now shows GPS location label, UTC time, local military time, and regular local time.
- Enter key moves to the next field; at the end of a tab it advances to the next section.
- Performance tab now appears before NWKRAFT.
- Takeoff/landing data removed from NWKRAFT and replaced by auto-filled performance summary notes.
- GPS autofills mission sun angle latitude/longitude; sun angle shows current calculated elevation.
- Saved section snapshots are collected in the Data tab.
- Added clear buttons on each tab/section for easy erasing without clearing all app data.

SunCalc/Location Fix:
- Header now has a Refresh Location button and attempts NWS point lookup for city/state.
- GPS requires HTTPS in many browsers; host on Netlify and allow location.
- UTC slider now updates selected UTC hour, sun altitude, sun azimuth, current actual sun angle, and sun status.
- Sun angle uses SunCalc-style solar position calculations.

Slider Fix:
- UTC sun slider now listens to input, change, mouseup, touchend, and keyup events.
- Added Recalculate Sun Angle button as a fallback.
- Slider hour output updates immediately while dragging.

Merged Clock v5:
- Clock is embedded directly into index.html.
- Look for the green “Merged Clock v5” badge.
- clock-test.html is included for testing.
- Upload the folder containing index.html directly to Netlify.
