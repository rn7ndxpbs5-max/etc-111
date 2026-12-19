import type { DivisionId, ServiceDivision, ServiceItem } from '../types/domain';
import { DIVISION_GROUPS, SERVICE_DIVISIONS } from './divisions';
import { INTERNATIONAL_TAX_SERVICES, TAX_SERVICES } from './servicesTax';
import { TRANSFER_PRICING_SERVICES } from './servicesTransferPricing';
import { ACCOUNTING_SERVICES } from './servicesAccounting';
import { AUDIT_SERVICES, REPORTING_SERVICES } from './servicesReportingAudit';
import { COMPANY_FORMATION_SERVICES, CORPORATE_LEGAL_SERVICES } from './servicesCorporateLegal';
import { ADVISORY_SERVICES } from './servicesAdvisory';
import {
  BUSINESS_VALUATION_SERVICES,
  FEASIBILITY_STUDIES_SERVICES,
  OUTSOURCED_CFO_SERVICES,
} from './servicesFinanceExpansion';
import { COST_ACCOUNTING_SERVICES, PAYROLL_SERVICES } from './servicesCostPayrollErp';
import { SOCIAL_INSURANCE_SERVICES, WORKFORCE_SERVICES } from './servicesSocialInsurance';
import {
  BUSINESS_COMPLIANCE_SERVICES,
  BUSINESS_OUTSOURCING_SERVICES,
  CONTRACTORS_SI_SERVICES,
} from './servicesOutsourcingCompliance';

export { DIVISION_GROUPS, SERVICE_DIVISIONS };

export const INITIAL_SERVICES: ServiceItem[] = [
  ...TAX_SERVICES,
  ...INTERNATIONAL_TAX_SERVICES,
  ...TRANSFER_PRICING_SERVICES,
  ...ACCOUNTING_SERVICES,
  ...REPORTING_SERVICES,
  ...AUDIT_SERVICES,
  ...COMPANY_FORMATION_SERVICES,
  ...CORPORATE_LEGAL_SERVICES,
  ...ADVISORY_SERVICES,
  ...OUTSOURCED_CFO_SERVICES,
  ...BUSINESS_VALUATION_SERVICES,
  ...FEASIBILITY_STUDIES_SERVICES,
  ...COST_ACCOUNTING_SERVICES,
  ...SOCIAL_INSURANCE_SERVICES,
  ...CONTRACTORS_SI_SERVICES,
  ...WORKFORCE_SERVICES,
  ...PAYROLL_SERVICES,
  ...BUSINESS_OUTSOURCING_SERVICES,
  ...BUSINESS_COMPLIANCE_SERVICES,
];

export function getDivisionById(id: string): ServiceDivision | undefined {
  return SERVICE_DIVISIONS.find((d) => d.id === id || d.slug === id);
}

export function getDivisionBySlug(slug: string): ServiceDivision | undefined {
  return SERVICE_DIVISIONS.find((d) => d.slug === slug);
}

export function getHomepageDivisions(): ServiceDivision[] {
  return SERVICE_DIVISIONS.filter((d) => d.homepageFeatured);
}

export function getServicesByDivision(services: ServiceItem[], divisionId: DivisionId): ServiceItem[] {
  return services
    .filter((s) => s.divisionId === divisionId)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}
