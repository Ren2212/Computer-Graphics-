window.addEventListener('load', function initializeApp() {
    const canvasElement = document.getElementById('webgl-canvas');
    const glContext = WebGLUtils.setupWebGL(canvasElement);

    const maxVertices = 1000;
    let vertexIndex = 0;
    let pointCount = 0;

    if (!glContext) {
        alert("Failed to initialize WebGL.");
        return;
    }

    glContext.clearColor(0.3921, 0.5843, 0.9294, 1.0);

    const shaderProgram = initShaders(glContext, "vertex-shader", "fragment-shader");
    glContext.useProgram(shaderProgram);

    const positionBuffer = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, positionBuffer);
    glContext.bufferData(glContext.ARRAY_BUFFER, maxVertices * sizeof['vec2'], glContext.STATIC_DRAW);

    const positionAttribLocation = glContext.getAttribLocation(shaderProgram, "posAttribute");
    glContext.vertexAttribPointer(positionAttribLocation, 2, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(positionAttribLocation);

    // Initial rendering
    drawPoints(glContext, pointCount);

    // Event listener to handle clicks
    let currentMousePos = vec2(0.0, 0.0);
    canvasElement.addEventListener("click", function handleClick(event) {
        const boundingRect = event.target.getBoundingClientRect();
        currentMousePos = vec2(
            2 * (event.clientX - boundingRect.left) / canvasElement.width - 1,
            2 * (canvasElement.height - event.clientY + boundingRect.top - 1) / canvasElement.height - 1
        );
        glContext.bufferSubData(glContext.ARRAY_BUFFER, vertexIndex * sizeof['vec2'], flatten(currentMousePos));
        pointCount = Math.max(pointCount, ++vertexIndex);
        vertexIndex %= maxVertices;
        drawPoints(glContext, pointCount);
    });
});

function drawPoints(glContext, totalPoints) {
    glContext.clear(glContext.COLOR_BUFFER_BIT);
    glContext.drawArrays(glContext.POINTS, 0, totalPoints);
}
