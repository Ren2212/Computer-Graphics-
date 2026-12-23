var va = vec4(0.0, 0.0, 1.0, 1);
var vb = vec4(0.0, 0.942809, -0.333333, 1);
var vc = vec4(-0.816497, -0.471405, -0.333333, 1);
var vd = vec4(0.816497, -0.471405, -0.333333, 1);

var pointsArray = [];
var normalsArray = [];

var numSubdivs = 5;
var cameraRadius = 4;
var cameraAlpha = 0;
var rotate = true;

window.onload = function init() {
	var canvas = document.getElementById("gl-canvas");
	var gl = WebGLUtils.setupWebGL(canvas);
	if (!gl) {
		alert("WebGL isn't available");
		return;
	}

	gl.clearColor(0.4, 0.6, 0.9, 1.0);
	cameraPosition = vec3(0.0, 0.0, 7);
	var viewMatrix = lookAt(cameraPosition, vec3(0, 0, 0), vec3(0, 1, 0));
	var projMatrix = perspective(45, canvas.width / canvas.height, 0.1, 100);

	var lightDirection = vec4(0.0, 0.0, -1.0, 0.0);
	var lightEmission = vec3(1.0, 1.0, 1.0);
	var diffuseCoefficient = 1.0;

	gl.enable(gl.DEPTH_TEST);
	gl.enable(gl.CULL_FACE);

	gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
	gl.useProgram(gl.program);

	initSphere(gl, numSubdivs);

	var u_View = gl.getUniformLocation(gl.program, "u_View");
	var u_Perspective = gl.getUniformLocation(gl.program, "u_Perspective");
	var u_lightEmission = gl.getUniformLocation(gl.program, "u_lightEmission");
	var u_lightDirection = gl.getUniformLocation(gl.program, "u_lightDirection");
	var u_diffuseCoefficient = gl.getUniformLocation(gl.program, "u_diffuseCoefficient");

	gl.uniformMatrix4fv(u_Perspective, false, flatten(projMatrix));
	gl.uniform3fv(u_lightEmission, flatten(lightEmission));
	gl.uniform4fv(u_lightDirection, flatten(lightDirection));
	gl.uniform1f(u_diffuseCoefficient, diffuseCoefficient);

	document.getElementById("incrementSubd").addEventListener("click", function () {
		numSubdivs++;
		updateSphere(gl);
	});
	document.getElementById("decrementSubd").addEventListener("click", function () {
		if (numSubdivs > 0) {
			numSubdivs--;
			updateSphere(gl);
		}
	});
	document.getElementById("toggleRotation").addEventListener("click", function () {
		rotate = !rotate;
	});

	function animate() {
		if (rotate) {
			cameraAlpha += 0.03;
		}
		cameraPosition = vec3(cameraRadius * Math.sin(cameraAlpha), 0, cameraRadius * Math.cos(cameraAlpha));
		viewMatrix = lookAt(cameraPosition, vec3(0, 0, 0), vec3(0, 1, 0));
		gl.uniformMatrix4fv(u_View, false, flatten(viewMatrix));
		render(gl);
		requestAnimationFrame(animate);
	}
	animate();
};

function render(gl) {
	gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
	gl.drawArrays(gl.TRIANGLES, 0, pointsArray.length);
}

function initSphere(gl, numSubdivs) {
	pointsArray = [];
	normalsArray = [];
	tetrahedron(va, vb, vc, vd, numSubdivs);

	var vBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(pointsArray), gl.STATIC_DRAW);
	var vPosition = gl.getAttribLocation(gl.program, "a_Position");
	gl.vertexAttribPointer(vPosition, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(vPosition);

	var cBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, cBuffer);
	var colors = pointsArray.map(p => vec4(0.5 + 0.5 * p[0], 0.5 + 0.5 * p[1], 0.5 + 0.5 * p[2], 1.0));
	gl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);
	var vColor = gl.getAttribLocation(gl.program, "a_Color");
	gl.vertexAttribPointer(vColor, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(vColor);

	var nBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, nBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(normalsArray), gl.STATIC_DRAW);
	var vNormal = gl.getAttribLocation(gl.program, "a_Normal");
	gl.vertexAttribPointer(vNormal, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(vNormal);
}

function updateSphere(gl) {
	pointsArray = [];
	normalsArray = [];
	initSphere(gl, numSubdivs);
	render(gl);
}

function tetrahedron(a, b, c, d, n) {
	subdivideTriangle(a, b, c, n);
	subdivideTriangle(d, c, b, n);
	subdivideTriangle(a, d, b, n);
	subdivideTriangle(a, c, d, n);
}

function subdivideTriangle(a, b, c, count) {
	if (count > 0) {
		var ab = normalize(mix(a, b, 0.5), true);
		var ac = normalize(mix(a, c, 0.5), true);
		var bc = normalize(mix(b, c, 0.5), true);
		subdivideTriangle(a, ab, ac, count - 1);
		subdivideTriangle(ab, b, bc, count - 1);
		subdivideTriangle(bc, c, ac, count - 1);
		subdivideTriangle(ab, bc, ac, count - 1);
	} else {
		addTriangle(a, b, c);
	}
}

function addTriangle(a, b, c) {
	pointsArray.push(a, b, c);
	normalsArray.push(vec4(a[0], a[1], a[2], 0.0), vec4(b[0], b[1], b[2], 0.0), vec4(c[0], c[1], c[2], 0.0));
}
