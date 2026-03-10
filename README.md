# WhatsApp Prayer Fellowship Reminder

A Google Apps Script that automatically sends a weekly WhatsApp reminder to a church group chat every Monday morning, announcing who is leading the coming Wednesday's Prayer Fellowship.

---

## Prerequisites

- A **Google account** with access to Google Sheets and Google Apps Script
- A **Green API free account** at [green-api.com](https://green-api.com) with a WhatsApp instance connected

---

## Setup

### 1. Create and bind the Google Sheet

1. Create a new Google Sheet (or use an existing one).
2. Add a sheet tab named **`Roster 2026`** (or the relevant year).
3. Format Column A as dates (`DD/MM/YYYY`) and Column B as leader names.
   - For a week with no fellowship, enter `NO PRAYER FELLOWSHIP` in Column B.
   - For an unassigned week, leave Column B blank or enter a placeholder like `NEW DEACON?`.
4. Open **Extensions > Apps Script** to open the script editor bound to this sheet.
5. Replace the contents of `Code.gs` with the code from this repository.

### 2. Set Script Properties (credentials)

Never hardcode credentials. Instead, store them as Script Properties:

1. In the Apps Script editor, go to **Project Settings** (gear icon).
2. Scroll to **Script Properties** and click **Add script property** for each of the following:

| Property name               | Value                               |
| --------------------------- | ----------------------------------- |
| `GREEN_API_ID_INSTANCE`     | Your Green API instance ID          |
| `GREEN_API_TOKEN_INSTANCE`  | Your Green API token                |
| `GROUP_CHAT_ID`             | WhatsApp group chat ID (see below)  |

### 3. Find your WhatsApp Group Chat ID

1. Log in to the [Green API console](https://console.green-api.com).
2. Navigate to your instance and open **API > Receive** > call `getContacts` or send a test message.
3. Alternatively, use the **Green API** web interface to list groups — the Group Chat ID looks like `120363XXXXXXXXXX@g.us`.

### 4. Configure the weekly trigger

1. In the Apps Script editor, click **Triggers** (clock icon on the left sidebar).
2. Click **+ Add Trigger** and configure:
   - **Function to run**: `sendMondayReminderToGroup`
   - **Deployment**: Head
   - **Event source**: Time-driven
   - **Time-based trigger type**: Week timer
   - **Day of week**: Every Monday
   - **Time of day**: 8am to 9am
3. Save the trigger.

### 5. Test the script manually

1. In the Apps Script editor, select `sendMondayReminderToGroup` from the function dropdown.
2. Click **Run**.
3. Check the **Execution log** (View > Logs) to confirm the message was sent.
4. Verify the message arrived in your WhatsApp group.

---

## Message Formats

| Scenario | Message sent |
| --- | --- |
| Standard announcement | `This coming Wednesday (DD/MM/YYYY), our Prayer Fellowship will be led by *Name*. Do join us at 8pm! 🙏` |
| No fellowship this week | `📢 Just a heads up — there will be *NO Wednesday Prayer Fellowship* this week (DD/MM/YYYY). See you next week! 🙏` |
| No leader assigned | `⚠️ Roster Alert: No leader is currently assigned for Wednesday Prayer Fellowship on DD/MM/YYYY. Please update the roster!` |

---

## Project Structure

```text
Code.gs           — Main Apps Script logic
appsscript.json   — Apps Script manifest (timezone, OAuth scopes)
.gitignore        — Excludes local credential files
README.md         — This file
```
