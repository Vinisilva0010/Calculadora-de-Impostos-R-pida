import React, { useState, useMemo, useCallback } from 'react';
import { TaxType, CalculationRow } from '../types';
import { calculateTax } from '../services/taxService';
import { TrashIcon, AddIcon, DownloadIcon, InfoIcon } from './Icons';
import { Tooltip } from './Tooltip';
import { exportToCSV, exportToPDF } from '../utils/export';


interface CalculationCardProps {
    row: CalculationRow;
    onUpdate: (id: string, data: Partial<CalculationRow>) => void;
    onRemove: (id: string) => void;
}

const CalculationCard: React.FC<CalculationCardProps> = ({ row, onUpdate, onRemove }) => {
    
    const isCustomRateVisible = row.taxType === TaxType.ISS || row.taxType === TaxType.ICMS;

    const handleUpdate = <T,>(field: keyof CalculationRow, value: T) => {
        onUpdate(row.id, { [field]: value });
    };

    return (
        <div className="bg-zanvexis-dark-card rounded-lg shadow-lg overflow-hidden animate-fade-in transition-all duration-300 hover:shadow-zanvexis-primary/20">
            {/* Card Header */}
            <div className="bg-gray-800/50 p-3 flex justify-between items-center">
                <h3 className="font-bold text-lg text-white">{row.taxType}</h3>
                <button onClick={() => onRemove(row.id)} className="text-gray-500 hover:text-red-400 p-1 rounded-full transition-colors">
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
            
            <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Inputs Section */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-zanvexis-text-dark uppercase tracking-wider">Configuração</h4>
                    <div>
                        <label className="block text-sm font-medium text-zanvexis-text-dark mb-1">Tipo de Imposto</label>
                        <select
                            value={row.taxType}
                            onChange={(e) => handleUpdate('taxType', e.target.value as TaxType)}
                            className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-zanvexis-primary focus:border-zanvexis-primary"
                        >
                            {Object.values(TaxType).map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-zanvexis-text-dark mb-1">Categoria</label>
                         <select
                            value={row.category}
                            onChange={(e) => handleUpdate('category', e.target.value as 'Comércio' | 'Serviços')}
                            className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-zanvexis-primary focus:border-zanvexis-primary disabled:opacity-50"
                            disabled={isCustomRateVisible}
                        >
                            <option value="Serviços">Serviços</option>
                            <option value="Comércio">Comércio</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor={`revenue-${row.id}`} className="block text-sm font-medium text-zanvexis-text-dark mb-1">
                            Receita / Valor Mensal
                             <Tooltip text="Informe o valor base para o cálculo do imposto. Para Simples Nacional, este valor é usado para estimar a receita anual (RBT12).">
                                <InfoIcon className="inline-block h-4 w-4 ml-1 text-gray-500"/>
                             </Tooltip>
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">R$</span>
                            <input
                                id={`revenue-${row.id}`}
                                type="number"
                                placeholder="10000.00"
                                value={row.revenue || ''}
                                onChange={(e) => handleUpdate('revenue', parseFloat(e.target.value) || 0)}
                                className="w-full pl-9 bg-gray-700 border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-zanvexis-primary focus:border-zanvexis-primary"
                            />
                        </div>
                    </div>
                    {isCustomRateVisible && (
                        <div>
                             <label htmlFor={`customRate-${row.id}`} className="block text-sm font-medium text-zanvexis-text-dark mb-1">Alíquota Customizada (%)</label>
                             <div className="relative">
                                <span className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400">%</span>
                                <input
                                    id={`customRate-${row.id}`}
                                    type="number"
                                    placeholder={row.taxType === TaxType.ISS ? '5' : '18'}
                                    value={row.customRate || ''}
                                    onChange={(e) => handleUpdate('customRate', parseFloat(e.target.value) || 0)}
                                    className="w-full pr-8 bg-gray-700 border-gray-600 rounded-md shadow-sm p-2 text-white focus:ring-zanvexis-primary focus:border-zanvexis-primary"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Section */}
                <div className="bg-gray-800/50 p-4 rounded-lg h-full">
                    <h4 className="text-sm font-semibold text-zanvexis-text-dark uppercase tracking-wider mb-3">Resultado da Simulação</h4>
                    {row.result ? (
                        <div className="flex flex-col justify-between h-full">
                           <div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <ResultDisplay label="Base de Cálculo" value={row.result.baseValue} isCurrency />
                                    <ResultDisplay label="Alíq. Efetiva" value={row.result.effectiveRate} isPercent tooltip="A alíquota real aplicada, considerando deduções (relevante para Simples Nacional)." />
                                    <ResultDisplay label="Dedução" value={row.result.deduction} isCurrency tooltip="Valor a ser deduzido para encontrar a alíquota efetiva (Simples Nacional)." />
                                    <ResultDisplay label="Alíq. Nominal" value={row.result.nominalRate} isPercent tooltip="A alíquota bruta da faixa de faturamento (Simples Nacional)." />
                                </div>
                                <p className="text-xs text-zanvexis-text-dark mt-4 italic break-words">{row.result.details}</p>
                           </div>
                            <div className="mt-4 text-right border-t border-cyan-500/20 pt-3">
                                <span className="text-sm text-zanvexis-text-dark mr-2">Valor do Imposto:</span>
                                <span className="text-2xl font-bold text-cyan-400">
                                    {row.result.finalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center h-full text-zanvexis-text-dark text-center">
                            <p>Preencha os valores ao lado para ver o resultado da simulação.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const ResultDisplay = ({ label, value, isCurrency = false, isPercent = false, tooltip }: { label: string, value: number, isCurrency?: boolean, isPercent?: boolean, tooltip?: string }) => (
    <div>
        <span className="block text-xs text-zanvexis-text-dark">
            {label}
            {tooltip && (
                <Tooltip text={tooltip}>
                    <InfoIcon className="inline-block h-3 w-3 ml-1 text-gray-500"/>
                </Tooltip>
            )}
        </span>
        <span className="font-semibold text-white text-base">
            {isCurrency && value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            {isPercent && `${value.toFixed(2)}%`}
            {!isCurrency && !isPercent && value}
        </span>
    </div>
);

const Summary = ({ total, onAddRow, onExportCSV, onExportPDF }: { total: number, onAddRow: () => void, onExportCSV: () => void, onExportPDF: () => void }) => (
    <div className="mt-8 p-6 bg-zanvexis-dark-card rounded-lg sticky bottom-4 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4 w-full md:w-auto">
                 <button onClick={onAddRow} className="bg-zanvexis-primary hover:bg-zanvexis-secondary text-white font-bold py-2 px-4 rounded-lg shadow-lg transition-transform transform hover:scale-105 inline-flex items-center w-full justify-center sm:w-auto">
                    <AddIcon className="h-5 w-5 mr-2"/>
                    Adicionar Imposto
                </button>
                <div className="relative group">
                     <button className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg inline-flex items-center gap-2">
                        <DownloadIcon/> Exportar
                    </button>
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-32 bg-gray-700 rounded-md shadow-lg p-1 scale-0 group-hover:scale-100 transition-transform origin-bottom z-10">
                        <button onClick={onExportCSV} className="w-full text-left text-sm px-3 py-1.5 hover:bg-zanvexis-primary rounded">CSV</button>
                        <button onClick={onExportPDF} className="w-full text-left text-sm px-3 py-1.5 hover:bg-zanvexis-primary rounded">PDF</button>
                    </div>
                </div>
            </div>
             <div className="text-right w-full md:w-auto border-t md:border-t-0 border-gray-700 pt-4 md:pt-0">
                <span className="text-lg text-zanvexis-text-dark mr-4">Total Simulado:</span>
                <span className="text-3xl font-extrabold text-cyan-400">
                   {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
            </div>
        </div>
    </div>
);

const WelcomeScreen = ({ onAddRow }: { onAddRow: () => void }) => (
    <div className="text-center p-10 bg-zanvexis-dark-card rounded-lg border border-dashed border-gray-700">
        <h2 className="text-3xl font-bold text-white mb-4">Calculadora de Impostos Rápida</h2>
        <p className="text-zanvexis-text-dark mb-8 max-w-2xl mx-auto">
            Simule múltiplos impostos brasileiros de forma clara e intuitiva. Adicione um cálculo para começar e veja os resultados em tempo real.
        </p>
         <button onClick={onAddRow} className="bg-zanvexis-primary hover:bg-zanvexis-secondary text-white font-bold py-3 px-6 rounded-lg shadow-lg transition-transform transform hover:scale-105 inline-flex items-center">
            <AddIcon className="h-6 w-6 mr-2"/>
            Adicionar Primeiro Cálculo
        </button>
    </div>
);


const Calculator: React.FC = () => {
    const [rows, setRows] = useState<CalculationRow[]>([]);

    const addRow = () => {
        const newRow: CalculationRow = {
            id: crypto.randomUUID(),
            taxType: TaxType.SimplesNacional,
            revenue: 0,
            category: 'Serviços',
            result: null,
            customRate: undefined
        };
        setRows(prev => [...prev, newRow]);
    };

    const removeRow = (id: string) => {
        setRows(prev => prev.filter(row => row.id !== id));
    };

    const updateRow = useCallback((id: string, data: Partial<CalculationRow>) => {
        setRows(prev => prev.map(row => {
            if (row.id === id) {
                const updatedRow = { ...row, ...data };
                // Reset custom rate if tax type no longer needs it
                if (data.taxType && data.taxType !== TaxType.ISS && data.taxType !== TaxType.ICMS) {
                    updatedRow.customRate = undefined;
                }
                const result = calculateTax(updatedRow);
                return { ...updatedRow, result };
            }
            return row;
        }));
    }, []);

    const total = useMemo(() => {
        return rows.reduce((acc, row) => acc + (row.result?.finalAmount || 0), 0);
    }, [rows]);
    
    return (
        <div>
            {rows.length === 0 ? (
                <WelcomeScreen onAddRow={addRow} />
            ) : (
                <>
                    <div className="space-y-6">
                        {rows.map(row => (
                            <CalculationCard key={row.id} row={row} onUpdate={updateRow} onRemove={removeRow} />
                        ))}
                    </div>
                    
                    <Summary 
                        total={total} 
                        onAddRow={addRow} 
                        onExportCSV={() => exportToCSV(rows, total)} 
                        onExportPDF={() => exportToPDF(rows, total)} 
                    />

                    <div className="mt-8 p-4 bg-yellow-900/20 text-yellow-200 border border-yellow-700/50 rounded-lg flex items-start gap-3">
                        <InfoIcon className="h-6 w-6 mt-1 flex-shrink-0"/>
                        <p className="text-sm">
                            <strong>Aviso Legal:</strong> Esta é uma ferramenta de simulação com cálculos simplificados. Os valores são apenas para fins de estimativa e não substituem a consultoria de um contador profissional. As alíquotas e regras podem variar.
                        </p>
                    </div>
                </>
            )}
        </div>
    );
};

export default Calculator;
