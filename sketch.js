let bgImage; // 儲存背景圖片 bg/3.png
let bgOffsetX = 0; // 記錄背景水平捲動偏移量（負值代表背景往左移動）
let characterSprite; // 儲存角色一的精靈圖[cite: 1]
let walkSprite; // 儲存角色一的走路精靈圖[cite: 1]
let magicSprite; // 儲存角色一的施法精靈圖[cite: 1]
let magicEffectSprite; // 儲存角色一的魔法特效精靈圖[cite: 1]
let secondCharacterStopSprite; // 儲存角色二的待機精靈圖
let secondCharacterActionSprite; // 儲存角色二的動作精靈圖
let characterX; // 儲存角色一目前的水平中心位置[cite: 1]
let isWalking = false; // 記錄角色是否已切換為走路動畫[cite: 1]
let facingDirection = 1; // 記錄角色朝向（1 為右，-1 為左）[cite: 1]
let isCasting = false; // 記錄角色是否正在播放施法動畫[cite: 1]
let magicStartFrame = 0; // 記錄施法動畫開始時的畫面計數[cite: 1]
let magicDirection = 1; // 記錄施法時鎖定的方向[cite: 1]
let spaceIsDown = false; // 記錄空白鍵是否已按住以避免重複觸發[cite: 1]
let activeEffects = []; // 儲存目前畫面上飛行中的魔法特效[cite: 1]
let secondCharacterNearby = false;
let wasSecondCharacterNearby = false;
let mathQuestion = null;
let mathOptions = [];
let mathFeedback = null;
let mathFeedbackStartTime = 0;
let fireworksBursts = [];
let lightningPoints = [];
let lightningBranches = [];
let lightningImpact = null;

const frameCountInSprite = 10; // 設定精靈圖包含的影格數[cite: 1]
const frameWidth = 139.5; // 設定每個影格的寬度（1395 除以 10）[cite: 1]
const frameHeight = 196; // 設定每個影格的高度[cite: 1]
const walkFrameCount = 9; // 設定走路精靈圖包含的影格數[cite: 1]
const walkFrameWidth = 1246 / walkFrameCount; // 計算走路動畫每格的寬度[cite: 1]
const walkFrameHeight = 198; // 設定走路動畫每格的高度[cite: 1]
const magicFrameCount = 4; // 設定施法精靈圖包含的影格數[cite: 1]
const magicFrameWidth = 1039 / magicFrameCount; // 計算施法動畫每格的寬度[cite: 1]
const magicFrameHeight = 146; // 設定施法動畫每格的高度[cite: 1]
const effectFrameCount = 5; // 設定魔法特效精靈圖包含的影格數[cite: 1]
const effectFrameWidth = 740 / effectFrameCount; // 計算魔法特效每格的寬度[cite: 1]
const effectFrameHeight = 19; // 設定魔法特效每格的高度[cite: 1]
const framesPerStep = 8; // 設定動畫每隔幾個畫面更新一格[cite: 1]
const secondCharacterStopFrameCount = 16;
const secondCharacterStopFrameWidth = 1403 / secondCharacterStopFrameCount;
const secondCharacterStopFrameHeight = 190;
const secondCharacterActionFrameBounds = [
  0, 126, 295, 468, 646, 854, 1032, 1211, 1382, 1557, 1732,
  1954, 2145, 2340, 2515, 2692, 2879, 3074, 3287, 3487, 3686,
  3885, 4079, 4271, 4423
];
const secondCharacterActionFrameCount = secondCharacterActionFrameBounds.length - 1;
const secondCharacterActionFrameHeight = 191;
const mathFeedbackDuration = 3000;

function preload() { // 在畫布建立前載入圖片資源[cite: 1]
  bgImage = loadImage("bg/3.png"); // 載入背景圖片 bg/3.png
  characterSprite = loadImage("1/stop/stop.png"); // 載入角色一的十格精靈圖[cite: 1]
  walkSprite = loadImage("1/walk/walk.png"); // 載入角色一的九格走路精靈圖[cite: 1]
  magicSprite = loadImage("1/magic/magic.png"); // 載入角色一的四格施法精靈圖[cite: 1]
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png"); // 載入五格魔法特效精靈圖[cite: 1]
  secondCharacterStopSprite = loadImage("2/stop.png");
  secondCharacterActionSprite = loadImage("2/action.png");
} // 結束圖片載入函式[cite: 1]

