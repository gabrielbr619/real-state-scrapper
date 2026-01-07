// const mongoose = require("mongoose");
// const config = require("./config");
// const scrapeZapImoveis = require("./scrapers/zapimoveis");
// const scrapeVivaReal = require("./scrapers/vivareal");
// const scrapeImovelWeb = require("./scrapers/imovelweb");
// const { generateReport } = require("./services/reportGenerator");

// async function connectToDatabase() {
//   try {
//     await mongoose.connect(config.database.uri, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     });
//     console.log("Connected to MongoDB");
//   } catch (error) {
//     console.error("Failed to connect to MongoDB:", error);
//     process.exit(1); // Sai do processo se a conexão falhar
//   }
// }

// async function runScrapers() {
//   try {
//     // Conecta ao MongoDB
//     await connectToDatabase();

//     // Itera sobre cada cidade e tipo de propriedade
//     for (const city of config.targetCities) {
//       for (const propertyType of config.propertyTypes) {
//         console.log(`Scraping ${propertyType} in ${city}`);

//         // Executa os scrapers para cada fonte
//         const zapImoveisProperties = await scrapeZapImoveis(city, propertyType);
//         // const vivaRealProperties = await scrapeVivaReal(city, propertyType);
//         // const imovelWebProperties = await scrapeImovelWeb(city, propertyType);
//         console.log(zapImoveisProperties);
//         // Combina todas as propriedades em um único array
//         const allProperties = [
//           ...zapImoveisProperties,
//           // ...vivaRealProperties,
//           // ...imovelWebProperties,
//         ];

//         // Verifica se há propriedades para salvar
//         if (allProperties.length > 0) {
//           // Salva todas as propriedades no MongoDB
//           await Promise.all(
//             allProperties.map(async (prop) => {
//               try {
//                 await prop.save();
//               } catch (saveError) {
//                 console.error(`Failed to save property: ${saveError}`);
//               }
//             })
//           );
//           console.log(
//             `Saved ${allProperties.length} properties for ${propertyType} in ${city}`
//           );
//         } else {
//           console.log(`No properties found for ${propertyType} in ${city}`);
//         }
//       }
//     }

//     // Gera o relatório após todos os scrapers
//     await generateReport();
//   } catch (error) {
//     console.error("An error occurred during scraping:", error);
//   } finally {
//     // Desconecta do MongoDB após todas as operações
//     await mongoose.disconnect();
//     console.log("Disconnected from MongoDB");
//   }
// }

// runScrapers();
