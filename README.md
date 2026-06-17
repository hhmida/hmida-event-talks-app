# BigQuery Release Notes Explorer & Social Sharer

A premium, modern web application built with Python Flask and vanilla HTML5, CSS3, and JavaScript (ES6+). The application fetches the official Google Cloud BigQuery release notes XML feed, parses multi-topic daily entries into individual update items, and allows you to select, customize, and share them directly on X (formerly Twitter).

---

## 🌟 Key Features

*   **Granular Release Note Extraction**: Instead of displaying large daily feeds, the backend parses individual updates (e.g. *Feature*, *Change*, *Issue*, *Announcement*, *Deprecation*) using `BeautifulSoup` and maps them to clean interactive cards.
*   **High-End Glassmorphism UI**: Built with a responsive grid layout, customized CSS properties, active filters, glowing state borders, and background ambient spheres.
*   **Dynamic Client-side Search & Filtering**: Type to search text instantly or filter updates by clicking specific category badges in the sidebar.
*   **Smart Social Composer**:
    *   Strips out HTML elements and converts them into plain text.
    *   Respects Twitter's `t.co` link-wrapping mechanism (treating links as exactly 23 characters).
    *   Live character counter out of 280, complete with red warning indicators if the text overflows.
    *   Auto-truncates descriptions to stay within budget while retaining hashtags and links.
*   **Manual Bypass Caching**: The server caches XML parse data for 10 minutes in memory. Clicking the **Refresh** button bypasses the cache using `?refresh=true` and triggers a rotating CSS spinner animation.
*   **Copy to Clipboard Utility**: Instantly copy a pre-formatted tweet draft (containing the category tag, date, stripped description text, source link, and hashtags) from any release card. Clicking displays a quick green checkmark success state.
*   **Dynamic CSV Export**: Purely client-side compilation that packs the **currently filtered** release notes into a downloadable CSV sheet (`ID`, `Date`, `ISO Date`, `Type`, `Plain Text Content`, `Link`).

---

## 🛠️ Tech Stack & Requirements

*   **Python**: Version 3.8 or higher (Tested with Python 3.12.0)
*   **Flask**: Version 3.0+ (Web server gateway)
*   **BeautifulSoup4**: HTML node search and tag stripping
*   **Feedparser**: RSS/Atom XML feed compilation
*   **Requests**: Outbound HTTP requests

---

## 🚀 Getting Started

### 1. Clone or Copy the Code
Navigate to your target directory containing the project:
```bash
cd D:\agy-cli-projects\bq-releases-notes
```

### 2. Install Dependencies
Run pip to install the required Python packages:
```bash
pip install flask requests feedparser beautifulsoup4
```

### 3. Run the Server
Launch the Flask development server:
```bash
python app.py
```

By default, Flask will run in debug mode and listen on:
👉 **[http://127.0.0.1:5000](http://127.0.0.1:5000)**

---

## 📂 Project Structure

*   [app.py](file:///D:/agy-cli-projects/bq-releases-notes/app.py): Backend gateway containing the XML feed parser, caching logic, and JSON API routes.
*   [templates/index.html](file:///D:/agy-cli-projects/bq-releases-notes/templates/index.html): Semantic dashboard wrapper containing sidebar widgets and the main scroll feed.
*   [static/css/style.css](file:///D:/agy-cli-projects/bq-releases-notes/static/css/style.css): Glassmorphic stylesheet with color variables, layout grid, transitions, and keyframe animations.
*   [static/js/main.js](file:///D:/agy-cli-projects/bq-releases-notes/static/js/main.js): Client state coordinator handling async API fetch operations, live searching, custom character counting, and X intent.
*   [.gitignore](file:///D:/agy-cli-projects/bq-releases-notes/.gitignore): Configured to exclude standard Python caches, virtual environments, and OS logs.

---

## 🔌 API Documentation

### Get Release Notes
*   **Path**: `/api/notes`
*   **Method**: `GET`
*   **Query Parameters**:
    *   `refresh` (optional): Set to `true` to force bypass the in-memory cache and fetch the XML feed directly from Google.
*   **Response**: `200 OK`
    ```json
    {
      "last_updated": 1781658823.456,
      "source": "live",
      "notes": [
        {
          "id": "tag:google.com,2016:bigquery-release-notes#June_16_2026_0",
          "date": "June 16, 2026",
          "iso_date": "2026-06-16T00:00:00-07:00",
          "link": "https://docs.cloud.google.com/bigquery/docs/release-notes#June_16_2026",
          "type": "Announcement",
          "content": "<p>Table Explorer behavior is moving to the Reference panel...</p>"
        }
      ]
    }
    ```
