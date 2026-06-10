/**
 * @file server.js
 * @description Punto de entrada del backend. 
 * Orquesta la autenticación cuántica, emisión de identidad y consulta de balances.
 * Listo para integrarse con un framework web como Express.js.
 */

const didVcService = require('./services/did-vc.service');
const cryptoService = require('./services/crypto.service');

/**
 * ENTRADA: Petición simulada de login desde el Frontend
 * SALIDA: Objeto final encriptado con los accesos a las wallets, o un rechazo de error.
 * @description Controlador principal que une los servicios de QKD, DID, VC y RPC.
 */
async function apiQuantumLogin() {
    try {
        console.log("==========================================================");
        console.log("INICIANDO FLUJO DE AUTENTICACIÓN: WALLET MULTICADENA");
        console.log("==========================================================");

        // PASO 1: Establecer conexión cuántica segura (Evita ataques Man-in-the-Middle)
        cryptoService.establishQKDChannel();

        // PASO 2: Generar Identidad Descentralizada del Usuario (DID)
        const userDID = didVcService.generateUserDID();

        // PASO 3: Emitir Credencial Verificable (VC) certificando la autenticación
        const userVC = didVcService.issueQuantumAuthVC(userDID);

        // PASO 4: Acceder a los nodos Multi-Chain proporcionando la VC como llave
        const btcData = cryptoService.accessWallet('BTC', userVC);
        const solData = cryptoService.accessWallet('SOL', userVC);
        const adaData = cryptoService.accessWallet('ADA', userVC);
        
        console.log("\n--- RESULTADO FINAL PARA ENVIAR AL FRONTEND ---");
        console.log(`Usuario DID: ${userDID}`);
        console.log(`Bitcoin (BTC) -> Bóveda: ${btcData.address} | Balance: ${btcData.balance}`);
        console.log(`Solana  (SOL) -> Bóveda: ${solData.address} | Balance: ${solData.balance}`);
        console.log(`Cardano (ADA) -> Bóveda: ${adaData.address} | Balance: ${adaData.balance}`);
        console.log("==========================================================\n");

        // Esta sería la respuesta HTTP 200 OK enviada al frontend
        return { success: true, did: userDID, wallets: { btcData, solData, adaData } };

    } catch (error) {
        console.error(`\n[ALERTA CRÍTICA DE SEGURIDAD]: ${error.message}\n`);
        // Respuesta HTTP 403 o 401 enviada al frontend
        return { success: false, error: error.message };
    }
}

// Ejecución automática para pruebas en consola (puedes correrlo con 'node server.js')
apiQuantumLogin();