import { run } from "./testRunner.js";
import { split, rename } from "../js/renameEngine.js";
import { conflicts, valid } from "../js/validator.js";
import { digest, groups } from "../js/duplicateDetector.js";
import { toCSV } from "../js/report.js";
import { category } from "../js/categorizer.js";
import { size } from "../js/utils.js";
import { progressPercent } from "../js/progress.js";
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
  ["Category", "Videos", () => category(".mp4")],
  ["Size", "1.00 KiB", () => size(1024)],
  ["Duplicate groups", 2, () => groups([{hash:"same"},{hash:"same"},{hash:"other"}]).get("same")],
  ["CSV commas", true, () => toCSV([{original:"a,b.txt"}]).includes('"a,b.txt"')],
  ["CSV formula safety", true, () => toCSV([{original:"=1+1"}]).includes('"\'=1+1"')],
  ["CSV row endings", true, () => toCSV([{original:"a.txt"}]).includes("\r\n")],
  ["Dotfile", [".env", ""], () => split(".env")],
  ["Progress starts at zero", 0, () => progressPercent(0, 8)],
  ["Progress rounds percentage", 63, () => progressPercent(5, 8)],
  ["Progress caps at one hundred", 100, () => progressPercent(12, 8)],
  ["Progress handles empty batches", 0, () => progressPercent(0, 0)],
]);
