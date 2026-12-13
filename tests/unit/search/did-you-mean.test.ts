import { describe, expect, it } from "vitest";
import { didYouMean } from "../../../src/search/did-you-mean.js";

const COMPONENTS = [
  "Box", "Button", "Card", "Checkbox", "FormControlLabel", "IconButton", "InputLabel",
  "MenuItem", "Select", "Stack", "TextField", "Tooltip", "Typography",
];
const BUTTON_PROPS = [
  "children", "color", "disabled", "endIcon", "fullWidth", "href", "size", "startIcon", "sx", "variant",
];

describe("didYouMean", () => {
  it("FR-004-4 specs/07 §3 examples", () => {
    expect(didYouMean("text-field", ["TextField"])).toEqual(["TextField"]);
    expect(didYouMean("Buton", COMPONENTS)).toEqual(["Button"]);
    expect(didYouMean("Txtfield", COMPONENTS)).toEqual(["TextField"]);
    expect(didYouMean("colour", BUTTON_PROPS)).toEqual(["color"]);
    expect(didYouMean("big", ["contained", "outlined", "text"])).toEqual([]);
  });

  it("FR-004-5 keep rules, ordering, transposition and max", () => {
    // Keep by distance threshold: floor(len/3) with a floor of 2.
    expect(didYouMean("abcdefghi", ["xyzdefghi"])).toEqual(["xyzdefghi"]);
    expect(didYouMean("abcdefgh", ["xyzdefgh"])).toEqual([]);
    expect(didYouMean("abcdef", ["xyzdef"])).toEqual([]);
    // Prefix rule needs an input key of at least 3 characters.
    expect(didYouMean("tex", ["TextField"])).toEqual(["TextField"]);
    expect(didYouMean("te", ["TextField"])).toEqual([]);
    // Contains rule needs an input key of at least 4 characters.
    expect(didYouMean("field", ["TextField"])).toEqual(["TextField"]);
    expect(didYouMean("fiel", ["TextField"])).toEqual(["TextField"]);
    expect(didYouMean("fie", ["TextField"])).toEqual([]);
    // Transposition costs 1: "bacd" is one transposition away and "xbcd" one substitution.
    expect(didYouMean("abcd", ["badc", "xbcd", "bacd"])).toEqual(["bacd", "xbcd", "badc"]);
    // Transposition keeps "abcdef" within 2 of "badcef" (two swaps); Levenshtein would need 4.
    expect(didYouMean("abcdef", ["xadcef"])).toEqual([]);
    expect(didYouMean("abcdef", ["badcef"])).toEqual(["badcef"]);
    expect(didYouMean("abcdef", ["bxcdef", "abxyef"])).toEqual(["abxyef", "bxcdef"]);
    // Prefix matches come first among equal distances, then code-point order.
    expect(didYouMean("abc", ["abb", "abcd"])).toEqual(["abcd", "abb"]);
    // Distance first, even when the prefix rule keeps a farther candidate.
    expect(didYouMean("abc", ["abcdef", "xbc"])).toEqual(["xbc", "abcdef"]);
    // Default max is 3; explicit max is honoured.
    const letters = ["abd", "abe", "abf", "abg"];
    expect(didYouMean("abc", letters)).toEqual(["abd", "abe", "abf"]);
    expect(didYouMean("abc", letters, 2)).toEqual(["abd", "abe"]);
    // Original spelling is returned and duplicates are removed.
    expect(didYouMean("abc", ["ABD"])).toEqual(["ABD"]);
    expect(didYouMean("abc", ["abd", "abd", "abe"])).toEqual(["abd", "abe"]);
  });
});
