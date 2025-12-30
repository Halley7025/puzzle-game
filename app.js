// 创意拼图游戏 - 主应用逻辑
class PuzzleGame {
    constructor() {
        this.image = null;
        this.pieces = [];
        this.gridSize = 4;
        this.pieceSize = 0;
        this.draggedPiece = null;
        this.dragOffset = { x: 0, y: 0 };
        this.zIndex = 1;
        
        this.initElements();
        this.initEventListeners();
    }
    
    initElements() {
        // 上传相关
        this.uploadBox = document.getElementById('uploadBox');
        this.imageInput = document.getElementById('imageInput');
        this.pieceCountSelect = document.getElementById('pieceCount');
        this.startBtn = document.getElementById('startBtn');
        this.previewContainer = document.getElementById('previewContainer');
        this.previewImage = document.getElementById('previewImage');
        
        // 游戏区域
        this.uploadSection = document.getElementById('uploadSection');
        this.gameSection = document.getElementById('gameSection');
        this.canvasArea = document.getElementById('canvasArea');
        this.trayContent = document.getElementById('trayContent');
        this.piecesTray = document.getElementById('piecesTray');
        
        // 按钮
        this.showOriginalBtn = document.getElementById('showOriginal');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.toggleTrayBtn = document.getElementById('toggleTray');
        
        // 模态框
        this.originalModal = document.getElementById('originalModal');
        this.originalImage = document.getElementById('originalImage');
        this.closeModalBtn = document.getElementById('closeModal');
    }
    
