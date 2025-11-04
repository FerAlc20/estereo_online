import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';

let scene, camera, renderer;
let meshLeft, meshRight;

// --- Nombres de archivo (sin cambios) ---
const leftImageURL = 'angel_s1.jpeg';
const rightImageURL = 'angel_s2.jpeg';

// --- NUEVO: Elementos de la UI ---
const loaderElement = document.getElementById('loader');
const headerElement = document.getElementById('header');
const vrButtonContainer = document.getElementById('vr-button-container');

// --- NUEVO: LoadingManager ---
// El administrador nos dirá cuándo todo esté cargado
const manager = new THREE.LoadingManager();
manager.onLoad = () => {
    // Esto se ejecuta cuando AMBAS imágenes han cargado
    console.log('Imágenes cargadas. Mostrando UI.');
    loaderElement.style.display = 'none'; // Oculta el spinner
    headerElement.style.display = 'block'; // Muestra el título
    vrButtonContainer.style.display = 'block'; // Muestra el contenedor del botón
};

manager.onError = (url) => {
    console.error('Error al cargar:', url);
    // @ts-ignore
    loaderElement.innerText = 'Error al cargar las imágenes. Revisa la consola (F12).';
};

// Pasamos el administrador al TextureLoader
const textureLoader = new THREE.TextureLoader(manager);

// Llama a la función principal
init();

function init() {
    // --- Configuración Básica ---
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);

    // --- Cámara ---
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.layers.set(1); 
    scene.add(camera); 

    // --- Renderizador y WebXR ---
    renderer = new THREE.WebGLRenderer({ antialiased: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.xr.enabled = true; 
    document.body.appendChild(renderer.domElement);

    // --- Botón VR (Actualizado) ---
    // Creamos el botón y lo añadimos a NUESTRO contenedor
    const vrButton = VRButton.createButton(renderer);
    vrButtonContainer.appendChild(vrButton);

    // --- Geometría y Materiales ---
    const geometry = new THREE.PlaneGeometry(2, 2); 
    const materialLeft = new THREE.MeshBasicMaterial({ color: 0x555555 }); // Un gris inicial
    const materialRight = new THREE.MeshBasicMaterial({ color: 0x555555 });

    // --- Meshes (Planos) ---
    meshLeft = new THREE.Mesh(geometry, materialLeft);
    meshRight = new THREE.Mesh(geometry.clone(), materialRight);
    meshLeft.position.z = -2;
    meshRight.position.z = -2;
    meshLeft.layers.set(1);  
    meshRight.layers.set(2); 
    camera.add(meshLeft);
    camera.add(meshRight);

    // --- Eventos ---
    window.addEventListener('resize', onWindowResize);
    renderer.xr.addEventListener('sessionstart', () => {
        const xrCamera = renderer.xr.getCamera();
        xrCamera.cameras[0].layers.set(1); 
        xrCamera.cameras[1].layers.set(2); 
    });

    // --- Carga de Texturas (Sin cambios, pero ahora usan el 'manager') ---
    textureLoader.load(leftImageURL, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        materialLeft.map = texture;
        materialLeft.color.set(0xffffff); 
        materialLeft.needsUpdate = true;
        const aspect = texture.image.width / texture.image.height;
        const planeHeight = 2; 
        const planeWidth = planeHeight * aspect;
        const newGeometry = new THREE.PlaneGeometry(planeWidth, planeHeight);
        meshLeft.geometry.dispose(); 
        meshRight.geometry.dispose(); 
        meshLeft.geometry = newGeometry;
        meshRight.geometry = newGeometry.clone(); 
    });

    textureLoader.load(rightImageURL, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        materialRight.map = texture;
        materialRight.color.set(0xffffff); 
        materialRight.needsUpdate = true;
    });

    // Inicia el bucle de renderizado
    renderer.setAnimationLoop(animate);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    renderer.render(scene, camera);
}