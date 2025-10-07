# **Automated Client Consultation Workflow**

## **Overview**

This workflow automates the process of receiving client inquiries (via web form or email), processing them using an intelligent AI consultant, and delivering a tailored, categorized response via email, including structured PDF reports for complex queries.

The AI consultant persona is **Advantix AGI**, focusing on tailored AI, automation, and decision support for SMBs.

## **1\. Triggers and Initial Data Flow**

The workflow is activated by two primary triggers, demonstrating its versatility:

### **A. Web Form Submission (Google Forms)**

This is triggered by a custom **Google Apps Script** (found in google\_forms\_script.js) which runs after a client completes the form.

1. The script gathers the form data (Name, Email, Query).  
2. It sends the structured data as a POST request to the **Webhook** endpoint (/webhook-test/textme).

### **B. Email Inquiry**

The **Gmail Trigger** node monitors a specified mailbox for incoming messages, allowing the system to reply directly to email conversations.

## **2\. Core Processing (AI Agent)**

The primary intelligence hub is the **AI Agent** node.

| Component | Function | Details |
| :---- | :---- | :---- |
| **Model** | Google Gemini (via Google Gemini Chat Model) | Provides the core generative intelligence. |
| **Memory** | **Postgres Chat Memory** | Maintains conversational history for each client, using the client's **Email Address** as the unique key. |
| **Tools** | **Google Search** (for real-time data) | Allows the AI to fetch current trends or market data when needed. |
| **Output** | **Structured JSON** | The agent is constrained to output a JSON object containing client\_name, client\_email, category, and the response. |

### **Response Categorization**

The AI Agent categorizes the client's query to determine the required response format:

* **Basic:** Short suggestion or summary.  
* **Detailed:** Structured explanation.  
* **In-depth:** Deep analysis, examples, references, or recommendations.

## **3\. Conditional Routing and Output**

The workflow uses an **If** node (If2) to branch the execution based on the AI's category output:

### **Path 1: Basic Response (Direct Email)**

If the category is **Basic**:

1. **AI Agent3** (Email Formatter) generates a suitable subject line and formats the response body into a clean email structure.  
2. **Send a message1** (Gmail) delivers the plain text response directly to the client.

### **Path 2: Detailed / In-depth Response (PDF Report)**

If the category is **Detailed** or **In-depth**, a professional PDF report is generated:

1. **AI Agent1** (HTML Converter) converts the detailed AI response into a self-contained, print-friendly HTML document, including a standard ADVANTIX AGI header and page break handling.  
2. **Code in JavaScript1** converts the HTML string into a binary file (index.html).  
3. **HTTP Request1** sends the HTML file to the **Gotenberg** service (via local endpoint http://gotenberg:3000/) to convert it into a final report.pdf.  
4. **Send a message** (Gmail) delivers the email with the generated **PDF attachment**.

## **4\. CRM Integration (Odoo Lead Management)**

After the AI generates the response, the workflow checks the **Odoo** CRM system for an existing lead record using the client's email address:

1. **Get many items** (Odoo) searches for leads matching the client email.  
2. **Code in JavaScript** checks the search results.  
3. **If3** node directs the flow:  
   * **Client Exists:** The existing lead record is updated with the latest client query.  
   * **New Client:** A new lead is created for the marketing team with the client's name, email, and query.