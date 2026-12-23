var p1 = vec4(0.0, 0.0, 1.0, 1.0);
var p2 = vec4(0.0, 0.942809, -0.333333, 1.0);
var p3 = vec4(-0.816497, -0.471405, -0.333333, 1.0);
var p4 = vec4(0.816497, -0.471405, -0.333333, 1.0);

var verticesArray = [];
var normalsArray = [];
var idx = 0;

window.onload = function initialize() {
    var canvas = document.getElementById("canvas-webgl");
    var gl = WebGLUtils.setupWebGL(canvas);
    gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);
    var subdiv = 5;

    var camPos = vec3(0.0, 0.0, 0.0);
    var camTarget = vec3(0.0, 0.0, 0.0);
    var VMatrix;

    var PMatrix = perspective(45, 1.0, 0.1, 100.0);

    var lightRadiance = vec3(1.0, 1.0, 1.0);
    var lightDir = vec4(0.0, 0.0, -1.0, 0.0);
    var diff = 0.5;
    var amb = 0.5;
    var spec = 0.5;
    var shininessVal = 500.0;

    var camDist = 4;
    var camAngle = 0;
    var rotateCam = true;

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(gl.program);

    gl.vertexBuffer = null;
    initializeSphere(gl, subdiv);

    var viewLoc = gl.getUniformLocation(gl.program, "viewMat");
    var projLoc = gl.getUniformLocation(gl.program, "projMat");
    gl.uniformMatrix4fv(projLoc, false, flatten(PMatrix));

    var camPosLoc = gl.getUniformLocation(gl.program, "camPos");
    var camTargetLoc = gl.getUniformLocation(gl.program, "camTarget");
    gl.uniform3fv(camTargetLoc, flatten(camTarget));

    var lightDirLoc = gl.getUniformLocation(gl.program, "lightDir");
    gl.uniform4fv(lightDirLoc, flatten(lightDir));

    var lightEmitLoc = gl.getUniformLocation(gl.program, "lightEmitted");
    var diffCoefLoc = gl.getUniformLocation(gl.program, "diffCoef");
    var ambCoefLoc = gl.getUniformLocation(gl.program, "ambCoef");
    var specCoefLoc = gl.getUniformLocation(gl.program, "specCoef");
    var shininessLoc = gl.getUniformLocation(gl.program, "shininess");

    document.getElementById("subdUp").addEventListener("click", function () {
        subdiv++;
        verticesArray = [];
        normalsArray = [];
        initializeSphere(gl, subdiv);
        draw(gl);
    });

    document.getElementById("subdDown").addEventListener("click", function () {
        if (subdiv > 0) {
            subdiv--;
            verticesArray = [];
            normalsArray = [];
            initializeSphere(gl, subdiv);
            draw(gl);
        }
    });

    document.getElementById("toggleCamRotate").addEventListener("click", function () {
        rotateCam = !rotateCam;
    });

    document.getElementById("lightEmit").oninput = function () {
        lightRadiance = vec3(document.getElementById("lightEmit").value, document.getElementById("lightEmit").value, document.getElementById("lightEmit").value);
    };
    document.getElementById("ambientCoef").oninput = function () {
        amb = document.getElementById("ambientCoef").value;
    };
    document.getElementById("diffuseCoef").oninput = function () {
        diff = document.getElementById("diffuseCoef").value;
    };
    document.getElementById("specularCoef").oninput = function () {
        spec = document.getElementById("specularCoef").value;
    };
    document.getElementById("shininess").oninput = function () {
        shininessVal = document.getElementById("shininess").value;
    };

    function animate() {
        camPos = vec3(camDist * Math.sin(camAngle), 0, camDist * Math.cos(camAngle));
        if (rotateCam) {
            camAngle += 0.04;
        }
        VMatrix = lookAt(camPos, camTarget, vec3(0, 1, 0));
        gl.uniformMatrix4fv(viewLoc, false, flatten(VMatrix));
        gl.uniform3fv(camPosLoc, flatten(camPos));
        gl.uniform3fv(lightEmitLoc, flatten(lightRadiance));
        gl.uniform1f(ambCoefLoc, amb);
        gl.uniform1f(diffCoefLoc, diff);
        gl.uniform1f(specCoefLoc, spec);
        gl.uniform1f(shininessLoc, shininessVal);
        draw(gl);
        requestAnimationFrame(animate);
    }
    animate();
}

function draw(gl) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, verticesArray.length);
}

function initializeSphere(gl, subdiv) {
    createTetrahedron(p1, p2, p3, p4, subdiv);
    gl.deleteBuffer(gl.vertexBuffer);
    gl.vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(verticesArray), gl.STATIC_DRAW);

    var posAttrib = gl.getAttribLocation(gl.program, "posAttr");
    gl.vertexAttribPointer(posAttrib, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(posAttrib);

    var colors = [];
    for (var i = 0; i < verticesArray.length; i++) {
        colors[i] = vec4(0.5 * verticesArray[i][0] + 0.5, 0.5 * verticesArray[i][1] + 0.5, 0.5 * verticesArray[i][2] + 0.5, 0.5 * verticesArray[i][3] + 0.5);
    }

    var colorBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);

    var colorAttrib = gl.getAttribLocation(gl.program, "colorAttr");
    gl.vertexAttribPointer(colorAttrib, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(colorAttrib);

    var normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(normalsArray), gl.STATIC_DRAW);

    var normalAttrib = gl.getAttribLocation(gl.program, "normalAttr");
    gl.vertexAttribPointer(normalAttrib, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(normalAttrib);
}

function createTetrahedron(a, b, c, d, level) {
    divide(a, b, c, level);
    divide(d, c, b, level);
    divide(a, d, b, level);
    divide(a, c, d, level);
}

function divide(a, b, c, level) {
    if (level > 0) {
        var ab = normalize(mix(a, b, 0.5), true);
        var ac = normalize(mix(a, c, 0.5), true);
        var bc = normalize(mix(b, c, 0.5), true);
        divide(a, ab, ac, level - 1);
        divide(ab, b, bc, level - 1);
        divide(bc, c, ac, level - 1);
        divide(ab, bc, ac, level - 1);
    } else {
        drawTriangle(a, b, c);
    }
}

function drawTriangle(a, b, c) {
    verticesArray.push(a);
    verticesArray.push(b);
    verticesArray.push(c);

    normalsArray.push(vec4(a[0], a[1], a[2], 0.0));
    normalsArray.push(vec4(b[0], b[1], b[2], 0.0));
    normalsArray.push(vec4(c[0], c[1], c[2], 0.0));
}
