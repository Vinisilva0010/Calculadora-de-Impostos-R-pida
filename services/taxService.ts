import { TaxType, CalculationInput, CalculationResult } from '../types';

// IMPORTANT: These tables and rates are simplified for demonstration purposes.
// For real-world applications, these must be updated according to current legislation.

// Simples Nacional - Anexo III (Serviços)
// Fonte: Lei Complementar 123/2006, atualizada.
const SIMPLES_ANEXO_III_FAIXAS = [
    { upTo: 180000, rate: 0.06, deduction: 0 },
    { upTo: 360000, rate: 0.112, deduction: 9360 },
    { upTo: 720000, rate: 0.135, deduction: 17640 },
    { upTo: 1800000, rate: 0.16, deduction: 35640 },
    { upTo: 3600000, rate: 0.21, deduction: 125640 },
    { upTo: 4800000, rate: 0.33, deduction: 648000 },
];

// Simples Nacional - Anexo I (Comércio)
const SIMPLES_ANEXO_I_FAIXAS = [
    { upTo: 180000, rate: 0.04, deduction: 0 },
    { upTo: 360000, rate: 0.073, deduction: 5940 },
    { upTo: 720000, rate: 0.095, deduction: 13860 },
    { upTo: 1800000, rate: 0.107, deduction: 22500 },
    { upTo: 3600000, rate: 0.143, deduction: 87300 },
    { upTo: 4800000, rate: 0.19, deduction: 378000 },
];

const toCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const calculateSimplesNacional = (revenue: number, category: 'Comércio' | 'Serviços'): CalculationResult => {
    // Para o cálculo, considera-se a receita bruta acumulada dos últimos 12 meses (RBT12).
    // Para simplificar, usaremos o valor informado como a base da RBT12.
    const rbt12 = revenue * 12; // Simplified assumption for annual revenue
    const monthlyRevenue = revenue;
    
    const faixas = category === 'Comércio' ? SIMPLES_ANEXO_I_FAIXAS : SIMPLES_ANEXO_III_FAIXAS;

    const faixa = faixas.find(f => rbt12 <= f.upTo);

    if (!faixa) {
        // Acima do limite do Simples Nacional
        return {
            taxName: `Simples Nacional (${category})`,
            baseValue: monthlyRevenue,
            effectiveRate: 0,
            nominalRate: 0,
            deduction: 0,
            finalAmount: 0,
            details: 'Receita acima do limite do Simples Nacional (R$ 4.8 milhões anuais).',
        };
    }

    const { rate: nominalRate, deduction, upTo } = faixa;
    const effectiveRate = ((rbt12 * nominalRate) - deduction) / rbt12;
    const finalAmount = monthlyRevenue * effectiveRate;

    return {
        taxName: `Simples Nacional (${category})`,
        baseValue: monthlyRevenue,
        effectiveRate: effectiveRate * 100,
        nominalRate: nominalRate * 100,
        deduction,
        finalAmount,
        details: `RBT12 (anual) estimada: ${toCurrency(rbt12)}. Faixa: até ${toCurrency(upTo)}. Alíq. Nominal: ${(nominalRate * 100).toFixed(2)}%. Dedução: ${toCurrency(deduction)}.`,
    };
};

const calculateIRPJ = (revenue: number, category: 'Comércio' | 'Serviços'): CalculationResult => {
    // Lucro Presumido
    const presumpitionRate = category === 'Serviços' ? 0.32 : 0.08;
    const baseValue = revenue * presumpitionRate;
    const irpjRate = 0.15; // 15%
    const standardTax = baseValue * irpjRate;
    let finalAmount = standardTax;
    
    let details = `Base de Cálculo (${(presumpitionRate * 100).toFixed(0)}%): ${toCurrency(baseValue)}. IRPJ Padrão (15%): ${toCurrency(standardTax)}`;

    // Adicional de 10% sobre o que exceder R$ 20.000/mês de lucro
    const monthlyProfitThreshold = 20000;
    if (baseValue > monthlyProfitThreshold) {
        const excess = baseValue - monthlyProfitThreshold;
        const additionalTax = excess * 0.10;
        finalAmount += additionalTax;
        details += `. Adicional (10% sobre ${toCurrency(excess)}): ${toCurrency(additionalTax)}`;
    }

    return {
        taxName: 'IRPJ (Lucro Presumido)',
        baseValue,
        effectiveRate: (finalAmount / revenue) * 100,
        nominalRate: irpjRate * 100,
        deduction: 0,
        finalAmount,
        details,
    };
};


const calculateISS = (revenue: number, customRate: number): CalculationResult => {
    const rate = customRate / 100;
    const finalAmount = revenue * rate;
    return {
        taxName: 'ISS',
        baseValue: revenue,
        effectiveRate: customRate,
        nominalRate: customRate,
        deduction: 0,
        finalAmount,
        details: `Alíquota de ${customRate}% aplicada diretamente sobre o valor do serviço.`,
    };
};

const calculateICMS = (revenue: number, customRate: number): CalculationResult => {
    const rate = customRate / 100;
    const finalAmount = revenue * rate;
    return {
        taxName: 'ICMS',
        baseValue: revenue,
        effectiveRate: customRate,
        nominalRate: customRate,
        deduction: 0,
        finalAmount,
        details: `Alíquota de ${customRate}% aplicada diretamente sobre o valor da venda.`,
    };
};


export const calculateTax = (input: CalculationInput): CalculationResult | null => {
    if (input.revenue <= 0) return null;
    
    switch (input.taxType) {
        case TaxType.SimplesNacional:
            return calculateSimplesNacional(input.revenue, input.category);
        case TaxType.IRPJ:
            return calculateIRPJ(input.revenue, input.category);
        case TaxType.ISS:
            return calculateISS(input.revenue, input.customRate || 5); // Default 5%
        case TaxType.ICMS:
            return calculateICMS(input.revenue, input.customRate || 18); // Default 18%
        default:
            return null;
    }
};