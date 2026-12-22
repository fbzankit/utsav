# Lead form setup (Google Sheet + Email)

1. Create a new Google Sheet, for example "Green Lotus Utsav Leads".
2. In the sheet, open **Extensions → Apps Script**.
3. Delete the sample code, paste in all of `Code.gs`, and click **Save**.
   - Optional: set `NOTIFY_EMAIL` at the top of the file. If you leave it blank, alerts go to your own Google account.
4. Click **Deploy → New deployment**, then click the gear icon and choose **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Click **Deploy** and **Authorize access**. If Google says the app isn't verified, click Advanced → Go to project → Allow.
6. Copy the **Web app URL** (it ends in `/exec`).
7. In `index.html`, find `var LEAD_SCRIPT_URL = '';` and paste the URL between the quotes.
8. Test: open the site in a private/incognito window and submit the form. A new row should show up in the **Leads** tab, and you should get an email.

**Changing the script later:** use Deploy → Manage deployments → Edit → Version: *New version*. This keeps the same URL.

**Seeing the form again:** after someone submits, the form stops showing in that browser. To see it again, use an incognito window or clear the site's data.
