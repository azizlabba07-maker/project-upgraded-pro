import { describe, it, expect } from "vitest";
import { buildAdobeCsv, cleanAdobeTitle } from "./csvExport";

const base: any = { name: "img001.jpg", title: "Red Fox, in Snow!", keywords: ["Fox", "fox", "snow"], category: "Animals" };
describe("official Adobe CSV", () => {
  it("exports exactly 5 columns with numeric category", () => {
    const { csv } = buildAdobeCsv([base]);
    const [head, row] = csv.split("\n");
    expect(head).toBe("Filename,Title,Keywords,Category,Releases");
    expect(row).toContain('"img001.jpg","Red Fox in Snow","fox,snow",1,""');
  });
  it("flags long filenames and duplicate titles", () => {
    const long = { ...base, name: "a".repeat(35) + ".jpg" };
    const { issues } = buildAdobeCsv([long, long]);
    expect(issues.some(i => i.includes("30"))).toBe(true);
    expect(issues.some(i => i.includes("مكرر"))).toBe(true);
  });
  it("caps title at 70 chars", () => {
    expect(cleanAdobeTitle("word ".repeat(30)).length).toBeLessThanOrEqual(70);
  });
});
