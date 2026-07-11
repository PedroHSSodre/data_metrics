import axios from 'axios';

const API_URL = 'http://localhost:8080/api/ingest';

const SERVICES = ['checkout-api', 'payment-gateway', 'logistics-worker', 'auth-service'];
const LEVELS = ['info', 'info', 'warn', 'error', 'critical'];
const ERROR_MESSAGES = [
    'Connection timeout',
    'Invalid payload structure',
    'Database deadlock detected',
    'Token expired',
    'Memory usage above 90%'
];

function generateRandomLog() {
    const service = SERVICES[Math.floor(Math.random() * SERVICES.length)];
    const level = LEVELS[Math.floor(Math.random() * LEVELS.length)];
    
    const message = (level === 'error' || level === 'critical') 
        ? ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)]
        : `Operation completed successfully for user ${Math.floor(Math.random() * 1000)}`;

    return {
        serviceId: service,
        level: level,
        message: message,
        timestamp: new Date().toISOString(),
        metadata: {
            responseTimeMs: Math.floor(Math.random() * 1500), 
            region: Math.random() > 0.5 ? 'br-sul' : 'br-sudeste'
        }
    };
}

async function shootTraffic() {
    const logPayload = generateRandomLog();

    try {
        const response =await axios.post(API_URL, logPayload, { timeout: 2000 });
        
        const color = logPayload.level === 'error' ? '\x1b[31m' : '\x1b[32m';
        console.log(`${color}[SENT] ${logPayload.serviceId} - ${logPayload.level} - ${response.status} - ${response.data.queueId}\x1b[0m`);
        
    } catch (error) {
        console.log(`\x1b[33m[FAILED] API is down or overloaded: ${error.message} - ${logPayload.serviceId} - ${logPayload.level}\x1b[0m`);
    }
}

const REQUESTS_PER_SECOND = 200; 
const INTERVAL_MS = 1000 / REQUESTS_PER_SECOND;

console.log(`🚀 Iniciando gerador de carga: ${REQUESTS_PER_SECOND} requisições por segundo...`);

setInterval(shootTraffic, INTERVAL_MS);