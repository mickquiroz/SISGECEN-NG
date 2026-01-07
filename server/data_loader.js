import xlsx from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths to Excel files (assuming they are in the parent directory of 'sisgecen-ng')
const DATA_DIR = path.resolve(__dirname, '../../');

export function loadData() {
    const services = [];
    const nodes = [];

    try {
        // 1. Load Services (BS_Servicio_Tecnico - min.xlsx)
        const bsPath = path.join(DATA_DIR, 'BS_Servicio_Tecnico - min.xlsx');
        const bsWorkbook = xlsx.readFile(bsPath);
        const bsSheet = bsWorkbook.Sheets[bsWorkbook.SheetNames[0]];
        const bsData = xlsx.utils.sheet_to_json(bsSheet);

        bsData.forEach(row => {
            // Basic mapping
            if (row.CODIGO_SERVICIO) {
                services.push({
                    serviceCode: String(row.CODIGO_SERVICIO).trim(),
                    clientName: row.Razon_social || row.CLI_SIGLA || "Desconocido",
                    address: row.DIR_CALLE_A || "Sin dirección",
                    region: row.DIR_SIGLA_REG_A || "",
                    commune: row.DIR_SIGLA_COMU_A || "Sin Comuna",
                    status: row.ESTADO || "Desconocido", // 'Activo', 'Suspendido', etc.
                    type: row.OS_TIPO || "Otros",
                    criticality: row.SERV_GEN || "Normal", // Keeping original but prioritizing derived stats
                });
            }
        });

        // 2. Load Nodes (INVENTARIO_NODOS_RTSM_CONCE.xlsx)
        const invPath = path.join(DATA_DIR, 'INVENTARIO_NODOS_RTSM_CONCE.xlsx');
        const invWorkbook = xlsx.readFile(invPath);
        const invSheet = invWorkbook.Sheets['Inventario'] || invWorkbook.Sheets[invWorkbook.SheetNames[0]];
        const invData = xlsx.utils.sheet_to_json(invSheet);

        invData.forEach(row => {
            // Mapping
            nodes.push({
                serviceCode: String(row['Codigo de Servicio'] || "").trim(),
                nodeName: row['Display Label'] || row['EQ_NOMBRE'] || "Sin Nombre",
                ipNode: row['IP Nodo'],
                ipMonitor: row['IP Monitoreo'],
                deviceType: row['Tipo Dispositivo'],
                region: row['Región'] || row['Region'],
                criticality: row['Criticidad']
            });
        });

        // 3. Enrich with Capacity (Capacity Redes Nodos - min.xlsx) - Optional for now
        // We could join more data here if needed.

    } catch (error) {
        console.error("Error loading Excel files:", error.message);
        // Return empty or mock data if file read fails to avoid crash
    }

    return { services, nodes };
}
