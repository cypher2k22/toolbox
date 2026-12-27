import { render, screen, fireEvent } from "@testing-library/react";
import { Base64Encoder } from "@/components/tools/Base64Encoder";

const output = () => screen.getAllByRole("textbox")[1] as HTMLTextAreaElement;

describe("Base64Encoder", () => {
  it("TC-U14 encodes ASCII text to standard Base64", () => {
    render(<Base64Encoder />);
    fireEvent.change(screen.getByPlaceholderText(/enter text to encode/i), { target: { value: "Hello, World!" } });
    expect(output().value).toBe("SGVsbG8sIFdvcmxkIQ==");
  });

  it("TC-U15 encodes UTF-8 text (Tamil and emoji)", () => {
    render(<Base64Encoder />);
    fireEvent.change(screen.getByPlaceholderText(/enter text to encode/i), { target: { value: "வணக்கம் 👋" } });
    expect(output().value).toBe(Buffer.from("வணக்கம் 👋", "utf8").toString("base64"));
  });

  it("TC-U16 decodes valid Base64 back to text", () => {
    render(<Base64Encoder />);
    fireEvent.click(screen.getByRole("button", { name: /decode from base64/i }));
    fireEvent.change(screen.getByPlaceholderText(/enter base64 to decode/i), { target: { value: "SGVsbG8sIFdvcmxkIQ==" } });
    expect(output().value).toBe("Hello, World!");
  });

  it("TC-U17 shows an error for invalid Base64", () => {
    render(<Base64Encoder />);
    fireEvent.click(screen.getByRole("button", { name: /decode from base64/i }));
    fireEvent.change(screen.getByPlaceholderText(/enter base64 to decode/i), { target: { value: "%%%not-base64%%%" } });
    expect(screen.getByText("Invalid Base64 string")).toBeInTheDocument();
    expect(output().value).toBe("");
  });

  it("TC-U18 produces no output for blank input", () => {
    render(<Base64Encoder />);
    fireEvent.change(screen.getByPlaceholderText(/enter text to encode/i), { target: { value: "   " } });
    expect(output().value).toBe("");
    expect(screen.queryByText(/invalid/i)).not.toBeInTheDocument();
  });
});
