let objData = null; // Stores OBJ file data
let renderData = null; // Data for rendering

window.onload = () => {
    const canvas = document.querySelector("#gl-canvas");
    const gl = WebGLUtils.setupWebGL(canvas);

    gl.clearColor(0.39, 0.58, 0.93, 1.0);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(gl.program);

    const model = loadOBJ(gl, "./BatarangArkham.obj", 0.0125);

    const perspectiveMatrix = perspective(45, 1, 0.1, 100);
    let transformMatrix = translate(-1.35, 0, -0.5);
    transformMatrix = mult(rotateX(-90), transformMatrix);

    setupUniforms(gl, perspectiveMatrix, transformMatrix);

    const controls = setupControls(gl, model);

    function animate() {
        updateCamera(controls);
        renderScene(gl, model);
        requestAnimationFrame(animate);
    }
    animate();
};

function setupUniforms(gl, P, T) {
    gl.uniformMatrix4fv(gl.getUniformLocation(gl.program, "u_Perspective"), false, flatten(P));
    gl.uniformMatrix4fv(gl.getUniformLocation(gl.program, "u_Translation"), false, flatten(T));
}

function loadOBJ(gl, file, scale) {
    // Prepare vertex buffer
    const buffers = createBuffers(gl);
    // Load OBJ
    fetchOBJ(file, gl, buffers, scale);
    return buffers;
}

function createBuffers(gl) {
    return {
        vertexBuffer: initBuffer(gl, 'a_Position', 3),
        normalBuffer: initBuffer(gl, 'a_Normal', 3),
        colorBuffer: initBuffer(gl, 'a_Color', 4),
        indexBuffer: gl.createBuffer(),
    };
}

function initBuffer(gl, attribute, size) {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(gl.getAttribLocation(gl.program, attribute), size, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(gl.getAttribLocation(gl.program, attribute));
    return buffer;
}

// Fetch OBJ file
function fetchOBJ(filename, gl, buffers, scale) {
    fetch(filename)
        .then(response => response.text())
        .then(data => {
            objData = new OBJDoc(filename).parse(data, scale, true);
            if (!objData) console.error("Error parsing OBJ file.");
        });
}

// Rendering the scene
function renderScene(gl, model) {
    if (!renderData && objData && objData.isMTLComplete()) {
        renderData = objData.getDrawingInfo();
        populateBuffers(gl, model, renderData);
    }
    if (!renderData) return;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, renderData.indices.length, gl.UNSIGNED_SHORT, 0);
}

function populateBuffers(gl, model, data) {
    gl.bindBuffer(gl.ARRAY_BUFFER, model.vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.vertices, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.normals, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, model.colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, data.colors, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, model.indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
}

// Add event listeners and controls
function setupControls(gl, model) {
    const controls = {
        rotate: true,
        cameraAlpha: 0,
        cameraRadius: 4,
    };
    document.getElementById("toggleRotation").onclick = () => (controls.rotate = !controls.rotate);
    return controls;
}

function updateCamera(controls) {
    const camPos = vec3(
        controls.cameraRadius * Math.sin(controls.cameraAlpha),
        0,
        controls.cameraRadius * Math.cos(controls.cameraAlpha)
    );
    controls.cameraAlpha += controls.rotate ? 0.04 : 0;
    gl.uniformMatrix4fv(gl.getUniformLocation(gl.program, "u_View"), false, flatten(lookAt(camPos, vec3(0, 0, 0), vec3(0, 1, 0))));
}