function setup() { // 初始化畫布與繪圖模式[cite: 1]
  createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的畫布[cite: 1]
  imageMode(CENTER); // 讓座標代表影格的中心點[cite: 1]
  characterX = (width * 2) / 3; // 將角色初始位置設在畫布寬度的三分之二處[cite: 1]
  frameRate(60); // 將動畫更新速率設定為每秒六十格[cite: 1]
} // 結束初始化函式[cite: 1]

function draw() { // 每個畫面更新一次背景與角色[cite: 1]
  background("#87CEEB"); // 預設底色避免圖片載入前空白[cite: 1]

  // 計算單張背景圖片依畫布高度等比例縮放後的寬度（確保至少與畫布同寬以完整覆蓋畫面）
  const bgAspect = bgImage && bgImage.height > 0 ? bgImage.width / bgImage.height : 1;
  const singleBgWidth = max(width, height * bgAspect);
  const singleBgHeight = height;

  // 計算三張背景串接後的可捲動範圍
  const minBgOffset = width - singleBgWidth * 2;
  const maxBgOffset = singleBgWidth;
  const anchorX = (width * 2) / 3; // 角色在捲動模式下的基準水平位置[cite: 1]

  const movingRight = keyIsDown(RIGHT_ARROW); // 檢查右方向鍵目前是否按住[cite: 1]
  const movingLeft = keyIsDown(LEFT_ARROW); // 檢查左方向鍵目前是否按住[cite: 1]
  isWalking = movingRight || movingLeft; // 沒有按住左右鍵時切回站立動畫[cite: 1]
  const movementStep = constrain(width * 0.004, 2, 8); // 依畫布寬度計算適合不同裝置的移動速度[cite: 1]

  // 維持角色高度為畫布高度的 1/3，寬度依原圖寬高比等比例縮放
  const characterScale = (height / 3) / frameHeight;
  const characterWidth = frameWidth * characterScale; // 計算角色基本顯示寬度[cite: 1]
  const characterHeight = height / 3;

  if (movingRight) { // 按住右方向鍵[cite: 1]
    isWalking = true; // 切換至走路動畫[cite: 1]
    facingDirection = 1; // 設定角色朝向右方[cite: 1]
    if (characterX < anchorX) {
      // 若角色先前因碰到最左邊界而往左移動，先讓角色走回基準點再捲動背景
      characterX = min(anchorX, characterX + movementStep);
    } else if (bgOffsetX > minBgOffset) {
      // 背景尚未到達最右邊，背景往左移動
      bgOffsetX = max(minBgOffset, bgOffsetX - movementStep);
    } else {
      // 背景已到達最右邊，暫停背景捲動並改為角色向右移動
      characterX += movementStep; // 讓角色向右移動[cite: 1]
    }
  } else if (movingLeft) { // 按住左方向鍵[cite: 1]
    isWalking = true; // 切換至走路動畫[cite: 1]
    facingDirection = -1; // 設定角色朝向左方[cite: 1]
    if (characterX > anchorX) {
      // 若角色先前因碰到最右邊界而往右移動，先讓角色走回基準點再捲動背景
      characterX = max(anchorX, characterX - movementStep);
    } else if (bgOffsetX < maxBgOffset) {
      // 背景尚未到達最左邊，背景往右移動
      bgOffsetX = min(maxBgOffset, bgOffsetX + movementStep);
    } else {
      // 背景已到達最左邊，暫停背景捲動並改為角色向左移動
      characterX -= movementStep; // 讓角色向左移動[cite: 1]
    }
  }

  // 限制角色中心避免超出畫布左右邊界[cite: 1]
  characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2); // 限制角色中心避免超出畫布左右邊界[cite: 1]

  // 繪製三張左右串接的背景圖片（左、中、右）
  if (bgImage) {
    push();
    imageMode(CORNER); // 背景使用左上角座標對齊無縫串接
    for (let i = -1; i <= 1; i++) {
      const drawX = bgOffsetX + i * singleBgWidth;
      image(bgImage, drawX, 0, singleBgWidth, singleBgHeight);
    }
    pop();
  }

  const secondCharacterX = width / 2 + bgOffsetX;
  const secondCharacterScale = (height / 3) / secondCharacterStopFrameHeight;
  const secondCharacterWidth = secondCharacterStopFrameWidth * secondCharacterScale;
  const interactionDistance = (characterWidth + secondCharacterWidth) / 2;
  secondCharacterNearby = abs(characterX - secondCharacterX) <= interactionDistance;
  if (secondCharacterNearby && !wasSecondCharacterNearby && !mathFeedback) {
    createMathQuestion();
  }
  wasSecondCharacterNearby = secondCharacterNearby;

  if (mathFeedback && millis() - mathFeedbackStartTime >= mathFeedbackDuration) {
    const answeredCorrectly = mathFeedback === "correct";
    mathFeedback = null;
    fireworksBursts = [];
    lightningPoints = [];
    if (secondCharacterNearby && answeredCorrectly) {
      createMathQuestion();
    }
  }

  const secondCharacterFacing = characterX < secondCharacterX ? -1 : 1;
  const secondCharacterFrameCount = secondCharacterNearby
    ? secondCharacterActionFrameCount
    : secondCharacterStopFrameCount;
  const secondCharacterFrameIndex = floor(frameCount / framesPerStep) % secondCharacterFrameCount;
  const secondCharacterSourceX = secondCharacterNearby
    ? secondCharacterActionFrameBounds[secondCharacterFrameIndex]
    : secondCharacterFrameIndex * secondCharacterStopFrameWidth;
  const secondCharacterFrameWidth = secondCharacterNearby
    ? secondCharacterActionFrameBounds[secondCharacterFrameIndex + 1] - secondCharacterSourceX
    : secondCharacterStopFrameWidth;
  const secondCharacterFrameHeight = secondCharacterNearby
    ? secondCharacterActionFrameHeight
    : secondCharacterStopFrameHeight;
  const secondCharacterSprite = secondCharacterNearby
    ? secondCharacterActionSprite
    : secondCharacterStopSprite;
  const secondCharacterFrameScale = (height / 3) / secondCharacterFrameHeight;

  push();
  translate(secondCharacterX, height - secondCharacterFrameHeight * secondCharacterFrameScale / 2);
  scale(secondCharacterFacing, 1);
  image(
    secondCharacterSprite,
    0,
    0,
    secondCharacterFrameWidth * secondCharacterFrameScale,
    secondCharacterFrameHeight * secondCharacterFrameScale,
    secondCharacterSourceX,
    0,
    secondCharacterFrameWidth,
    secondCharacterFrameHeight
  );
  pop();

  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) { // 檢查施法動畫是否已完整播放一次[cite: 1]
    isCasting = false; // 結束施法動畫並恢復一般角色動作[cite: 1]
    activeEffects.push({ x: characterX + magicDirection * characterWidth / 2, y: height - characterHeight * 0.58, direction: magicDirection }); // 在角色前方建立朝施法方向飛行的特效[cite: 1]
  } // 結束施法動畫完成判斷[cite: 1]

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite; // 根據角色狀態選擇施法、走路或站立精靈圖[cite: 1]
  const activeFrameCount = isCasting ? magicFrameCount : isWalking ? walkFrameCount : frameCountInSprite; // 取得目前精靈圖的影格總數[cite: 1]
  const activeFrameWidth = isCasting ? magicFrameWidth : isWalking ? walkFrameWidth : frameWidth; // 取得目前精靈圖每格的寬度[cite: 1]
  const activeFrameHeight = isCasting ? magicFrameHeight : isWalking ? walkFrameHeight : frameHeight; // 取得目前精靈圖每格的高度[cite: 1]
  const elapsedMagicFrames = frameCount - magicStartFrame; // 計算施法動畫已播放的畫面數[cite: 1]
  const frameIndex = isCasting ? floor(elapsedMagicFrames / framesPerStep) : floor(frameCount / framesPerStep) % activeFrameCount; // 計算目前要顯示的精靈影格[cite: 1]
  const sourceX = frameIndex * activeFrameWidth; // 計算目前影格在精靈圖中的水平起點[cite: 1]
  const activeWidth = activeFrameWidth * characterScale; // 計算目前角色影格的顯示寬度[cite: 1]
  const activeHeight = activeFrameHeight * characterScale; // 計算目前角色影格的顯示高度[cite: 1]
  const characterY = height - activeHeight / 2; // 將目前角色影格底部對齊畫布底部[cite: 1]

  push(); // 暫存目前的繪圖座標轉換狀態[cite: 1]
  translate(characterX, characterY); // 將繪圖原點移至角色中心[cite: 1]
  scale(isCasting ? magicDirection : facingDirection, 1); // 依施法或角色朝向決定是否水平翻轉[cite: 1]
  image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight); // 裁切並繪製目前角色影格[cite: 1]
  pop(); // 還原繪圖座標轉換狀態[cite: 1]

  const effectScale = characterScale; // 使用角色縮放倍率讓特效適應不同畫布[cite: 1]
  const effectWidth = effectFrameWidth * effectScale; // 計算特效影格的顯示寬度[cite: 1]
  const effectHeight = effectFrameHeight * effectScale; // 計算特效影格的顯示高度[cite: 1]
  const effectSpeed = max(6, width * 0.008); // 依畫布寬度計算特效飛行速度[cite: 1]
  for (let effectIndex = activeEffects.length - 1; effectIndex >= 0; effectIndex--) { // 由後往前更新所有飛行中的特效[cite: 1]
    const effect = activeEffects[effectIndex]; // 取得目前更新的特效資料[cite: 1]
    effect.x += effect.direction * effectSpeed; // 依特效方向更新水平位置[cite: 1]
    if (effect.x > width || effect.x < 0) { // 判斷特效是否已抵達畫布左右邊緣[cite: 1]
      activeEffects.splice(effectIndex, 1); // 移除已飛出畫布的特效[cite: 1]
      continue; // 略過已移除特效的繪製[cite: 1]
    } // 結束特效邊界判斷[cite: 1]
    const effectFrameIndex = floor(frameCount / framesPerStep) % effectFrameCount; // 計算特效目前播放的影格[cite: 1]
    push(); // 暫存目前的繪圖座標轉換狀態[cite: 1]
    translate(effect.x, effect.y); // 將繪圖原點移至特效中心[cite: 1]
    scale(effect.direction, 1); // 依飛行方向翻轉特效影格[cite: 1]
    image(magicEffectSprite, 0, 0, effectWidth, effectHeight, effectFrameIndex * effectFrameWidth, 0, effectFrameWidth, effectFrameHeight); // 裁切並繪製目前特效影格[cite: 1]
    pop(); // 還原繪圖座標轉換狀態[cite: 1]
  } // 結束飛行中特效更新迴圈[cite: 1]

  if (mathFeedback === "correct") {
    drawFireworks();
  } else if (mathFeedback === "incorrect") {
    drawLightning();
  }
  if (secondCharacterNearby) {
    drawMathQuestionPanel();
  }
} // 結束繪圖函式[cite: 1]

