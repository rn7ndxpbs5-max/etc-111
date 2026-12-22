import {
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  ClipboardCheck,
  FileBarChart2,
  FileSpreadsheet,
  Globe2,
  HardHat,
  Landmark,
  LineChart,
  Scale,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { DivisionGroup, DivisionId } from '../types/domain';

export const DIVISION_ICON_MAP: Record<DivisionId, LucideIcon> = {
  'tax-services': Landmark,
  'international-tax': Globe2,
  'transfer-pricing': Scale,
  'accounting-bookkeeping': BookOpen,
  'financial-reporting': FileBarChart2,
  'audit-assurance': ClipboardCheck,
  'management-cost-accounting': Calculator,
  'financial-advisory': LineChart,
  'outsourced-cfo': Briefcase,
  'business-valuation': TrendingUp,
  'feasibility-studies': BarChart3,
  'company-formation': Building2,
  'corporate-legal': Scale,
  'business-outsourcing': FileSpreadsheet,
  'business-compliance': ShieldCheck,
  'social-insurance': ShieldCheck,
  'contractors-social-insurance': HardHat,
  'workforce-personnel': Users,
};

export const GROUP_ICON_MAP: Record<DivisionGroup, LucideIcon> = {
  tax_compliance: Landmark,
  accounting_audit: Wallet,
  advisory_finance: LineChart,
  corporate_legal: Building2,
  insurance_workforce: ShieldCheck,
};

export function getDivisionIcon(divisionId: DivisionId): LucideIcon {
  return DIVISION_ICON_MAP[divisionId] || Briefcase;
}

export function getGroupIcon(group: DivisionGroup): LucideIcon {
  return GROUP_ICON_MAP[group] || Briefcase;
}
