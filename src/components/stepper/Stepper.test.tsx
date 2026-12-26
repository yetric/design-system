import { fireEvent, render, screen } from "@testing-library/react";
import { Stepper } from "./Stepper";

const steps = [
  { title: "Account", description: "Create your account" },
  { title: "Profile", description: "Set up your profile" },
  { title: "Review", description: "Review and submit" },
];

describe("Stepper", () => {
  it("renders all step titles", () => {
    render(<Stepper steps={steps} activeStep={0} />);
    expect(screen.getAllByText("Account")[0]).toBeInTheDocument();
    expect(screen.getByText("Profile")).toBeInTheDocument();
    expect(screen.getByText("Review")).toBeInTheDocument();
  });

  it("marks current step with aria-current=step", () => {
    render(<Stepper steps={steps} activeStep={1} />);
    const [first, second] = screen.getAllByRole("listitem");
    expect(second).toHaveAttribute("aria-current", "step");
    expect(first).toHaveTextContent("Account (completed)");
  });

  it("renders step descriptions", () => {
    render(<Stepper steps={steps} activeStep={0} />);
    expect(screen.getByText("Create your account")).toBeInTheDocument();
  });

  it("lets people go back, but not ahead", () => {
    const onStepClick = vi.fn();
    render(<Stepper steps={steps} activeStep={1} onStepClick={onStepClick} />);
    fireEvent.click(screen.getByRole("button", { name: /Account/ }));
    expect(onStepClick).toHaveBeenCalledWith(0);
    expect(screen.queryByRole("button", { name: /Review/ })).not.toBeInTheDocument();
  });

  it("says when a step needs attention", () => {
    render(<Stepper steps={[{ title: "Pay", error: true }]} orientation="vertical" />);
    expect(screen.getByRole("listitem")).toHaveTextContent("Pay (needs attention)");
  });

  it("renders nav element", () => {
    const { container } = render(<Stepper steps={steps} activeStep={0} />);
    expect(container.querySelector("nav")).toBeInTheDocument();
  });

  it("can be shown before the first step has started", () => {
    render(<Stepper steps={steps} activeStep={-1} />);
    expect(screen.getAllByRole("listitem")[0]).not.toHaveAttribute("aria-current");
  });
});