    initEventListeners() {
        // 上传事件
        this.uploadBox.addEventListener('click', () => this.imageInput.click());
        this.imageInput.addEventListener('change', (e) => this.handleImageSelect(e));
        
        // 拖拽上传
        this.uploadBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadBox.classList.add('dragover');
        });
        
        this.uploadBox.addEventListener('dragleave', () => {
            this.uploadBox.classList.remove('dragover');
        });
        
        this.uploadBox.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadBox.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('image/')) {
                this.loadImage(files[0]);
            }
        });
        
        // 开始游戏
        this.startBtn.addEventListener('click', () => this.startGame());
        
        // 游戏控制
        this.showOriginalBtn.addEventListener('click', () => this.showOriginal());
        this.shuffleBtn.addEventListener('click', () => this.shufflePieces());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.toggleTrayBtn.addEventListener('click', () => this.toggleTray());
        this.closeModalBtn.addEventListener('click', () => this.hideOriginal());
        this.originalModal.addEventListener('click', (e) => {
            if (e.target === this.originalModal) this.hideOriginal();
        });
        
        // 窗口大小变化
        window.addEventListener('resize', () => this.handleResize());
    }
    
    handleImageSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.loadImage(file);
        }
    }
    
    loadImage(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.image = new Image();
            this.image.onload = () => {
                this.previewImage.src = e.target.result;
                this.originalImage.src = e.target.result;
                this.previewContainer.style.display = 'block';
                this.startBtn.disabled = false;
                this.showToast('图片加载成功！');
            };
            this.image.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    
    startGame() {
        const pieceCount = parseInt(this.pieceCountSelect.value);
        this.gridSize = Math.sqrt(pieceCount);
        
        this.uploadSection.style.display = 'none';
        this.gameSection.style.display = 'flex';
        
        this.createPuzzlePieces();
        this.shufflePieces();
    }
    
    createPuzzlePieces() {
        this.pieces = [];
        this.trayContent.innerHTML = '';
        this.canvasArea.innerHTML = '';
        
        // 计算拼图块大小
        const trayHeight = 120;
        const maxPieceSize = Math.min(
            (trayHeight - 30) / 1,
            80
        );
        
        // 创建画布用于切割图片
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // 计算图片切割尺寸（保持正方形）
        const imgSize = Math.min(this.image.width, this.image.height);
        const offsetX = (this.image.width - imgSize) / 2;
        const offsetY = (this.image.height - imgSize) / 2;
        const pieceImgSize = imgSize / this.gridSize;
        
        this.pieceSize = maxPieceSize;
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                canvas.width = pieceImgSize;
                canvas.height = pieceImgSize;
                
                // 切割图片
                ctx.drawImage(
                    this.image,
                    offsetX + col * pieceImgSize,
                    offsetY + row * pieceImgSize,
                    pieceImgSize,
                    pieceImgSize,
                    0, 0,
                    pieceImgSize, pieceImgSize
                );
                
                // 创建拼图块元素
                const piece = document.createElement('div');
                piece.className = 'puzzle-piece in-tray';
                piece.style.width = `${this.pieceSize}px`;
                piece.style.height = `${this.pieceSize}px`;
                piece.style.backgroundImage = `url(${canvas.toDataURL()})`;
                piece.style.backgroundSize = 'cover';
                piece.dataset.row = row;
                piece.dataset.col = col;
                piece.dataset.id = `${row}-${col}`;
                
                this.setupPieceDrag(piece);
                this.trayContent.appendChild(piece);
                this.pieces.push(piece);
            }
        }
        
        // 添加缩放控制
        this.addZoomControls();
    }
    
    addZoomControls() {
        const existingControls = this.canvasArea.querySelector('.zoom-controls');
        if (existingControls) existingControls.remove();
        
        const controls = document.createElement('div');
        controls.className = 'zoom-controls';
        controls.innerHTML = `
            <button class="zoom-btn" id="zoomIn">+</button>
            <button class="zoom-btn" id="zoomOut">−</button>
        `;
        this.canvasArea.appendChild(controls);
        
        document.getElementById('zoomIn').addEventListener('click', () => this.zoom(1.2));
        document.getElementById('zoomOut').addEventListener('click', () => this.zoom(0.8));
    }
    
    zoom(factor) {
        this.pieces.forEach(piece => {
            if (!piece.classList.contains('in-tray')) {
                const currentWidth = parseFloat(piece.style.width);
                const currentHeight = parseFloat(piece.style.height);
                const currentLeft = parseFloat(piece.style.left);
                const currentTop = parseFloat(piece.style.top);
                
                const centerX = currentLeft + currentWidth / 2;
                const centerY = currentTop + currentHeight / 2;
                
                const newWidth = currentWidth * factor;
                const newHeight = currentHeight * factor;
                const newLeft = centerX - newWidth / 2;
                const newTop = centerY - newHeight / 2;
                
                piece.style.width = `${newWidth}px`;
                piece.style.height = `${newHeight}px`;
                piece.style.left = `${newLeft}px`;
                piece.style.top = `${newTop}px`;
            }
        });
    }
    
    setupPieceDrag(piece) {
        // 触摸事件
        piece.addEventListener('touchstart', (e) => this.handleDragStart(e, piece), { passive: false });
        document.addEventListener('touchmove', (e) => this.handleDragMove(e), { passive: false });
        document.addEventListener('touchend', (e) => this.handleDragEnd(e));
        
        // 鼠标事件
        piece.addEventListener('mousedown', (e) => this.handleDragStart(e, piece));
        document.addEventListener('mousemove', (e) => this.handleDragMove(e));
        document.addEventListener('mouseup', (e) => this.handleDragEnd(e));
    }
    
    handleDragStart(e, piece) {
        e.preventDefault();
        this.draggedPiece = piece;
        piece.classList.add('dragging');
        piece.style.zIndex = ++this.zIndex;
        
        const rect = piece.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        this.dragOffset = {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
        
        // 如果在托盘中，移动到画布
        if (piece.classList.contains('in-tray')) {
            piece.classList.remove('in-tray');
            const canvasRect = this.canvasArea.getBoundingClientRect();
            
            // 保持当前大小
            const currentWidth = parseFloat(getComputedStyle(piece).width);
            const currentHeight = parseFloat(getComputedStyle(piece).height);
            
            piece.style.width = `${currentWidth}px`;
            piece.style.height = `${currentHeight}px`;
            piece.style.left = `${clientX - canvasRect.left - this.dragOffset.x}px`;
            piece.style.top = `${clientY - canvasRect.top - this.dragOffset.y}px`;
            
            this.canvasArea.appendChild(piece);
        }
    }
    
    handleDragMove(e) {
        if (!this.draggedPiece) return;
        e.preventDefault();
        
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        
        const canvasRect = this.canvasArea.getBoundingClientRect();
        
        let newLeft = clientX - canvasRect.left - this.dragOffset.x;
        let newTop = clientY - canvasRect.top - this.dragOffset.y;
        
        // 边界检查
        const pieceWidth = parseFloat(this.draggedPiece.style.width);
        const pieceHeight = parseFloat(this.draggedPiece.style.height);
        
        newLeft = Math.max(-pieceWidth / 2, Math.min(canvasRect.width - pieceWidth / 2, newLeft));
        newTop = Math.max(-pieceHeight / 2, Math.min(canvasRect.height - pieceHeight / 2, newTop));
        
        this.draggedPiece.style.left = `${newLeft}px`;
        this.draggedPiece.style.top = `${newTop}px`;
    }
    
    handleDragEnd(e) {
        if (!this.draggedPiece) return;
        
        this.draggedPiece.classList.remove('dragging');
        
        // 检查是否拖回托盘区域
        const trayRect = this.piecesTray.getBoundingClientRect();
        const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
        const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
        
        if (clientY >= trayRect.top) {
            // 放回托盘
            this.draggedPiece.classList.add('in-tray');
            this.draggedPiece.style.left = '';
            this.draggedPiece.style.top = '';
            this.draggedPiece.style.width = `${this.pieceSize}px`;
            this.draggedPiece.style.height = `${this.pieceSize}px`;
            this.trayContent.appendChild(this.draggedPiece);
        }
        
        this.draggedPiece = null;
        
        // 检查是否完成
        this.checkCompletion();
    }
    
    checkCompletion() {
        const piecesOnCanvas = this.pieces.filter(p => !p.classList.contains('in-tray'));
        
        if (piecesOnCanvas.length !== this.pieces.length) return;
        
        // 简单的完成检测：所有拼图块都在画布上
        // 可以扩展为检测是否正确拼接
        const allOnCanvas = this.pieces.every(p => !p.classList.contains('in-tray'));
        
        if (allOnCanvas) {
            this.showToast('🎉 所有拼图块都已放置！继续创作你的艺术品吧！');
        }
    }
    
    shufflePieces() {
        // 随机打乱托盘中的拼图块顺序
        const trayPieces = [...this.pieces].filter(p => p.classList.contains('in-tray'));
        
        // Fisher-Yates 洗牌算法
        for (let i = trayPieces.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            this.trayContent.insertBefore(trayPieces[j], trayPieces[i]);
        }
        
        // 把所有在画布上的拼图块也放回托盘
        this.pieces.forEach(piece => {
            if (!piece.classList.contains('in-tray')) {
                piece.classList.add('in-tray');
                piece.style.left = '';
                piece.style.top = '';
                piece.style.width = `${this.pieceSize}px`;
                piece.style.height = `${this.pieceSize}px`;
                this.trayContent.appendChild(piece);
            }
        });
        
        this.showToast('拼图已打乱！');
    }
    
    showOriginal() {
        this.originalModal.classList.add('show');
    }
    
    hideOriginal() {
        this.originalModal.classList.remove('show');
    }
    
    toggleTray() {
        this.piecesTray.classList.toggle('collapsed');
        this.toggleTrayBtn.textContent = this.piecesTray.classList.contains('collapsed') ? '展开' : '收起';
    }
    
    reset() {
        this.uploadSection.style.display = 'flex';
        this.gameSection.style.display = 'none';
        this.previewContainer.style.display = 'none';
        this.startBtn.disabled = true;
        this.imageInput.value = '';
        this.image = null;
        this.pieces = [];
        this.canvasArea.innerHTML = '';
        this.trayContent.innerHTML = '';
    }
    
    handleResize() {
        // 可以在这里处理窗口大小变化
    }
    
    showToast(message) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        
        toast.textContent = message;
        toast.classList.add('show');
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    }
}

// 注册 Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(reg => console.log('Service Worker 注册成功'))
            .catch(err => console.log('Service Worker 注册失败:', err));
    });
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    window.game = new PuzzleGame();
});
