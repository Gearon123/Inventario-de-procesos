import * as THREE from 'three';

/**
 * [PROPÓSITO]: Proveer herramientas y funciones utilitarias que pueden ser 
 * llamadas desde cualquier parte del proyecto. Aisla la lógica repetitiva.
 */

/**
 * [FUNCIÓN]: createTextSprite
 * [PROPÓSITO]: Crea un cartel de texto 2D y lo convierte en un objeto 3D (Sprite) 
 * que siempre mira hacia la cámara, ideal para etiquetas.
 * * [ENTRADA]: 
 * - mensaje (String): El texto que se va a mostrar.
 * - color (String): El color hexadecimal o nombre del color (ej. "#ffffff").
 * - tamaño (Number): Tamaño de la fuente.
 * - negrita (Boolean): Define si el texto lleva font-weight bold.
 * * [SALIDA]:
 * - sprite (THREE.Sprite): Un objeto 3D renderizable que contiene el texto dibujado.
 */
export function createTextSprite(mensaje, color, tamaño = 24, negrita = false) {
    // 1. Creamos un lienzo (canvas) HTML virtual en la memoria
    const lienzo = document.createElement('canvas'); 
    lienzo.width = 256; 
    lienzo.height = 128;
    const ctx = lienzo.getContext('2d');
    
    // 2. Configuramos los estilos del texto en el contexto 2D
    ctx.font = `${negrita ? 'bold' : 'normal'} ${tamaño}px 'Space Mono', monospace`; 
    ctx.fillStyle = color;
    ctx.textAlign = "center"; 
    ctx.textBaseline = "middle";
    
    // 3. Lógica para detectar saltos de línea (\n) y dibujar el texto
    const lineas = mensaje.split('\n');
    if(lineas.length > 1) { 
        ctx.fillText(lineas[0], 128, 45); 
        ctx.fillText(lineas[1], 128, 85); 
    } else {
        ctx.fillText(mensaje, 128, 64);
    }
    
    // 4. Convertimos el lienzo 2D en una textura tridimensional
    const textura = new THREE.CanvasTexture(lienzo);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, depthTest: false }));
    sprite.scale.set(14, 7, 1); 
    
    return sprite; // [SALIDA]
}