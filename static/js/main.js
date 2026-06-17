// Application State
let appState = {
    notes: [],
    filteredNotes: [],
    selectedNoteId: null,
    activeFilter: 'all',
    searchQuery: ''
};

// DOM Elements
const btnRefresh = document.getElementById('btn-refresh');
const spinnerIcon = document.getElementById('spinner-icon');
const searchInput = document.getElementById('search-input');
const filterButtons = document.getElementById('filter-buttons');
const notesFeed = document.getElementById('notes-feed');
const updateCount = document.getElementById('update-count');
const feedTitle = document.getElementById('feed-title');

const composerCard = document.getElementById('tweet-composer-card');
const composerBody = document.getElementById('composer-body');
const composerStatus = document.getElementById('composer-status');
const tweetTextarea = document.getElementById('tweet-text');
const charCount = document.getElementById('char-count');
const btnTweet = document.getElementById('btn-tweet');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    fetchNotes();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Refresh button
    btnRefresh.addEventListener('click', () => {
        fetchNotes(true);
    });

    // Search input with instant client-side filtering
    searchInput.addEventListener('input', (e) => {
        appState.searchQuery = e.target.value.toLowerCase().trim();
        filterAndRender();
    });

    // Filter category buttons
    filterButtons.addEventListener('click', (e) => {
        const target = e.target.closest('.filter-btn');
        if (!target) return;

        // Toggle active class on filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        target.classList.add('active');

        appState.activeFilter = target.dataset.type;
        filterAndRender();
    });

    // Tweet textarea live character count
    tweetTextarea.addEventListener('input', () => {
        updateComposerCharCount();
    });

    // Tweet submit button
    btnTweet.addEventListener('click', () => {
        const text = tweetTextarea.value;
        const tweetUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}`;
        window.open(tweetUrl, '_blank');
    });

    // Export to CSV button
    const btnExport = document.getElementById('btn-export');
    if (btnExport) {
        btnExport.addEventListener('click', () => {
            exportToCSV();
        });
    }
}

// Fetch Notes from Backend API
async function fetchNotes(forceRefresh = false) {
    try {
        setLoadingState(true);
        
        let url = '/api/notes';
        if (forceRefresh) {
            url += '?refresh=true';
        }
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        appState.notes = data.notes || [];
        
        // Default to select the first note if available
        if (appState.notes.length > 0) {
            appState.selectedNoteId = appState.notes[0].id;
        } else {
            appState.selectedNoteId = null;
        }
        
        filterAndRender();
        updateComposer();
        
    } catch (error) {
        console.error('Error fetching release notes:', error);
        renderErrorState(error.message);
    } finally {
        setLoadingState(false);
    }
}

// Set Loading State UI
function setLoadingState(isLoading) {
    if (isLoading) {
        spinnerIcon.classList.add('spin');
        btnRefresh.disabled = true;
        
        // Show loading in feed if it's empty
        if (appState.notes.length === 0) {
            notesFeed.innerHTML = `
                <div class="loading-state">
                    <div class="spinner"></div>
                    <p>Fetching latest BigQuery release notes...</p>
                </div>
            `;
        }
    } else {
        spinnerIcon.classList.remove('spin');
        btnRefresh.disabled = false;
    }
}

// Render Error State
function renderErrorState(message) {
    notesFeed.innerHTML = `
        <div class="empty-state">
            <svg viewBox="0 0 24 24" width="48" height="48" style="color: var(--color-issue);">
                <path fill="currentColor" d="M13 14H11V9H13M13 18H11V16H13M1 21H23L12 2L1 21Z"/>
            </svg>
            <h3>Unable to retrieve release notes</h3>
            <p>${message || 'Please verify connection and try again.'}</p>
            <button class="btn btn-primary" onclick="fetchNotes(true)">Try Again</button>
        </div>
    `;
    updateCount.textContent = 'Error';
    composerBody.classList.add('disabled');
    composerStatus.textContent = "Error loading notes";
}

// Filter and Render Feed
function filterAndRender() {
    appState.filteredNotes = appState.notes.filter(note => {
        // Category Filter
        const matchesCategory = appState.activeFilter === 'all' || note.type === appState.activeFilter;
        
        // Search Filter
        const searchTarget = `${note.type} ${note.date} ${note.content}`.toLowerCase();
        const matchesSearch = !appState.searchQuery || searchTarget.includes(appState.searchQuery);
        
        return matchesCategory && matchesSearch;
    });

    renderFeed();
}

// Render Feed Cards
function renderFeed() {
    if (appState.filteredNotes.length === 0) {
        notesFeed.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 24 24" width="48" height="48">
                    <path fill="currentColor" d="M15.5,12C18,12 20,14 20,16.5C20,17.38 19.67,18.19 19.12,18.82L22.3,22L20.82,23.5L17.64,20.32C17.01,20.87 16.2,21.2 15.5,21.2C13,21.2 11,19.2 11,16.5C11,14 13,12 15.5,12M15.5,14A2.5,2.5 0 0,0 13,16.5A2.5,2.5 0 0,0 15.5,19A2.5,2.5 0 0,0 18,16.5A2.5,2.5 0 0,0 15.5,14M12.4,9H18V10.7C17.2,10.2 16.4,10 15.5,10C14.3,10 13.2,10.4 12.3,11.2L11,9.9L9.7,11.2L6.8,8.3L11,4L12.4,5.4L11,6.8L12.4,8.2M2,9H8V11H2V9M2,5H8V7H2V5M2,13H8V15H2V13Z"/>
                </svg>
                <h3>No updates found</h3>
                <p>Try clearing your search query or choosing another category filter.</p>
            </div>
        `;
        updateCount.textContent = '0 updates';
        return;
    }

    updateCount.textContent = `${appState.filteredNotes.length} update${appState.filteredNotes.length !== 1 ? 's' : ''}`;
    
    // Construct HTML string
    let feedHtml = '';
    appState.filteredNotes.forEach(note => {
        const isSelected = note.id === appState.selectedNoteId;
        feedHtml += `
            <div class="note-card ${isSelected ? 'selected' : ''}" data-id="${note.id}">
                <div class="card-header">
                    <div class="card-meta">
                        <span class="type-tag ${note.type}">${note.type}</span>
                        <span class="note-date">${note.date}</span>
                    </div>
                    <div class="card-actions">
                        <button class="card-action-btn copy-action" title="Copy text to clipboard" data-id="${note.id}">
                            <svg viewBox="0 0 24 24" width="16" height="16">
                                <path fill="currentColor" d="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z"/>
                            </svg>
                        </button>
                        <button class="card-action-btn tweet-action" title="Tweet about this update" data-id="${note.id}">
                            <svg viewBox="0 0 24 24" width="16" height="16">
                                <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                            </svg>
                        </button>
                        <span class="select-indicator" title="Selected update indicator">
                            <svg viewBox="0 0 24 24" width="12" height="12">
                                <path fill="none" stroke="currentColor" stroke-width="3" d="M20 6L9 17l-5-5"/>
                            </svg>
                        </span>
                    </div>
                </div>
                <div class="card-body">
                    ${note.content}
                </div>
            </div>
        `;
    });
    
    notesFeed.innerHTML = feedHtml;

    // Attach click event listeners to new cards
    document.querySelectorAll('.note-card').forEach(card => {
        card.addEventListener('click', (e) => {
            // Check if copy action button was clicked
            if (e.target.closest('.copy-action')) {
                const noteId = e.target.closest('.copy-action').dataset.id;
                const note = appState.notes.find(n => n.id === noteId);
                if (note) {
                    const buttonEl = e.target.closest('.copy-action');
                    const textToCopy = getTweetTextForNote(note);
                    copyToClipboard(textToCopy, buttonEl);
                }
                return;
            }

            // Check if tweet action button was clicked
            if (e.target.closest('.tweet-action')) {
                const noteId = e.target.closest('.tweet-action').dataset.id;
                selectNote(noteId);
                triggerTweetImmediate();
                return;
            }
            
            // Otherwise, select the card
            const noteId = card.dataset.id;
            selectNote(noteId);
        });
    });
}

