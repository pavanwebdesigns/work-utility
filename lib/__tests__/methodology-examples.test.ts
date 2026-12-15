import { calculateFdReturns } from "@/lib/fd-calculator";
import { calculateGst } from "@/lib/gst-calculator";
import { calculateHRA } from "@/lib/hra-calculator";
import { percentOf } from "@/lib/percentage-calculator";
import { calculatePpf } from "@/lib/ppf-calculator";
import { compareTaxRegimes } from "@/lib/tax-regime-comparison";
import { METHODOLOGY_EXAMPLES } from "@/lib/tool-methodology";

describe("Methodology worked examples match tool libs", () => {
  it("gst-calculator example", () => {
    const ex = METHODOLOGY_EXAMPLES["gst-calculator"];
    const again = calculateGst(ex.amount, ex.rate, "add");
    expect(again).not.toBeNull();
    expect(again!.gstAmount).toBe(ex.gstAmount);
    expect(again!.totalAmount).toBe(ex.totalAmount);
  });

  it("hra-calculator example", () => {
    const ex = METHODOLOGY_EXAMPLES["hra-calculator"];
    const again = calculateHRA(ex.input);
    expect(again.exemptHRA).toBe(ex.result.exemptHRA);
    expect(again.taxableHRA).toBe(ex.result.taxableHRA);
  });

  it("tax-regime-comparison example", () => {
    const ex = METHODOLOGY_EXAMPLES["tax-regime-comparison"];
    const again = compareTaxRegimes(ex.input);
    expect(again).not.toBeNull();
    expect(again!.oldRegime.totalTax).toBe(ex.result.oldRegime.totalTax);
    expect(again!.newRegime.totalTax).toBe(ex.result.newRegime.totalTax);
    expect(again!.verdict).toBe(ex.result.verdict);
  });

  it("fd-calculator example", () => {
    const ex = METHODOLOGY_EXAMPLES["fd-calculator"];
    const again = calculateFdReturns(
      ex.principal,
      ex.rate,
      ex.tenureYears,
      "quarterly",
    );
    expect(again).not.toBeNull();
    expect(again!.maturityAmount).toBe(ex.result.maturityAmount);
    expect(again!.interestEarned).toBe(ex.result.interestEarned);
  });

  it("ppf-calculator example", () => {
    const ex = METHODOLOGY_EXAMPLES["ppf-calculator"];
    const again = calculatePpf(ex.annualInvestment, ex.tenureYears, ex.rate);
    expect(again).not.toBeNull();
    expect(again!.maturityValue).toBe(ex.result.maturityValue);
    expect(again!.totalInvested).toBe(ex.result.totalInvested);
  });

  it("percentage-calculator example", () => {
    const ex = METHODOLOGY_EXAMPLES["percentage-calculator"];
    expect(percentOf(ex.partPercent, ex.whole)).toBe(ex.result);
  });
});
