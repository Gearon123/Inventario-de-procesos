/**
 * INVENTARIO DE PROCESOS EMPRESARIALES (WEB2 ARCHITECTURE)
 * Distancia horizontal y vertical optimizadas para evitar desbordes.
 */
const jsonData = {
    "proceso_sql_encriptado": [
        { id: 0, title: "1. Query de Angular", icon: "fa-code", shape: "shape-box", color: "#00d2ff", x: "10%", y: "22%", desc: "FORM_SQL" },
        { id: 1, title: "2. Tunelización TLS 1.3", icon: "fa-key", shape: "shape-shield", color: "#ff2a2a", x: "21.4%", y: "72%", desc: "Cifrado de datos en tránsito para evitar intercepciones de red." },
        { id: 2, title: "3. Express Auth Guard", icon: "fa-user-shield", shape: "shape-planet", color: "#b14bf4", x: "32.8%", y: "22%", desc: "Verificación de la firma criptográfica del JWT almacenado en cookies." },
        { id: 3, title: "4. Auditoría AWS KMS", icon: "fa-server", shape: "shape-leaf", color: "#ff007c", x: "44.2%", y: "72%", desc: "Extracción segura de las llaves maestras de descifrado simétrico." },
        { id: 4, title: "5. Sentencia Preparada", icon: "fa-terminal", shape: "shape-inv-leaf", color: "#ff7300", x: "55.6%", y: "22%", desc: "Estructuración paramétrica del comando SQL para anular inyecciones." },
        { id: 5, title: "6. Descifrado MySQL", icon: "fa-database", shape: "shape-dome", color: "#e0a800", x: "67%", y: "72%", desc: "Ejecución de la función AES_DECRYPT() en bloques de datos nativos." },
        { id: 6, title: "7. Sanitización Heap", icon: "fa-memory", shape: "shape-tear", color: "#0055ff", x: "78.4%", y: "22%", desc: "Limpieza de búferes remanentes en los hilos de memoria de Node.js." },
        { id: 7, title: "8. DataStream Inbound", icon: "fa-table", shape: "shape-box", color: "#00ff88", x: "90%", y: "72%", desc: "RESULTADO_SQL" }
    ],
    "proceso_api_nico": [
        { id: 0, title: "1. Transacción API", icon: "fa-wallet", shape: "shape-box", color: "#00d2ff", x: "10%", y: "22%", desc: "FORM_NICO" },
        { id: 1, title: "2. Gateway NiCO", icon: "fa-door-open", shape: "shape-shield", color: "#ff007c", x: "26%", y: "72%", desc: "Validación de la cabecera Bearer Token y cuotas de Rate-Limiting." },
        { id: 2, title: "3. Hash Payload (SHA256)", icon: "fa-fingerprint", shape: "shape-planet", color: "#ff7300", x: "42%", y: "22%", desc: "Firma matemática del cuerpo de la transacción para asegurar integridad." },
        { id: 3, title: "4. Libro Contable (Ledger)", icon: "fa-book", shape: "shape-leaf", color: "#e0a800", x: "58%", y: "72%", desc: "Comprobación del balance de origen mediante bloqueos de fila (Row Locks)." },
        { id: 4, title: "5. Commit Atómico", icon: "fa-rotate", shape: "shape-tear", color: "#b14bf4", x: "74%", y: "22%", desc: "Ejecución ACID: deducción en cuenta A e incremento inmediato en cuenta B." },
        { id: 5, title: "6. Callback Recibo", icon: "fa-receipt", shape: "shape-box", color: "#00ff88", x: "90%", y: "72%", desc: "RESULTADO_NICO" }
    ],
    "proceso_reset_password": [
        { id: 0, title: "1. Vista de Angular", icon: "fa-envelope", shape: "shape-box", color: "#00d2ff", x: "10%", y: "22%", desc: "FORM...RESET" },
        { id: 1, title: "2. Token Criptográfico", icon: "fa-ticket", shape: "shape-shield", color: "#ff2a2a", x: "23.3%", y: "72%", desc: "Generación de token de un solo uso con expiración corta (15 min)." },
        { id: 2, title: "3. Despacho SMTP", icon: "fa-paper-plane", shape: "shape-planet", color: "#b14bf4", x: "36.6%", y: "22%", desc: "Inyección del enlace seguro mediante el servicio de correo saliente." },
        { id: 3, title: "4. Input Nueva Clave", icon: "fa-lock-open", shape: "shape-leaf", color: "#ff7300", x: "49.9%", y: "72%", desc: "Formulario Angular reactivo evaluando fortaleza de entropía mínima." },
        { id: 4, title: "5. Algoritmo Bcrypt", icon: "fa-shield-halved", shape: "shape-inv-leaf", color: "#ff007c", x: "63.2%", y: "22%", desc: "Salting aleatorio y hashing procesado con factor de costo de 12 rondas." },
        { id: 5, title: "6. MySQL Update Exec", icon: "fa-pen-to-square", shape: "shape-dome", color: "#0055ff", x: "76.5%", y: "72%", desc: "Actualización de la fila de credenciales aislando la sesión previa." },
        { id: 6, title: "7. Cuenta Confirmada", icon: "fa-circle-check", shape: "shape-box", color: "#00ff88", x: "90%", y: "22%", desc: "RESULTADO_RESET" }
    ]
};

