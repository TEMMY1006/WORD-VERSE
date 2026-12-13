
const BASE_URL = "https://api.mymemory.translated.net/get";

export async function translateText(text, source, target) {
  if (!text.trim()) {
    throw new Error("Please enter some text to translate.");
  }

  const response = await fetch(
    `${BASE_URL}?q=${encodeURIComponent(text)}&langpair=${source}|${target}`
  );

  if (!response.ok) {
    throw new Error("Translation service is currently unavailable.");
  }

  const data = await response.json();

  if (data.responseStatus !== 200) {
    throw new Error(
      data.responseDetails || "Unable to translate this text."
    );
  }

  return data.responseData.translatedText;
}
