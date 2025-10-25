
export enum TaxType {
  SimplesNacional = 'Simples Nacional',
  IRPJ = 'IRPJ (Lucro Presumido)',
  ISS = 'ISS',
  ICMS = 'ICMS',
}

export interface CalculationInput {
  id: string;
  taxType: TaxType;
  revenue: number;
  category: 'Comércio' | 'Serviços';
  customRate?: number; 
}

export interface CalculationResult {
  taxName: string;
  baseValue: number;
  effectiveRate: number; // in percentage
  nominalRate: number; // in percentage
  deduction: number;
  finalAmount: number;
  details: string;
}

export interface CalculationRow extends CalculationInput {
  result: CalculationResult | null;
}