let autoTimer;
let currentNodes = [];

document.addEventListener("DOMContentLoaded", () => {
    window.addEventListener('resize', loadProcessFromJSON);
    loadProcessFromJSON();
});

function playActivationSound() {
    const sound = document.getElementById('connect-sound');
    if (sound) {
        sound.volume = 0.4;
        sound.currentTime = 0; 
        sound.play().catch(err => console.log("Espera interacción inicial..."));
    }
}

function loadProcessFromJSON() {
    if (autoTimer) clearTimeout(autoTimer);
    
    const selector = document.getElementById("processSelector").value;
    currentNodes = jsonData[selector]; 
    
    const container = document.getElementById("nodes-container");
    const svgContainer = document.getElementById("svg-connections");
    const plane = document.getElementById("cartesian-plane");
    
    const w = plane.clientWidth;
    const h = plane.clientHeight;
    
    container.innerHTML = "";
    svgContainer.innerHTML = "";
    svgContainer.setAttribute('viewBox', `0 0 ${w} ${h}`);

    for(let i = 0; i < currentNodes.length - 1; i++) {
        const start = currentNodes[i];
        const end = currentNodes[i+1];
        
        const sx = (parseFloat(start.x) / 100) * w;
        const sy = (parseFloat(start.y) / 100) * h;
        const ex = (parseFloat(end.x) / 100) * w;
        const ey = (parseFloat(end.y) / 100) * h;
        const controlX = sx + (ex - sx) / 2; 
        
        const pathData = `M ${sx} ${sy} C ${controlX} ${sy}, ${controlX} ${ey}, ${ex} ${ey}`;

        const baseTrack = document.createElementNS("http://www.w3.org/2000/svg", "path");
        baseTrack.setAttribute("class", "quantum-path-base");
        baseTrack.setAttribute("d", pathData);
        svgContainer.appendChild(baseTrack);

        const fillLaser = document.createElementNS("http://www.w3.org/2000/svg", "path");
        fillLaser.setAttribute("id", `laser${i+1}`);
        fillLaser.setAttribute("class", "quantum-path-fill");
        fillLaser.setAttribute("stroke", end.color);
        fillLaser.style.filter = `drop-shadow(0 0 6px ${end.color}) drop-shadow(0 0 20px ${end.color})`;
        fillLaser.setAttribute("d", pathData);
        svgContainer.appendChild(fillLaser);
    }

    currentNodes.forEach((node, index) => {
        let bodyContent = node.desc;
        
        if (node.desc.includes("FORM")) {
            let inputPlaceholders = node.desc === "FORM_SQL" 
                ? ['placeholder="SELECT * FROM inventario..."', 'placeholder="API_KEY_KMS"']
                : node.desc === "FORM_NICO"
                ? ['placeholder="Billetera Destino"', 'placeholder="Monto a Enviar (NICO)"']
                : ['placeholder="Correo de Recuperación"', 'placeholder="Confirmar Correo"'];

            bodyContent = `
                <div class="login-form">
                    <input type="text" class="q-input" ${inputPlaceholders[0]}>
                    <input type="password" class="q-input" ${inputPlaceholders[1]}>
                    <button class="q-btn" onclick="startProcess(event)">Ejecutar Flujo</button>
                </div>
            `;
        }
        if (node.desc.includes("RESULTADO")) {
            bodyContent = `<div id="wallet-data">Esperando triggers del sistema...</div>`;
        }

        const boxHtml = `
            <div class="node-container ${index === 0 ? 'visible active-z' : ''}" id="node-${index}" style="--theme-color: ${node.color}; left: ${node.x}; top: ${node.y};">
                <div class="node-card ${node.shape} ${index === 0 ? 'open' : ''}" id="card-${index}" onclick="toggleAccordion(${index})">
                    <div class="node-header">
                        <div class="node-icon"><i class="fa-solid ${node.icon}"></i></div>
                        <div class="node-title">${node.title}</div>
                    </div>
                    <div class="node-body" onclick="event.stopPropagation()">${bodyContent}</div>
                </div>
            </div>
        `;
        container.innerHTML += boxHtml;
    });

    document.querySelectorAll('.quantum-path-fill').forEach(path => {
        const length = path.getTotalLength();
        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length; 
    });
    
    plane.style.boxShadow = "inset 0 0 150px rgba(0,0,0,0.9)";
}

