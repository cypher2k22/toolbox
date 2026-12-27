import { render, screen, fireEvent } from "@testing-library/react";
import { WordCounter } from "@/components/tools/WordCounter";

const stat = (label: string) =>
  screen.getByText(label, { selector: "span" }).previousElementSibling!.textContent;

function typeText(value: string) {
  render(<WordCounter />);
  fireEvent.change(screen.getByPlaceholderText(/start typing/i), { target: { value } });
}

describe("WordCounter", () => {
  it("TC-U09 shows zero for every statistic when empty", () => {
    render(<WordCounter />);
    expect(stat("Words")).toBe("0");
    expect(stat("Characters")).toBe("0");
    expect(stat("Sentences")).toBe("0");
    expect(stat("Paragraphs")).toBe("0");
    expect(stat("Reading Time")).toBe("0 min");
  });

  it("TC-U10 counts words ignoring extra spaces", () => {
    typeText("  The   quick brown   fox  ");
    expect(stat("Words")).toBe("4");
  });

  it("TC-U11 counts characters with and without spaces", () => {
    typeText("ab cd");
    expect(stat("Characters")).toBe("5");
    expect(stat("Without Spaces")).toBe("4");
  });

  it("TC-U12 counts sentences and paragraphs", () => {
    typeText("Hello world. How are you?\n\nI am fine!");
    expect(stat("Sentences")).toBe("3");
    expect(stat("Paragraphs")).toBe("2");
  });

  it("TC-U13 reading time boundary: 238 words = 1 min, 239 words = 2 min", () => {
    const { unmount } = render(<WordCounter />);
    fireEvent.change(screen.getByPlaceholderText(/start typing/i), {
      target: { value: Array(238).fill("word").join(" ") },
    });
    expect(stat("Reading Time")).toBe("1 min");
    unmount();
    typeText(Array(239).fill("word").join(" "));
    expect(stat("Reading Time")).toBe("2 min");
  });
});
