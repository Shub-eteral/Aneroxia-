export function generateAnonymousNickname(): string {
  const adjectives = ["Gentle", "Calm", "Serene", "Quiet", "Peaceful", "Warm", "Soft"];
  const nouns = ["River", "Moon", "Cloud", "Forest", "Mountain", "Star", "Breeze"];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  return `${adj}${noun}`;
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
}

export function moodToLabel(mood: number): string {
  if (mood <= 3) return "Struggling";
  if (mood <= 6) return "Okay";
  if (mood <= 8) return "Good";
  return "Flourishing";
}