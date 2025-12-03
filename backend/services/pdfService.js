const pdf = require('pdf-parse');
const { analyzeTransactionsFromText } = require('./aiService');

// Extract transactions from PDF bank statement
const extractTransactionsFromPDF = async (pdfBuffer) => {
  try {
    // Parse PDF to text
    const data = await pdf(pdfBuffer);
    const text = data.text;

    console.log('Extracted text from PDF, length:', text.length);

    // Use AI to extract transaction details from the text
    const transactions = await analyzeTransactionsFromText(text);
    
    return transactions;
  } catch (error) {
    console.error('Error extracting transactions from PDF:', error);
    throw new Error('Failed to extract transactions from PDF');
  }
};

module.exports = {
  extractTransactionsFromPDF
};
