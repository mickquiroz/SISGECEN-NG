import express from 'express';
import cors from 'cors';
import axios from 'axios';
import crypto from 'crypto';
import { loadData } from './data_loader.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let db = {
    services: [],
    nodes: [],
};

// Initialize data
console.log("Loading data from Excel files...");
try {
    db = loadData();
    console.log(`Loaded ${db.services.length} services and ${db.nodes.length} nodes.`);
} catch (error) {
    console.error("Failed to load initial data:", error);
}

// API Routes

app.get('/', (req, res) => {
    res.json({ message: "Sisgecen NG API is running", endpoints: ["/api/services", "/api/nodes", "/api/dashboard/stats"] });
});

// GET /api/services?query=...
app.get('/api/services', (req, res) => {
    const { query } = req.query;
    if (!query) {
        // Return top 20 services if no query
        return res.json(db.services.slice(0, 20));
    }
    const lowerQuery = query.toLowerCase();
    const results = db.services.filter(s =>
        s.serviceCode.toLowerCase().includes(lowerQuery) ||
        (s.clientName && s.clientName.toLowerCase().includes(lowerQuery)) ||
        (s.ipNode && s.ipNode.includes(query)) ||
        (s.ipMonitor && s.ipMonitor.includes(query))
    );
    res.json(results.slice(0, 50)); // Limit results
});

// GET /api/services/:code
app.get('/api/services/:code', (req, res) => {
    const service = db.services.find(s => s.serviceCode === req.params.code);
    if (!service) return res.status(404).json({ error: "Service not found" });

    // Find associated nodes
    const nodes = db.nodes.filter(n => n.serviceCode === service.serviceCode); // Naive linking
    res.json({ ...service, nodes });
});

// GET /api/nodes
app.get('/api/nodes', (req, res) => {
    // Naive pagination/search if needed, for now return all (limited)
    res.json(db.nodes.slice(0, 100));
});

// GET /api/dashboard/stats
app.get('/api/dashboard/stats', (req, res) => {
    const totalServices = db.services.length;

    // Logic for "Incident Services": relying on Status != 'Activo' AND != 'Habilitado' if those are standard, 
    // or just any known "bad" status. For now, let's assume 'Activo' and 'Habilitado' are good.
    // Also including explicit Criticality if matches 'CRITICO'.
    const criticalServicesList = db.services.filter(s => {
        const status = (s.status || "").toUpperCase();
        const isNotActive = !['ACTIVO', 'HABILITADO', 'OK', 'CONECTADO', 'SER'].includes(status);
        const isCriticalTag = (s.criticality || "").toUpperCase().includes('CRITI'); // Flexible match
        return isNotActive || isCriticalTag;
    }).map(s => ({
        serviceCode: s.serviceCode,
        clientName: s.clientName,
        ipNode: s.ipNode || "N/A",
        type: s.type,
        commune: s.commune,
        status: s.status
    }));

    const criticalServices = criticalServicesList.length;
    const totalNodes = db.nodes.length;

    // Aggregations 1: By Service Type (Top 5 + Others)
    const servicesByTypeRaw = db.services.reduce((acc, curr) => {
        const type = curr.type || "Otros";
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {});

    const sortedTypes = Object.entries(servicesByTypeRaw)
        .sort((a, b) => b[1] - a[1]);

    let byServiceType = [];
    if (sortedTypes.length > 5) {
        const top5 = sortedTypes.slice(0, 5);
        const othersCount = sortedTypes.slice(5).reduce((sum, item) => sum + item[1], 0);
        byServiceType = top5.map(([name, value]) => ({ name, value }));
        byServiceType.push({ name: 'Otros', value: othersCount });
    } else {
        byServiceType = sortedTypes.map(([name, value]) => ({ name, value }));
    }

    // Aggregations 2: By Commune (Top 10)
    const servicesByCommuneRaw = db.services.reduce((acc, curr) => {
        const commune = curr.commune || "Sin Comuna";
        acc[commune] = (acc[commune] || 0) + 1;
        return acc;
    }, {});

    const byCommune = Object.entries(servicesByCommuneRaw)
        .sort((a, b) => b[1] - a[1]) // Sort descending
        .slice(0, 10)
        .map(([name, value]) => ({ name, value }));

    // Mock timeline data (Keep existing logic or randomize slightly for liveliness)
    const executionsRecent = [
        { time: '08:00', count: 12 },
        { time: '10:00', count: 45 },
        { time: '12:00', count: 32 },
        { time: '14:00', count: 56 },
        { time: '16:00', count: 28 },
    ];

    res.json({
        kpi: {
            totalServices,
            criticalServices,
            totalNodes,
            playbooksToday: 153,
            criticalServicesList // Sending the detailed list
        },
        charts: {
            byServiceType, // Replaces byCriticality
            byCommune,    // Replaces byRegion
            executions: executionsRecent
        }
    });
});


// GET /api/playbooks/history
app.get('/api/playbooks/history', (req, res) => {
    // Mock data for demonstration
    const history = [
        { id: 1, timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), playbook: "PING_BASIC", target: "10.0.0.1", status: "SUCCESS", result: "Ping OK (3ms)" },
        { id: 2, timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), playbook: "CHECK_INTERFACE", target: "192.168.1.5", status: "SUCCESS", result: "Interface Up" },
        { id: 3, timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(), playbook: "REBOOT_ONU", target: "200.1.1.1", status: "FAILED", result: "Connection Timeout" },
        { id: 4, timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString(), playbook: "PING_BASIC", target: "10.0.0.9", status: "SUCCESS", result: "Ping OK (12ms)" },
        { id: 5, timestamp: new Date(Date.now() - 1000 * 60 * 300).toISOString(), playbook: "GET_LOGS", target: "10.0.0.1", status: "SUCCESS", result: "Logs retrieved" },
    ];
    // In a real app, this would query a database
    res.json(history);
});

