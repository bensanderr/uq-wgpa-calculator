# UQ Honours WGPA Calculator

A smart, privacy-first tool designed specifically for University of Queensland (UQ) Engineering students to calculate their Weighted GPA (WGPA) and predict their Honours Class. 

![Screenshot of the App](assets/screenshot.png)

## Overview

Calculating your WGPA for a Bachelor of Engineering (Honours) at UQ can be tricky, as it requires applying specific "Year Level" weightings based on course codes. This tool automates the entire process. 

It reads your **Unofficial Transcript** directly, parses your completed and pending courses, applies the correct UQ Year Level weightings, and outputs your current WGPA. More importantly, it provides interactive sliders for your pending subjects so you can see exactly what grades you need to hit your desired Honours Class (e.g., First-Class Honours).

## Features

- **100% Private (No Server):** The app runs entirely in your browser using `pdf.js`. Your unofficial transcript is parsed locally and never leaves your computer.
- **Automated Parsing:** Simply drag and drop your UQ Unofficial Transcript PDF to automatically load your data.
- **Accurate Weighting:** Automatically applies the UQ engineering rules for calculating Year Levels from course codes (e.g., `6xxx` = Year Level 4, `7xxx` = Year Level 5).
- **Interactive Predictor:** Use the intuitive sliders to experiment with hypothetical grades for your remaining enrolled courses and watch your Honours projection update in real-time.
- **Beautiful UI:** A sleek, dark-themed, glassmorphic design that feels premium.

## How to Use

1. Go to your UQ student portal (mySI-net) and download your **Unofficial Transcript** as a PDF.
2. Open the Calculator app (you can run it locally by opening `index.html` in any modern web browser).
3. Drag and drop your transcript PDF into the upload zone.
4. Review your calculated WGPA and play with the sliders for your pending courses!

## Running Locally

Because the app is built using Vanilla HTML, CSS, and JS, there are no build steps or dependencies required.

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/uq-honours-calculator.git
   ```
2. Navigate to the directory:
   ```bash
   cd uq-honours-calculator
   ```
3. Open `index.html` in your web browser. That's it!

## Contributing

Contributions, issues, and feature requests are welcome! Since transcript formats can occasionally change, feel free to submit a PR if the parser needs an update.

## License

This project is licensed under the MIT License.

---
*Note: This is an unofficial tool and is not affiliated with or endorsed by The University of Queensland. Always double-check your official standing with the university.*
