import * as THREE from 'three';

/**
 * [PROPÓSITO]: Lógica pesada de carga de datos. Lee los archivos locales (JSON/GeoJSON), 
 * construye la topografía 3D (Relieve) y ejecuta el algoritmo de Raycasting Vertical 
 * para asegurar que las empresas "caigan" sobre la tierra firme.
 */

/**
 * [FUNCIÓN]: buildMapAndData
 * [ENTRADA]: scene (El universo donde se inyectará el mapa y las empresas).
 * [SALIDA]: Promesa que resuelve en un objeto { nodosDinamicos, nodosInteractivos }.
 * Estos arreglos son necesarios para la animación y la detección de clics.
 */
export async function buildMapAndData(scene) {
    const mapGroup = new THREE.Group();
    const companyGroup = new THREE.Group();
    scene.add(mapGroup);
    scene.add(companyGroup);

    // [SALIDAS DE LA FUNCIÓN] Arreglos para exportar la referencia de los nodos creados
    const nodosDinamicos = [];
    const nodosInteractivos = [];

    // --- FASE 1: CONSTRUCCIÓN DEL MAPA (GEOJSON A 3D) ---
    const resMap = await fetch('../1.datos/elsalvador.geojson');
    const datosMapa = await resMap.json();

    const matMapa = new THREE.MeshStandardMaterial({ color: 0x050a15, emissive: 0x020510, roughness: 0.4, metalness: 0.8, transparent: true, opacity: 0.95 });
    const matBorde = new THREE.LineBasicMaterial({ color: 0x0088ff, transparent: true, opacity: 0.6 });
    const ESCALA = 30;

    // Conversión de coordenadas geodésicas (Lng/Lat) a vectores Cartesianos 2D
    datosMapa.features[0].geometry.coordinates.forEach(poligono => {
        const forma2D = new THREE.Shape();
        poligono[0].forEach(([lng, lat], i) => {
            const x = lng * ESCALA;
            const y = lat * ESCALA * 1.05; // Ajuste de distorsión mercator
            if (i === 0) forma2D.moveTo(x, y);
            else forma2D.lineTo(x, y);
        });

        // Extrusión: Le damos grosor y volumen al dibujo 2D (Relieve)
        const geo3D = new THREE.ExtrudeGeometry(forma2D, { depth: 1.5, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.3, bevelThickness: 0.3 });
        geo3D.rotateX(-Math.PI / 2); // Lo acostamos horizontalmente
        
        const malla = new THREE.Mesh(geo3D, matMapa);
        mapGroup.add(malla);
        mapGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo3D), matBorde));
    });

    // Centrado Automático: Calcula el punto medio exacto del país y lo mueve a (0,0,0)
    const centro = new THREE.Vector3();
    new THREE.Box3().setFromObject(mapGroup).getCenter(centro);
    mapGroup.children.forEach(hijo => { hijo.position.x -= centro.x; hijo.position.z -= centro.z; });

    // --- FASE 2: INYECCIÓN DE EMPRESAS (ALGORITMO DE DROP / CAÍDA LIBRE) ---
    const cajaFinal = new THREE.Box3().setFromObject(mapGroup);
    const resEmp = await fetch('../1.datos/empresas.json');
    const datosEmpresas = await resEmp.json();
    
    const laserCaida = new THREE.Raycaster(); // Simula un láser para detectar colisiones
    const vectorAbajo = new THREE.Vector3(0, -1, 0); // Dirección de la gravedad

    let creadas = 0; let intentos = 0;
    while (creadas < 70 && intentos < 2000) {
        intentos++;
        // 1. Genera coordenada aleatoria dentro del rectángulo que ocupa el país
        const rx = cajaFinal.min.x + Math.random() * (cajaFinal.max.x - cajaFinal.min.x);
        const rz = cajaFinal.min.z + Math.random() * (cajaFinal.max.z - cajaFinal.min.z);

        // 2. Dispara el láser desde el cielo hacia abajo
        laserCaida.set(new THREE.Vector3(rx, 50, rz), vectorAbajo);
        const impactos = laserCaida.intersectObjects(mapGroup.children, false);

        // 3. Verificamos si el láser impactó la malla (tierra firme)
        if (impactos.length > 0 && impactos[0].object.type === "Mesh") {
            const dataBase = datosEmpresas.nodes[Math.floor(Math.random() * datosEmpresas.nodes.length)];
            const color = new THREE.Color(dataBase.color);
            
            // Construcción del Nodo Físico
            const nucleo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 16), new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.9 }));
            const glow = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 16), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending }));
            nucleo.add(glow);

            // Calcula la altura exacta de la montaña + flotación
            const y = impactos[0].point.y + 1.5 + Math.random() * 2; 
            nucleo.position.set(rx, y, rz);
            
            // Inyectamos la metainformación JSON dentro de la geometría 3D
            nucleo.userData = { id: `${dataBase.id}-${creadas}`, name: `${dataBase.name} #${creadas}`, sector: dataBase.sector, info: dataBase.info, colorHex: dataBase.color };
            
            companyGroup.add(nucleo);
            // Poblamos los arreglos de salida
            nodosInteractivos.push(nucleo); // Solo enviamos el núcleo para que el click sea preciso
            nodosDinamicos.push({ mesh: nucleo, glow: glow, baseX: rx, baseY: y, baseZ: rz, phase: Math.random() * Math.PI * 2 });
            creadas++;
        }
    }

    // [SALIDA] Devolvemos los arreglos para que main.js pueda animarlos y darles click
    return { nodosDinamicos, nodosInteractivos };
}