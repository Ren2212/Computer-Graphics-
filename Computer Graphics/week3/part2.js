window.onload = function initialize() {
	const canvas = document.getElementById("webgl-canvas");
	const gl = WebGLUtils.setupWebGL(canvas);
	gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);
	const numVertices = 24;

	const faceIndices = [
		1, 0, 3, 3, 2, 1,
		2, 3, 7, 7, 6, 2,
		3, 0, 4, 4, 7, 3,
		6, 5, 1, 1, 2, 6,
		4, 5, 6, 6, 7, 4,
		5, 4, 0, 0, 1, 5
	];

	const edgeIndices = [
		0, 1, 1, 2, 2, 3, 3, 0,
		4, 5, 5, 6, 6, 7, 7, 4,
		0, 4, 1, 5, 2, 6, 3, 7
	];

	const vertices = [
		vec4(-0.5, -0.5, 0.5, 1.0),
		vec4(-0.5, 0.5, 0.5, 1.0),
		vec4(0.5, 0.5, 0.5, 1.0),
		vec4(0.5, -0.5, 0.5, 1.0),
		vec4(-0.5, -0.5, -0.5, 1.0),
		vec4(-0.5, 0.5, -0.5, 1.0),
		vec4(0.5, 0.5, -0.5, 1.0),
		vec4(0.5, -0.5, -0.5, 1.0)
	];

	const colors = [
		vec4(1.0, 1.0, 1.0, 1.0),  // white
		vec4(0.0, 1.0, 0.0, 1.0),  // green
		vec4(0.0, 0.0, 1.0, 1.0),  // blue
		vec4(0.0, 1.0, 1.0, 1.0),  // cyan
		vec4(1.0, 0.0, 1.0, 1.0),  // magenta
		vec4(0.0, 0.0, 0.0, 1.0),  // black
		vec4(1.0, 0.0, 0.0, 1.0),  // red
		vec4(1.0, 0.5843, 0.0, 1.0) // fixed yellow to orange
	];

	const V = lookAt(vec3(0.5, 0.5, 7.0), vec3(0.5, 0.5, 0.5), vec3(0, 1, 0));
	const P = perspective(45, 1, 0.1, 100);

	gl.enable(gl.DEPTH_TEST);

	const shaderProgram = initShaders(gl, "vertex-shader", "fragment-shader");
	gl.useProgram(shaderProgram);

	// Set view matrix
	const viewLoc = gl.getUniformLocation(shaderProgram, "viewMat");
	gl.uniformMatrix4fv(viewLoc, false, flatten(V));

	// Set perspective matrix
	const projLoc = gl.getUniformLocation(shaderProgram, "projectionMat");
	gl.uniformMatrix4fv(projLoc, false, flatten(P));

	// Load vertex positions
	const vertexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(vertices), gl.STATIC_DRAW);

	const posAttrib = gl.getAttribLocation(shaderProgram, "posAttr");
	gl.vertexAttribPointer(posAttrib, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(posAttrib);

	// Load vertex colors
	const colorBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, flatten(colors), gl.STATIC_DRAW);

	const colorAttrib = gl.getAttribLocation(shaderProgram, "colAttr");
	gl.vertexAttribPointer(colorAttrib, 4, gl.FLOAT, false, 0, 0);
	gl.enableVertexAttribArray(colorAttrib);

	// Load indices for edges
	const edgeBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, edgeBuffer);
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(edgeIndices), gl.STATIC_DRAW);

	// Clear the canvas and depth buffer
	gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

	// Apply translation
	let T = translate(0.5, 0.5, 0.5);
	const transLoc = gl.getUniformLocation(shaderProgram, "translationMat");
	gl.uniformMatrix4fv(transLoc, false, flatten(T));
	gl.drawElements(gl.LINES, numVertices, gl.UNSIGNED_BYTE, 0);

	// Apply another translation
	T = translate(-1, -1, 0);
	gl.uniformMatrix4fv(transLoc, false, flatten(T));
	gl.drawElements(gl.LINES, numVertices, gl.UNSIGNED_BYTE, 0);

	// Apply further translation and rotation
	T = translate(2, 2, 0);
	const Ry = rotateY(15);
	const Rx = rotateX(15);
	T = mult(Ry, T);
	T = mult(Rx, T);
	gl.uniformMatrix4fv(transLoc, false, flatten(T));
	gl.drawElements(gl.LINES, numVertices, gl.UNSIGNED_BYTE, 0);
}
