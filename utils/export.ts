
import { CalculationRow } from "../types";

// Type definition for the global jsPDF object.
declare const jspdf: any;

export const exportToCSV = (data: CalculationRow[], total: number) => {
    const headers = [
        "Imposto",
        "Valor Base (R$)",
        "Alíquota Efetiva (%)",
        "Valor Final (R$)",
        "Detalhes",
    ];

    const rows = data.map(row => {
        if (!row.result) return [];
        return [
            row.result.taxName,
            row.result.baseValue.toFixed(2),
            row.result.effectiveRate.toFixed(2),
            row.result.finalAmount.toFixed(2),
            `"${row.result.details}"`,
        ];
    });

    let csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(e => e.join(",")).join("\n");
    
    csvContent += `\n\nTotal (R$),${total.toFixed(2)}`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "calculo_impostos_zanvexis.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

export const exportToPDF = (data: CalculationRow[], total: number) => {
    const { jsPDF } = jspdf;
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text("Relatório de Simulação de Impostos - Zanvexis", 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);

    const tableColumn = ["Imposto", "Valor Base (R$)", "Alíquota Efetiva (%)", "Valor Final (R$)"];
    const tableRows = data.map(row => {
        if (!row.result) return [];
        return [
            row.result.taxName,
            row.result.baseValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
            `${row.result.effectiveRate.toFixed(2)}%`,
            row.result.finalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
        ];
    });

    (doc as any).autoTable({
        startY: 30,
        head: [tableColumn],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [109, 40, 217] },
    });

    const finalY = (doc as any).lastAutoTable.finalY || 100;
    doc.setFontSize(14);
    doc.text(`Valor Total dos Impostos: ${total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`, 14, finalY + 15);

    doc.save("calculo_impostos_zanvexis.pdf");
};
