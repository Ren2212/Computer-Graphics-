const totalVertices = 3;

window.addEventListener('load', function initializeWebGL() {
    const canvasElement = document.getElementById('webgl-canvas');
    const glContext = WebGLUtils.setupWebGL(canvasElement);

    if (!glContext) {
        alert('Unable to initialize WebGL.');
        return;
    }

    glContext.clearColor(0.3921, 0.5843, 0.9294, 1.0);

    const shaderProgram = initShaders(glContext, "vertex-shader", "fragment-shader");
    glContext.useProgram(shaderProgram);

    const triangleVertices = [
        vec2(1.0, 1.0),
        vec2(0.0, 0.0),
        vec2(1.0, 0.0)
    ];

    const positionBuffer = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, positionBuffer);
    glContext.bufferData(glContext.ARRAY_BUFFER, flatten(triangleVertices), glContext.STATIC_DRAW);

    const positionLocation = glContext.getAttribLocation(shaderProgram, "positionAttribute");
    glContext.vertexAttribPointer(positionLocation, 2, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(positionLocation);

    const vertexColors = [
        vec3(0.0, 0.0, 1.0),
        vec3(1.0, 0.0, 0.0),
        vec3(0.0, 1.0, 0.0)
    ];

    const colorBuffer = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, colorBuffer);
    glContext.bufferData(glContext.ARRAY_BUFFER, flatten(vertexColors), glContext.STATIC_DRAW);

    const colorLocation = glContext.getAttribLocation(shaderProgram, "colorAttribute");
    glContext.vertexAttribPointer(colorLocation, 3, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(colorLocation);

    glContext.clear(glContext.COLOR_BUFFER_BIT);
    glContext.drawArrays(glContext.TRIANGLES, 0, totalVertices);
});
