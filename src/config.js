require("dotenv").config();

module.exports = {
  database: {
    uri:
      process.env.MONGODB_URI ||
      "mongodb://localhost:27017/real-estate-scraper",
  },
  scraping: {
    interval: process.env.SCRAPING_INTERVAL || 24 * 60 * 60 * 1000, // 24 horas em milissegundos
    maxConcurrency: process.env.MAX_CONCURRENCY || 5,
  },
  sites: {
    zapimoveis: "https://www.zapimoveis.com.br",
    vivareal: "https://www.vivareal.com.br",
    imovelweb: "https://www.imovelweb.com.br",
  },
  targetCities: ["sp+santos"],
  propertyTypes: ["apartamento"],
};