function createMathQuestion() {
  const firstNumber = floor(random(1, 21));
  const secondNumber = floor(random(1, 21));
  const answer = firstNumber + secondNumber;
  const options = new Set([answer]);

  while (options.size < 4) {
    options.add(floor(random(max(0, answer - 10), answer + 11)));
  }

  mathQuestion = { firstNumber, secondNumber, answer };
  mathOptions = shuffle(Array.from(options));
}

function mathChoiceButtonBounds(index) {
  const panelWidth = width / 3;
  const panelHeight = height / 2;
  const panelX = (width - panelWidth) / 2;
  const panelY = max(8, height * 0.015);
  const margin = panelWidth * 0.08;
  const gap = panelWidth * 0.04;
  const buttonWidth = (panelWidth - margin * 2 - gap) / 2;
  const buttonHeight = max(28, panelHeight * 0.12);
  const column = index % 2;
  const row = floor(index / 2);

  return {
    x: panelX + margin + column * (buttonWidth + gap),
    y: panelY + panelHeight * 0.56 + row * (buttonHeight + panelHeight * 0.04),
    width: buttonWidth,
    height: buttonHeight
  };
}

function drawMathQuestionPanel() {
  const panelWidth = width / 3;
  const panelHeight = height / 2;
  const panelX = (width - panelWidth) / 2;
  const panelY = max(8, height * 0.015);
  const feedbackActive = mathFeedback !== null;

  push();
  rectMode(CORNER);
  textAlign(CENTER, CENTER);
  stroke(120, 95, 0, 230);
  strokeWeight(max(1, width * 0.002));
  fill(255, 230, 0, 230);
  rect(panelX, panelY, panelWidth, panelHeight, max(8, panelWidth * 0.025));

  noStroke();
  fill(45);
  textSize(constrain(panelWidth * 0.065, 12, 26));
  text("請選出正確答案", width / 2, panelY + panelHeight * 0.14);
  textSize(constrain(panelWidth * 0.09, 16, 36));
  if (mathQuestion) {
    text(
      `${mathQuestion.firstNumber} + ${mathQuestion.secondNumber} = ?`,
      width / 2,
      panelY + panelHeight * 0.32
    );
  }

  if (feedbackActive) {
    fill(mathFeedback === "correct" ? color(0, 105, 30) : color(145, 35, 20));
    textSize(constrain(panelWidth * 0.055, 12, 22));
    text(
      mathFeedback === "correct" ? "答對了！" : "答錯了，請再試一次！",
      width / 2,
      panelY + panelHeight * 0.46
    );
  }

  for (let index = 0; index < mathOptions.length; index++) {
    const button = mathChoiceButtonBounds(index);
    const isHovered =
      mouseX >= button.x &&
      mouseX <= button.x + button.width &&
      mouseY >= button.y &&
      mouseY <= button.y + button.height;

    fill(feedbackActive ? color(205, 205, 205, 220) : isHovered ? color(255, 255, 255) : color(255, 250, 220));
    stroke(100, 85, 25, 220);
    strokeWeight(max(1, width * 0.0015));
    rect(button.x, button.y, button.width, button.height, max(5, button.height * 0.18));
    noStroke();
    fill(35);
    textSize(constrain(button.height * 0.48, 12, 24));
    text(mathOptions[index], button.x + button.width / 2, button.y + button.height / 2);
  }
  pop();
}

