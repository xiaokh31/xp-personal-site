(function () {
  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  const status = document.getElementById('status');
  const restart = document.getElementById('restart');
  const game = document.body.dataset.game;
  let cleanup = function () {};

  function clear() {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function write(text) {
    status.textContent = text;
  }

  function listen(type, handler, target = window) {
    target.addEventListener(type, handler);
    return function () {
      target.removeEventListener(type, handler);
    };
  }

  function start2048() {
    let board;
    let score;

    function reset() {
      board = Array.from({ length: 4 }, () => Array(4).fill(0));
      score = 0;
      addTile();
      addTile();
      draw();
    }

    function addTile() {
      const empty = [];
      board.forEach((row, y) => row.forEach((value, x) => value || empty.push([x, y])));
      if (!empty.length) return;
      const [x, y] = empty[Math.floor(Math.random() * empty.length)];
      board[y][x] = Math.random() > 0.88 ? 4 : 2;
    }

    function compress(row) {
      const values = row.filter(Boolean);
      for (let i = 0; i < values.length - 1; i += 1) {
        if (values[i] === values[i + 1]) {
          values[i] *= 2;
          score += values[i];
          values.splice(i + 1, 1);
        }
      }
      return values.concat(Array(4 - values.length).fill(0));
    }

    function move(key) {
      const before = JSON.stringify(board);
      if (key === 'ArrowLeft') board = board.map(compress);
      if (key === 'ArrowRight') board = board.map((row) => compress(row.reverse()).reverse());
      if (key === 'ArrowUp' || key === 'ArrowDown') {
        const next = Array.from({ length: 4 }, () => Array(4).fill(0));
        for (let x = 0; x < 4; x += 1) {
          const col = board.map((row) => row[x]);
          const merged = key === 'ArrowUp' ? compress(col) : compress(col.reverse()).reverse();
          for (let y = 0; y < 4; y += 1) next[y][x] = merged[y];
        }
        board = next;
      }
      if (JSON.stringify(board) !== before) addTile();
      draw();
    }

    function draw() {
      clear();
      const gap = 12;
      const size = 82;
      const left = 142;
      const top = 32;
      ctx.fillStyle = '#4b5563';
      ctx.fillRect(left - gap, top - gap, size * 4 + gap * 5, size * 4 + gap * 5);
      board.forEach((row, y) => {
        row.forEach((value, x) => {
          ctx.fillStyle = value ? '#facc15' : '#cbd5e1';
          ctx.fillRect(left + x * (size + gap), top + y * (size + gap), size, size);
          if (value) {
            ctx.fillStyle = '#111827';
            ctx.font = 'bold 28px Tahoma';
            ctx.textAlign = 'center';
            ctx.fillText(String(value), left + x * (size + gap) + size / 2, top + y * (size + gap) + 50);
          }
        });
      });
      write('分数: ' + score);
    }

    const off = listen('keydown', (event) => {
      if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        move(event.key);
      }
    });
    restart.onclick = reset;
    reset();
    return off;
  }

  function startSnake() {
    let snake;
    let food;
    let dir;
    let score;
    let timer;
    const cols = 32;
    const rows = 21;
    const cell = 20;

    function placeFood() {
      food = {
        x: Math.floor(Math.random() * cols),
        y: Math.floor(Math.random() * rows)
      };
    }

    function reset() {
      snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
      dir = { x: 1, y: 0 };
      score = 0;
      placeFood();
      clearInterval(timer);
      timer = setInterval(tick, 120);
      draw();
    }

    function tick() {
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      const hit = head.x < 0 || head.x >= cols || head.y < 0 || head.y >= rows || snake.some((part) => part.x === head.x && part.y === head.y);
      if (hit) {
        clearInterval(timer);
        write('游戏结束，分数: ' + score);
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    }

    function draw() {
      clear();
      ctx.fillStyle = '#22c55e';
      snake.forEach((part) => ctx.fillRect(part.x * cell, part.y * cell, cell - 2, cell - 2));
      ctx.fillStyle = '#f97316';
      ctx.fillRect(food.x * cell, food.y * cell, cell - 2, cell - 2);
      write('分数: ' + score);
    }

    const off = listen('keydown', (event) => {
      const next = {
        ArrowUp: { x: 0, y: -1 },
        ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 }
      }[event.key];
      if (next && next.x + dir.x !== 0 && next.y + dir.y !== 0) {
        event.preventDefault();
        dir = next;
      }
    });
    restart.onclick = reset;
    reset();
    return function () {
      off();
      clearInterval(timer);
    };
  }

  function startBird() {
    let bird;
    let pipes;
    let score;
    let raf;
    let running;

    function reset() {
      bird = { x: 150, y: 180, vy: 0 };
      pipes = [{ x: 650, gap: 170, y: 150 }];
      score = 0;
      running = true;
      cancelAnimationFrame(raf);
      loop();
    }

    function flap() {
      bird.vy = -6.8;
    }

    function loop() {
      bird.vy += 0.34;
      bird.y += bird.vy;
      pipes.forEach((pipe) => {
        pipe.x -= 2.4;
        if (pipe.x < -70) {
          pipe.x = 650;
          pipe.y = 80 + Math.random() * 210;
          score += 1;
        }
      });
      draw();
      const crashed = bird.y < 0 || bird.y > canvas.height || pipes.some((pipe) => bird.x + 18 > pipe.x && bird.x - 18 < pipe.x + 62 && (bird.y < pipe.y || bird.y > pipe.y + pipe.gap));
      if (crashed) {
        running = false;
        write('撞到了，分数: ' + score);
        return;
      }
      raf = requestAnimationFrame(loop);
    }

    function draw() {
      clear();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#22c55e';
      pipes.forEach((pipe) => {
        ctx.fillRect(pipe.x, 0, 62, pipe.y);
        ctx.fillRect(pipe.x, pipe.y + pipe.gap, 62, canvas.height - pipe.y - pipe.gap);
      });
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(bird.x, bird.y, 18, 0, Math.PI * 2);
      ctx.fill();
      write(running ? '分数: ' + score : '撞到了，分数: ' + score);
    }

    const offKey = listen('keydown', (event) => {
      if (event.code === 'Space') {
        event.preventDefault();
        flap();
      }
    });
    const offClick = listen('pointerdown', flap, canvas);
    restart.onclick = reset;
    reset();
    return function () {
      offKey();
      offClick();
      cancelAnimationFrame(raf);
    };
  }

  function startHextris() {
    let angle;
    let block;
    let score;
    let timer;
    const colors = ['#ef4444', '#f59e0b', '#22c55e', '#06b6d4', '#6366f1', '#d946ef'];

    function reset() {
      angle = 0;
      score = 0;
      spawn();
      clearInterval(timer);
      timer = setInterval(tick, 35);
      draw();
    }

    function spawn() {
      block = { lane: Math.floor(Math.random() * 6), radius: 260, color: Math.floor(Math.random() * colors.length) };
    }

    function tick() {
      block.radius -= 3.5;
      if (block.radius < 54) {
        const caught = (block.lane + angle + 6) % 6 === block.color;
        score += caught ? 12 : -6;
        spawn();
      }
      draw();
    }

    function point(lane, radius) {
      const rad = (-90 + lane * 60) * Math.PI / 180;
      return {
        x: canvas.width / 2 + Math.cos(rad) * radius,
        y: canvas.height / 2 + Math.sin(rad) * radius
      };
    }

    function draw() {
      clear();
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      ctx.lineWidth = 8;
      for (let i = 0; i < 6; i += 1) {
        const a = point(i, 58);
        const b = point((i + 1) % 6, 58);
        ctx.strokeStyle = colors[(i + angle + 6) % 6];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      const p = point(block.lane, block.radius);
      ctx.fillStyle = colors[block.color];
      ctx.fillRect(p.x - 14, p.y - 14, 28, 28);
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 18, 0, Math.PI * 2);
      ctx.fill();
      write('分数: ' + score);
    }

    const off = listen('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        angle = (angle + 1) % 6;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        angle = (angle + 5) % 6;
      }
      draw();
    });
    restart.onclick = reset;
    reset();
    return function () {
      off();
      clearInterval(timer);
    };
  }

  function startAstray() {
    const maze = [
      '111111111111',
      '100000100001',
      '101110101101',
      '101000100101',
      '101011111101',
      '100010000101',
      '111010111101',
      '100010100001',
      '101110101111',
      '1000001000E1',
      '111111111111'
    ];
    let player;
    const cell = 34;

    function reset() {
      player = { x: 1, y: 1 };
      draw();
    }

    function move(dx, dy) {
      const x = player.x + dx;
      const y = player.y + dy;
      if (maze[y][x] !== '1') {
        player = { x, y };
      }
      draw();
    }

    function draw() {
      clear();
      const offsetX = 116;
      const offsetY = 22;
      maze.forEach((row, y) => {
        row.split('').forEach((tile, x) => {
          ctx.fillStyle = tile === '1' ? '#334155' : tile === 'E' ? '#22c55e' : '#e2e8f0';
          ctx.fillRect(offsetX + x * cell, offsetY + y * cell, cell - 2, cell - 2);
        });
      });
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(offsetX + player.x * cell + cell / 2, offsetY + player.y * cell + cell / 2, 12, 0, Math.PI * 2);
      ctx.fill();
      write(maze[player.y][player.x] === 'E' ? '通关完成' : '寻找绿色出口');
    }

    const off = listen('keydown', (event) => {
      const next = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0]
      }[event.key];
      if (next) {
        event.preventDefault();
        move(next[0], next[1]);
      }
    });
    restart.onclick = reset;
    reset();
    return off;
  }

  function boot() {
    cleanup();
    if (game === '2048') cleanup = start2048();
    if (game === 'snake') cleanup = startSnake();
    if (game === 'clumsy-bird') cleanup = startBird();
    if (game === 'hextris') cleanup = startHextris();
    if (game === 'astray') cleanup = startAstray();
  }

  restart.addEventListener('click', boot);
  window.addEventListener('beforeunload', function () {
    cleanup();
  });
  boot();
})();
