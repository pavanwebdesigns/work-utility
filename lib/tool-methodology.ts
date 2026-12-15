import { calculateFdReturns } from "@/lib/fd-calculator";
import { calculateGst } from "@/lib/gst-calculator";
import { calculateHRA } from "@/lib/hra-calculator";
import { percentOf } from "@/lib/percentage-calculator";
import { calculatePpf, PPF_DEFAULT_RATE } from "@/lib/ppf-calculator";
import { compareTaxRegimes } from "@/lib/tax-regime-comparison";

export type MethodologySource = {
  label: string;
  /** Official domain when known; mark TODO(verify) until Pavan confirms the exact page. */
  href: string;
  todoVerify?: boolean;
};

export type ToolMethodology = {
  formulaPlain: string;
  formula: string;
  workedExample: {
    setup: string;
    result: string;
  };
  assumptions: string[];
  sources: MethodologySource[];
  verifiedLabel: string;
};

function inr(n: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(n);
}

/** Stable worked-example inputs — results come from lib/* calculators (see unit tests). */
export const METHODOLOGY_EXAMPLES = {
  "gst-calculator": (() => {
    const amount = 10_000;
    const rate = 18; // TODO(verify): GST slab used in example
    const result = calculateGst(amount, rate, "add");
    if (!result) throw new Error("gst example failed");
    return {
      amount,
      rate,
      gstAmount: result.gstAmount,
      totalAmount: result.totalAmount,
      cgst: result.cgst,
      sgst: result.sgst,
    };
  })(),
  "hra-calculator": (() => {
    const input = {
      basicSalary: 40_000,
      dearnessAllowance: 0,
      hraReceived: 20_000,
      rentPaid: 25_000,
      isMetroCity: true,
    };
    const result = calculateHRA(input);
    return { input, result };
  })(),
  "tax-regime-comparison": (() => {
    const input = {
      annualGrossSalary: 1_200_000,
      hraReceivedMonthly: 20_000,
      rentPaidMonthly: 25_000,
      isMetroCity: true,
      section80c: 150_000, // TODO(verify): 80C limit in assumptions
      section80d: 25_000, // TODO(verify)
      otherDeductions: 0,
    };
    const result = compareTaxRegimes(input);
    if (!result) throw new Error("tax regime example failed");
    return { input, result };
  })(),
  "fd-calculator": (() => {
    const principal = 100_000;
    const rate = 7; // TODO(verify): sample bank FD rate
    const tenureYears = 3;
    const result = calculateFdReturns(principal, rate, tenureYears, "quarterly");
    if (!result) throw new Error("fd example failed");
    return { principal, rate, tenureYears, result };
  })(),
  "ppf-calculator": (() => {
    const annualInvestment = 150_000; // TODO(verify): annual PPF limit
    const tenureYears = 15; // TODO(verify): lock-in
    const rate = PPF_DEFAULT_RATE; // TODO(verify): current PPF rate
    const result = calculatePpf(annualInvestment, tenureYears, rate);
    if (!result) throw new Error("ppf example failed");
    return { annualInvestment, tenureYears, rate, result };
  })(),
  "percentage-calculator": (() => {
    const partPercent = 18;
    const whole = 50_000;
    const result = percentOf(partPercent, whole);
    if (result == null) throw new Error("percentage example failed");
    return { partPercent, whole, result };
  })(),
} as const;

export const TOOL_METHODOLOGY: Partial<
  Record<keyof typeof METHODOLOGY_EXAMPLES, ToolMethodology>
