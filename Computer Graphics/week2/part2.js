window.onload = function initializeApp() {
    const canvas = document.getElementById("interactive-canvas");
    const gl = WebGLUtils.setupWebGL(canvas);
    const maxVertices = 1000;
    let pointIndex = 0;
    let totalPoints = 0;

    const availableColors = [
        vec4(0.0, 0.0, 0.0, 1.0),  // Black
        vec4(1.0, 0.0, 0.0, 1.0),  // Red
        vec4(1.0, 1.0, 0.0, 1.0),  // Yellow
        vec4(0.0, 1.0, 0.0, 1.0),  // Green
        vec4(0.0, 0.0, 1.0, 1.0),  // Blue
        vec4(1.0, 0.0, 1.0, 1.0),  // Magenta
        vec4(0.0, 1.0, 1.0, 1.0),  // Cyan
        vec4(1.0, 1.0, 1.0, 1.0),  // White
        vec4(0.3921, 0.5843, 0.9294, 1.0) // Cornflower
    ];

    let selectedColorIndex = 0;
    let selectedClearColorIndex = 8;

    // Set the initial clear color
    gl.clearColor(
        availableColors[selectedClearColorIndex][0],
        availableColors[selectedClearColorIndex][1],
        availableColors[selectedClearColorIndex][2],
        availableColors[selectedClearColorIndex][3]
    );

    // Load shaders
    const shaderProgram = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(shaderProgram);

    // Setup buffer for vertex positions
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, maxVertices * sizeof['vec2'], gl.STATIC_DRAW);

    const vertexAttribPosition = gl.getAttribLocation(shaderProgram, "vertexPosition");
    gl.vertexAttribPointer(vertexAttribPosition, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vertexAttribPosition);

    // Setup buffer for vertex colors
    const colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, maxVertices * sizeof['vec4'], gl.STATIC_DRAW);

    const vertexAttribColor = gl.getAttribLocation(shaderProgram, "vertexColor");
    gl.vertexAttribPointer(vertexAttribColor, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vertexAttribColor);

    // Render the initial canvas
    renderScene(gl, totalPoints);

    // Handle mouse click events
    canvas.addEventListener("click", function (event) {
        const boundingRect = canvas.getBoundingClientRect();
        const mousePosition = vec2(
            2 * (event.clientX - boundingRect.left) / canvas.width - 1,
            2 * (canvas.height - event.clientY + boundingRect.top - 1) / canvas.height - 1
        );

        // Update vertex buffer with the new point
        gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, pointIndex * sizeof['vec2'], flatten(mousePosition));

        // Update color buffer with the selected color
        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER, pointIndex * sizeof['vec4'], flatten(availableColors[selectedColorIndex]));

        totalPoints = Math.max(totalPoints, ++pointIndex);
        pointIndex %= maxVertices;

        renderScene(gl, totalPoints);
    });

    // Handle color menu changes
    document.getElementById("drawColorMenu").addEventListener("click", function () {
        selectedColorIndex = document.getElementById("drawColorMenu").selectedIndex;
    });

    // Handle clear color menu changes
    document.getElementById("backgroundColorMenu").addEventListener("click", function () {
        selectedClearColorIndex = document.getElementById("backgroundColorMenu").selectedIndex;
    });

    // Handle reset button click
    document.getElementById("resetButton").addEventListener("click", function () {
        totalPoints = 0;
        pointIndex = 0;
        gl.clearColor(
            availableColors[selectedClearColorIndex][0],
            availableColors[selectedClearColorIndex][1],
            availableColors[selectedClearColorIndex][2],
            availableColors[selectedClearColorIndex][3]
        );
        renderScene(gl, totalPoints);
    });
};

function renderScene(gl, totalPoints) {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, totalPoints);
}
