declare module 'pdf-parse/lib/pdf-parse.js' {
  function parsePdf(buffer: Buffer): Promise<{ text: string; numpages: number; numrender: number; info?: Record<string, unknown> }>;
  export default parsePdf;
}