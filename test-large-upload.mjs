import fs from 'fs';

async function runTest() {
  console.log("Generating 3MB dummy string to simulate large image...");
  // a string of 3 million chars
  const largeString = 'data:image/jpeg;base64,' + 'A'.repeat(3 * 1024 * 1024);

  console.log("Sending POST to /api/vision ...");
  try {
    const res = await fetch('http://localhost:3000/api/vision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        image: largeString,
        prompt: "Extract the exact background color, sent message bubble color, and received message bubble color from this Android UI screenshot. Also extract the text of the messages shown."
      })
    });

    console.log("Status Code:", res.status);
    const text = await res.text();
    console.log("Response length:", text.length);
    console.log("Response text:", text.slice(0, 100));
  } catch (error) {
    console.error("Fetch failed:", error);
  }
}

runTest();
