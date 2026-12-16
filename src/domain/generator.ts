import { WORDS } from "./words";

export type GeneratorTab = "password" | "username" | "phrase";
export type UsernameStyle = "wordNumber" | "twoWords" | "letters";
export type CharsetId = "upper" | "lower" | "digits" | "symbols";

export interface GeneratorOptions {
  tab: GeneratorTab;
  length: number;
  sets: CharsetId[];
  usernameStyle: UsernameStyle;
  separator: string;
  wordCount: number;
  isCapitalized: boolean;
  hasNumber: boolean;
}

export const CHARSETS: { id: CharsetId; label: string; characters: string }[] = [
  { id: "upper", label: "A-Z", characters: "ABCDEFGHJKLMNPQRSTUVWXYZ" },
  { id: "lower", label: "a-z", characters: "abcdefghijkmnpqrstuvwxyz" },
  { id: "digits", label: "0-9", characters: "23456789" },
  { id: "symbols", label: "!@#$", characters: "!@#$%&*?-_" },
];

export const DEFAULT_OPTIONS: GeneratorOptions = {
  tab: "password",
  length: 16,
  sets: ["upper", "lower", "digits", "symbols"],
  usernameStyle: "wordNumber",
  separator: "-",
  wordCount: 4,
  isCapitalized: true,
  hasNumber: true,
};

const UINT32_RANGE = 4294967296;
const NUMBER_LIMIT = 100;
const USERNAME_LETTERS = 10;
const STRONG_BITS = 80;
const FAIR_BITS = 56;

function randomIndex(size: number): number {
  const limit = UINT32_RANGE - (UINT32_RANGE % size);
  const values = new Uint32Array(1);
  do {
    crypto.getRandomValues(values);
  } while (values[0] >= limit);
  return values[0] % size;
}

const pickFrom = (list: ArrayLike<string>) => list[randomIndex(list.length)];

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

const alphabetFor = (sets: CharsetId[]) =>
  CHARSETS.filter((set) => sets.includes(set.id))
    .map((set) => set.characters)
    .join("");

function buildPassword({ length, sets }: GeneratorOptions): string {
  const alphabet = alphabetFor(sets);
  return Array.from({ length }, () => pickFrom(alphabet)).join("");
}

function buildUsername({ usernameStyle, separator }: GeneratorOptions): string {
  if (usernameStyle === "letters") {
    return Array.from({ length: USERNAME_LETTERS }, () => pickFrom(CHARSETS[1].characters)).join("");
  }
  const tail = usernameStyle === "twoWords" ? pickFrom(WORDS) : randomIndex(NUMBER_LIMIT);
  return pickFrom(WORDS) + separator + tail;
}

function buildPhrase({ wordCount, separator, isCapitalized, hasNumber }: GeneratorOptions): string {
  const words = Array.from({ length: wordCount }, () => pickFrom(WORDS));
  const styled = isCapitalized ? words.map(capitalize) : words;
  const parts = hasNumber ? [...styled, String(randomIndex(NUMBER_LIMIT))] : styled;
  return parts.join(separator);
}

const BUILDERS = { password: buildPassword, username: buildUsername, phrase: buildPhrase };

export const generate = (options: GeneratorOptions) => BUILDERS[options.tab](options);

export function strengthOf({ length, sets }: GeneratorOptions): string {
  const bits = length * Math.log2(alphabetFor(sets).length);
  if (bits >= STRONG_BITS) return "forte";
  return bits >= FAIR_BITS ? "razoável" : "fraca";
}
