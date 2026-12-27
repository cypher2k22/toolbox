import { render, screen, fireEvent } from "@testing-library/react";
import { JsonFormatter } from "@/components/tools/JsonFormatter";

const editor = () => screen.getByPlaceholderText('{"key": "value"}') as HTMLTextAreaElement;

describe("JsonFormatter", () => {
  beforeEach(() => render(<JsonFormatter />));

  it("TC-U22 formats JSON with 2-space indent", () => {
    fireEvent.change(editor(), { target: { value: '{"a":1,"b":[1,2]}' } });
    fireEvent.click(screen.getByRole("button", { name: /format/i }));
    expect(editor().value).toBe('{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
  });

  it("TC-U23 formats JSON with 4-space indent", () => {
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "4" } });
    fireEvent.change(editor(), { target: { value: '{"a":1}' } });
    fireEvent.click(screen.getByRole("button", { name: /format/i }));
    expect(editor().value).toBe('{\n    "a": 1\n}');
  });

  it("TC-U24 minifies JSON", () => {
    fireEvent.change(editor(), { target: { value: '{\n  "a": 1,\n  "b": true\n}' } });
    fireEvent.click(screen.getByRole("button", { name: "Minify" }));
    expect(editor().value).toBe('{"a":1,"b":true}');
  });

  it("TC-U25 leaves invalid JSON unchanged and shows Invalid JSON", () => {
    fireEvent.change(editor(), { target: { value: "{a:1}" } });
    fireEvent.click(screen.getByRole("button", { name: /format/i }));
    expect(editor().value).toBe("{a:1}");
    expect(screen.getByText("Invalid JSON")).toBeInTheDocument();
  });

  it("TC-U26 formats the JSON literal null (edge case)", () => {
    fireEvent.change(editor(), { target: { value: "  null  " } });
    fireEvent.click(screen.getByRole("button", { name: /format/i }));
    expect(editor().value).toBe("null");
  });
});
