var pointA = vec4(0.0, 0.0, 1.0, 1);
var pointB = vec4(0.0, 0.942809, -0.333333, 1);
var pointC = vec4(-0.816497, -0.471405, -0.333333, 1);
var pointD = vec4(0.816497, -0.471405, -0.333333, 1);

var verticesArray = [];
var normalArray = [];

var subdivisionCount = 0;

window.onload = function initialize() {
    var canvas = document.getElementById("webglCanvas");
    var gl = WebGLUtils.setupWebGL(canvas);
    gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);
    var numSubdivs = 5;

    var cameraPos = vec3(0.0, 0.0, 0.0);
    var cameraTarget = vec3(0.0, 0.0, 0.0);
    var viewMatrix;

    var projMatrix = perspective(45, 1, 0.1, 100);

    var lightIntensity = vec3(1.0, 1.0, 1.0);
    var lightDirectionVec = vec4(0.0, 0.0, -1.0, 0.0);
    var diffFactor = 0.5;
    var ambFactor = 0.5;
    var specFactor = 0.5;
    var shinyFactor = 500.0;

    var camRadius = 4;
    var camAlpha = 0;
    var rotationEnabled = true;

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(gl.program);

    gl.vertexBuffer = null;
    generateSphere(gl, numSubdivs);

    var viewMatrixLoc = gl.getUniformLocation(gl.program, "viewMatrix");
    var projMatrixLoc = gl.getUniformLocation(gl.program, "projectionMatrix");
    gl.uniformMatrix4fv(projMatrixLoc, false, flatten(projMatrix));

    var cameraPosLoc = gl.getUniformLocation(gl.program, "cameraPos");
    var cameraTargetLoc = gl.getUniformLocation(gl.program, "cameraTarget");
    gl.uniform3fv(cameraTargetLoc, flatten(cameraTarget));

    var lightDirectionLoc = gl.getUniformLocation(gl.program, "lightDir");
    gl.uniform4fv(lightDirectionLoc, flatten(lightDirectionVec));

    var lightIntensityLoc = gl.getUniformLocation(gl.program, "lightIntensity");
    var diffuseFactorLoc = gl.getUniformLocation(gl.program, "diffuseFactor");
    var ambientFactorLoc = gl.getUniformLocation(gl.program, "ambientFactor");
    var specularFactorLoc = gl.getUniformLocation(gl.program, "specularFactor");
    var shininessFactorLoc = gl.getUniformLocation(gl.program, "shininessFactor");

    document.getElementById("increaseSubdivision").addEventListener("click", function () {
        numSubdivs++;
        verticesArray = [];
        normalArray = [];
        generateSphere(gl, numSubdivs);
        renderScene(gl);
    });

    document.getElementById("decreaseSubdivision").addEventListener("click", function () {
        if (numSubdivs) {
            numSubdivs--;
            verticesArray = [];
            normalArray = [];
            generateSphere(gl, numSubdivs);
            renderScene(gl);
        }
    });

    document.getElementById("rotateToggle").addEventListener("click", function () {
        rotationEnabled = !rotationEnabled;
    });

    document.getElementById("lightIntensityInput").oninput = function () {
        lightIntensity = vec3(document.getElementById("lightIntensityInput").value, document.getElementById("lightIntensityInput").value, document.getElementById("lightIntensityInput").value);
    };

    document.getElementById("ambientInput").oninput = function () {
        ambFactor = document.getElementById("ambientInput").value;
    };

    document.getElementById("diffuseInput").oninput = function () {
        diffFactor = document.getElementById("diffuseInput").value;
    };

    document.getElementById("specularInput").oninput = function () {
        specFactor = document.getElementById("specularInput").value;
    };

    document.getElementById("shininessInput").oninput = function () {
        shinyFactor = document.getElementById("shininessInput").value;
    };

    function renderScene(gl) {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        camAlpha = rotationEnabled ? camAlpha + 0.01 : camAlpha;
        cameraPos[0] = camRadius * Math.sin(camAlpha);
        cameraPos[2] = camRadius * Math.cos(camAlpha);

        viewMatrix = lookAt(cameraPos, cameraTarget, vec3(0, 1, 0));
        gl.uniformMatrix4fv(viewMatrixLoc, false, flatten(viewMatrix));
        gl.uniform3fv(cameraPosLoc, flatten(cameraPos));
        gl.uniform3fv(lightIntensityLoc, flatten(lightIntensity));
        gl.uniform1f(diffuseFactorLoc, diffFactor);
        gl.uniform1f(ambientFactorLoc, ambFactor);
        gl.uniform1f(specularFactorLoc, specFactor);
        gl.uniform1f(shininessFactorLoc, shinyFactor);

        gl.drawArrays(gl.TRIANGLES, 0, verticesArray.length);
        requestAnimationFrame(function () { renderScene(gl); });
    }

    renderScene(gl);
};

function generateSphere(gl, numSubdivs) {
    tesselateSphere(pointA, pointB, pointC, numSubdivs);
    tesselateSphere(pointD, pointC, pointB, numSubdivs);
    tesselateSphere(pointA, pointD, pointB, numSubdivs);
    tesselateSphere(pointA, pointC, pointD, numSubdivs);

    gl.vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(verticesArray), gl.STATIC_DRAW);

    var positionLoc = gl.getAttribLocation(gl.program, "positionAttr");
    gl.vertexAttribPointer(positionLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(positionLoc);

    var normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(normalArray), gl.STATIC_DRAW);

    var normalLoc = gl.getAttribLocation(gl.program, "normalAttr");
    gl.vertexAttribPointer(normalLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(normalLoc);

    var colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(verticesArray), gl.STATIC_DRAW);

    var colorLoc = gl.getAttribLocation(gl.program, "colorAttr");
    gl.vertexAttribPointer(colorLoc, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(colorLoc);
}

function tesselateSphere(p1, p2, p3, numSubdivs) {
    if (numSubdivs <= 0) {
        verticesArray.push(p1);
        verticesArray.push(p2);
        verticesArray.push(p3);

        normalArray.push(vec4(p1[0], p1[1], p1[2], 0));
        normalArray.push(vec4(p2[0], p2[1], p2[2], 0));
        normalArray.push(vec4(p3[0], p3[1], p3[2], 0));
    } else {
        var midAB = normalize(mix(p1, p2, 0.5), true);
        var midAC = normalize(mix(p1, p3, 0.5), true);
        var midBC = normalize(mix(p2, p3, 0.5), true);

        tesselateSphere(p1, midAB, midAC, numSubdivs - 1);
        tesselateSphere(midAB, p2, midBC, numSubdivs - 1);
        tesselateSphere(midAC, midBC, p3, numSubdivs - 1);
        tesselateSphere(midAB, midBC, midAC, numSubdivs - 1);
    }
}
