// ---------- layout: unchanged from the tested NES build (collision and camera depend on it) ----------
var LOBBY = {x1:-8, x2:8, z1:0, z2:10};
var ROOM_L = {x1:-8, x2:-0.9, z1:-8, z2:0, key:"cardio", name:"CARDIOLOGY", col:"#ff6b6b"};
var ROOM_R = {x1:0.9, x2:8, z1:-8, z2:0, key:"ortho", name:"ORTHOPEDICS", col:"#ffa62b"};
var DOORS = [{x:-4.5, z:0, room:"cardio"}, {x:4.5, z:0, room:"ortho"}];
var WALL_H = 3, WALL_T = 0.25;

