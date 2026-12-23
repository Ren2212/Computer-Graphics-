window.addEventListener('load', function setupWebGL() {
    const canvasElement = document.getElementById('webgl-canvas');
    const glContext = WebGLUtils.setupWebGL(canvasElement);
    const numVertices = 6;

    if (!glContext) {
        alert('Unable to initialize WebGL.');
        return;
    }

    glContext.clearColor(0.3921, 0.5843, 0.9294, 1.0);

    const shaderProgram = initShaders(glContext, "vertex-shader", "fragment-shader");
    glContext.useProgram(shaderProgram);

    // Define vertices for a square
    const shapeVertices = [
        vec2(0.0, -0.5), vec2(0.5, 0.0), vec2(-0.5, 0.0),
        vec2(0.0, 0.5), vec2(0.5, 0.0), vec2(-0.5, 0.0)
    ];

    const positionBuffer = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, positionBuffer);
    glContext.bufferData(glContext.ARRAY_BUFFER, flatten(shapeVertices), glContext.STATIC_DRAW);

    const positionLocation = glContext.getAttribLocation(shaderProgram, "positionAttr");
    glContext.vertexAttribPointer(positionLocation, 2, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(positionLocation);

    // Define colors for the vertices
    const vertexColors = [
        vec3(0.0, 0.0, 1.0), vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0),
        vec3(0.0, 0.0, 1.0), vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0)
    ];

    const colorBuffer = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, colorBuffer);
    glContext.bufferData(glContext.ARRAY_BUFFER, flatten(vertexColors), glContext.STATIC_DRAW);

    const colorLocation = glContext.getAttribLocation(shaderProgram, "colorAttr");
    glContext.vertexAttribPointer(colorLocation, 3, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(colorLocation);

    // Rotation logic
    const rotationUniformLocation = glContext.getUniformLocation(shaderProgram, "rotationAngle");
    let rotationAngle = 0.0;

    function animateShape() {
        rotationAngle += 0.02;
        glContext.uniform1f(rotationUniformLocation, rotationAngle);
        drawScene(glContext, numVertices);
        requestAnimationFrame(animateShape);
    }

    animateShape();
});

function drawScene(glContext, vertexCount) {
    glContext.clear(glContext.COLOR_BUFFER_BIT);
    glContext.drawArrays(glContext.TRIANGLES, 0, vertexCount);
}