function startMathFeedback(isCorrect) {
  mathFeedback = isCorrect ? "correct" : "incorrect";
  mathFeedbackStartTime = millis();

  if (isCorrect) {
    const colors = [
      [255, 70, 70],
      [255, 210, 45],
      [70, 210, 255],
      [190, 90, 255],
      [100, 255, 140],
      [255, 255, 230],
      [255, 125, 190]
    ];
    const burstZones = [
      { minX: 0.08, maxX: 0.27, minY: 0.18, maxY: 0.52 },
      { minX: 0.73, maxX: 0.92, minY: 0.18, maxY: 0.52 },
      { minX: 0.18, maxX: 0.82, minY: 0.58, maxY: 0.78 },
      { minX: 0.1, maxX: 0.29, minY: 0.43, maxY: 0.72 },
      { minX: 0.71, maxX: 0.9, minY: 0.43, maxY: 0.72 }
    ];
    fireworksBursts = [0, 550, 1100, 1650, 2200].map((delay, index) => ({
      x: random(width * burstZones[index].minX, width * burstZones[index].maxX),
      y: random(height * burstZones[index].minY, height * burstZones[index].maxY),
      delay,
      particles: Array.from({ length: 72 }, () => ({
        angle: random(TWO_PI),
        speed: random(0.24, 0.65),
        color: random(colors),
        trail: random(width * 0.015, width * 0.04),
        size: random(width * 0.009, width * 0.018)
      }))
    }));
    lightningPoints = [];
    lightningBranches = [];
    lightningImpact = null;
    return;
  }

  const target = {
    x: constrain(characterX, width * 0.08, width * 0.92),
    y: height
  };
  const startX = constrain(target.x + random(-width * 0.28, width * 0.28), 0, width);
  const segmentCount = 28;
  lightningPoints = [{ x: startX, y: -height * 0.04 }];
  for (let index = 1; index < segmentCount; index++) {
    const progress = index / segmentCount;
    const expectedX = lerp(startX, target.x, progress);
    lightningPoints.push({
      x: constrain(expectedX + random(-width * 0.025, width * 0.025), 0, width),
      y: target.y * progress
    });
  }
  lightningPoints.push(target);
  lightningImpact = target;
  lightningBranches = Array.from({ length: 7 }, () => {
    const origin = lightningPoints[floor(random(2, lightningPoints.length - 2))];
    const direction = random() < 0.5 ? -1 : 1;
    const points = [origin];
    let branchX = origin.x;
    let branchY = origin.y;
    for (let segment = 0; segment < 3; segment++) {
      branchX = constrain(branchX + direction * random(width * 0.025, width * 0.075), 0, width);
      branchY = min(target.y, branchY + height * 0.035);
      points.push({ x: branchX, y: branchY });
    }
    return points;
  });
  fireworksBursts = [];
}