// Select a Note
function selectNote(noteId) {
    appState.selectedNoteId = noteId;
    
    // Highlight in UI without full re-render
    document.querySelectorAll('.note-card').forEach(card => {
        if (card.dataset.id === noteId) {
            card.classList.add('selected');
        } else {
            card.classList.remove('selected');
        }
    });

    updateComposer();
}

// Strip HTML tags helper
function stripHtml(html) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || "";
}

// Update Composer Content Based on Selection
function updateComposer() {
    const selectedNote = appState.notes.find(note => note.id === appState.selectedNoteId);
    
    if (!selectedNote) {
        composerBody.classList.add('disabled');
        composerStatus.textContent = "Select an update to tweet";
        tweetTextarea.value = '';
        tweetTextarea.disabled = true;
        btnTweet.disabled = true;
        charCount.textContent = '0';
        return;
    }

    composerBody.classList.remove('disabled');
    composerStatus.textContent = "Drafting tweet";
    tweetTextarea.disabled = false;

    const defaultTweet = getTweetTextForNote(selectedNote);
    tweetTextarea.value = defaultTweet;
    
    updateComposerCharCount();
}

// Generate X / Twitter formatted text for a note
function getTweetTextForNote(note) {
    const cleanContent = stripHtml(note.content)
        .replace(/\s+/g, ' ')
        .trim();

    const dateStr = note.date;
    const prefix = `📢 BigQuery ${note.type} (${dateStr}):\n"`;
    const suffix = `"\n\nRead more: `;
    const link = note.link;
    const hashtags = " #BigQuery #GCP";

    // URL counts as 23 characters on Twitter
    const urlLength = 23;
    const metadataLength = prefix.length + suffix.length + urlLength + hashtags.length;
    const maxTextLength = 280 - metadataLength;

    let bodyText = cleanContent;
    if (bodyText.length > maxTextLength) {
        bodyText = bodyText.substring(0, maxTextLength - 3) + "...";
    }

    return `${prefix}${bodyText}${suffix}${link}${hashtags}`;
}

