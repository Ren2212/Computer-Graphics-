window.addEventListener('load', function initializeCanvas() {
    const canvasElement = document.getElementById('webgl-canvas');
    const glContext = WebGLUtils.setupWebGL(canvasElement);

    if (!glContext) {
        alert('WebGL is not available');
        return;
    }

    glContext.clearColor(0.3921, 0.5843, 0.9294, 1.0);
    glContext.clear(glContext.COLOR_BUFFER_BIT);
});