function drawLightningPath(points, glowWidth, coreWidth, flicker) {
  strokeCap(ROUND);
  strokeJoin(ROUND);
  for (const [strokeColor, weight] of [
    [[55, 145, 255, flicker * 0.45], glowWidth * 1.8],
    [[95, 205, 255, flicker], glowWidth],
    [[245, 252, 255, flicker], coreWidth]
  ]) {
    stroke(...strokeColor);
    strokeWeight(weight);
    beginShape();
    curveVertex(points[0].x, points[0].y);
    for (const point of points) {
      curveVertex(point.x, point.y);
    }
    const lastPoint = points[points.length - 1];
    curveVertex(lastPoint.x, lastPoint.y);
    endShape();
  }
}

function drawFireworks() {
  const elapsed = millis() - mathFeedbackStartTime;
  push();
  for (const burst of fireworksBursts) {
    const burstElapsed = elapsed - burst.delay;
    if (burstElapsed < 0 || burstElapsed > 850) {
      continue;
    }

    const time = burstElapsed / 850;
    const fade = 255 * (1 - time);
    noFill();
    stroke(255, 245, 170, fade * 0.65);
    strokeWeight(max(1, width * 0.002));
    circle(burst.x, burst.y, height * 0.48 * time);
    stroke(100, 220, 255, fade * 0.6);
    circle(burst.x, burst.y, height * 0.3 * time);
    noStroke();
    fill(255, 255, 240, fade * 0.85);
    circle(burst.x, burst.y, max(2, width * 0.025 * (1 - time)));
    for (const particle of burst.particles) {
      const distance = particle.speed * height * time * 0.85;
      const x = burst.x + cos(particle.angle) * distance;
      const y = burst.y + sin(particle.angle) * distance + height * 0.16 * time * time;
      stroke(particle.color[0], particle.color[1], particle.color[2], fade);
      strokeWeight(max(2, width * 0.0025));
      line(x, y, x - cos(particle.angle) * particle.trail, y - sin(particle.angle) * particle.trail);
      noStroke();
      fill(particle.color[0], particle.color[1], particle.color[2], fade);
      circle(x, y, particle.size * (1 - time * 0.45));
    }
  }
  pop();
}

