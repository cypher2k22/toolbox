import { render, screen, fireEvent } from "@testing-library/react";
import { UrlEncoder } from "@/components/tools/UrlEncoder";

const output = () => screen.getAllByRole("textbox")[1] as HTMLTextAreaElement;

describe("UrlEncoder", () => {
  it("TC-U19 encodes reserved characters", () => {
    render(<UrlEncoder />);
    fireEvent.change(screen.getByPlaceholderText(/enter text to url encode/i), { target: { value: "a b&c=d/é?" } });
    expect(output().value).toBe("a%20b%26c%3Dd%2F%C3%A9%3F");
  });

  it("TC-U20 decodes an encoded string", () => {
    render(<UrlEncoder />);
    fireEvent.click(screen.getByRole("button", { name: "Decode URL" }));
    fireEvent.change(screen.getByPlaceholderText(/enter url string to decode/i), { target: { value: "hello%20world%21" } });
    expect(output().value).toBe("hello world!");
  });

  it("TC-U21 shows an error for a malformed URL string", () => {
    render(<UrlEncoder />);
    fireEvent.click(screen.getByRole("button", { name: "Decode URL" }));
    fireEvent.change(screen.getByPlaceholderText(/enter url string to decode/i), { target: { value: "%E0%A4%A" } });
    expect(screen.getByText("Malformed URL string")).toBeInTheDocument();
  });
});
