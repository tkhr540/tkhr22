var config = {
    type: Phaser.AUTO,
    width: 800,
    height: 300,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 1500 }, // 重力設定: 数値を大きくするとジャンプが重く、シビアになります
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

var game = new Phaser.Game(config);

var player;
var cursors;
var obstacles;
var score = 0;
var scoreText;
var obstacleSpeed = -300; // 障害物の初期移動速度

function preload() {
    // プレースホルダーの画像（実際に公開する際は、恐竜やサボテンの画像を用意してください）
    this.load.image('ground', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAALCAYAAACpFoG9AAAAFklEQVR42mNkYGD4z8DAwMDABERQAAPcQg0k9L3u4wAAAABJRU5ErkJggg==');
    this.load.image('dino', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAPCAYAAADeW/FsAAAAIklEQVR42mNkQAAYw8DAwP8RgyCgFRMDUhQzMABIAgB0cQ+GvR6FfgAAAABJRU5ErkJggg==');
    this.load.image('cactus', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAOCAYAAADu9UqXAAAAIUlEQVR42mNkIBcQcIAFGBiQZGAMYGAggAIABgAAAHfTAxQzO4hZAAAAAElFTkSuQmCC');
}

function create() {
    // === プレイヤー（恐竜）の設定 ===
    player = this.physics.add.sprite(50, 200, 'dino');
    player.setBounce(0.1);
    player.setCollideWorldBounds(true);
    
    // === 地面の設定 ===
    var ground = this.add.tileSprite(400, 290, 800, 20, 'ground');
    this.physics.world.enable(ground, Phaser.Physics.Arcade.STATIC_BODY);
    
    // プレイヤーと地面の衝突設定
    this.physics.add.collider(player, ground);

    // === 障害物グループの設定 ===
    obstacles = this.physics.add.group();
    
    // プレイヤーと障害物の衝突判定（超ムズイ要素：接触即ゲームオーバー）
    this.physics.add.collider(player, obstacles, hitObstacle, null, this);

    // === キーボード入力の設定 ===
    cursors = this.input.keyboard.createCursorKeys();

    // === スコア表示 ===
    scoreText = this.add.text(600, 16, 'Score: 0', { fontSize: '32px', fill: '#000' });
    
    // === 障害物を定期的に生成するタイマー ===
    // 超ムズイ要素: 生成間隔を短く、またはランダムにすることで難化
    this.time.addEvent({ 
        delay: 2000, // 2000ms (2秒) ごとに生成
        callback: addObstacle, 
        callbackScope: this, 
        loop: true 
    });

    // === 速度を徐々に上げるタイマー（超ムズイ要素） ===
    this.time.addEvent({
        delay: 5000, // 5秒ごとに実行
        callback: accelerateGame,
        callbackScope: this,
        loop: true
    });
}

function update() {
    // === ジャンプのロジック ===
    if (cursors.space.isDown && player.body.touching.down) {
        // ジャンプ力: 数値を大きくすると高くジャンプできます
        player.setVelocityY(-600); 
    }

    // === スコア更新 ===
    score += 0.05; // 実行速度に応じてスコア増加
    scoreText.setText('Score: ' + Math.floor(score));
    
    // === 障害物の速度更新 ===
    obstacles.setVelocityX(obstacleSpeed);
}

function addObstacle() {
    // 障害物を右端に生成
    var obstacle = obstacles.create(800, 265, 'cactus');
    obstacle.setImmovable(true); // 物理的に動かないように設定
    
    // 障害物の移動速度を設定（update()で上書きされる）
    obstacle.setVelocityX(obstacleSpeed);
    
    // 画面外に出たら自動的に削除
    obstacle.checkWorldBounds = true;
    obstacle.outOfBoundsKill = true;
    
    // 恐竜の高さ（12px）に合わせて位置調整
    obstacle.setOrigin(0.5, 1);
}

function accelerateGame() {
    // 速度を加速させる（超ムズイ要素の核心）
    obstacleSpeed -= 50; // 5秒ごとに速度を-50ずつ増加 (絶対値で増加)
    console.log("Game Speed:", obstacleSpeed);
}

function hitObstacle(player, obstacle) {
    // 障害物に当たったらゲームオーバー
    this.physics.pause();
    player.setTint(0xff0000); // 恐竜を赤くする
    
    this.add.text(250, 100, 'GAME OVER', { fontSize: '64px', fill: '#FF0000' });
    this.add.text(250, 180, 'Final Score: ' + Math.floor(score), { fontSize: '32px', fill: '#000' });
}