function drawLightning() {
  const flicker = frameCount % 8 < 5 ? 220 : 100;
  const impactPulse = (frameCount % 20) / 20;
  push();
  noStroke();
  fill(190, 225, 255, flicker * 0.08);
  rect(0, 0, width, height);
  noFill();
  strokeJoin(ROUND);
  drawLightningPath(lightningPoints, max(16, width * 0.034), max(5, width * 0.01), flicker);
  for (const branch of lightningBranches) {
    drawLightningPath(branch, max(7, width * 0.014), max(3, width * 0.005), flicker * 0.85);
  }

  if (lightningImpact) {
    const impactY = height - max(8, width * 0.015);
    noFill();
    stroke(255, 250, 210, flicker);
    strokeWeight(max(3, width * 0.006));
    circle(lightningImpact.x, impactY, height * (0.035 + impactPulse * 0.08));
    noStroke();
    fill(255, 255, 245, flicker);
    circle(lightningImpact.x, impactY, max(14, width * 0.035));
    stroke(255, 235, 155, flicker);
    strokeWeight(max(2, width * 0.004));
    for (let angle = PI; angle <= TWO_PI; angle += PI / 8) {
      line(
        lightningImpact.x + cos(angle) * width * 0.018,
        impactY + sin(angle) * width * 0.018,
        lightningImpact.x + cos(angle) * width * 0.05,
        impactY + sin(angle) * width * 0.05
      );
    }
  }
  pop();
}

