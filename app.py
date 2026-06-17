from flask import Flask, jsonify, render_template, request
import requests
import feedparser
from bs4 import BeautifulSoup
import time
import os

app = Flask(__name__, 
            template_folder='templates',
            static_folder='static')

# Simple memory cache
cache = {
    'data': None,
    'last_updated': 0
}
CACHE_DURATION = 600  # 10 minutes

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def parse_feed_content(xml_content):
    """
    Parses the Atom XML feed content and extracts individual updates.
    """
    feed = feedparser.parse(xml_content)
    all_updates = []
    
    for entry in feed.entries:
        entry_title = entry.get('title', 'Release')
        entry_date = entry.get('updated', '')
        entry_link = entry.get('link', 'https://cloud.google.com/bigquery/docs/release-notes')
        
        # Extract html content
        content_html = ""
        if hasattr(entry, 'content') and len(entry.content) > 0:
            content_html = entry.content[0].value
        elif hasattr(entry, 'summary'):
            content_html = entry.summary
            
        if not content_html:
            continue
            
        soup = BeautifulSoup(content_html, 'html.parser')
        
        # We parse individual updates based on <h3> tags.
        # Structure inside Google feeds is typically:
        # <h3>Feature</h3> <p>...</p> <h3>Issue</h3> <p>...</p>
        current_type = None
        current_content_parts = []
        entry_updates = []
        
        for child in soup.contents:
            if child.name == 'h3':
                if current_type is not None:
                    # Save the previous accumulated update
                    entry_updates.append({
                        'type': current_type,
                        'content': "".join(str(c) for c in current_content_parts).strip()
                    })
                    current_content_parts = []
                elif current_content_parts:
                    # If there's text/html content before the first h3
                    text_content = "".join(str(c) for c in current_content_parts).strip()
                    if text_content:
                        entry_updates.append({
                            'type': 'Update',
                            'content': text_content
                        })
                    current_content_parts = []
                current_type = child.get_text().strip()
            else:
                current_content_parts.append(child)
                
        # Handle the last update block
        if current_type is not None:
            entry_updates.append({
                'type': current_type,
                'content': "".join(str(c) for c in current_content_parts).strip()
            })
        elif current_content_parts:
            # Fallback if there was no h3 at all in the content
            text_content = "".join(str(c) for c in current_content_parts).strip()
            if text_content:
                entry_updates.append({
                    'type': 'Update',
                    'content': text_content
                })
                
        # If still empty but we have raw content, save it
        if not entry_updates and content_html.strip():
            entry_updates.append({
                'type': 'Update',
                'content': content_html.strip()
            })
            
        # Add metadata (date, link, etc.) to all updates from this entry
        for idx, update in enumerate(entry_updates):
            # Generate a unique key for each update to support selection/highlighting
            update_id = f"{entry.get('id', 'entry')}_{idx}"
            all_updates.append({
                'id': update_id,
                'date': entry_title,
                'iso_date': entry_date,
                'link': entry_link,
                'type': update['type'],
                'content': update['content']
            })
            
    return all_updates

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/notes')
def get_notes():
    force_refresh = request.args.get('refresh', 'false').lower() == 'true'
    current_time = time.time()
    
    # Check cache
    if not force_refresh and cache['data'] is not None and (current_time - cache['last_updated'] < CACHE_DURATION):
        return jsonify({
            'source': 'cache',
            'last_updated': cache['last_updated'],
            'notes': cache['data']
        })
        
    try:
        # Fetch fresh data
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
        response = requests.get(FEED_URL, headers=headers, timeout=15)
        response.raise_for_status()
        
        # Parse XML
        parsed_notes = parse_feed_content(response.content)
        
        # Save to cache
        cache['data'] = parsed_notes
        cache['last_updated'] = current_time
        
        return jsonify({
            'source': 'live',
            'last_updated': current_time,
            'notes': parsed_notes
        })
    except Exception as e:
        # Fallback to cache if request fails
        if cache['data'] is not None:
            return jsonify({
                'source': 'cache_fallback',
                'last_updated': cache['last_updated'],
                'notes': cache['data'],
                'error': str(e)
            }), 200
        else:
            return jsonify({
                'error': f"Failed to fetch feed: {str(e)}"
            }), 500

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
