import { render, screen, fireEvent } from "@testing-library/react";
import { RemoveDuplicates } from "@/components/tools/RemoveDuplicates";

const editor = () => screen.getByPlaceholderText(/one item per line/i) as HTMLTextAreaElement;
const run = () => fireEvent.click(screen.getByRole("button", { name: "Remove Duplicates" }));

describe("RemoveDuplicates", () => {
  beforeEach(() => render(<RemoveDuplicates />));

  it("TC-U27 keeps the first occurrence of each line in order", () => {
    fireEvent.change(editor(), { target: { value: "apple\nbanana\napple\ncherry\nbanana" } });
    run();
    expect(editor().value).toBe("apple\nbanana\ncherry");
    expect(screen.getByText("Current lines: 3")).toBeInTheDocument();
  });

  it("TC-U28 ignore whitespace option (on by default / off)", () => {
    fireEvent.change(editor(), { target: { value: "apple\n  apple  " } });
    run();
    expect(editor().value).toBe("apple");
    fireEvent.click(screen.getByLabelText(/ignore leading\/trailing whitespace/i));
    fireEvent.change(editor(), { target: { value: "apple\n  apple  " } });
    run();
    expect(editor().value).toBe("apple\n  apple  ");
  });

  it("TC-U29 ignore case option", () => {
    fireEvent.change(editor(), { target: { value: "Apple\napple\nAPPLE" } });
    run();
    expect(editor().value).toBe("Apple\napple\nAPPLE");
    fireEvent.click(screen.getByLabelText(/ignore case/i));
    run();
    expect(editor().value).toBe("Apple");
  });
});
