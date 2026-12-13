
const BASE_URL = "https://api.dictionaryapi.dev/api/v2/entries/en";

export async function getWordDefinition(word) {
  const response = await fetch(
    `${BASE_URL}/${encodeURIComponent(word.trim())}`
  );

  if (!response.ok) {
    throw new Error("Word not found. Check your spelling and try again.");
  }

  const data = await response.json();
  return data[0];
}
