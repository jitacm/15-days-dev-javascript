import { run } from "./testRunner.js";
import { split, rename } from "../js/renameEngine.js";
import { conflicts, valid } from "../js/validator.js";
import { digest } from "../js/duplicateDetector.js";
import { category } from "../js/categorizer.js";
import { size } from "../js/utils.js";
run([
  ["Parse", ["a.b", ".js"], () => split("a.b.js")],
  ["Preserve", "A.Jpg", () => rename("a.Jpg", { mode: "Uppercase" })],
  ["Prefix", "xa", () => rename("a", { prefix: "x" })],
  ["Suffix", "ay", () => rename("a", { suffix: "y" })],
  ["Sequence", "002.png", () => rename("a.png", { number: "only" }, 1)],
  ["Collision", 1, () => conflicts(["A", "a"]).size],
  [
    "Content",
    true,
    async () =>
      (await digest(new File(["abc"], "a"))) ===
      (await digest(new File(["abc"], "b"))),
  ],
  ["Invalid", false, () => valid("abc?")],
  [
    "Reserved COM numeric names (case-insensitive)",
    false,
    () =>
      ["COM1.txt", "COM2.txt", "COM3.txt", "COM4.txt", "COM5.txt", "COM6.txt", "COM7.txt", "COM8.txt", "COM9.txt", "com1.txt", "cOm9.log"].some(valid),
  ],
  [
    "Reserved LPT numeric names (case-insensitive)",
    false,
    () =>
      ["LPT1.txt", "LPT2.txt", "LPT3.txt", "LPT4.txt", "LPT5.txt", "LPT6.txt", "LPT7.txt", "LPT8.txt", "LPT9.txt", "lpt1.txt", "LpT9.log"].some(valid),
  ],
  [
    "Reserved superscript device aliases",
    false,
    () =>
      ["COM¹.txt", "COM².txt", "COM³.txt", "LPT¹.txt", "LPT².txt", "LPT³.txt"].some(valid),
  ],
  [
    "Reserved device names without extensions",
    false,
    () => ["COM1", "COM9", "LPT1", "LPT9", "COM¹", "LPT³"].some(valid),
  ],
  [
    "Non-reserved COM and LPT numbers remain valid",
    true,
    () => ["COM0.txt", "LPT0.txt", "COM10.txt", "LPT10.txt"].every(valid),
  ],
  ["Category", "Videos", () => category(".mp4")],
  ["Size", "1.00 KiB", () => size(1024)],
  ["Dotfile", [".env", ""], () => split(".env")],
]);
