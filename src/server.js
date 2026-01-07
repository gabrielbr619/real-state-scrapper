const express = require("express");
const timeout = require("connect-timeout");
const mongoose = require("mongoose");
const config = require("./config");
const scrapeZapImoveis = require("./scrapers/zapimoveis");
const { generateReport } = require("./services/reportGenerator");
const Property = require("./models/property.js");

const app = express();
const PORT = process.env.PORT || 3000;

// Defina o timeout para 10 minutos (600000 ms)
const TIMEOUT = 600000;

// Aplique o middleware de timeout a todas as rotas
app.use(timeout(TIMEOUT));

// Middleware para limpar o timeout após a resposta ser enviada
app.use((req, res, next) => {
  req.on("timeout", () => {
    console.log("Request has timed out");
  });
  next();
});

// Função para conectar ao MongoDB
async function connectToDatabase() {
  try {
    await mongoose.connect(config.database.uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    process.exit(1);
  }
}

app.get("/scrape", async (req, res) => {
  try {
    const {
      city,
      propertyType = "apartamentos",
      transactionType = "venda",
      banheiros,
      quartos,
      vagas,
      precoTotalMinimo,
      precoTotalMaximo,
      areaMinima,
      areaMaxima,
    } = req.query;

    if (!city) {
      return res
        .status(400)
        .json({ error: "O parâmetro 'city' é obrigatório" });
    }

    console.log(`Iniciando scraping para ${propertyType} em ${city}...`);

    // Conecta ao MongoDB
    await connectToDatabase();

    // Chama o scraper com os parâmetros fornecidos
    const scrapedProperties = await scrapeZapImoveis(
      city,
      propertyType,
      transactionType,
      banheiros,
      quartos,
      vagas,
      precoTotalMinimo,
      precoTotalMaximo,
      areaMinima,
      areaMaxima
    );

    // Verifica se o request já não excedeu o timeout
    if (req.timedout) return;

    // Salva as propriedades no MongoDB
    if (scrapedProperties.length > 0) {
      const savedProperties = await Promise.all(
        scrapedProperties.map(async (prop) => {
          try {
            const newProperty = new Property(prop);
            return await newProperty.save();
          } catch (saveError) {
            console.error(`Failed to save property: ${saveError}`);
            return null;
          }
        })
      );

      const successfullySaved = savedProperties.filter(Boolean);
      console.log(
        `Saved ${successfullySaved.length} properties for ${propertyType} in ${city}`
      );
      await generateReport();
      console.log("Report generated successfully");
    } else {
      console.log(`No properties found for ${propertyType} in ${city}`);
    }

    res.status(200).json({
      message: "Scraping, saving, and report generation completed",
      propertiesCount: scrapedProperties.length,
    });
  } catch (error) {
    console.error("Erro ao realizar o scraping:", error);
    // Verifica se o request já não excedeu o timeout
    if (req.timedout) return;
    res.status(500).json({ error: "Erro ao realizar o scraping" });
  } finally {
    // Desconecta do MongoDB após todas as operações
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
});

// Configuração adicional para aumentar o timeout do servidor
const server = app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

// Aumenta o timeout do servidor para 10 minutos
server.timeout = TIMEOUT;
