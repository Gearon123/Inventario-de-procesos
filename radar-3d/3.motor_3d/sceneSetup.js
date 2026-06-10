import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * [PROPÓSITO]: Configurar la capa base del motor gráfico. Prepara el "universo" 
 * vacío (escena), los "ojos" del usuario (cámara), la iluminación y el renderizador WebGL.
 */

/**
 * [FUNCIÓN]: initScene
 * [ENTRADA]: Ninguna (toma referencias directamente del DOM / ventana del navegador).
 * [SALIDA]: Un objeto conteniendo las instancias principales { scene, camera, renderer, controls }.
 */
export function initScene() {
    // 1. Vinculación con el HTML
    const container = document.getElementById('canvas-container');
    
    // 2. Creación del Universo (Scene) y Fondo
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010204); 
    scene.fog = new THREE.FogExp2(0x010204, 0.003); // Efecto de profundidad espacial

    // 3. Configuración de la Cámara (Perspectiva)
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 1000);
    camera.position.set(70, 60, 90); // Posición inicial en diagonal para apreciar el 3D

    // 4. Configuración del Motor de Renderizado (WebGL)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement); // Inyectamos el canvas al HTML

    // 5. Controles de Órbita (Mouse/Touch)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // Efecto de inercia suave
    controls.dampingFactor = 0.05;

    // 6. Sistema de Iluminación
    scene.add(new THREE.AmbientLight(0xffffff, 0.4)); // Luz base global
    const luzPrincipal = new THREE.DirectionalLight(0x0088ff, 1.2); // Foco principal simulando sol/radar
    luzPrincipal.position.set(20, 50, -20);
    scene.add(luzPrincipal);

    // 7. Generación procedural de estrellas de fondo
    const geoEstrellas = new THREE.BufferGeometry();
    const posEstrellas = new Float32Array(3000 * 3);
    for(let i=0; i<9000; i++) posEstrellas[i] = (Math.random() - 0.5) * 400;
    geoEstrellas.setAttribute('position', new THREE.BufferAttribute(posEstrellas, 3));
    scene.add(new THREE.Points(geoEstrellas, new THREE.PointsMaterial({ size: 0.3, color: 0xaaccff, transparent: true, opacity: 0.6 })));

    // 8. Listener para hacer la ventana responsiva
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight; 
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // [SALIDA] Retornamos las herramientas fundamentales para que otros scripts las usen
    return { scene, camera, renderer, controls };
}