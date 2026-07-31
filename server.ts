import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload size limit for base64 receipt uploads (PDF/images)
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Shared Gemini client setup
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', name: 'POWERDIAGNOSTIX API' });
  });

  // API endpoint: Extraction of Energy Receipts via Gemini 3.6 Flash
  app.post('/api/extract-receipt', async (req, res) => {
    try {
      const { fileBase64, mimeType, extractionMode, targetFields } = req.body;

      if (!fileBase64) {
        return res.status(400).json({ error: 'Se requiere archivo base64 del recibo' });
      }

      // Format image inline data
      const cleanBase64 = fileBase64.replace(/^data:(image|application)\/[a-zA-Z0-9.+]+;base64,/, '');
      const imageMime = mimeType || 'image/png';

      const promptText = `Eres un experto ingeniero auditor en energía eléctrica especializado en recibos de distribuidoras peruanas (Enosa, Luz del Sur, Enel/Pluz, Seal, Electroperú, Hidrandina, etc.).
Analiza detenidamente la imagen/documento adjunto del recibo de luz y extrae con máxima precisión matemática los datos en formato JSON.

Modo de extracción: ${extractionMode === 'specific' ? `Extraer únicamente o con especial atención a los puntos: ${targetFields?.join(', ')}` : 'Extraer información completa del recibo'}.

Extrae los siguientes campos clave de Consumo y Facturación (Costos en Soles S/.):
1. Proveedor / Empresa distribuidora
2. Nro. de Suministro
3. Mes / Periodo (ej. Enero, Febrero, etc.)
4. Opción Tarifaria (ej. MT3, MT2, BT5B)
5. Potencia Contratada (kW)
6. Energía Activa HP (kWh - Horas Punta)
7. Energía Activa HFP (kWh - Horas Fuera de Punta)
8. Energía Activa Total (kWh)
9. Energía Reactiva Inductiva (kVARh)
10. Potencia HP (kW)
11. Potencia HFP (kW)
12. Potencia Total (kW)
13. Potencia Uso Redes Distribución HP (kW)
14. Cargo Fijo Mensual (S/.)
15. Reposición y Mantenimiento de Conexión (S/.)
16. Costo Energía Activa HP (S/.)
17. Costo Energía Activa HFP (S/.)
18. Costo Uso de Redes Distribución HP (S/.)
19. Costo Potencia Activa Generación HP (S/.)
20. Interés Compensatorio (S/.)
21. Cobro por Exceso de Energía Reactiva Inductiva (S/.)
22. Cobro por Exceso de Potencia (S/.)
23. SUBTOTAL (S/.)
24. IGV (18% en S/.)
25. Saldo por Redondeo (S/.)
26. Total de la Factura (S/.)

Si algún campo no aparece explícitamente en la factura, estima un valor técnico coherente o pon 0.0.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: {
          parts: [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: imageMime,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              provider: { type: Type.STRING },
              supplyNumber: { type: Type.STRING },
              month: { type: Type.STRING },
              tariff: { type: Type.STRING },
              contractedPower: { type: Type.NUMBER },
              activeEnergyHP: { type: Type.NUMBER },
              activeEnergyHFP: { type: Type.NUMBER },
              activeEnergyTotal: { type: Type.NUMBER },
              reactiveEnergy: { type: Type.NUMBER },
              powerHP: { type: Type.NUMBER },
              powerHFP: { type: Type.NUMBER },
              powerTotal: { type: Type.NUMBER },
              powerNetUseHP: { type: Type.NUMBER },
              fixedCharge: { type: Type.NUMBER },
              maintenanceFee: { type: Type.NUMBER },
              activeEnergyCostHP: { type: Type.NUMBER },
              activeEnergyCostHFP: { type: Type.NUMBER },
              networkUseCostHP: { type: Type.NUMBER },
              generationPowerCostHP: { type: Type.NUMBER },
              compInterest: { type: Type.NUMBER },
              excessReactiveCost: { type: Type.NUMBER },
              excessPowerCost: { type: Type.NUMBER },
              subtotal: { type: Type.NUMBER },
              igv: { type: Type.NUMBER },
              roundingBalance: { type: Type.NUMBER },
              total: { type: Type.NUMBER },
              notes: { type: Type.STRING },
            },
          },
        },
      });

      const extractedText = response.text || '{}';
      const extractedData = JSON.parse(extractedText);

      return res.json({
        success: true,
        extractedData,
      });
    } catch (err: any) {
      console.error('Error procesando recibo con Gemini:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'Error al procesar el recibo mediante IA',
      });
    }
  });

  // API endpoint: Create or update Google Sheet automatically via OAuth Access Token
  app.post('/api/create-google-sheet', async (req, res) => {
    try {
      const { allGroups, analyticsSummary, spreadsheetId: inputSpreadsheetId } = req.body;
      const authHeader = req.headers.authorization;
      const accessToken = authHeader?.startsWith('Bearer ')
        ? authHeader.substring(7)
        : process.env.GOOGLE_OAUTH_TOKEN || process.env.GOOGLE_ACCESS_TOKEN;

      if (!accessToken) {
        return res.status(401).json({
          success: false,
          error: 'No se encontró el token de acceso de Google. Inicia sesión con Google para sincronizar automáticamente.',
        });
      }

      const auth = new google.auth.OAuth2();
      auth.setCredentials({ access_token: accessToken });

      const sheets = google.sheets({ version: 'v4', auth });
      let targetSpreadsheetId = inputSpreadsheetId;
      let targetSpreadsheetUrl = inputSpreadsheetId
        ? `https://docs.google.com/spreadsheets/d/${inputSpreadsheetId}/edit`
        : null;

      // If existing spreadsheetId passed, verify if reachable
      if (targetSpreadsheetId) {
        try {
          const existing = await sheets.spreadsheets.get({ spreadsheetId: targetSpreadsheetId });
          const existingSheetNames = (existing.data.sheets || []).map((s) => s.properties?.title || '');
          const neededSheets = ['Batch Consumo', 'Batch Costos', 'Resumen Analitica'];
          const missingSheets = neededSheets.filter((name) => !existingSheetNames.includes(name));

          if (missingSheets.length > 0) {
            await sheets.spreadsheets.batchUpdate({
              spreadsheetId: targetSpreadsheetId,
              requestBody: {
                requests: missingSheets.map((name) => ({
                  addSheet: { properties: { title: name } },
                })),
              },
            });
          }
        } catch (getErr) {
          console.warn('Could not access existing spreadsheet, creating new one:', getErr);
          targetSpreadsheetId = null;
        }
      }

      // If no valid spreadsheet ID exists, create a brand new Google Sheet
      if (!targetSpreadsheetId) {
        const spreadsheet = await sheets.spreadsheets.create({
          requestBody: {
            properties: {
              title: `Base de Datos Auditoría Energía - PowerDiagnostix`,
            },
            sheets: [
              { properties: { title: 'Batch Consumo' } },
              { properties: { title: 'Batch Costos' } },
              { properties: { title: 'Resumen Analitica' } },
            ],
          },
        });

        targetSpreadsheetId = spreadsheet.data.spreadsheetId;
        targetSpreadsheetUrl = spreadsheet.data.spreadsheetUrl;
      }

      // Prepare Batch Consumo Rows
      const consumoRows: any[][] = [
        [
          'Sede / Fundo', 'Suministro', 'Proveedor', 'Tarifa', 'Periodo',
          'Pot. Contratada (kW)', 'Energía Activa HP (kWh)', 'Energía Activa HFP (kWh)',
          'Energía Activa Total (kWh)', 'Energía Reactiva (kVARh)', 'Potencia HP (kW)',
          'Potencia HFP (kW)', 'Potencia Total (kW)', 'Pot. Uso Redes HP (kW)'
        ]
      ];

      (allGroups || []).forEach((g: any) => {
        (g.consumptionData || []).forEach((c: any) => {
          consumoRows.push([
            g.name || 'Sede Principal', g.supplyNumber || '', c.provider || g.provider || '',
            c.tariff || g.tariff || '', c.month || '', c.contractedPower || 0,
            c.activeEnergyHP || 0, c.activeEnergyHFP || 0, c.activeEnergyTotal || 0,
            c.reactiveEnergy || 0, c.powerHP || 0, c.powerHFP || 0, c.powerTotal || 0, c.powerNetUseHP || 0
          ]);
        });
      });

      // Prepare Batch Costos Rows
      const costosRows: any[][] = [
        [
          'Sede / Fundo', 'Suministro', 'Periodo', 'Cargo Fijo (S/.)', 'Mantenimiento (S/.)',
          'Energía Activa HP (S/.)', 'Energía Activa HFP (S/.)', 'Redes Distribución HP (S/.)',
          'Generación HP (S/.)', 'Interés Comp. (S/.)', 'Exceso Reactiva (S/.)', 'Exceso Potencia (S/.)',
          'Subtotal (S/.)', 'IGV 18% (S/.)', 'Aporte LER (S/.)', 'Aporte FOSE (S/.)', 'Peajes y Otros (S/.)', 'TOTAL (S/.)'
        ]
      ];

      (allGroups || []).forEach((g: any) => {
        (g.costData || []).forEach((c: any) => {
          costosRows.push([
            g.name || 'Sede Principal', g.supplyNumber || '', c.month || '',
            c.fixedCharge || 0, c.maintenanceFee || 0, c.activeEnergyCostHP || 0,
            c.activeEnergyCostHFP || 0, c.networkUseCostHP || 0, c.generationPowerCostHP || 0,
            c.compInterest || 0, c.excessReactiveCost || 0, c.excessPowerCost || 0,
            c.subtotal || 0, c.igv || 0, c.lerContribution || 0, c.foseContribution || 0,
            c.peajesOther || 0, c.total || 0
          ]);
        });
      });

      // Prepare Resumen Analitica Rows
      const analiticaRows: any[][] = [
        [
          'Item', 'Fundo / Sede', 'Suministro', 'Consumo Anual (kWh)', 'Energía Reactiva (kVARh)',
          'Costo Reactiva (S/.)', '% Gasto ER', 'Exceso Potencia (S/.)', '% Gasto EP',
          'Costo Energía (S/.)', 'Peajes y Otros (S/.)', 'Total Anual (S/.)'
        ]
      ];

      (analyticsSummary || []).forEach((item: any) => {
        analiticaRows.push([
          item.item || 1, item.fundoName || '', item.supplyNumber || '',
          item.annualConsumptionKWh || 0, item.annualReactiveKVARh || 0,
          item.annualReactiveCostSoles || 0, `${(item.pctGastoER || 0).toFixed(2)}%`,
          item.excessPowerCostSoles || 0, `${(item.pctGastoEP || 0).toFixed(2)}%`,
          item.totalEnergyCostSoles || 0, item.peajesOthersCostSoles || 0,
          item.totalAnnualSoles || 0
        ]);
      });

      // Clear & Update Batch Consumo
      await sheets.spreadsheets.values.update({
        spreadsheetId: targetSpreadsheetId!,
        range: "'Batch Consumo'!A1",
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: consumoRows },
      });

      // Clear & Update Batch Costos
      await sheets.spreadsheets.values.update({
        spreadsheetId: targetSpreadsheetId!,
        range: "'Batch Costos'!A1",
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: costosRows },
      });

      // Clear & Update Resumen Analitica
      await sheets.spreadsheets.values.update({
        spreadsheetId: targetSpreadsheetId!,
        range: "'Resumen Analitica'!A1",
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: analiticaRows },
      });

      return res.json({
        success: true,
        spreadsheetId: targetSpreadsheetId,
        spreadsheetUrl: targetSpreadsheetUrl,
        message: '¡Base de datos sincronizada y poblada automáticamente en Google Sheets!',
      });
    } catch (err: any) {
      console.error('Error procesando Google Sheet:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'Error al conectar con Google Sheets.',
      });
    }
  });

  // API endpoint: Sync to Google Sheets / Webhook
  app.post('/api/sync-google-sheets', async (req, res) => {
    try {
      const { webhookUrl, ...payload } = req.body;

      if (webhookUrl && webhookUrl.startsWith('http')) {
        const jsonStr = JSON.stringify(payload);
        
        // Pass payload in query string as fallback for Node fetch 302 GET redirects
        const encodedPayload = encodeURIComponent(jsonStr);
        const targetUrl = webhookUrl.includes('?')
          ? `${webhookUrl}&payload=${encodedPayload}`
          : `${webhookUrl}?payload=${encodedPayload}`;

        const fetchRes = await fetch(targetUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: jsonStr,
          redirect: 'follow',
        });

        return res.json({
          success: true,
          message: 'Datos enviados exitosamente a Google Sheets via Webhook',
          status: fetchRes.status,
        });
      }

      return res.json({
        success: true,
        message: 'Webhook URL no configurada',
      });
    } catch (err: any) {
      console.error('Error syncing to Google Sheets:', err);
      return res.status(500).json({
        success: false,
        error: err?.message || 'Error en la sincronización con Google Sheets',
      });
    }
  });

  // Vite Middleware integration for dev / static serving for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[POWERDIAGNOSTIX] Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