function toggleAccordion(index) {
    const card = document.getElementById(`card-${index}`);
    if (document.getElementById(`node-${index}`).classList.contains('visible')) {
        card.classList.toggle('open');
    }
}

function startProcess(event) {
    event.stopPropagation();
    
    // Disparar primer sonido de activación (Nodo 1)
    playActivationSound();

    const loginCard = document.getElementById('card-0');
    loginCard.classList.remove('open'); 
    loginCard.classList.add('completed');
    
    runAutomatedFlow(0);
}

function runAutomatedFlow(currentIndex) {
    if (currentIndex === currentNodes.length - 1) {
        document.getElementById(`card-${currentIndex}`).classList.add('open', 'completed');
        
        const selector = document.getElementById("processSelector").value;
        let finalResponse = "";

        if (selector === "proceso_sql_encriptado") {
            finalResponse = `
                <div style="margin-top:8px; font-family:monospace; color:#00ff88; font-size:12px;">
                    <p style="margin:4px 0;"><i class="fa-solid fa-square-check"></i> AES_DECRYPT Completado</p>
                    <p style="color:#fff; margin:4px 0;">Registros devueltos: 42 filas.</p>
                </div>`;
        } else if (selector === "proceso_api_nico") {
            finalResponse = `
                <div style="margin-top:8px; font-family:monospace; color:#00ff88; font-size:12px;">
                    <p style="margin:4px 0;"><i class="fa-solid fa-circle-check"></i> API NICO: HTTP 201 Created</p>
                    <p style="color:#fff; margin:4px 0;">TxID: nico_9923a8ff11e</p>
                </div>`;
        } else {
            finalResponse = `
                <div style="margin-top:8px; font-family:monospace; color:#00ff88; font-size:12px;">
                    <p style="margin:4px 0;"><i class="fa-solid fa-shield"></i> Hashing Bcrypt Exitoso</p>
                    <p style="color:#fff; margin:4px 0;">MySQL User Table Modificada.</p>
                </div>`;
        }
            
        document.getElementById('wallet-data').innerHTML = finalResponse;
        
        const plane = document.getElementById('cartesian-plane');
        plane.style.boxShadow = "0 0 150px rgba(0, 255, 136, 0.25), inset 0 0 150px rgba(0, 255, 136, 0.1)";
        return;
    }

    const laser = document.getElementById(`laser${currentIndex + 1}`);
    const nextNodeContainer = document.getElementById(`node-${currentIndex + 1}`);
    const nextNodeCard = document.getElementById(`card-${currentIndex + 1}`);

    laser.style.strokeDashoffset = '0';

    document.querySelectorAll('.node-container').forEach(el => el.classList.remove('active-z'));
    nextNodeContainer.classList.add('active-z');

    autoTimer = setTimeout(() => {
        // DISPARADOR DE AUDIO EN CADA CAJA SUCESIVA
        playActivationSound();

        nextNodeContainer.classList.add('visible');
        nextNodeCard.classList.add('open', 'completed');

        if (currentIndex > 0) {
            document.getElementById(`card-${currentIndex}`).classList.remove('open');
        }

        autoTimer = setTimeout(() => { runAutomatedFlow(currentIndex + 1); }, 2500);
    }, 1500); 
}