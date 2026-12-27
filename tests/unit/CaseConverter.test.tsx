import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CaseConverter } from "@/components/tools/CaseConverter";

function setup(initial: string) {
  const user = userEvent.setup();
  render(<CaseConverter />);
  const box = screen.getByPlaceholderText(/type or paste your text/i) as HTMLTextAreaElement;
  const type = async () => { if (initial) await user.type(box, initial); };
  return { user, box, type };
}

describe("CaseConverter", () => {
  it("TC-U01 converts text to UPPERCASE", async () => {
    const { user, box, type } = setup("hello world");
    await type();
    await user.click(screen.getByRole("button", { name: "UPPERCASE" }));
    expect(box.value).toBe("HELLO WORLD");
  });

  it("TC-U02 converts text to lowercase", async () => {
    const { user, box, type } = setup("HeLLo WoRLD");
    await type();
    await user.click(screen.getByRole("button", { name: "lowercase" }));
    expect(box.value).toBe("hello world");
  });

  it("TC-U03 converts text to Title Case", async () => {
    const { user, box, type } = setup("the quick brown fox");
    await type();
    await user.click(screen.getByRole("button", { name: "Title Case" }));
    expect(box.value).toBe("The Quick Brown Fox");
  });

  it("TC-U04 Title Case keeps apostrophe words correct (it's -> It's)", async () => {
    const { user, box, type } = setup("it's john's book");
    await type();
    await user.click(screen.getByRole("button", { name: "Title Case" }));
    expect(box.value).toBe("It's John's Book");
  });

  it("TC-U05 Sentence case capitalises after . ! ?", async () => {
    const { user, box, type } = setup("HELLO THERE. how are you? fine!");
    await type();
    await user.click(screen.getByRole("button", { name: "Sentence case" }));
    expect(box.value).toBe("Hello there. How are you? Fine!");
  });

  it("TC-U06 tOGGLE cASE swaps the case of every letter", async () => {
    const { user, box, type } = setup("Hello World");
    await type();
    await user.click(screen.getByRole("button", { name: "tOGGLE cASE" }));
    expect(box.value).toBe("hELLO wORLD");
  });

  it("TC-U07 live counter shows characters and words", async () => {
    const { type } = setup("one two three");
    await type();
    expect(screen.getByText("13 Characters")).toBeInTheDocument();
    expect(screen.getByText("3 Words")).toBeInTheDocument();
  });

  it("TC-U08 Clear button empties the editor", async () => {
    const { user, box, type } = setup("some text");
    await type();
    await user.click(screen.getByRole("button", { name: /clear/i }));
    expect(box.value).toBe("");
    expect(screen.getByText("0 Words")).toBeInTheDocument();
  });
});
