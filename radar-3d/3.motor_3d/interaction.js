import * as THREE from 'three';

/**
 * [PROPÓSITO]: Aislar la lógica de interactividad del usuario. Detecta cuando el 
 * mouse hace click sobre un nodo 3D y conecta la información extraída con el DOM (HTML).
 */

/**
 * [FUNCIÓN]: setupInteraction
 * [ENTRADA]: 
 * - camera: La cámara actual (necesaria para proyectar el rayo matemático).
 * - renderer: El renderizador (para adjuntarle el evento de click).
 * - nodosInteractivos: El array de objetos 3D que son "clickeables".
 * * [SALIDA]: Un objeto conteniendo referencias a la UI HTML y una función para 
 * obtener el nodo que está activo en tiempo real.
 */
export function setupInteraction(camera, renderer, nodosInteractivos) {
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let nodoActivo = null; // Variable de estado que guarda el nodo en foco

    // Referencias a los elementos del DOM (HTML)
    const panelHTML = document.getElementById('info-panel');
    const textHTML = {
        titulo: document.getElementById('node-title'), desc: document.getElementById('node-description'),
        id: document.getElementById('node-id'), sector: document.getElementById('node-sector'),
        x: document.getElementById('coord-x'), y: document.getElementById('coord-y'), z: document.getElementById('coord-z')
    };

    // Evento para cerrar el panel
    document.getElementById('close-panel').addEventListener('click', () => {
        panelHTML.classList.add('hidden');
        if(nodoActivo) nodoActivo.scale.set(1,1,1); // Restaura tamaño original
        nodoActivo = null;
    });

    // Evento principal: Click en el lienzo 3D
    renderer.domElement.addEventListener('pointerdown', (e) => {
        // 1. Normaliza las coordenadas del mouse para WebGL (-1 a +1)
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        
        // 2. Dispara el rayo desde la cámara hacia donde apuntó el mouse
        raycaster.setFromCamera(mouse, camera);
        const impactos = raycaster.intersectObjects(nodosInteractivos, false);

        // 3. Verificamos si tocamos algo
        if (impactos.length > 0) {
            if(nodoActivo) nodoActivo.scale.set(1,1,1); // Reiniciar anterior
            nodoActivo = impactos[0].object;
            nodoActivo.scale.set(1.8, 1.8, 1.8); // Feedback visual (Agrandar)
            
            // 4. Extraemos el JSON inyectado en el MapBuilder
            const datos = nodoActivo.userData;
            
            // 5. Inyectamos los datos en el Frontend (UI)
            textHTML.titulo.textContent = datos.name; 
            textHTML.titulo.style.color = datos.colorHex;
            textHTML.desc.textContent = datos.info; 
            textHTML.id.textContent = datos.id; 
            textHTML.sector.textContent = datos.sector;
            
            panelHTML.classList.remove('hidden'); // Mostramos panel
        }
    });

    // [SALIDA] Exportamos el panel y la función de retorno para que main.js pueda 
    // actualizar la telemetría en tiempo real
    return { panelHTML, textHTML, getNodoActivo: () => nodoActivo };
}