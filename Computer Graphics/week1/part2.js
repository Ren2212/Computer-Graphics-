const numVertices = 3;

window.addEventListener('load', function setupWebGLContext() {
    const canvasElement = document.getElementById('webgl-canvas');
    const glContext = WebGLUtils.setupWebGL(canvasElement);

    if (!glContext) {
        alert('Unable to initialize WebGL.');
        return;
    }

    glContext.clearColor(0.3921, 0.5843, 0.9294, 1.0);

    const shaderProgram = initShaders(glContext, "vertex-shader", "fragment-shader");
    glContext.useProgram(shaderProgram);

    const vertexData = [
        vec2(1.0, 1.0),
        vec2(0.0, 0.0),
        vec2(1.0, 0.0)
    ];

    const bufferObject = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, bufferObject);
    glContext.bufferData(glContext.ARRAY_BUFFER, flatten(vertexData), glContext.STATIC_DRAW);

    const positionAttribute = glContext.getAttribLocation(shaderProgram, "a_Position");
    glContext.vertexAttribPointer(positionAttribute, 2, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(positionAttribute);

    glContext.clear(glContext.COLOR_BUFFER_BIT);
    glContext.drawArrays(glContext.POINTS, 0, numVertices);
});