// Copy Text to Clipboard Helper
async function copyToClipboard(text, buttonEl) {
    try {
        await navigator.clipboard.writeText(text);
        
        // Show success visual state
        const originalSvg = buttonEl.innerHTML;
        buttonEl.innerHTML = `
            <svg viewBox="0 0 24 24" width="16" height="16" style="color: var(--color-feature);">
                <path fill="currentColor" d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/>
            </svg>
        `;
        buttonEl.title = "Copied!";
        buttonEl.style.pointerEvents = 'none';
        
        setTimeout(() => {
            buttonEl.innerHTML = originalSvg;
            buttonEl.title = "Copy text to clipboard";
            buttonEl.style.pointerEvents = 'auto';
        }, 2000);
    } catch (err) {
        console.error('Failed to copy text: ', err);
    }
}

// Export Filtered Release Notes to CSV File
function exportToCSV() {
    const notesToExport = appState.filteredNotes;
    if (notesToExport.length === 0) {
        alert("No release notes found to export.");
        return;
    }
    
    // CSV Headers
    const headers = ["ID", "Date", "ISO Date", "Type", "Content (Plain Text)", "Link"];
    const csvRows = [headers.join(",")];
    
    notesToExport.forEach(note => {
        const cleanContent = stripHtml(note.content)
            .replace(/\s+/g, ' ')
            .trim();
            
        const row = [
            note.id,
            note.date,
            note.iso_date,
            note.type,
            cleanContent,
            note.link
        ].map(value => {
            const escaped = ('' + value).replace(/"/g, '""');
            return `"${escaped}"`;
        });
        
        csvRows.push(row.join(","));
    });
    
    const csvString = csvRows.join("\r\n");
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `bigquery_release_notes_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Calculate Twitter/X character count (treating URLs as 23 characters)
function getTwitterCharCount(text) {
    const urlRegex = /https?:\/\/[^\s]+/g;
    // Replace all URLs with a 23-character string to simulate t.co wrapping
    const simulatedText = text.replace(urlRegex, "".padStart(23, "x"));
    return simulatedText.length;
}

// Update live character count and buttons
function updateComposerCharCount() {
    const text = tweetTextarea.value;
    const count = getTwitterCharCount(text);
    
    charCount.textContent = count;
    
    if (count > 280) {
        charCount.classList.add('warning');
        btnTweet.disabled = true;
    } else if (count === 0) {
        charCount.classList.remove('warning');
        btnTweet.disabled = true;
    } else {
        charCount.classList.remove('warning');
        btnTweet.disabled = false;
    }
}

// Instantly open Twitter Intent for selected note
function triggerTweetImmediate() {
    // Give composer a brief moment to update if needed, then click tweet button
    setTimeout(() => {
        if (!btnTweet.disabled) {
            btnTweet.click();
        }
    }, 50);
}
