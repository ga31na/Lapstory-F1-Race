# Lapstory

Lapstory is a browser based motorsport replay and telemetry interface. It brings race playback, driver timing, track position, race events, and lap analysis into one responsive dashboard. The application, interaction logic, and schematic graphics are purpose-built for this project.

## Start the app

1. Download and extract the project folder.
2. Open `index.html` in a modern browser.
3. Start using the replay; no account, installation, build step, or API key is required.

You can also serve the folder with a static web server. There is no backend or JavaScript package dependency.

## Features

- **Race replay:** animated car markers on a custom schematic circuit, with play/pause, seek, five-second skip, and 0.5×–16× playback speed.
- **Driver timing:** select a driver from the timing board or circuit; sort the table by position, gap, or speed.
- **On-board telemetry:** switch between speed, throttle, and brake traces. The chart cursor follows the selected driver's lap position.
- **Qualifying analysis:** choose a driver and lap, inspect speed/gear/throttle/brake traces, compare laps, and follow progress on the circuit diagram.
- **Race control:** view simulated incidents, flags, safety-car activity, weather, and track conditions.
- **Settings:** show or hide driver tags and the schematic DRS marker.
- **Responsive layout:** dashboard adapts to desktop and mobile screens.

## Using the controls

### Race view

- Click **Play/Pause** to start or stop the replay.
- Drag the replay timeline to seek.
- Use the back/forward controls to move five simulated seconds.
- Choose a playback speed from the speed menu. When a running replay reaches the end, it starts over.
- Select a driver in the timing board or on the map to update the active driver and telemetry.
- Open the timing menu to sort by position, gap, or speed.
- Choose **Speed**, **Throttle**, or **Brake** above the on-board chart.
- Open settings to toggle driver labels or the DRS marker.

### Qualifying view

- Use the mode tabs to open qualifying.
- Select a driver and best or previous lap.
- Select **Speed**, **Gear**, **Throttle**, or **Brake** to change the plotted channel.
- Enable **Compare previous lap** to display both lap traces.
- Use the play button or seek bar to move through the lap; the circuit marker and chart cursor follow the same position.

### Keyboard shortcuts

- **Space:** play or pause the active view.
- **Left/Right Arrow:** move the race or qualifying playhead.

## Technology and implementation

- **HTML5** provides the page structure and accessible controls.
- **CSS3** handles the dark visual theme, layout, responsive breakpoints, and component states.
- **Vanilla JavaScript (ES6+)** implements the simulated data, animation loop, selection, sorting, playback, chart updates, and interactions.
- **SVG** renders the circuit maps, car markers, and telemetry traces as scalable vector graphics.
- **Browser APIs:** DOM events and `requestAnimationFrame` drive the interactive replay. No UI framework, charting package, or server-side code is used.

## UI/UX approach

- A dark, high-contrast pit-wall style keeps timing and telemetry readable.
- Monospaced labels support quick scanning of lap, interval, and telemetry values.
- Playback, driver selection, and telemetry use consistent visual states.
- Race and qualifying workflows are separated into focused views.
- Controls support mouse, keyboard shortcuts, and narrow mobile layouts.

## Project files

- `index.html` — page structure, controls, and SVG chart elements.
- `styles.css` — theme, layout, and responsive behavior.
- `app.js` — demo data, playback, chart rendering, and UI behavior.
## Data scope

All race positions, gaps, speeds, tyres, telemetry, weather, events, and qualifying values are illustrative demo data generated in the browser. The app does not connect to a live timing feed or reproduce GPS telemetry. Track drawings are schematic, and the replay animation is a visual model rather than an official race record.

