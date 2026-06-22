// Code 39 Barcode Service
// Converts text to an SVG of wide and narrow bars

const CODE39_MAP: Record<string, string> = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn',
  '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw',
  '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw',
  'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn',
  'G': 'nnnnnwnww', 'H': 'wnnnnwnwn', 'I': 'nnwnnwnwn', 'J': 'nnnnwwnwn',
  'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww',
  'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn',
  'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw',
  'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn'
};

/**
 * Encodes text to a Code 39 bar/space pattern.
 * Letters, numbers, Space, Dot, Dash are supported.
 */
export function generateCode39Pattern(text: string): { bars: { width: number; isBlack: boolean }[] } {
  // Ensure start/stop stars are included
  let formatted = text.toUpperCase();
  if (!formatted.startsWith('*')) formatted = '*' + formatted;
  if (!formatted.endsWith('*')) formatted = formatted + '*';

  const bars: { width: number; isBlack: boolean }[] = [];

  for (let i = 0; i < formatted.length; i++) {
    const char = formatted[i];
    const pattern = CODE39_MAP[char] || CODE39_MAP[' ']; // fallback to space

    // In Code 39, pattern is 9 characters (5 bars and 4 spaces)
    // Characters are: 'n' (narrow, width = 1) or 'w' (wide, width = 3)
    // Alternate black bar and white space
    for (let j = 0; j < pattern.length; j++) {
      const isBlack = (j % 2 === 0);
      const isWide = (pattern[j] === 'w');
      bars.push({
        width: isWide ? 3.0 : 1.0,
        isBlack
      });
    }

    // Inter-character gap (narrow white space)
    if (i < formatted.length - 1) {
      bars.push({
        width: 1.0,
        isBlack: false
      });
    }
  }

  return { bars };
}

/**
 * Helper to generate a unique barcode string
 */
export function generateTrackingNumber(direction: 'arrivee' | 'depart'): string {
  const prefix = direction === 'arrivee' ? 'ARR' : 'DEP';
  const year = new Date().getFullYear();
  const randomNum = Math.floor(1000 + Math.random() * 9000); // 1000 to 9999
  return `${prefix}-${year}-${randomNum}`;
}
