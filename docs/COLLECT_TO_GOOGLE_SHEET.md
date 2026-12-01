# Get every finished onboarding sent to you: a Google Sheet row AND an email to goldcoastgamesghana@gmail.com (no server, no database)

The GitHub demo can send a readable copy of each finished onboarding to a Google Sheet you own. One row per person. You see it arrive live.

## Set up (about 10 minutes, once)
1. Signed in as **goldcoastgamesghana@gmail.com**, make a new Google Sheet. Name it "CCA 2026 results". Leave it empty.
2. In the Sheet: **Extensions > Apps Script**. Delete what is there. Paste in the whole of `docs/google-sheet-collector.gs`. Save.
3. **Deploy > New deployment > Web app.** Execute as: **Me**. Who has access: **Anyone**. Deploy. Allow the permissions it asks for.
4. Copy the **Web app URL** (it ends in `/exec`). Open it in a browser: you should see `{"ok":true,"hello":...}`.
5. On GitHub: repo **Settings > Secrets and variables > Actions > Variables > New repository variable**. Name: `COLLECT_URL`. Value: the URL. Save.
6. **Actions > Publish demo to GitHub Pages > Re-run all jobs.** From then on, every finished onboarding adds a row.

## What happens when someone finishes
Their phone sends the results straight away, with no email app involved. A row is added to the Sheet and an email arrives at goldcoastgamesghana@gmail.com. The ending shows "Your results have been sent to Gold Coast Games." They can still download their own copy as a PDF. If the page is built without a collector, the ending offers an "Email my results" button instead (it opens their email app, ready to send).

## What lands in the Sheet
Time, code, language, name, email, country, role, what they do, goals, memory, and for each of the five takes: the side they chose, how strongly, and whether they would say it aloud or on stage. Columns are created automatically.

## Honest limits
- **It only works while the person has signal when they tap Lock it in.** If sending fails, their phone keeps the answers and retries the next time they open the page. A phone that never reopens it never delivers.
- **The Sheet is the only copy.** The demo keeps nothing. Download or copy the Sheet regularly.
- **The welcome game scores and the room numbers in the demo are still made up.** Only the onboarding answers are real.
- **The code a person sees is generated in their own browser.** It is saved in the Sheet next to their name so you can find it again, but it is not checked by any server.
- **Personal data:** names and emails go into a Google Sheet in YOUR account. Keep it private, and only share the aggregate results, as the consent text promises.
- **Email limits:** a normal Gmail account can only send a limited number of script emails a day (about 100, to be checked on Google's page). Rows keep going into the Sheet either way.
- **Rare duplicates** can happen if a phone loses the reply after the row was saved. The script skips a retry it has already seen.
