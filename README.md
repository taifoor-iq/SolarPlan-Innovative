# SolarPlan – Smart Modular Solar Wall Product Planning Tool

SolarPlan is a responsive product-planning dashboard created for an Innovation & Entrepreneurship assignment. It demonstrates how a proposed product can be evaluated, priced and planned from idea generation to commercialization.

## Product concept

Smart Modular Solar Wall is a proposed modular solar-energy system for suitable exterior building walls. Its purpose is to use otherwise unused facade space for additional electricity generation. A smart monitoring option can track module performance. It is not presented as a guaranteed replacement for rooftop solar.

## Features

- Dashboard with live project KPIs
- Idea board: add, edit, delete and update idea status
- Weighted scorecard with editable 1–10 scores and automatic ranking
- Seven-stage product development tracker
- Editable pricing calculator and competitor comparison
- Internal and external pricing-factor checklists
- Interactive break-even chart and sales scenarios
- Direct, indirect and dual distribution selector
- One-page A4 print summary
- Automatic browser localStorage saving
- JSON export and validated JSON import
- Responsive layout for laptop, tablet and mobile

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Chart.js (loaded from CDN)
- Browser localStorage
- JSON and browser print

No backend, database or login is required.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. For best results, use a local development server such as VS Code Live Server.

Internet is required for Google Fonts and the Chart.js CDN. The rest of the app uses local files.

## Sample financial assumptions

The initial figures are academic demonstration assumptions, not verified market quotations:

- Variable cost per starter package: Rs 41,000
- Proposed selling price: Rs 52,000
- Assumed competitor price: Rs 55,000
- Fixed costs: Rs 1,500,000

All pricing and break-even inputs are editable.

## Technical note

Actual module wattage, facade suitability, mounting safety, inverter compatibility, energy output, battery integration and installation feasibility require engineering validation by qualified professionals.

## Data

Project data is stored in the browser's localStorage. Use **Export project JSON** to back up the project. The Summary page provides JSON import and print controls. Data is stored per browser and device; it does not automatically sync between devices.

## Assignment deliverables

- GitHub repository link
- Live website link (e.g. GitHub Pages)
- This README
- 2-minute demo video
