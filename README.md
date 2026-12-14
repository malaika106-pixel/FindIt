# FindIt – Smart Campus Lost & Found

FindIt is a front-end prototype that helps a university community report lost and found belongings and discover possible matches.

## Problem
Students may lose belongings around campus and have no single, organized place to report or search for them.

## Solution
FindIt provides a shared report board, category and keyword search, report status management, and a transparent rule-based matching feature.

## Features
- Create lost and found reports
- Browse, search, filter and sort reports
- Smart matching based on category, shared keywords and location overlap
- Mark reports as resolved
- Save reports in browser LocalStorage
- Responsive layout for desktop and mobile

## Technology stack
- HTML5
- CSS3
- Vanilla JavaScript
- Browser LocalStorage

## Run locally
1. Download or clone this repository.
2. Open the folder in Visual Studio Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Reports are saved in the browser used to create them.

No API key, server or package installation is required.

## How matching works
FindIt compares every open lost report with every open found report:
- Same category: 25 points
- Each shared descriptive keyword: 18 points, up to 55 points
- Shared location keyword: 20 points
- A pair is shown when its score is at least 25%.

The score is a prototype similarity signal, not proof that two reports describe the same physical item. Users should verify details before arranging a return.

## Data and privacy limitations
This prototype stores reports only in the current browser's LocalStorage. It does not synchronize between devices or users. Contact information is optional; do not enter sensitive personal information. A production deployment should use a secure backend, access controls, moderation and privacy protections.

## Demo data
The first launch includes clearly fictional sample reports to demonstrate the interface and matching feature. Clearing browser storage removes locally saved reports and restores the sample data on next launch.

## Original contribution
The project-specific interface, report workflow, LocalStorage persistence, filters, status updates and matching-score logic are implemented for this prototype.

## Team Contributions

- **Malaika Sajjad:** Project development, implementation, and integration.
- **Warisha Sajjad:** Application testing and testing documentation.

## Acknowledgements
Uses Google Fonts (DM Sans and Manrope) when an internet connection is available. The app itself works without external APIs.

## License
MIT. See [LICENSE](LICENSE).
