# National Aquaculture Systems

The intelligence of the water. NAS is an operating picture for understanding aquaculture operators, their connected footprints, and activity over time.

## Run the prototype

With Python 3 installed, run `npm start` and open <http://localhost:8000>. Alternatively, open `index.html` directly in a modern browser.

Search by operator, record, type, or region; filter by record type; and select a record in the list or coordinate plot to inspect its operator's connected footprint. Press `/` to focus the search.

## Supabase realtime updates

Set `window.NAS_SUPABASE = { url, anonKey }` in `config.js` (use only the public anon key). The app then loads the `operators`, `records`, and `activity` tables (columns matching the fields in `app.js`; `activity` needs `date`, `operator`, `text`, `label`) and refreshes on any change. Enable Realtime on those tables and add read-only RLS policies. Without config, built-in sample data is used.

## About the data

This is a front-end demonstration, not an authoritative dataset. All operators, records, relationships, and activity are fictional. The coordinate plot is not a navigational map and does not show lease boundaries. The application does not currently ingest live data, verify records, provide nationwide coverage, or infer real-world growth or relationships. Data is defined in `app.js`; verified source integrations and provenance are needed before drawing real-world conclusions.