// POST /api/playbook/execute
app.post('/api/playbook/execute', async (req, res) => {
    const { playbookId, target } = req.body;
    const executionId = crypto.randomUUID();
    const resolutionLogs = [`> Execution ID: ${executionId}`, `> Input received: ${target}`];
    let ipNode = null;

    // --- Deterministic Input Resolution ---
    const ipv4Regex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
    const serviceCodeRegex = /^\d+$/;

    try {
        if (ipv4Regex.test(target)) {
            // Case 1: Valid IPv4
            ipNode = target;
            resolutionLogs.push(`> Input detected as IPv4. Using directly: ${ipNode}`);
        } else if (serviceCodeRegex.test(target)) {
            // Case 2: Service Code
            resolutionLogs.push(`> Input detected as Service Code. Resolving via inventory...`);

            // Exact match lookup in loaded nodes
            const node = db.nodes.find(n => n.serviceCode === target);

            if (node && node.ipNode) {
                ipNode = node.ipNode;
                resolutionLogs.push(`> SUCCESS: Resolved Service Code ${target} to IP ${ipNode}`);
                resolutionLogs.push(`> Node Name: ${node.nodeName} (${node.deviceType})`);
            } else {
                throw new Error(`Service Code ${target} not found in inventory or has no IP.`);
            }
        } else {
            // Case 3: Invalid Format
            throw new Error(`Invalid input format. Must be a valid IPv4 address or numeric Service Code.`);
        }

        resolutionLogs.push(`> Proceeding with diagnostic execution on ${ipNode}...`);

    } catch (validationError) {
        console.warn(`Validation failed for target: ${target} - ${validationError.message}`);
        return res.json({
            executionId,
            status: "ERROR",
            timestampInicio: new Date().toISOString(),
            logs: [...resolutionLogs, `> FATAL ERROR: ${validationError.message}`].join('\n'),
            message: validationError.message
        });
    }

    // --- Execution Phase ---
    if (playbookId === 'PING_BASIC') {
        try {
            console.log(`Executing PING_BASIC for ${ipNode} via http://172.16.250.9:8000/ping...`);

            // Note: Assuming the ping service is reachable. If not, this will throw.
            const response = await axios.post(
                'http://172.16.250.9:8000/ping',
                { ip: ipNode },
                { headers: { 'Content-Type': 'application/json' } }
            );

            // Extract stdout as the main log output
            const serviceOutput = response.data.stdout || JSON.stringify(response.data, null, 2);

            // Combine resolution logs with service output
            const fullLogs = [...resolutionLogs, ...serviceOutput.split('\n')].join('\n');

            return res.json({
                executionId,
                status: "COMPLETED",
                timestampInicio: new Date().toISOString(),
                logs: fullLogs,
                message: `Ping completed successfully.`
            });

        } catch (error) {
            console.error("Error executing Power Automate flow:", error.message);
            const errorDetails = error.response ? JSON.stringify(error.response.data) : error.message;
            return res.json({
                executionId,
                status: "ERROR",
                timestampInicio: new Date().toISOString(),
                logs: [...resolutionLogs, `> ERROR executing ping: ${error.message}`, `> Details: ${errorDetails}`].join('\n'),
                message: "Failed to execute playbook."
            });
        }
    }

    // Default mock behavior for other playbooks (or if PING service not reachable in dev)
    // We simulate a clean execution for correct inputs to verify the flows
    res.json({
        executionId,
        status: "COMPLETED",
        timestampInicio: new Date().toISOString(),
        logs: [...resolutionLogs, `> Mock Execution for ${playbookId}`, `> Command sent to ${ipNode}`, `> Operation completed successfully.`].join('\n'),
        message: `Executed playbook ${playbookId} on ${ipNode} (Mock)`
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
