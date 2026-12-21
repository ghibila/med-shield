export interface RegulatoryEntityConfig {
  brandName: string;
  tagline: string;
  legalEntityName: string;
  entityType: "Proprietorship" | "LLP" | "Private Limited";
  isPlaceholderConfig: boolean;
  formMd42Number: string;
  formMd42Status: "Active" | "Application Pending" | "Placeholder";
  stateWholesaleDrugLicense: string;
  gstin: string;
  corporateBankAccountStatus: string;
  paymentGatewayReady: boolean;
  supportedPaymentRails: string[];
  registeredAddress: string;
  complianceOfficerName: string;
  complianceEmail: string;
  supportPhone: string;
  licensingAuthority: string;
}

/**
 * Central regulatory & legal compliance configuration.
 * Update the placeholder license numbers and GSTIN once your entity registration is finalized.
 */
export const COMPLIANCE_CONFIG: RegulatoryEntityConfig = {
  brandName: "MedShield India",
  tagline: "CDSCO-Verified Medical Devices & Orthopaedic Care (B2C + B2B)",
  legalEntityName: "MedShield Healthcare Ventures LLP (Placeholder)",
  entityType: "LLP",
  isPlaceholderConfig: true,
  formMd42Number: "MD-42/MH/2026/000000 (PLACEHOLDER — Replace with issued Form MD-42)",
  formMd42Status: "Placeholder",
  stateWholesaleDrugLicense: "MH-MZ4-20B/21B-000000 (Optional State Wholesale Ref)",
  gstin: "27AABCM0000A1Z5",
  corporateBankAccountStatus: "Configured for Current Account + Razorpay/Cashfree KYC",
  paymentGatewayReady: false,
  supportedPaymentRails: ["UPI / QR", "Cards & NetBanking", "B2B GST NEFT/RTGS", "Pay-on-PO (Verified Clinics)"],
  registeredAddress: "Unit 402, MedTech Logistics Hub, Andheri East, Mumbai, Maharashtra 400069",
  complianceOfficerName: "Regulatory & Quality Desk",
  complianceEmail: "compliance@medshield-india.example",
  supportPhone: "+91-22-4000-0000",
  licensingAuthority: "State Licensing Authority (Medical Devices Rules, 2017 / CDSCO)",
};

export const RISK_TIER_METADATA = {
  "Class A": {
    label: "Class A (Lowest Risk)",
    badgeColor: "emerald",
    summary: "Non-invasive / low-risk essentials sourced in bulk at low unit cost.",
    regulatoryNote: "Must carry manufacturer CDSCO Class A registration & Form MD-42 supply chain trace.",
  },
  "Class B": {
    label: "Class B (Low-to-Moderate Risk)",
    badgeColor: "sky",
    summary: "Active diagnostic & monitoring devices + recurring consumables.",
    regulatoryNote: "Strict CDSCO Class B manufacturing/import license mandatory; zero unbranded grey imports.",
  },
  "Orthopaedic Support": {
    label: "Orthopaedic Support Tiers",
    badgeColor: "amber",
    summary: "High-margin wellness & orthopaedic braces with zero electronic failure risk.",
    regulatoryNote: "Quality-tested medical textiles & supports with clear sizing, HSN, and manufacturer trace.",
  },
} as const;
