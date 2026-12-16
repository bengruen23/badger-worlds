# Badger Worlds
An independent illustrated index of industrial companies. Open First-Shift-150.html in a desktop browser for searchable characters, tilting two-sided cards, PNG exports and single-profile downloads. Run python3 tools/build.py from this directory to generate the file. Python 3.10+ is sufficient.

## Studio
Each companies/ directory holds a durable ID, editorial identity, sources, character, asset paths, production status and a discovery record. Open data/queue.csv for a spreadsheet view. Edit company.json or discovery.json and rebuild. The original 2,000-row data/master.csv preserves the input order and can contain stale information. Use company.json for corrections.

## Collection
Install requests and beautifulsoup4 to run python3 tools/discover.py --missing for pages that were unavailable. Omit --missing to refresh all sites and review the Git diff. Successful scans replace link candidates. Review each before citing. No paid image or crawling service runs on a schedule.

## Artwork
Original art is in art/mascots. The four new transparent source plates start at 101, 117, 133 and 142. ImageMagick 7 and bash tools/split.sh re-extract only the new drafts. Save approved changes under new filenames before re-extracting. Third-party brand assets belong to their owners. Review attribution, rights and identity before public release.

## Website
site/ contains the existing three-company Vercel source, including Spaceville and the Stoke news and jobs endpoint. Run node tools/web.mjs at the repository root to build the browser gallery in public. Vercel serves the original trio at /playground and the 150 cards at /. Keep internal records out of the public directory.
