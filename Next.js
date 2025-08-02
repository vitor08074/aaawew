import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Upload, Download } from "lucide-react";
import { motion } from "framer-motion";
import { PDFDocument } from "pdf-lib";

export default function CalculadoraFatorR() {
  const [receitaTotal, setReceitaTotal] = useState(0);
  const [folhaPagamento, setFolhaPagamento] = useState(0);
  const [fatorR, setFatorR] = useState(null);
  const [folhaNecessaria, setFolhaNecessaria] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);

  const calcularFatorR = () => {
    if (receitaTotal === 0) return;
    const fator = (folhaPagamento / receitaTotal) * 100;
    setFatorR(fator.toFixed(2));
    if (fator < 28) {
      const folhaIdeal = receitaTotal * 0.28;
      setFolhaNecessaria(folhaIdeal.toFixed(2));
    } else {
      setFolhaNecessaria(null);
    }
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.name.endsWith(".pdf")) return;
    setPdfFile(file);
    const buffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(buffer);
    const text = await pdfDoc.getPages()[0].getTextContent();
    console.log("PDF content:", text);
    // Aqui pode-se usar regex para extrair valores de receita e folha do PDF
  };

  const exportarPdfResultado = async () => {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([600, 400]);
    const { width, height } = page.getSize();
    const fontSize = 14;

    const textLines = [
      "Relatório da Calculadora Fator R",
      `Receita Bruta Total: R$ ${receitaTotal}`,
      `Folha de Pagamento: R$ ${folhaPagamento}`,
      `Fator R: ${fatorR}%`,
      folhaNecessaria
        ? `Folha necessária para atingir 28%: R$ ${folhaNecessaria}`
        : "Fator R já está acima de 28%"
    ];

    textLines.forEach((text, i) => {
      page.drawText(text, {
        x: 50,
        y: height - 50 - i * 25,
        size: fontSize,
      });
    });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "fator-r-relatorio.pdf";
    a.click();
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <motion.h1
        className="text-2xl font-bold text-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Calculadora Fator R - Simples Nacional
      </motion.h1>

      <Card>
        <CardContent className="space-y-4 p-6">
          <div>
            <Label>Receita Bruta Total dos últimos 12 meses (R$)</Label>
            <Input
              type="number"
              value={receitaTotal}
              onChange={(e) => setReceitaTotal(parseFloat(e.target.value))}
              placeholder="Ex: 150000.00"
            />
          </div>
          <div>
            <Label>Folha de Pagamento (INSS + Pró-Labore) (R$)</Label>
            <Input
              type="number"
              value={folhaPagamento}
              onChange={(e) => setFolhaPagamento(parseFloat(e.target.value))}
              placeholder="Ex: 32000.00"
            />
          </div>
          <Button onClick={calcularFatorR}>Calcular Fator R</Button>
        </CardContent>
      </Card>

      {fatorR && (
        <motion.div
          className="bg-gray-100 rounded-xl p-4 shadow-md text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <p className="text-xl font-semibold">
            Fator R: <span className="text-blue-600">{fatorR}%</span>
          </p>
          {folhaNecessaria && (
            <p className="mt-2 text-red-600">
              Para atingir 28%, a folha deveria ser de pelo menos: <br />
              <strong>R$ {folhaNecessaria}</strong>
            </p>
          )}
          {!folhaNecessaria && (
            <p className="mt-2 text-green-600">
              Parabéns! Sua empresa já está com o Fator R acima de 28%.
            </p>
          )}
          <Button onClick={exportarPdfResultado} className="mt-4">
            <Download className="mr-2 h-4 w-4" /> Exportar Relatório PDF
          </Button>
        </motion.div>
      )}

      <Card>
        <CardContent className="p-4 space-y-2">
          <h2 className="text-lg font-bold">Importar Extrato do Simples (PDF)</h2>
          <input type="file" accept="application/pdf" onChange={handlePdfUpload} />
          {pdfFile && <p className="text-sm text-muted-foreground">Arquivo importado: {pdfFile.name}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
