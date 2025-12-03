const fs = require('fs');
const path = require('path');

// Sample CSV data for testing
const sampleTransactions = `date,description,amount
2024-12-01,Walmart Grocery,125.50
2024-12-02,Shell Gas Station,45.00
2024-12-03,Netflix Subscription,15.99
2024-12-04,Uber Ride,23.50
2024-12-05,Amazon Purchase,89.99
2024-12-06,Starbucks Coffee,6.50
2024-12-07,Restaurant Dinner,65.00
2024-12-08,Gym Membership,49.99
2024-12-09,Electric Bill,120.00
2024-12-10,CVS Pharmacy,32.50
2024-12-11,Target Shopping,78.25
2024-12-12,Movie Tickets,35.00
2024-12-13,Gas Station,50.00
2024-12-14,Grocery Store,98.75
2024-12-15,Internet Bill,79.99
2024-11-01,Monthly Rent,1500.00
2024-11-05,Grocery Shopping,145.30
2024-11-10,Car Insurance,180.00
2024-11-15,Restaurant,42.50
2024-11-20,Shopping Mall,156.00
2024-10-01,Monthly Rent,1500.00
2024-10-08,Utility Bills,95.50
2024-10-12,Healthcare,220.00
2024-10-18,Entertainment,68.00
2024-10-25,Transportation,125.00`;

// Create the CSV file
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const csvPath = path.join(uploadsDir, 'sample_transactions.csv');
fs.writeFileSync(csvPath, sampleTransactions);

console.log('Sample CSV file created successfully!');
console.log(`Location: ${csvPath}`);
console.log('\nYou can use this file to test the CSV upload feature in the application.');
