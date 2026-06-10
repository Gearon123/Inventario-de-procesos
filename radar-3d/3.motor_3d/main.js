import { initScene } from './sceneSetup.js';
import { buildPlanes } from './planes.js';
import { buildMapAndData } from './mapBuilder.js';
import { setupInteraction } from './interaction.js';

/**
 * Actúa como el Director del motor 3D.
 * Importa los módulos, los ejecuta y mantiene el Render Loop de Three.js.
 */

// 1. Inicialización de la escena (Cámara, Renderer, Controles)
const { scene, camera, renderer, controls } = initScene();

// 2. Construcción del entorno tridimensional
buildPlanes(scene);

// 3. Orquestador principal asíncrono para garantizar la carga de los GeoJSON/JSON
async function arrancarAplicacion() {
    
    // Genero los nodos a partir de los datos
    const { nodosDinamicos, nodosInteractivos } = await buildMapAndData(scene);

    // Activo el Raycaster y la interfaz de usuario superpuesta
    const { panelHTML, textHTML, getNodoActivo } = setupInteraction(camera, renderer, nodosInteractivos);

    // =========================================================================
    // INTEGRACIÓN EDA: Intercepto los clics en el canvas para enviarlos al Panel
    // =========================================================================
    renderer.domElement.addEventListener('pointerdown', () => {
        // Uso un pequeño setTimeout para permitir que la función setupInteraction
        // actualice internamente cuál es el nodo actualmente seleccionado.
        setTimeout(() => {
            const nodo = getNodoActivo();
            // Solo emito el evento si realmente hicimos clic en un nodo válido
            if (nodo && !panelHTML.classList.contains('hidden')) {
                window.parent.postMessage({
                    channel: 'EDA_BUS',
                    source: 'RADAR_3D',
                    event: 'NODO_CARTESIANO_SELECCIONADO',
                    payload: {
                        id: nodo.userData?.id || nodo.userData?.name || 'Punto de Análisis',
                        x: nodo.position.x.toFixed(3),
                        y: nodo.position.y.toFixed(3),
                        z: nodo.position.z.toFixed(3)
                    }
                }, '*');
            }
        }, 50);
    });
    // =========================================================================

    /**
     * Bucle principal de animación (Aprox. 60 FPS)
     */
    function animate(time) {
        requestAnimationFrame(animate); 
        
        // Aplico funciones trigonométricas (seno/coseno) para simular la flotación
        // orgánica de cada empresa en el mapa
        nodosDinamicos.forEach(nodo => {
            nodo.mesh.position.x = nodo.baseX + Math.sin(time * 0.0005 + nodo.phase) * 1.5;
            nodo.mesh.position.z = nodo.baseZ + Math.cos(time * 0.0005 + nodo.phase) * 1.5;
            nodo.mesh.position.y = nodo.baseY + Math.sin(time * 0.001 + nodo.phase) * 0.5;
            
            // Efecto de pulso en el aura de las esferas
            const escalaGlow = 1 + Math.sin(time * 0.003 + nodo.phase) * 0.2;
            nodo.glow.scale.set(escalaGlow, escalaGlow, escalaGlow);
        });

        // Actualizo la telemetría del UI en tiempo real
        const nodoActivo = getNodoActivo();
        if (!panelHTML.classList.contains('hidden') && nodoActivo) {
            textHTML.x.textContent = nodoActivo.position.x.toFixed(3);
            textHTML.y.textContent = nodoActivo.position.y.toFixed(3);
            textHTML.z.textContent = nodoActivo.position.z.toFixed(3);
        }

        controls.update(); 
        renderer.render(scene, camera); 
    }
    
    // Inicializo el bucle
    animate(0);

    // =========================================================================
    // BUGFIX: Resolución del problema de escalado del Canvas en Iframes
    // Al incrustar Vite en un iframe, el canvas a veces colapsaba a 1px.
    // Este timeout fuerza al renderer a calcular el tamaño real tras el montaje.
    // =========================================================================
    setTimeout(() => {
        const container = document.getElementById('canvas-container') || document.body;
        if (container.clientWidth > 0 && container.clientHeight > 0) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
            window.dispatchEvent(new Event('resize'));
        }
    }, 500);
}

arrancarAplicacion();