let g_obj_doc = null; // The information of OBJ file
let g_drawing_info = null; // The information for drawing 3D model

window.onload = function init() {
    let canvas = document.getElementById("gl-canvas");
    let gl = WebGLUtils.setupWebGL(canvas);
    
    gl.clearColor(0.3921, 0.5843, 0.9294, 1.0);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    
    gl.program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(gl.program);

    let model = initObject(gl, "./teapot/teapot.obj", 0.25);

    let perspective_matrix = perspective(30, 1, 0.1, 10);
    let view_matrix = lookAt(vec3(0, 0, 4), vec3(0, 0, 0), vec3(0, 1, 0));
    let transformation_matrix = translate(0, -0.5, 0);

    let current_angle = [0.0, 0.0];

    let view_matrix_loc = gl.getUniformLocation(gl.program, "u_View");
    let perspective_matrix_loc = gl.getUniformLocation(gl.program, "u_Perspective");
    let transformation_matrix_loc = gl.getUniformLocation(gl.program, "u_Transformation");

    initEventHandlers(canvas, current_angle);
    
    function tick() {
        render(gl, model);
        requestAnimationFrame(tick);
    }
    tick();

    function render(gl, model) {
        if (!g_drawing_info && g_obj_doc && g_obj_doc.isMTLComplete()) {
            // OBJ and all MTLs are available
            g_drawing_info = onReadComplete(gl, model, g_obj_doc);
        }

        if (!g_drawing_info) return;
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        // Apply rotations
        let rotation_x = rotateX(-current_angle[0]);
        let rotation_y = rotateY(-current_angle[1]);
        let rotated_transformation = mult(rotation_x, mult(rotation_y, transformation_matrix));
        gl.uniformMatrix4fv(view_matrix_loc, false, flatten(view_matrix));
        gl.uniformMatrix4fv(perspective_matrix_loc, false, flatten(perspective_matrix));
        gl.uniformMatrix4fv(transformation_matrix_loc, false, flatten(rotated_transformation));
        gl.drawElements(gl.TRIANGLES, g_drawing_info.indices.length, gl.UNSIGNED_SHORT, 0);
    }
}

function initEventHandlers(canvas, current_angle) {
    let dragging = false; // Dragging or not
    let last_x = -1, last_y = -1; // Last position of the mouse

    canvas.onmousedown = function (ev) { // Mouse is pressed
        let x = ev.clientX, y = ev.clientY;
        // Start dragging if a mouse is in <canvas>
        let rect = ev.target.getBoundingClientRect();
        if (rect.left <= x && x < rect.right && rect.top <= y && y < rect.bottom) {
            last_x = x; last_y = y;
            dragging = true;
        }
    };
    // Mouse is released
    canvas.onmouseup = function () {
        dragging = false;
    };

    canvas.onmousemove = function (ev) { // Mouse is moved
        let x = ev.clientX, y = ev.clientY;
        if (dragging) {
            let factor = 100 / canvas.height; // The rotation ratio
            let dx = factor * (x - last_x);
            let dy = factor * (y - last_y);
            // Limit x-axis rotation angle to -90 to 90 degrees
            current_angle[0] = Math.max(Math.min(current_angle[0] + dy, 90.0), -90.0);
            current_angle[1] += dx;
        }
        last_x = x, last_y = y;
    };
}

function initObject(gl, obj_filename, scale) {
    gl.program.a_position = gl.getAttribLocation(gl.program, 'a_Position');
    gl.program.a_color = gl.getAttribLocation(gl.program, 'a_Color');
    // Prepare empty buffer objects for vertex coordinates, colors, and normals
    let model = initVertexBuffers(gl);
    // Start reading the OBJ file
    readOBJFile(obj_filename, gl, model, scale, true);
    return model;
}

function initVertexBuffers(gl) {
    let o = new Object();
    o.vertex_buffer = createEmptyArrayBuffer(gl, gl.program.a_position, 3, gl.FLOAT);
    o.color_buffer = createEmptyArrayBuffer(gl, gl.program.a_color, 4, gl.FLOAT);
    o.index_buffer = gl.createBuffer();
    return o;
}

// Create a buffer object, assign it to attribute variables, and enable the assignment
function createEmptyArrayBuffer(gl, a_attribute, num, type) {
    let buffer = gl.createBuffer(); // Create a buffer object
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(a_attribute, num, type, false, 0, 0);
    gl.enableVertexAttribArray(a_attribute); // Enable the assignment
    return buffer;
}

// Read a file
function readOBJFile(file_name, gl, model, scale, reverse) {
    let request = new XMLHttpRequest();
    request.onreadystatechange = function () {
        if (request.readyState === 4 && request.status !== 404) {
            onReadOBJFile(request.responseText, file_name, gl, model, scale, reverse);
        }
    }
    request.open('GET', file_name, true); // Create a request to get file
    request.send(); // Send the request
}

// OBJ file has been read
function onReadOBJFile(file_string, file_name, gl, o, scale, reverse) {
    let obj_doc = new OBJDoc(file_name); // Create an OBJDoc object
    let result = obj_doc.parse(file_string, scale, reverse);
    if (!result) {
        g_obj_doc = null; g_drawing_info = null;
        console.log("OBJ file parsing error.");
        return;
    }
    g_obj_doc = obj_doc;
}

// OBJ File has been read completely
function onReadComplete(gl, model, obj_doc) {
    // Acquire the vertex coordinates and colors from OBJ file
    let drawing_info = obj_doc.getDrawingInfo();

    // Write data into the buffer object
    gl.bindBuffer(gl.ARRAY_BUFFER, model.vertex_buffer);
    gl.bufferData(gl.ARRAY_BUFFER, drawing_info.vertices, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, model.color_buffer);
    gl.bufferData(gl.ARRAY_BUFFER, drawing_info.vertices, gl.STATIC_DRAW);

    // Write the indices to the buffer object
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, model.index_buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, drawing_info.indices, gl.STATIC_DRAW);

    return drawing_info;
}