> = {
  "gst-calculator": {
    formulaPlain:
      "GST is a percentage of the taxable value. For add-GST mode, tax = amount × rate. CGST and SGST each take half of that tax (intra-state). Rates and which goods use which slab are TODO(verify).",
    formula:
      "GST = Amount × (Rate ÷ 100); CGST = SGST = GST ÷ 2; Total = Amount + GST. Rate slabs: TODO(verify).",
    workedExample: {
      setup: `Taxable amount ${inr(METHODOLOGY_EXAMPLES["gst-calculator"].amount)} at ${METHODOLOGY_EXAMPLES["gst-calculator"].rate}% GST (TODO(verify) slab), add-GST mode.`,
      result: `GST ${inr(METHODOLOGY_EXAMPLES["gst-calculator"].gstAmount)} (CGST ${inr(METHODOLOGY_EXAMPLES["gst-calculator"].cgst)} + SGST ${inr(METHODOLOGY_EXAMPLES["gst-calculator"].sgst)}); total ${inr(METHODOLOGY_EXAMPLES["gst-calculator"].totalAmount)}.`,
    },
    assumptions: [
      "Intra-state supply: CGST = SGST = half of GST (IGST not shown).",
      "Rate used in the example is TODO(verify) against the current GST rate schedule.",
      "No cess, exemptions, or composition scheme rules applied.",
    ],
    sources: [
      {
        label: "GST portal / CBIC (TODO(verify) exact page)",
        href: "https://www.gst.gov.in/",
        todoVerify: true,
      },
    ],
    verifiedLabel: "Verified TODO(verify)",
  },
  "hra-calculator": {
    formulaPlain:
      "Exempt HRA is the minimum of: actual HRA received; a metro/non-metro % of basic+DA (TODO(verify) percentages); and rent paid minus 10% of basic+DA (TODO(verify) 10% rule).",
    formula:
      "Exempt = min(HRA received, TODO(verify)% × (Basic+DA) [metro] or TODO(verify)% [non-metro], Rent − TODO(verify)% × (Basic+DA)); Taxable HRA = HRA − Exempt.",
    workedExample: {
      setup: `Monthly basic ${inr(METHODOLOGY_EXAMPLES["hra-calculator"].input.basicSalary)}, HRA ${inr(METHODOLOGY_EXAMPLES["hra-calculator"].input.hraReceived)}, rent ${inr(METHODOLOGY_EXAMPLES["hra-calculator"].input.rentPaid)}, metro city (TODO(verify) metro list).`,
      result: `Exempt HRA ${inr(METHODOLOGY_EXAMPLES["hra-calculator"].result.exemptHRA)}/month; taxable HRA ${inr(METHODOLOGY_EXAMPLES["hra-calculator"].result.taxableHRA)}/month.`,
    },
    assumptions: [
      "Old-regime style HRA exemption only; new-regime treatment is TODO(verify).",
      "Metro vs non-metro percentages and the 10%-of-salary rent rule are TODO(verify).",
      "DA included in basic+DA when provided; example uses DA = 0.",
    ],
    sources: [
      {
        label: "Income Tax Department — HRA (TODO(verify) exact page)",
        href: "https://www.incometax.gov.in/",
        todoVerify: true,
      },
    ],
    verifiedLabel: "Verified TODO(verify)",
  },
  "tax-regime-comparison": {
    formulaPlain:
      "Compare total tax under old vs new regime for the same gross salary: apply HRA/80C/80D (old) or new-regime slabs and standard deduction (TODO(verify) all limits and slabs), then pick the lower tax.",
    formula:
      "Old tax = f(gross, HRA exempt, 80C, 80D, …) with TODO(verify) slabs; New tax = f(gross) with TODO(verify) slabs & standard deduction; Verdict = argmin(old, new).",
    workedExample: {
      setup: `Gross ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].input.annualGrossSalary)}/year; HRA ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].input.hraReceivedMonthly)}/mo; rent ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].input.rentPaidMonthly)}/mo; metro; 80C ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].input.section80c)} (TODO(verify) cap); 80D ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].input.section80d)} (TODO(verify)).`,
      result: `Old-regime tax ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].result.oldRegime.totalTax)}; new-regime tax ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].result.newRegime.totalTax)}; verdict: ${METHODOLOGY_EXAMPLES["tax-regime-comparison"].result.verdict} (saves ${inr(METHODOLOGY_EXAMPLES["tax-regime-comparison"].result.savingsAmount)}).`,
    },
    assumptions: [
      "Slabs, rebates, surcharge, cess, and standard deduction amounts are TODO(verify) for the active FY.",
      "80C/80D caps and eligible expenses are TODO(verify).",
      "HRA exemption inputs feed the old-regime path only.",
    ],
    sources: [
      {
        label: "Income Tax Department (TODO(verify) regime pages)",
        href: "https://www.incometax.gov.in/",
        todoVerify: true,
      },
    ],
    verifiedLabel: "Verified TODO(verify)",
  },
  "fd-calculator": {
    formulaPlain:
      "Fixed-deposit maturity uses compound interest: principal grows at the quoted annual rate with a compounding frequency (monthly/quarterly/yearly). Bank rates and tenure rules are TODO(verify).",
    formula:
      "A = P × (1 + r/n)^(n×t); Interest = A − P. Here r = annual rate (TODO(verify)), n = compounds/year, t = years.",
    workedExample: {
      setup: `Principal ${inr(METHODOLOGY_EXAMPLES["fd-calculator"].principal)}, rate ${METHODOLOGY_EXAMPLES["fd-calculator"].rate}% p.a. (TODO(verify)), ${METHODOLOGY_EXAMPLES["fd-calculator"].tenureYears} years, quarterly compounding.`,
      result: `Maturity ${inr(METHODOLOGY_EXAMPLES["fd-calculator"].result.maturityAmount)}; interest earned ${inr(METHODOLOGY_EXAMPLES["fd-calculator"].result.interestEarned)}.`,
    },
    assumptions: [
      "No TDS, premature-withdrawal penalty, or senior-citizen rate differential.",
      "Example rate is illustrative — TODO(verify) against a real bank quote.",
      "Compounding frequency matches the bank’s product terms (TODO(verify)).",
    ],
    sources: [
      {
        label: "Bank FD rate cards (TODO(verify) specific bank)",
        href: "https://www.rbi.org.in/",
        todoVerify: true,
      },
    ],
    verifiedLabel: "Verified TODO(verify)",
  },
  "ppf-calculator": {
    formulaPlain:
      "PPF compounds yearly on the running balance after each year’s deposit. Annual contribution limits, tenure, and interest rate are TODO(verify).",
    formula:
      "Each year: Balance += Deposit; Interest = Balance × Rate; Balance += Interest. Rate, min/max deposit, and 15-year lock-in are TODO(verify).",
    workedExample: {
      setup: `Annual deposit ${inr(METHODOLOGY_EXAMPLES["ppf-calculator"].annualInvestment)} (TODO(verify) cap), ${METHODOLOGY_EXAMPLES["ppf-calculator"].tenureYears} years (TODO(verify) tenure), rate ${METHODOLOGY_EXAMPLES["ppf-calculator"].rate}% (TODO(verify)).`,
      result: `Maturity ${inr(METHODOLOGY_EXAMPLES["ppf-calculator"].result.maturityValue)}; total invested ${inr(METHODOLOGY_EXAMPLES["ppf-calculator"].result.totalInvested)}; interest ${inr(METHODOLOGY_EXAMPLES["ppf-calculator"].result.totalInterest)}.`,
    },
    assumptions: [
      "Deposits assumed at the start of each year for interest (TODO(verify) vs actual PPF day-count rules).",
      "Estimated tax-saved figure uses a flat 30% illustration — TODO(verify) against actual slab/rebate.",
      "Partial withdrawal / loan year gates shown by the tool are TODO(verify).",
    ],
    sources: [
      {
        label: "India Post / MoF PPF (TODO(verify) exact page)",
        href: "https://www.indiapost.gov.in/",
        todoVerify: true,
      },
    ],
    verifiedLabel: "Verified TODO(verify)",
  },
  "percentage-calculator": {
    formulaPlain:
      "Basic percentage: part = (percent ÷ 100) × whole. Other modes (what %, change, add/subtract) use the same ratio ideas with no tax/finance slabs.",
    formula: "Part = (P ÷ 100) × Whole.",
    workedExample: {
      setup: `${METHODOLOGY_EXAMPLES["percentage-calculator"].partPercent}% of ${inr(METHODOLOGY_EXAMPLES["percentage-calculator"].whole)}.`,
      result: `${inr(METHODOLOGY_EXAMPLES["percentage-calculator"].result)}.`,
    },
    assumptions: [
      "Pure arithmetic — no rounding rules beyond IEEE floating point then currency formatting.",
      "Not a substitute for GST/tax calculators when a statutory rate applies (TODO(verify) which rate).",
    ],
    sources: [
      {
        label: "Arithmetic definition of percent (no statutory source)",
        href: "https://workutilities.com/tools/percentage-calculator",
        todoVerify: true,
      },
    ],
    verifiedLabel: "Verified TODO(verify)",
  },
};

export function getToolMethodology(
  slug: string,
): ToolMethodology | null {
  return TOOL_METHODOLOGY[slug as keyof typeof TOOL_METHODOLOGY] ?? null;
}
