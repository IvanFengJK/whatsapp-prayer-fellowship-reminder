function sendMondayReminderToGroup() {
  // === CONFIGURATION — read from Script Properties (File > Project settings) ===
  const scriptProps = PropertiesService.getScriptProperties();
  const GREEN_API_ID_INSTANCE = scriptProps.getProperty("GREEN_API_ID_INSTANCE");
  const GREEN_API_TOKEN_INSTANCE = scriptProps.getProperty("GREEN_API_TOKEN_INSTANCE");
  const GROUP_CHAT_ID = scriptProps.getProperty("GROUP_CHAT_ID");

  if (!GREEN_API_ID_INSTANCE || !GREEN_API_TOKEN_INSTANCE || !GROUP_CHAT_ID) {
    Logger.log("Missing Script Properties. Please set GREEN_API_ID_INSTANCE, GREEN_API_TOKEN_INSTANCE, and GROUP_CHAT_ID.");
    return;
  }

  // 1. Calculate the coming Wednesday's Date
  //    The (|| 7) ensures that if today IS Wednesday, it jumps to next Wednesday instead
  const today = new Date();
  const daysUntilWednesday = ((3 - today.getDay() + 7) % 7) || 7;
  const wednesdayDate = new Date(today.getTime() + daysUntilWednesday * 24 * 60 * 60 * 1000);

  const formattedTargetDate = Utilities.formatDate(wednesdayDate, Session.getScriptTimeZone(), "dd/MM/yyyy");
  Logger.log("Target Wednesday: " + formattedTargetDate);

  // 2. Open the Sheet and Current Year's Roster
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const year = wednesdayDate.getFullYear();
  const rosterSheet = ss.getSheetByName("Roster " + year);

  if (!rosterSheet) {
    Logger.log("Sheet for year " + year + " not found.");
    return;
  }

  const data = rosterSheet.getDataRange().getValues();
  let leaderName = null;
  let found = false;

  // 3. Scan the Roster for the coming Wednesday
  for (let i = 1; i < data.length; i++) {
    let rowDate = data[i][0];
    let rowDateString = "";

    if (rowDate instanceof Date) {
      rowDateString = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), "dd/MM/yyyy");
    } else {
      rowDateString = rowDate.toString().trim();
    }

    if (rowDateString === formattedTargetDate) {
      found = true;
      leaderName = data[i][1];
      break;
    }
  }

  if (!found) {
    Logger.log("Could not find a row for date: " + formattedTargetDate);
    return;
  }

  // 4. Evaluate the Leader & Handle Edge Cases

  // Missing or placeholder leader — alert the group
  if (!leaderName || leaderName === "" || leaderName.toString().includes("NEW DEACON?")) {
    const alertMessage =
      "⚠️ Roster Alert: No leader is currently assigned for Wednesday Prayer Fellowship on " +
      formattedTargetDate + ". Please update the roster!";
    Logger.log("Missing leader. Sending alert.");
    sendGroupMessage(GROUP_CHAT_ID, alertMessage, GREEN_API_ID_INSTANCE, GREEN_API_TOKEN_INSTANCE);
    return;
  }

  // No fellowship this week — inform the group
  if (leaderName.toString().includes("NO PRAYER FELLOWSHIP")) {
    const noFellowshipMessage =
      "📢 Just a heads up — there will be *NO Wednesday Prayer Fellowship* this week (" +
      formattedTargetDate + "). See you next week! 🙏";
    Logger.log("No fellowship this week. Sending notification.");
    sendGroupMessage(GROUP_CHAT_ID, noFellowshipMessage, GREEN_API_ID_INSTANCE, GREEN_API_TOKEN_INSTANCE);
    return;
  }

  // 5. Send the Standard Announcement Message
  const message =
    "This coming Wednesday (" + formattedTargetDate + "), our Prayer Fellowship will be led by *" +
    leaderName + "*. Do join us at 8pm! 🙏";

  Logger.log("Sending reminder: " + message);
  sendGroupMessage(GROUP_CHAT_ID, message, GREEN_API_ID_INSTANCE, GREEN_API_TOKEN_INSTANCE);
}


// === HELPER FUNCTION: Send a message to a WhatsApp group via Green API ===
function sendGroupMessage(chatId, message, idInstance, apiTokenInstance) {
  const url = "https://api.greenapi.com/waInstance" + idInstance + "/sendMessage/" + apiTokenInstance;

  const payload = {
    "chatId": chatId,
    "message": message
  };

  const options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true
  };

  try {
    const response = UrlFetchApp.fetch(url, options);
    Logger.log("Green API Response: " + response.getContentText());
  } catch (e) {
    Logger.log("Error sending message: " + e);
  }
}