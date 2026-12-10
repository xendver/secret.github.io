<!DOCTYPE html>
<html>
<head>
<title>Шейдерный эффект: Волна (задание 3.8)</title>
<meta charset="utf-8" />
</head>
<body>
<!-- Элемент canvas - полотно, на котором WebGL рисует сцену -->
<canvas id="canvas3D" width="600" height="450">Ваш браузер не поддерживает элемент canvas</canvas>

<!-- Фрагментный шейдер: задаёт цвет каждого фрагмента (пикселя) -->
<script id="shader-fs" type="x-shader/x-fragment">
varying highp vec4 vColor;   // цвет, пришедший из вершинного шейдера (уже интерполированный)
void main(void) {
    gl_FragColor = vColor;
}
</script>

<!-- Вершинный шейдер: обрабатывает каждую вершину -->
<script id="shader-vs" type="x-shader/x-vertex">
attribute vec3 aVertexPosition;   // координаты вершины
attribute vec3 aVertexColor;      // цвет вершины
varying highp vec4 vColor;        // передаём цвет во фрагментный шейдер

const float A = 0.12;   // амплитуда волны по оси Y
const float B = 0.04;   // амплитуда бокового сдвига по оси X
const float W = 7.0;    // «частота» волны

void main(void) {
    vec3 p = aVertexPosition;
    // волна: каждая вершина смещается по Y на A * sin(W * x + 2.5 * y)
    float wave = sin(W * p.x + 2.5 * p.y);
    p.y = p.y + A * wave;
    // лёгкое покачивание по X: смещение B * cos(W * y)
    p.x = p.x + B * cos(W * p.y);
    gl_Position = vec4(p, 1.0);
    // яркость цвета меняется вместе с волной: от 0.4 (впадина) до 1.0 (гребень)
    vColor = vec4(aVertexColor * (0.7 + 0.3 * wave), 1.0);
}
</script>

<script type="text/javascript">
// Задание 3.8. «Свой шейдерный эффект» - эффект «Волна».
// Идея: исходная сетка из ровных линий искривляется в ВЕРШИННОМ шейдере.
// Для каждой вершины считается wave = sin(W * x + 2.5 * y) (значение от -1 до 1) и
//   y' = y + A * wave        - вершина сдвигается вверх или вниз (получается волна);
//   x' = x + B * cos(W * y') - небольшое покачивание вбок;
//   цвет умножается на (0.7 + 0.3 * wave) - гребни волны светлее, впадины темнее.
// W задаёт число волн, A и B - высоту смещения. В JavaScript сетка строится без искажений,
// всё искривление выполняет видеокарта.
var gl;                // контекст WebGL
var shaderProgram;     // программа шейдеров
var vertexBuffer;      // буфер вершин сетки
var colorBuffer;       // буфер цветов сетки

var LINES_COUNT = 13;       // линий в каждом направлении
var POINTS_PER_LINE = 60;   // вершин в каждой линии

// Создание и компиляция шейдера: type - тип шейдера, id - идентификатор тега <script>
function getShader(type, id) {
    var source = document.getElementById(id).innerHTML;
    var shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        alert("Ошибка компиляции шейдера: " + gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

// Установка шейдеров и связывание атрибутов
function initShaders() {
    var fragmentShader = getShader(gl.FRAGMENT_SHADER, 'shader-fs');
    var vertexShader = getShader(gl.VERTEX_SHADER, 'shader-vs');

    shaderProgram = gl.createProgram();
    gl.attachShader(shaderProgram, vertexShader);
    gl.attachShader(shaderProgram, fragmentShader);
    gl.linkProgram(shaderProgram);

    if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
        alert("Не удалось установить шейдеры");
    }
    gl.useProgram(shaderProgram);

    // атрибут позиции вершин
    shaderProgram.vertexPositionAttribute = gl.getAttribLocation(shaderProgram, "aVertexPosition");
    gl.enableVertexAttribArray(shaderProgram.vertexPositionAttribute);

    // атрибут цвета вершин
    shaderProgram.vertexColorAttribute = gl.getAttribLocation(shaderProgram, "aVertexColor");
    gl.enableVertexAttribArray(shaderProgram.vertexColorAttribute);
}

// Создаёт буфер из обычного массива чисел; itemSize - число компонент на вершину
function makeBuffer(data, itemSize) {
    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    buffer.itemSize = itemSize;
    buffer.numberOfItems = data.length / itemSize;
    return buffer;
}

// Подключает буфер к атрибуту вершинного шейдера
function bindAttribute(buffer, attribute) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(attribute, buffer.itemSize, gl.FLOAT, false, 0, 0);
}

function initBuffers() {
    var pos = [];
    var col = [];

    // добавляет ломаную из POINTS_PER_LINE вершин от (x0, y0) до (x1, y1)
    function addLine(x0, y0, x1, y1) {
        for (var i = 0; i < POINTS_PER_LINE; i++) {
            var t = i / (POINTS_PER_LINE - 1);
            var x = x0 + (x1 - x0) * t;
            var y = y0 + (y1 - y0) * t;
            pos.push(x, y, 0.0);
            // цвет зависит от положения вершины: слева - тёплый, справа - холодный
            var r = (x + 1) / 2, g = (y + 1) / 2;
            col.push(0.2 + 0.8 * r, 0.3 + 0.7 * g, 1.0 - 0.7 * r);
        }
    }

    // горизонтальные линии
    for (var k = 0; k < LINES_COUNT; k++) {
        var v = -0.8 + 1.6 * k / (LINES_COUNT - 1);
        addLine(-0.9, v, 0.9, v);
    }
    // вертикальные линии
    for (var k = 0; k < LINES_COUNT; k++) {
        var v = -0.8 + 1.6 * k / (LINES_COUNT - 1);
        addLine(v, -0.8, v, 0.8);
    }
    vertexBuffer = makeBuffer(pos, 3);
    colorBuffer = makeBuffer(col, 3);
}

function draw() {
    gl.clearColor(0.03, 0.03, 0.08, 1.0);
    gl.viewport(0, 0, gl.viewportWidth, gl.viewportHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);

    bindAttribute(vertexBuffer, shaderProgram.vertexPositionAttribute);
    bindAttribute(colorBuffer, shaderProgram.vertexColorAttribute);

    // каждая линия - отдельная ломаная gl.LINE_STRIP
    for (var k = 0; k < 2 * LINES_COUNT; k++) {
        gl.drawArrays(gl.LINE_STRIP, k * POINTS_PER_LINE, POINTS_PER_LINE);
    }
}

// Точка входа - выполняется после полной загрузки страницы
window.onload = function () {
    var canvas = document.getElementById("canvas3D");
    try {
        gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    } catch (e) {}
    if (!gl) {
        alert("Ваш браузер не поддерживает WebGL");
        return;
    }
    // размеры области вывода (viewport) берём из canvas
    gl.viewportWidth = canvas.width;
    gl.viewportHeight = canvas.height;

    initShaders();
    initBuffers();
    draw();
};
</script>
</body>
</html>
