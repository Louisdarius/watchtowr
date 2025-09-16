export function TransformFirstLetterToUpperCase(value: string) {
  // Trim the value and capitalize the first letter of each word
  return value
    .trim()
    .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
    .toLowerCase()
    .replace(/\b\w/g, (char: string) => char.toUpperCase()); // Capitalize first letter of each word
}
