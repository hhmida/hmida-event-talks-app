# BigQuery Release Notes Explorer & Social Sharer

A modern web application built using Python Flask, plain vanilla HTML5, CSS3, and JavaScript that fetches the Google Cloud BigQuery release notes RSS/Atom feed, parses individual updates, and enables the user to select and tweet about any specific update.

## Features
- **Granular Release Note Extraction**: Parses the feed's HTML content and splits multi-topic entries into individual cards grouped by type (e.g. *Feature*, *Change*, *Issue*, *Announcement*, *Deprecation*).
- **Advanced Glassmorphism Design**: High-end styling with CSS variables, glowing states, smooth micro-interactions, responsive grid, and custom dark theme color palette.
- **Dynamic Content Controls**: Fast client-side search across title, date, and description as well as category-based filtering.
- **Tweet Composer & Character Counter**:
  - Automatically strips HTML tags.
  - Simulates Twitter/X URL shortening rules (treating any URL as exactly 23 characters).
  - Handles auto-truncation of long texts to fit X's 280-character budget.
  - Provides a live interactive draft editor to tweak text before posting.
- **One-Click Share**: Post directly using Twitter/X Web Intents.
- **Cached Feeds & Manual Refresh**: Fast client-side loading cached on the server for 10 minutes, with a rotating spinner animation and a bypass cache button.

## Getting Started

### 1. Install Dependencies
Make sure Python 3.8+ is installed, then run:
```bash
pip install flask requests feedparser beautifulsoup4
```

### 2. Run the Application
Start the Flask development server:
```bash
python app.py
```

### 3. Open in Browser
Open your browser and navigate to:
[http://127.0.0.1:5000](http://127.0.0.1:5000)

## Project Structure
- [app.py](file:///D:/agy-cli-projects/bq-releases-notes/app.py): Flask backend containing the feed parsing logic, caching system, and REST API.
- [templates/index.html](file:///D:/agy-cli-projects/bq-releases-notes/templates/index.html): Clean, semantic page template with layout structure for sidebar and feed.
- [static/css/style.css](file:///D:/agy-cli-projects/bq-releases-notes/static/css/style.css): Main stylesheet with design variables, dark layout, glass surfaces, and responsive breakpoints.
- [static/js/main.js](file:///D:/agy-cli-projects/bq-releases-notes/static/js/main.js): Frontend app logic managing filters, search, selection states, text formatting, and Twitter intent generation.
