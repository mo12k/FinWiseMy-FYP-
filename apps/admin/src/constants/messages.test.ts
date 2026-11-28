import {readFileSync} from "node:fs";
import {describe, expect, it} from "vitest";
import {ADMIN_MESSAGES, COMMON, messageFor} from "./messages";

/** Reads the M-code tables from the use case document (the report wording). */
function messagesFromUseCaseDocument(): Record<string, string> {
  const text = readFileSync(new URL("../../../../docs/usecases/UC-18-23_administration.md", import.meta.url), "utf8");
  const found: Record<string, string> = {};
  let useCase = "";
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^## UC-(\d{2}) /);
    if (heading) useCase = `UC${heading[1]}`;
    const row = line.match(/^\| (M\d+) \| (.+) \|$/);
    if (useCase && row) found[`${useCase}_${row[1]}`] = row[2];
  }
  return found;
}

describe("admin messages", () => {
  const fromDocument = messagesFromUseCaseDocument();
  const useCaseCodes = Object.keys(ADMIN_MESSAGES).filter(code => code.startsWith("UC"));

  it("has every M-code of UC-18..UC-23 word for word, and no extra ones", () => {
    expect(Object.keys(fromDocument).length).toBe(20); // UC18 3, UC19 1, UC20 5, UC21 5, UC22 4, UC23 2
    expect([...useCaseCodes].sort()).toEqual(Object.keys(fromDocument).sort());
    for (const code of useCaseCodes) {
      expect([code, ADMIN_MESSAGES[code as keyof typeof ADMIN_MESSAGES]]).toEqual([code, fromDocument[code]]);
    }
  });

  it("has the four shared COMMON messages with the confirmed wording", () => {
    expect(ADMIN_MESSAGES.COMMON_NETWORK).toBe("Unable to connect. Please check your internet connection and try again.");
    expect(ADMIN_MESSAGES.COMMON_SERVER_ERROR).toBe("Something went wrong. Please try again later.");
    expect(ADMIN_MESSAGES.COMMON_TOO_MANY_REQUESTS).toBe("Too many attempts. Please wait 15 minutes and try again.");
    expect(ADMIN_MESSAGES.COMMON_INVALID_REQUEST).toBe("Something went wrong. Please try again.");
  });

  it("turns backend codes into text, unknown codes into the general message", () => {
    expect(messageFor("UC20_M5")).toBe("Please enter a reason for the suspension.");
    expect(messageFor("NOT_A_CODE")).toBe(COMMON.INVALID_REQUEST);
  });
});
