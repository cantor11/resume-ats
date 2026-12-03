declare module 'pdf-parse' {
  interface PDFData { text: string; numpages: number }
  export default function pdfParse(buffer: Buffer): Promise<PDFData>;
}