function mousePressed() {
  if (!secondCharacterNearby || !mathQuestion || mathFeedback) {
    return;
  }

  for (let index = 0; index < mathOptions.length; index++) {
    const button = mathChoiceButtonBounds(index);
    if (
      mouseX >= button.x &&
      mouseX <= button.x + button.width &&
      mouseY >= button.y &&
      mouseY <= button.y + button.height
    ) {
      startMathFeedback(mathOptions[index] === mathQuestion.answer);
      return false;
    }
  }
}

function keyPressed() { // 按下方向鍵時切換角色狀態與朝向[cite: 1]
  if (keyCode === RIGHT_ARROW) { // 判斷是否按下右方向鍵[cite: 1]
    isWalking = true; // 啟用走路動畫[cite: 1]
    facingDirection = 1; // 讓角色面向右方[cite: 1]
    return false; // 防止方向鍵捲動網頁[cite: 1]
  } // 結束右方向鍵判斷[cite: 1]
  if (keyCode === LEFT_ARROW) { // 判斷是否按下左方向鍵[cite: 1]
    isWalking = true; // 啟用走路動畫[cite: 1]
    facingDirection = -1; // 讓角色面向左方[cite: 1]
    return false; // 防止方向鍵捲動網頁[cite: 1]
  } // 結束左方向鍵判斷[cite: 1]
  if (keyCode === 32) { // 判斷是否按下空白鍵[cite: 1]
    if (!spaceIsDown && !isCasting) { // 僅在空白鍵新按下且角色未施法時觸發[cite: 1]
      isCasting = true; // 開始播放施法動畫[cite: 1]
      magicStartFrame = frameCount; // 記錄施法動畫的起始畫面[cite: 1]
      magicDirection = facingDirection; // 鎖定施法當下角色面向[cite: 1]
    } // 結束施法啟動判斷[cite: 1]
    spaceIsDown = true; // 記錄空白鍵已按住以避免連續觸發[cite: 1]
    return false; // 防止空白鍵捲動網頁[cite: 1]
  } // 結束空白鍵判斷[cite: 1]
} // 結束按鍵事件處理函式[cite: 1]

function keyReleased() { // 鍵盤按鍵放開時更新按鍵狀態[cite: 1]
  if (keyCode === 32) { // 判斷放開的是否為空白鍵[cite: 1]
    spaceIsDown = false; // 允許下次按空白鍵重新施法[cite: 1]
  } // 結束空白鍵放開判斷[cite: 1]
} // 結束按鍵放開事件處理函式[cite: 1]

function windowResized() { // 視窗尺寸改變時重新調整畫布[cite: 1]
  resizeCanvas(windowWidth, windowHeight); // 將畫布同步為新的視窗尺寸[cite: 1]
  characterX = constrain(characterX, 1, width - 1); // 將角色位置限制在縮放後畫布內[cite: 1]
} // 結束視窗縮放處理函式[cite: 1]