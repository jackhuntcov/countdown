# Final Journey Departures Board

A premium, highly polished single-page web application celebrating the final chapter of a long-distance relationship. The design is inspired by modern airport departures halls, particularly Heathrow Terminal 5 and Singapore Changi Airport.

## Features

- **Split-Flap Countdowns**: Authentic airport-style animated countdown digits.
- **Live Time Zones**: Real-time London, Singapore, and Sydney clocks.
- **Flight Tracking**: Automatically transitions through Scheduled -> In Flight -> Completed statuses based on the scheduled times.
- **Journey Progress**: An elegant horizontal progress indicator charting the entire trip.
- **Celebration Mode**: Automatically triggers a beautiful transition when the final flight lands in Sydney.
- **No Dependencies**: Pure HTML5, CSS3, and Vanilla JavaScript (ES6). No npm, no build tools, ready for GitHub Pages immediately.

## File Structure

- `index.html`: The main markup file containing the structural layout.
- `css/style.css`: All styling, CSS variables, typography, and animations.
- `js/script.js`: Core logic for countdowns, flight state, time zones, and the UI generator.
- `assets/`: Contains custom SVG illustrations and icons (airline logo, background pattern).

## Getting Started

Simply upload all files to a repository and enable **GitHub Pages**. 
Alternatively, open `index.html` directly in your browser.

## Customization

To change dates, edit the `config` object at the top of `js/script.js`. All dates are stored in UTC ISO 8601 strings for bulletproof timezone handling regardless of where the user opens the page.

Enjoy the final journey home! ❤️