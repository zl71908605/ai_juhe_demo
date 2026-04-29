const API_KEY = "AIzaSyDHjfz8Iz9eHfIMWLLSuh2S20JHXHCpDx8";
const API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent";

const promptInput = document.getElementById("promptInput");
const sendBtn = document.getElementById("sendBtn");
const statusText = document.getElementById("statusText");
const resultText = document.getElementById("resultText");

function setStatus(text) {
  statusText.textContent = text;
}

function extractTextFromResponse(data) {
  return (
    data?.candidates?.[0]?.content?.parts
      ?.map((item) => item?.text || "")
      .join("")
      .trim() || ""
  );
}

async function callGemini(prompt) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-goog-api-key": API_KEY
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ]
    })
  });

  const data = await response.json();
  if (!response.ok) {
    const msg = data?.error?.message || "接口调用失败";
    throw new Error(msg);
  }
  return data;
}

sendBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    setStatus("请输入提示词");
    return;
  }

  sendBtn.disabled = true;
  setStatus("请求中...");
  resultText.textContent = "正在请求 Gemini...";

  try {
    const data = await callGemini(prompt);
    const text = extractTextFromResponse(data);
    resultText.textContent = text || JSON.stringify(data, null, 2);
    setStatus("调用成功");
  } catch (error) {
    resultText.textContent = error.message;
    setStatus("调用失败");
  } finally {
    sendBtn.disabled = false;
  }
});
