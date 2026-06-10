import * as THREE from 'three';
import { createTextSprite } from './utils.js';

/**
 * [PROPÓSITO]: Parametrizar y dibujar el sistema de coordenadas espaciales. 
 * Construye los 3 planos cartesianos (formando los 8 octantes) y los anillos del radar.
 */

/**
 * [FUNCIÓN]: buildPlanes
 * [ENTRADA]: scene (El universo 3D donde se van a inyectar estos dibujos).
 * [SALIDA]: Ninguna directa (modifica la escena mutándola al agregarle el Grupo del Sistema).
 */
export function buildPlanes(scene) {
    const systemGroup = new THREE.Group(); // Agrupador para mantener orden
    const tamañoPlano = 100; 

    // 1. PLANOS CARTESIANOS CON ADDITIVE BLENDING (Mezcla de colores tipo Holograma)
    const matXZ = new THREE.MeshBasicMaterial({ color: 0x0044ff, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const planoXZ = new THREE.Mesh(new THREE.PlaneGeometry(tamañoPlano, tamañoPlano), matXZ);
    planoXZ.rotation.x = Math.PI / 2; // Acostado
    systemGroup.add(planoXZ);

    const matYZ = new THREE.MeshBasicMaterial({ color: 0xff0044, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const planoYZ = new THREE.Mesh(new THREE.PlaneGeometry(tamañoPlano, tamañoPlano), matYZ);
    planoYZ.rotation.y = Math.PI / 2; // Lateral
    systemGroup.add(planoYZ);

    const matXY = new THREE.MeshBasicMaterial({ color: 0x00ff44, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const planoXY = new THREE.Mesh(new THREE.PlaneGeometry(tamañoPlano, tamañoPlano), matXY);
    systemGroup.add(planoXY); // Frontal

    // 2. DIBUJO DE LOS EJES (Líneas divisorias amarillas)
    const matEjes = new THREE.LineBasicMaterial({ color: 0xffea00, linewidth: 2 });
    const geoEjes = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-tamañoPlano/2, 0, 0), new THREE.Vector3(tamañoPlano/2, 0, 0),
        new THREE.Vector3(0, -tamañoPlano/2, 0), new THREE.Vector3(0, tamañoPlano/2, 0),
        new THREE.Vector3(0, 0, -tamañoPlano/2), new THREE.Vector3(0, 0, tamañoPlano/2)
    ]);
    systemGroup.add(new THREE.LineSegments(geoEjes, matEjes));

    // 3. ETIQUETADO DE OCTANTES (Lógica de parametrización del espacio)
    const octantes = [
        { txt: "(+, +, +)", p: [25, 25, 25] }, { txt: "(-, +, +)", p: [-25, 25, 25] },
        { txt: "(+, -, +)", p: [25, -25, 25] }, { txt: "(-, -, +)", p: [-25, -25, 25] },
        { txt: "(+, +, -)", p: [25, 25, -25] }, { txt: "(-, +, -)", p: [-25, 25, -25] },
        { txt: "(+, -, -)", p: [25, -25, -25] }, { txt: "(-, -, -)", p: [-25, -25, -25] }
    ];
    octantes.forEach(oct => {
        const sprite = createTextSprite(oct.txt, "#ffffff", 24, true);
        sprite.position.set(oct.p[0], oct.p[1], oct.p[2]);
        systemGroup.add(sprite);
    });

    // 4. ANILLOS DE RADAR Y HORAS
    const matRadar = new THREE.LineBasicMaterial({ color: 0xffea00, transparent: true, opacity: 0.2 });
    const radioMaximo = 48;
    // Bucle para dibujar círculos concéntricos
    for (let i = 1; i <= 4; i++) {
        const anillo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.RingGeometry(i * 12, i * 12 + 0.1, 64)), matRadar);
        anillo.rotation.x = Math.PI / 2;
        systemGroup.add(anillo);
    }

    // Matemática trigonométrica (Seno y Coseno) para distribuir las horas en el círculo
    const etiquetas = ['0h / Este', '3h', '6h / Sur', '9h', '12h / Oeste', '15h', '18h / Norte', '21h'];
    etiquetas.forEach((texto, i) => {
        const angulo = (i / 8) * Math.PI * 2;
        const x = Math.cos(angulo) * radioMaximo;
        const z = Math.sin(angulo) * radioMaximo;
        // Línea radial
        systemGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(x,0,z)]), matRadar));
        // Texto flotante en la orilla
        const sprite = createTextSprite(texto, "#ffea00", 20);
        sprite.position.set(Math.cos(angulo) * (radioMaximo + 5), 0, Math.sin(angulo) * (radioMaximo + 5));
        systemGroup.add(sprite);
    });

    // [SALIDA IMPLÍCITA] Inyectamos todo el agrupador a la escena principal
    scene.add(systemGroup);
}