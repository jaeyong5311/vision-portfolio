// Nominal XY envelopes from the saved synthetic replay, step 207, in meters.
const frames = [
  { time: 0, straightX: 0, brakeX: 0, nearX: 1.35, farX: 3.35, status: "시작점에서 두 로봇 후보의 외곽은 같습니다." },
  { time: 0.5, straightX: 0.275, brakeX: 0.25, nearX: 1.3, farX: 3.3, status: "0.5초 뒤부터 두 로봇 후보의 위치 차이가 보입니다." },
  { time: 1, straightX: 0.55, brakeX: 0.3265625, nearX: 1.25, farX: 3.25, status: "1초 뒤 직진 외곽이 근접 보행자와 겹칩니다." },
];

const canvas = document.querySelector("#geometry");
const ctx = canvas.getContext("2d");
const buttons = [...document.querySelectorAll("[data-frame]")];
const status = document.querySelector("#frame-status");
const pixelsPerMeter = 138;
const x = (meters) => 83 + meters * pixelsPerMeter;
const y = (meters) => 380 - meters * pixelsPerMeter;

function line(x1, y1, x2, y2, color) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function label(text, positionX, positionY, color = "#abbdd5") {
  ctx.fillStyle = color;
  ctx.fillText(text, positionX, positionY);
}

function envelope(position, width, height, edge, fill, dashed = false) {
  const left = x(position);
  const top = y(1 + height);
  const size = [left, top, width * pixelsPerMeter, height * pixelsPerMeter];
  ctx.fillStyle = fill;
  ctx.fillRect(...size);
  ctx.strokeStyle = edge;
  ctx.lineWidth = dashed ? 2.5 : 2;
  ctx.setLineDash(dashed ? [7, 5] : []);
  ctx.strokeRect(...size);
  ctx.setLineDash([]);
  ctx.lineWidth = 1;
}

function draw(frame) {
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#111d2d";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const top = y(2.15);
  const bottom = y(0.38);
  const left = x(-0.22);
  const right = x(4.3);
  ctx.font = '20px "Malgun Gothic", system-ui, sans-serif';
  label("공칭 외곽", left + 8, 50, "#dae9fc");
  ctx.textAlign = "right";
  label(`t = ${frame.time.toFixed(1)} s`, right - 8, 50, "#79deed");
  ctx.textAlign = "left";
  for (let value = 0; value <= 4; value += 0.25) {
    line(x(value), top, x(value), bottom, value % 1 === 0 ? "#3e536c" : "#26394e");
  }
  for (let value = 0.5; value <= 2; value += 0.25) {
    line(left, y(value), right, y(value), value % 1 === 0 ? "#3e536c" : "#26394e");
  }
  ctx.strokeStyle = "#3e536c";
  ctx.strokeRect(left, top, right - left, bottom - top);

  ctx.textAlign = "center";
  ctx.font = "18px system-ui, sans-serif";
  for (let value = 0; value <= 4; value++) {
    label(value, x(value), bottom + 26);
  }
  label("x (m)", x(2), bottom + 55);
  ctx.textAlign = "right";
  label("1", left - 9, y(1) + 5);
  label("2", left - 9, y(2) + 5);
  ctx.textAlign = "left";
  label("y (m)", left, top - 12);

  envelope(frame.nearX, 0.5, 0.5, "#ffb99e", "#704f4c");
  envelope(frame.farX, 0.5, 0.5, "#ffb99e", "#704f4c");
  envelope(frame.brakeX, 0.75, 0.4, "#79deed", "#285d70");
  envelope(frame.straightX, 0.75, 0.4, "#a7bdff", "#637ed63e", true);

  ctx.textAlign = "center";
  ctx.font = '20px "Malgun Gothic", system-ui, sans-serif';
  label("근접 보행자", x(frame.nearX + 0.25), y(1.5) - 13, "#ffceb8");
  label("먼 보행자", x(frame.farX + 0.25), y(1.5) - 13, "#ffceb8");
  label("로봇 경로 후보", x(frame.brakeX + 0.375), y(1) + 28, "#a3e8f2");
  ctx.textAlign = "left";
}

function chooseFrame(index) {
  const frame = frames[index];
  for (const button of buttons) button.setAttribute("aria-pressed", String(Number(button.dataset.frame) === index));
  status.textContent = frame.status;
  canvas.setAttribute("aria-label", `합성 장면의 로봇과 보행자 예측 외곽. ${frame.status}`);
  draw(frame);
}

for (const button of buttons) {
  button.addEventListener("click", () => chooseFrame(Number(button.dataset.frame)));
}
chooseFrame(2);
