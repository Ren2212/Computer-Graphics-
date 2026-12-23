window.addEventListener('load', function initializeWebGL() {
    const canvasElem = document.getElementById('webgl-canvas');
    const glContext = WebGLUtils.setupWebGL(canvasElem);
    const totalPoints = 100;
    const circleRadius = 0.25;

    if (!glContext) {
        alert('Failed to initialize WebGL.');
        return;
    }

    glContext.clearColor(0.3921, 0.5843, 0.9294, 1.0);

    const shaderProgram = initShaders(glContext, "vertex-shader", "fragment-shader");
    glContext.useProgram(shaderProgram);

    // Generate vertices for a circle
    const circleVertices = [vec2(0.0, 0.0)];
    for (let i = 0; i <= totalPoints; i++) {
        const angle = (2 * Math.PI * i) / totalPoints;
        circleVertices.push(vec2(circleRadius * Math.cos(angle), circleRadius * Math.sin(angle)));
    }

    const bufferForPositions = glContext.createBuffer();
    glContext.bindBuffer(glContext.ARRAY_BUFFER, bufferForPositions);
    glContext.bufferData(glContext.ARRAY_BUFFER, flatten(circleVertices), glContext.STATIC_DRAW);

    const positionAttribute = glContext.getAttribLocation(shaderProgram, "positionAttr");
    glContext.vertexAttribPointer(positionAttribute, 2, glContext.FLOAT, false, 0, 0);
    glContext.enableVertexAttribArray(positionAttribute);

    // Vertical movement logic
    const offsetLocation = glContext.getUniformLocation(shaderProgram, "offsetY");
    let verticalSpeed = 0.015;
    let verticalPos = 0.0;

    function animateCircle() {
        verticalPos += verticalSpeed;
        verticalSpeed = Math.sign(1 - circleRadius - Math.abs(verticalPos)) * verticalSpeed;
        glContext.uniform1f(offsetLocation, verticalPos);
        renderScene(glContext, totalPoints);
        requestAnimationFrame(animateCircle);
    }

    animateCircle();
});

function renderScene(glContext, vertexCount) {
    glContext.clear(glContext.COLOR_BUFFER_BIT);
    glContext.drawArrays(glContext.TRIANGLE_FAN, 0, vertexCount + 2);
}
