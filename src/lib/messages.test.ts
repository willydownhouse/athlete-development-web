import { describe, expect, it } from "vitest";

import { getMessages } from "./messages";

describe("getMessages", () => {
  it("returns English chrome by default", () => {
    expect(getMessages().nav.today).toBe("Today");
    expect(getMessages("en").nav.chat).toBe("Toby");
    expect(getMessages("en").nav.newChat).toBe("New chat");
    expect(getMessages("en").nav.moreThreads).toBe("More");
    expect(getMessages("en").nav.archiveThread).toBe("Archive");
    expect(getMessages("en").nav.unarchiveThread).toBe("Unarchive");
    expect(getMessages("en").nav.archivedThreads).toBe("Archived");
    expect(getMessages("en").nav.archivedThreadsEmpty).toBe("No archived conversations");
    expect(getMessages("en").nav.onboarding).toBe("Onboarding");
  });

  it("returns Finnish chrome", () => {
    expect(getMessages("fi").nav.today).toBe("Tänään");
    expect(getMessages("fi").nav.chat).toBe("Toby");
    expect(getMessages("fi").nav.newChat).toBe("Uusi keskustelu");
    expect(getMessages("fi").nav.moreThreads).toBe("Lisää");
    expect(getMessages("fi").nav.archiveThread).toBe("Arkistoi");
    expect(getMessages("fi").nav.unarchiveThread).toBe("Palauta");
    expect(getMessages("fi").nav.archivedThreads).toBe("Arkistoidut");
    expect(getMessages("fi").nav.archivedThreadsEmpty).toBe("Ei arkistoituja keskusteluja");
    expect(getMessages("fi").nav.onboarding).toBe("Onboarding");
    expect(getMessages("fi").dashboard.todaysEvents).toBe("Tänään");
  });

  it("interpolates pending invite counts", () => {
    expect(getMessages("en").nav.pendingInvites(0)).toBe("Invites");
    expect(getMessages("en").nav.pendingInvites(2)).toBe("Invites, 2 pending");
    expect(getMessages("fi").nav.pendingInvites(2)).toBe("Kutsut, 2 odottavaa");
  });

  it("interpolates weekly event counts", () => {
    expect(getMessages("en").dashboard.eventsThisWeek(1)).toBe("1 event this week");
    expect(getMessages("en").dashboard.eventsThisWeek(3)).toBe("3 events this week");
    expect(getMessages("fi").dashboard.eventsThisWeek(1)).toBe("1 tapahtuma tällä viikolla");
    expect(getMessages("fi").dashboard.eventsThisWeek(3)).toBe("3 tapahtumaa tällä viikolla");
  });

  it("localizes web-owned action and load errors", () => {
    expect(getMessages("en").actions.signInAgain).toBe("You need to sign in again");
    expect(getMessages("fi").actions.signInAgain).toBe("Kirjaudu sisään uudelleen");
    expect(getMessages("en").actions.loadAthletes).toBe("Unable to load athletes");
    expect(getMessages("fi").actions.loadAthletes).toBe("Urheilijoita ei voitu ladata");
    expect(getMessages("en").actions.copyLimit(20)).toBe("You can copy up to 20 events at a time");
    expect(getMessages("fi").actions.copyLimit(20)).toBe(
      "Voit kopioida enintään 20 tapahtumaa kerralla",
    );
    expect(getMessages("en").actions.chatThreadNotFound).toBe(
      "This conversation could not be found",
    );
    expect(getMessages("fi").actions.chatThreadNotFound).toBe("Keskustelua ei löytynyt");
  });

  it("names how many weeks a monthly report needs", () => {
    expect(getMessages("en").reports.monthReason.notEnoughWeeks(3, 5)).toBe(
      "At least 3 of 5 weeks need a report.",
    );
    expect(getMessages("en").reports.monthReason.notEnoughWeeks(2, 4)).toBe(
      "At least 2 of 4 weeks need a report.",
    );
    expect(getMessages("fi").reports.monthReason.notEnoughWeeks(3, 5)).toBe(
      "Vähintään 3/5 viikolta tarvitaan raportti.",
    );
  });
});
