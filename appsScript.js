const N8N_WEBHOOK_URL = "https://n8n.advantixagi.tech/webhook-test/textme"; 

/** * Triggers when a Google Form submits data to the sheet. 
 * This function is set as an installable trigger in the Google Sheet.
 * @param {object} e The event object containing the form submission data. 
 */ 
function onFormSubmitTrigger(e) { 
  // Get the submitted row data (values) 
  const rowData = e.values;  
   
  // Get the headers (first row of the sheet) 
  const sheet = e.range.getSheet(); 
  // Assuming headers are in the first row and match the number of submitted columns
  const headers = sheet.getRange(1, 1, 1, rowData.length).getValues()[0]; 
   
  // Create a JSON object mapping headers to submitted values (payload)
  let payload = {}; 
  for (let i = 0; i < headers.length; i++) { 
    payload[headers[i]] = rowData[i]; 
  } 

  // Define the webhook request options 
  const options = { 
    method: 'post', 
    contentType: 'application/json', 
    payload: JSON.stringify(payload), 
    muteHttpExceptions: true // Prevents script from failing on non-200 responses
  }; 

  // Send the data to the n8n webhook 
  try { 
    UrlFetchApp.fetch(N8N_WEBHOOK_URL, options); 
  } catch (error) { 
    Logger.log("Webhook failed: " + error); 
  } 
} 
